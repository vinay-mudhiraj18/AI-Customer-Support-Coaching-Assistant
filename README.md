# AI Customer Support Coaching Assistant (AI-CSCA)

An enterprise-grade AI-powered coaching assistant that helps customer support agents during live text conversations. Built as a production SaaS platform.

## Features

- **Real-time AI Coaching** — Intent, sentiment, tone, and suggested responses updated live
- **6 Independent AI Agents** — Simulator, Intent/Sentiment, Knowledge, Coaching, Escalation, Summary
- **RAG Knowledge Base** — Upload PDFs, TXTs, DOCX; retrieval-augmented responses
- **3 Session Modes** — Simulator, Manual, Replay
- **Post-Session Reports** — Full coaching report with charts and timelines
- **WebSocket Architecture** — Sub-100ms AI feedback latency

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | FastAPI (Python) |
| AI | Grok API (xAI) |
| RAG | LangChain + ChromaDB |
| Embeddings | sentence-transformers |
| Database | SQLite + SQLAlchemy |
| Realtime | Native WebSockets |

## Project Structure

```
ai-csca/
├── backend/          # FastAPI backend
│   ├── agents/       # 6 independent AI agents
│   ├── api/          # REST routers + WebSocket handlers
│   ├── config/       # Settings & environment
│   ├── core/         # DI, exceptions, logging
│   ├── database/     # SQLAlchemy models & session
│   ├── models/       # ORM models
│   ├── prompts/      # Modular AI prompts
│   ├── rag/          # Document loading, chunking, embedding
│   ├── reports/      # Report generation
│   ├── schemas/      # Pydantic schemas
│   ├── services/     # Business logic layer
│   ├── utils/        # Helpers & validators
│   └── vectorstore/  # ChromaDB integration
└── frontend/         # React + Vite frontend
    └── src/
        ├── components/ # UI, conversation, coaching, knowledge, reports
        ├── context/    # React context providers
        ├── hooks/      # Custom React hooks
        ├── layouts/    # Page layouts
        ├── pages/      # Route pages
        ├── services/   # API & WebSocket clients
        └── utils/      # Formatters & constants
```

## Quick Start

### Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # Windows
pip install -r requirements.txt
cp .env.example .env        # Fill in your keys
python -m database.init_db
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local  # Fill in backend URL
npm run dev
```

## Environment Variables

See `backend/.env.example` and `frontend/.env.example` for required variables.

## Architecture

Follows Clean Architecture with strict layer separation:
- **Presentation** — React components, pages
- **Business** — FastAPI services
- **AI** — Independent agents with isolated prompts
- **Data** — SQLAlchemy models, ChromaDB vectorstore
- **Infrastructure** — Config, logging, WebSocket manager
