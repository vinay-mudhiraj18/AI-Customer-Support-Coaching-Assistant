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
| AI | Grok API (xAI) / Groq API |
| RAG | LangChain + ChromaDB |
| Embeddings | sentence-transformers |
| Database | SQLite + SQLAlchemy |
| Realtime | Native WebSockets |

## Project Structure

```text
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

## Requirements

- Python 3.11+
- Node.js 18+
- Grok or Groq API Key

## Quick Start

### Backend

1. Navigate to the backend directory and set up the virtual environment:
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # Windows (Use `source .venv/bin/activate` on Mac/Linux)
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Set up environment variables. Copy `.env.example` to `.env` and fill in your keys:
```bash
cp .env.example .env
```
Example `.env`:
```env
GROK_API_KEY=your_key_here
GROK_BASE_URL=https://api.groq.com/openai/v1
GROK_MODEL=llama-3.3-70b-versatile
```

4. Initialize the database and run the server:
```bash
python -m database.init_db
uvicorn main:app --reload --port 8000
```

### Frontend

1. Navigate to the frontend directory and install dependencies:
```bash
cd frontend
npm install
```

2. Set up environment variables. Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Example `.env.local`:
```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_WS_URL=ws://localhost:8000/ws
```

3. Start the development server:
```bash
npm run dev
```

## Architecture

Follows Clean Architecture with strict layer separation:
- **Presentation** — React components, pages
- **Business** — FastAPI services
- **AI** — Independent agents with isolated prompts
- **Data** — SQLAlchemy models, ChromaDB vectorstore
- **Infrastructure** — Config, logging, WebSocket manager
