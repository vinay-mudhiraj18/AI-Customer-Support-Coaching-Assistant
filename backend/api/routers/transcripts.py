from fastapi import APIRouter, UploadFile, File, HTTPException, status
import json
import csv
import re
from typing import List, Dict, Any

router = APIRouter(prefix="/transcripts", tags=["transcripts"])

def parse_text_lines(text: str) -> List[Dict[str, str]]:
    messages = []
    current_role = None
    current_content = []

    # Regex to detect lines starting with Customer: or Agent:
    pattern = re.compile(r'^\s*(?P<role>Customer|Agent)\s*:\s*(?P<content>.*)$', re.IGNORECASE)

    for line in text.split('\n'):
        match = pattern.match(line)
        if match:
            # Save previous message
            if current_role:
                messages.append({
                    "role": current_role,
                    "content": "\n".join(current_content).strip()
                })
            
            role_str = match.group('role').lower()
            current_role = "customer" if role_str == "customer" else "agent"
            current_content = [match.group('content')]
        else:
            if current_role:
                current_content.append(line)

    # Save last message
    if current_role:
        messages.append({
            "role": current_role,
            "content": "\n".join(current_content).strip()
        })
        
    return messages


@router.post("/parse", response_model=List[Dict[str, str]])
async def parse_transcript(file: UploadFile = File(...)) -> List[Dict[str, str]]:
    """
    Parse an uploaded transcript file into a normalized list of messages.
    Supports .json, .csv, .txt, .pdf, and .docx formats.
    """
    filename = file.filename.lower()
    content_bytes = await file.read()
    
    messages = []
    
    try:
        if filename.endswith(".json"):
            data = json.loads(content_bytes)
            if not isinstance(data, list):
                raise ValueError("JSON must be a list of messages")
            for item in data:
                role = item.get("role", "").lower()
                content = item.get("content", "")
                if role in ["agent", "customer"] and content:
                    messages.append({"role": role, "content": content})
                    
        elif filename.endswith(".csv"):
            text = content_bytes.decode('utf-8')
            reader = csv.DictReader(text.splitlines())
            # Support columns 'role'/'speaker' and 'content'/'message'/'text'
            for row in reader:
                role_col = next((k for k in row.keys() if k.lower() in ['role', 'speaker']), None)
                content_col = next((k for k in row.keys() if k.lower() in ['content', 'message', 'text']), None)
                
                if role_col and content_col:
                    role_val = row[role_col].strip().lower()
                    if role_val in ['agent', 'customer']:
                        messages.append({"role": role_val, "content": row[content_col].strip()})
                        
        elif filename.endswith(".txt"):
            text = content_bytes.decode('utf-8')
            messages = parse_text_lines(text)
            
        elif filename.endswith(".pdf"):
            import io
            from pypdf import PdfReader
            pdf_file = io.BytesIO(content_bytes)
            reader = PdfReader(pdf_file)
            text = ""
            for page in reader.pages:
                text += page.extract_text() + "\n"
            messages = parse_text_lines(text)
            
        elif filename.endswith(".docx"):
            import io
            import docx
            doc_file = io.BytesIO(content_bytes)
            doc = docx.Document(doc_file)
            text = "\n".join([para.text for para in doc.paragraphs])
            messages = parse_text_lines(text)
            
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported file format: {filename}"
            )
            
        if not messages:
            raise ValueError("No valid messages found in the transcript.")
            
        return messages
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Error parsing transcript: {str(e)}"
        )
