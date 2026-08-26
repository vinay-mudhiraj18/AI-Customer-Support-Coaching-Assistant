# AI Customer Support Coaching Assistant (AI-CSCA)

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-blue.svg)
![React 18](https://img.shields.io/badge/React-18-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100%2B-green.svg)

An enterprise-grade AI-powered coaching assistant that helps customer support agents during live text conversations. Built as a production-ready SaaS platform, the system analyzes customer interactions in real-time, providing agents with actionable insights, suggested responses, and dynamic coaching.

---

## 🚀 Key Features

- **Real-time AI Coaching** — Delivers live updates on intent, sentiment, tone, and suggested responses.
- **Unified Agent Architecture** — Employs a robust unified AI agent for comprehensive coaching, complemented by specialized orchestrator, simulator, knowledge, and summary agents.
- **Secure Authentication** — JWT-based user authentication system with complete login and registration flows.
- **RAG Knowledge Base** — Supports uploading PDFs, TXTs, and DOCX files to generate retrieval-augmented responses.
- **Dynamic Session Modes** — Choose between Simulator, Manual, and Replay modes for flexible training and execution.
- **Post-Session Analytics** — Generates full coaching reports with detailed charts and interactive timelines.
- **Sub-100ms Latency** — Built on a high-performance WebSocket architecture ensuring instantaneous AI feedback.

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React, Vite, Tailwind CSS |
| **Backend** | FastAPI (Python) |
| **AI Models** | Grok API (xAI) / Groq API |
| **RAG System** | LangChain, ChromaDB |
| **Embeddings** | sentence-transformers |
| **Database** | SQLite, SQLAlchemy |
| **Realtime** | Native WebSockets |

## 📁 Project Structure

```text
ai-csca/
├── backend/          # FastAPI Backend
│   ├── agents/       # AI agents (Orchestrator, Unified, Simulator, etc.)
│   ├── api/          # REST routers (Auth, Sessions, Knowledge) & WebSockets
│   ├── core/         # Security, JWT authentication, DI, logging
│   ├── database/     # SQLAlchemy models & DB sessions
│   ├── models/       # ORM models (User, Session, Message, etc.)
│   ├── prompts/      # Modular AI prompts for unified architecture
│   ├── rag/          # Document loading, chunking, and embeddings
│   ├── reports/      # Post-session report generation
│   └── vectorstore/  # ChromaDB integration
└── frontend/         # React Frontend
    └── src/
        ├── components/ # Reusable UI, conversation panels, coaching cards
        ├── context/    # React contexts (AuthContext, SessionContext, etc.)
        ├── pages/      # Application pages (Dashboard, Login, Coaching, Reports)
        └── services/   # API and WebSocket clients
```

## 📋 Requirements

- **Python**: 3.11+
- **Node.js**: 18+
- **API Key**: Grok or Groq API Key

## 🏁 Quick Start

### 1. Backend Setup

Navigate to the backend directory and set up the virtual environment:
```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Mac/Linux:
source .venv/bin/activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Set up environment variables. Copy `.env.example` to `.env` and fill in your keys:
```bash
cp .env.example .env
```
*Example `.env`:*
```env
GROK_API_KEY=your_key_here
GROK_BASE_URL=https://api.groq.com/openai/v1
GROK_MODEL=llama-3.3-70b-versatile
```

Initialize the database and start the FastAPI server:
```bash
python -m database.init_db
uvicorn main:app --reload --port 8000
```

### 2. Frontend Setup

Open a new terminal, navigate to the frontend directory, and install dependencies:
```bash
cd frontend
npm install
```

Set up environment variables. Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
*Example `.env.local`:*
```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_WS_URL=ws://localhost:8000/ws
```

Start the Vite development server:
```bash
npm run dev
```

## 🏗️ Architecture

This project strictly follows **Clean Architecture** principles to ensure maintainability and scalability:

- **Presentation Layer** — React components, contexts, and interactive pages.
- **Business Layer** — FastAPI REST controllers, WebSocket managers, and domain services.
- **AI Layer** — Unified and specialized AI agents with isolated, modular prompts.
- **Data Layer** — SQLAlchemy ORM for relational data and ChromaDB for vector storage.
- **Infrastructure Layer** — Authentication (JWT), configuration, logging, and security.

---
*Built for modern customer support coaching and excellence.*
