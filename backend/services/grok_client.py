"""
Grok API client wrapper.
Uses the OpenAI-compatible SDK pointed at xAI's endpoint.
All AI agents call through this single client — never instantiate OpenAI directly.
"""

import json
from typing import Any, Dict, Optional, Type, TypeVar

from loguru import logger
from openai import AsyncOpenAI, APIError, RateLimitError, APITimeoutError
from tenacity import (
    retry,
    stop_after_attempt,
    wait_exponential,
    retry_if_exception_type,
    before_sleep_log,
)
import logging

from config.settings import get_settings
from core.exceptions import GrokAPIException
from utils.helpers import extract_json_from_text

T = TypeVar("T")

settings = get_settings()

# Single shared async client instance
_client: Optional[AsyncOpenAI] = None


def get_grok_client() -> AsyncOpenAI:
    """Return the shared Grok API client (lazy singleton)."""
    global _client
    if _client is None:
        if not settings.grok_api_key:
            raise GrokAPIException("GROK_API_KEY is not set in environment variables.")
        _client = AsyncOpenAI(
            api_key=settings.grok_api_key,
            base_url=settings.grok_base_url,
        )
    return _client


@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10),
    retry=retry_if_exception_type((RateLimitError, APITimeoutError)),
    before_sleep=before_sleep_log(logging.getLogger("tenacity"), logging.WARNING),
    reraise=True,
)
async def _call_grok_base(
    client,
    system_prompt: str,
    user_prompt: str,
    temperature: float,
    max_tokens: int,
) -> str:
    logger.debug(
        "Calling Grok API",
        model=settings.grok_model,
        temperature=temperature,
        max_tokens=max_tokens,
    )

    response = await client.chat.completions.create(
        model=settings.grok_model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        temperature=temperature,
        max_tokens=max_tokens,
        response_format={"type": "json_object"},
    )

    content = response.choices[0].message.content or ""
    logger.debug(
        "Grok API response received",
        tokens_used=response.usage.total_tokens if response.usage else 0,
    )
    return content


async def call_grok(
    system_prompt: str,
    user_prompt: str,
    temperature: float = 0.3,
    max_tokens: int = 1500,
) -> str:
    """
    Make a completion call to the Grok API with retry.
    If it fails after retries (or on non-retriable errors) and Gemini is configured, falls back to Gemini.
    """
    client = get_grok_client()
    try:
        return await _call_grok_base(client, system_prompt, user_prompt, temperature, max_tokens)
    except Exception as grok_err:
        logger.warning("Grok API call failed (or retries exhausted): {}. Checking Gemini fallback...", grok_err)
        if settings.gemini_api_key:
            try:
                logger.info("Attempting Gemini API fallback...")
                from openai import AsyncOpenAI
                gemini_client = AsyncOpenAI(
                    api_key=settings.gemini_api_key,
                    base_url=settings.gemini_base_url,
                )
                
                model_name = settings.gemini_model or "gemini-2.5-flash"
                import asyncio
                
                content = ""
                for attempt in range(3):
                    try:
                        response = await gemini_client.chat.completions.create(
                            model=model_name,
                            messages=[
                                {"role": "system", "content": system_prompt},
                                {"role": "user", "content": user_prompt},
                            ],
                            temperature=temperature,
                            max_tokens=max(max_tokens * 3, 1000),
                            response_format={"type": "json_object"},
                        )
                        content = response.choices[0].message.content or ""
                        logger.success("Gemini API fallback call completed successfully.")
                        break
                    except Exception as gem_e:
                        is_rate_limit = False
                        if hasattr(gem_e, "status_code") and gem_e.status_code == 429:
                            is_rate_limit = True
                        elif "429" in str(gem_e) or "RESOURCE_EXHAUSTED" in str(gem_e) or "quota" in str(gem_e).lower():
                            is_rate_limit = True
                        
                        if is_rate_limit and attempt < 2:
                            wait_time = 3 * (attempt + 1)
                            logger.warning(
                                "Gemini API rate limit hit. Retrying in {}s... (Attempt {}/3)",
                                wait_time,
                                attempt + 1,
                            )
                            await asyncio.sleep(wait_time)
                        else:
                            raise
                return content
            except Exception as gemini_err:
                logger.error("Gemini API fallback call also failed: {}", gemini_err)
                raise GrokAPIException(f"Grok failed: {grok_err}. Gemini failed: {gemini_err}")
        else:
            logger.info("Gemini API key not configured. Skipping Gemini fallback.")
            raise GrokAPIException(str(grok_err))


async def call_grok_structured(
    system_prompt: str,
    user_prompt: str,
    schema_class: Type[T],
    temperature: float = 0.3,
    max_tokens: int = 1500,
) -> T:
    """
    Call Grok and parse the JSON response directly into a Pydantic model.
    """
    raw = await call_grok(system_prompt, user_prompt, temperature, max_tokens)

    parsed = extract_json_from_text(raw)
    if parsed is None:
        logger.error(
            "Failed to parse response as JSON. Raw response: {}",
            raw[:500],
        )
        raise GrokAPIException(
            f"Model returned invalid JSON for schema '{schema_class.__name__}'"
        )

    try:
        return schema_class(**parsed)
    except Exception as e:
        logger.error(
            "Pydantic validation failed for response",
            schema=schema_class.__name__,
            error=str(e),
            parsed=str(parsed)[:300],
        )
        raise GrokAPIException(
            f"Response validation failed for '{schema_class.__name__}': {e}"
        )
