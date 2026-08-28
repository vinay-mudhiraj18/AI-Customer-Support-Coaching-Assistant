# Development-of-AI-Powered-Customer-Support-Assistant-with-Live-Response-Guidance

An AI-powered real-time customer support coaching platform that analyzes live conversations, retrieves relevant knowledge, detects customer sentiment and escalation risk, and provides actionable response guidance.

---

## 1. Project Overview

**Development-of-AI-Powered-Customer-Support-Assistant-with-Live-Response-Guidance** (AI-CSCA) is a real-time Software-as-a-Service (SaaS) platform built for customer support teams. Unlike standard chatbots that talk directly to customers, this system acts as an "invisible coach" for human agents. By listening to live chat conversations via WebSockets, the system instantly evaluates the customer's state of mind, searches internal knowledge bases, and provides the human agent with real-time advice on what to say and how to say it.

---

## 2. Problem Statement

Customer support operations frequently suffer from:
* **High Average Handle Time (AHT):** Agents spend too much time searching through disconnected policies and documents.
* **Escalation Risk:** Junior agents often miss early signs of customer frustration, leading to manager escalations.
* **Inconsistent Response Quality:** Agents struggle to maintain professional empathy during difficult interactions.
* **Ineffective Training:** Training relies on static materials rather than dynamic, realistic simulations.

---

## 3. Solution

**Development-of-AI-Powered-Customer-Support-Assistant-with-Live-Response-Guidance** solves these issues by:
* **Providing Real-time AI Assistance:** Delivering sub-second coaching via a highly optimized LLM pipeline.
* **Automating Knowledge Retrieval:** Injecting relevant policies directly into the agent's view exactly when needed.
* **Detecting Sentiment & Risk:** Continuously monitoring the conversation to flag escalation risks before they boil over.
* **Generating Dynamic Responses:** Suggesting empathetic, policy-compliant replies tailored to the live context.

---

## 4. Key Features

* **Real-time AI Coaching:** Instantaneous feedback during live conversations via WebSockets.
* **Intent & Sentiment Analysis:** Live tracking of frustration levels and emotional states.
* **Escalation-risk Analysis:** Proactive warnings when a session approaches critical thresholds.
* **Suggested Responses:** Context-aware reply generation directly injected into the agent console.
* **RAG Knowledge Retrieval:** Automated semantic search across uploaded `.pdf`, `.txt`, and `.docx` files.
* **Multi-agent Architecture:** Concurrent processing via Orchestrator, Unified, Knowledge, and Simulator agents.
* **Simulator Mode:** AI-driven mock customers for risk-free agent training.
* **Performance Reports:** Post-session grading by a Summary Agent with interactive sentiment timelines.
* **Dashboard Analytics:** Aggregated KPIs including average scores and escalation rates.

---

## 5. System Architecture

```mermaid
graph LR
    User --> Frontend
    Frontend --> REST_API
    Frontend <--> WebSocket
    REST_API --> Backend
    WebSocket --> Backend
    Backend --> Orchestrator
    Orchestrator --> KnowledgeAgent
    KnowledgeAgent --> ChromaDB
    Orchestrator --> UnifiedAgent
    Orchestrator --> SimulatorAgent
    UnifiedAgent --> LLM[Grok API]
    SimulatorAgent --> LLM
    Backend --> Database[(SQLite)]
```

---

## 6. AI Architecture

The system uses an **Agent Orchestrator** to coordinate AI processing during a live WebSocket connection. To ensure ultra-low latency, the architecture heavily optimizes LLM calls. Instead of sequential requests for intent, risk, and coaching, the orchestrator invokes a single **UnifiedAgent** which returns a comprehensive, structured JSON response.

Concurrently, a local **KnowledgeAgent** performs semantic vector searches (RAG) against ChromaDB, injecting the results into the UnifiedAgent's context.

```text
Customer Message
       ↓
WebSocket
       ↓
AI Orchestrator
       ↓
Knowledge Retrieval (Local ChromaDB)
       ↓
UnifiedAgent (LLM API Call)
       ↓
Aggregated JSON Result
       ↓
Live Frontend Update
```

For the complete technical breakdown of the AI architecture, see the **[Complete Technical Documentation](DOCUMENT.md)**.

---

## 7. AI Agents

| Agent                  | Responsibility |
| ---------------------- | -------------- |
| **Unified Agent**      | Executes a single, highly-optimized LLM call to simultaneously extract intent, determine escalation risk, and generate coaching advice. |
| **Knowledge Agent**    | Performs fast, local Retrieval-Augmented Generation (RAG) vector searches against uploaded documents using ChromaDB. |
| **Simulator Agent**    | Adopts a distinct persona (e.g., "Angry Customer") to generate realistic incoming messages during training sessions. |
| **Summary Agent**      | Runs post-session to grade the entire transcript, generating performance summaries and empathy metrics. |

---

## 8. Session Modes

### Simulator Mode
Designed for agent training. The human agent interacts with the `SimulatorAgent`, which acts as a customer with a specific persona and problem. The system provides live coaching to the human while generating automated replies for the simulated customer.

### Manual Mode
Standard live operation. The agent interacts with a real customer, and the system passively monitors the conversation, providing live knowledge retrieval and response suggestions.

### Replay Mode
Designed for post-mortem review. Users can upload a historical conversation transcript to view how the AI would have coached the agent at each step.

---

## 9. RAG Knowledge Base

The system features a local Retrieval-Augmented Generation (RAG) pipeline:
* **Supported Documents:** `.pdf`, `.txt`, `.docx`.
* **Document Processing:** Extracts raw text, chunks it into 500-token blocks with a 50-token overlap.
* **Embeddings:** Generates dense vectors locally using `sentence-transformers` (`all-MiniLM-L6-v2`).
* **Vector Storage:** Persisted locally using ChromaDB.
* **Retrieval:** Uses Cosine Similarity to pull Top-K relevant snippets, injecting them into the UnifiedAgent's prompt to prevent hallucinations.

---

## 10. Technology Stack

| Layer                   | Technology        | Purpose |
| ----------------------- | ----------------- | ------- |
| **Frontend**            | React 18, Vite 5  | High-performance, component-driven user interface. |
| **Backend**             | FastAPI           | High-throughput async REST and WebSocket server. |
| **AI / LLM**            | Grok / Groq API   | Core reasoning engine via OpenAI SDK compatibility. |
| **Database**            | SQLite            | Relational data persistence via SQLAlchemy async ORM. |
| **Vector Database**     | ChromaDB          | Local vector storage for semantic RAG retrieval. |
| **Embeddings**          | sentence-transformers | `all-MiniLM-L6-v2` local embedding generation. |
| **Real-Time Communication** | FastAPI WebSockets| Duplex data streams for sub-second UI updates. |
| **Styling & Charts**    | Tailwind CSS, Recharts | Utility-first UI styling and analytical visualizations. |

---

## 11. Project Structure

```text
Development-of-AI-Powered-Customer-Support-Assistant-with-Live-Response-Guidance/
│
├── backend/
│   ├── agents/       # UnifiedAgent, KnowledgeAgent, Orchestrator
│   ├── api/          # REST endpoints and WebSockets
│   ├── models/       # SQLAlchemy models (User, Session, Message)
│   ├── rag/          # Document chunking and embeddings
│   ├── vectorstore/  # ChromaDB integration
│   ├── main.py       # FastAPI application root
│   └── ...
│
├── frontend/
│   └── src/
│       ├── components/  # React UI (Coaching, Conversation, Reports)
│       ├── context/     # Auth, Coaching, and Session contexts
│       ├── pages/       # Dashboard, Console, Knowledge Base
│       └── ...
│
├── docker-compose.yml
├── DOCUMENT.md       # Complete technical documentation
└── README.md         # This file
```

---

## 12. Application Pages

| Page                  | Route             | Purpose |
| --------------------- | ----------------- | ------- |
| **Landing**           | `/`               | Product entry point and mode selection. |
| **Login / Register**  | `/login`, `/register` | JWT-based user authentication. |
| **Dashboard**         | `/dashboard`      | Manager-level KPIs and aggregated session data. |
| **Session Config**    | `/configure`      | Form to initialize new sessions and select modes/personas. |
| **Coaching Console**  | `/console/:id`    | The active workspace combining live chat and real-time AI panels. |
| **Reports**           | `/report/:id`     | Post-mortem performance summaries and sentiment timelines. |
| **History**           | `/history`        | Archival list of all completed sessions. |
| **Knowledge Base**    | `/knowledge`      | RAG document upload and indexing interface. |

---

## 13. Prerequisites

* Python 3.11+
* Node.js 18+
* npm
* A valid Grok or Groq LLM API Key

---

## 14. Installation

### Clone Repository
```bash
git clone https://github.com/vinay-mudhiraj18/Development-of-AI-Powered-Customer-Support-Assistant-with-Live-Response-Guidance.git
cd Development-of-AI-Powered-Customer-Support-Assistant-with-Live-Response-Guidance
```

### Backend Setup
```bash
cd backend
python -m venv .venv
```
**Windows:**
```bash
.venv\Scripts\activate
```
**macOS/Linux:**
```bash
source .venv/bin/activate
```
**Install dependencies:**
```bash
pip install -r requirements.txt
cp .env.example .env
```

### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env.local
```

---

## 15. Environment Variables

### Backend (`backend/.env`)
| Variable | Required | Purpose |
| -------- | -------- | ------- |
| `GROK_API_KEY` | Yes | Authentication for LLM inference |
| `GROK_BASE_URL` | Yes | LLM endpoint URL |
| `GROK_MODEL` | Yes | Target LLM model |
| `SECRET_KEY` | Yes | Used for signing JWT tokens |

Example:
```env
GROK_API_KEY=your_api_key_here
GROK_BASE_URL=https://api.groq.com/openai/v1
GROK_MODEL=llama-3.3-70b-versatile
SECRET_KEY=change_this_to_a_secure_random_string
```

### Frontend (`frontend/.env.local`)
| Variable | Required | Purpose |
| -------- | -------- | ------- |
| `VITE_API_URL` | Yes | Target backend REST API |
| `VITE_WS_URL` | Yes | Target backend WebSocket URL |

Example:
```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_WS_URL=ws://localhost:8000/ws
```

---

## 16. Database Setup

The backend utilizes SQLite. To initialize the database schemas and tables automatically, run the included script from the `backend/` directory:
```bash
python -m database.init_db
```
This will generate `ai_csca.db` locally.

---

## 17. Running the Application

### Backend
From the `backend/` directory, start the FastAPI server:
```bash
uvicorn main:app --reload --port 8000
```

### Frontend
From the `frontend/` directory, start the Vite development server:
```bash
npm run dev
```

---

## 18. Basic User Workflow

```text
Log In to Application
       ↓
Upload Policies to Knowledge Base
       ↓
Create Simulator Session
       ↓
Start Conversation
       ↓
Customer Message Received
       ↓
Unified AI Analysis (Sub-second)
       ↓
Live Coaching Rendered on UI
       ↓
Agent Sends Response
       ↓
End Session
       ↓
AI Summary Generation
       ↓
Performance Report Displayed
```

---

## 19. Dashboard & Analytics

The `/dashboard` route visualizes the application's aggregate performance via Recharts.
* **KPIs:** Total sessions, average resolution score, average empathy, and escalation rate.
* **Charts:** Radar charts visualizing agent competencies and line charts tracking score trends over time.

---

## 20. Performance Reports

When a session concludes, the `SummaryAgent` processes the transcript to generate a detailed report viewable at `/report/:id`.
* **Overall Score:** A final graded score (0-100).
* **Sentiment Journey:** An interactive line graph tracking customer emotion across the conversation timeline.
* **Strengths & Improvements:** Explicit feedback on what the agent did well and actionable advice for future interactions.

---

## 21. Screenshots / Demo

> Screenshots and demonstration assets can be added here as the project evolves.

---

## 22. API Overview

| API Area  | Purpose |
| --------- | ------- |
| `/auth`   | JWT registration and authentication |
| `/sessions` | Session creation, listing, and closure |
| `/knowledge` | RAG document uploading and status tracking |
| `/reports` | Post-session grading and dashboard analytics |
| `ws://...` | WebSocket for real-time bidirectional coaching |

> For the complete API reference, request/response schemas, WebSocket protocol, and backend implementation details, see [`DOCUMENT.md`](DOCUMENT.md).

---

## 23. Security

* **Authentication:** Fully implemented JSON Web Token (JWT) system.
* **Authorization:** Protected API routes enforce valid Bearer tokens.
* **Data Security:** Passwords are mathematically hashed utilizing `passlib` and bcrypt before database persistence.

---

## 24. Testing

* **Framework:** `pytest` is utilized for backend testing.
* **Coverage:** Foundational structural tests are located in `backend/tests/` (e.g., `test_api.py`, `test_agents.py`, `test_rag.py`).
* **Execution:** Run tests from the `backend/` directory using the `pytest` command.

---

## 25. Current Implementation Status

| Feature                  | Status     |
| ------------------------ | ---------- |
| Real-time AI Coaching    | ✅ Implemented |
| Multi-Agent Architecture | ✅ Implemented |
| RAG Knowledge Base       | ✅ Implemented |
| Simulator Mode           | ✅ Implemented |
| Manual Mode              | ✅ Implemented |
| Dashboard & Analytics    | ✅ Implemented |
| Performance Reports      | ✅ Implemented |
| Authentication (JWT)     | ✅ Implemented |
| Automated Testing        | 🟡 Partial |
| Replay Mode              | 🟡 Partial |
| Deployment (Docker)      | ✅ Implemented |

---

## 26. Known Limitations

* **Database Constraints:** SQLite limits high-concurrency write operations.
* **WebSocket Scaling:** Active connections reside in single-instance application memory.
* **Rate Limits:** System latency and availability are bound by external LLM provider API limits.

---

## 27. Future Improvements

### Short Term
* Expand unit and integration test coverage.
* Implement aggressive caching mechanisms for identical RAG queries.

### Medium Term
* Migrate the relational database from SQLite to PostgreSQL.
* Integrate Redis as a Pub/Sub backplane to support horizontally scaling WebSockets across multiple nodes.

### Long Term
* Implement complex Role-Based Access Control (RBAC) to differentiate Agent, Manager, and Admin dashboards.

---

## 28. Documentation

## 📚 Complete Documentation

The complete technical documentation for **Development-of-AI-Powered-Customer-Support-Assistant-with-Live-Response-Guidance** is available here:

**[📖 Read DOCUMENT.md — Complete Technical Documentation](DOCUMENT.md)**

The detailed documentation covers:
* Complete system architecture
* Backend architecture
* Frontend architecture
* AI agent architecture
* Multi-agent workflow
* RAG pipeline
* Database design
* REST APIs
* WebSocket protocol
* Session lifecycle
* Dashboard and analytics
* Reporting
* Configuration
* Testing
* Deployment
* Troubleshooting
* Developer guide
* Future improvements

---

## 29. Developer Guide

A quick reference for codebase navigation:
```text
FastAPI Entry Point   → backend/main.py
API Routes            → backend/api/routers/
AI Agents             → backend/agents/
AI Prompts            → backend/prompts/
Database Models       → backend/models/
RAG Vector Store      → backend/rag/ & backend/vectorstore/
Frontend Pages        → frontend/src/pages/
UI Components         → frontend/src/components/
Frontend Services     → frontend/src/services/
```
For deep-dive development instructions and workflows (such as adding new AI Agents), consult `DOCUMENT.md`.

---

## 30. License

This project is licensed under the **MIT License**. See the `LICENSE` file for details.
