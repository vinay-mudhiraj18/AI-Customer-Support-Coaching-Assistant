# Development of AI-Powered Customer Support Assistant with Live Response Guidance
**Official Technical Documentation**

---

## 1. Project Overview

### Problem Statement
Customer service agents frequently struggle with high average handle times (AHT), navigating complex knowledge bases during live interactions, and maintaining appropriate empathy when dealing with frustrated customers. Traditional training cannot provide live, context-aware assistance during an active chat.

### Solution
AI-CSCA is a real-time, AI-powered SaaS platform that listens to live text-based conversations between a customer and a support agent. It provides instantaneous, on-screen coaching by analyzing customer intent, calculating escalation risks, retrieving relevant documentation, and dynamically drafting empathetic responses.

### Objectives
- Reduce Average Handle Time (AHT) and improve First-Contact Resolution (FCR).
- Provide live sentiment and escalation risk tracking.
- Deliver automated context retrieval (RAG) so agents don't have to search manually.
- Generate comprehensive post-session coaching reports.

### Major Features
- **Real-Time WebSocket Coaching:** Sub-100ms UI updates.
- **Multi-Agent Pipeline:** 6 specialized AI models functioning collaboratively.
- **RAG Knowledge Base:** Upload documents (PDF, TXT, DOCX) for automated semantic retrieval.
- **Analytics Dashboard:** Session history, aggregate scoring, and trend tracking.

### Supported Modes
1. **Simulator Mode:** For agent training. The human agent interacts with an AI-driven `SimulatorAgent` that adopts a specific persona and problem.
2. **Manual Mode:** Standard operation. The human agent pastes or receives real customer messages, and the AI coaches them live.
3. **Replay Mode:** For post-mortem analysis. Upload a past conversation transcript to see how the AI would have analyzed and coached it.

---

## 2. System Architecture

```mermaid
graph TD
    Client[Frontend UI - React/Vite]
    
    subapi[REST APIs]
    subws[WebSocket Connection]
    
    Backend[FastAPI Backend]
    
    Orchestrator[Multi-Agent Orchestrator]
    
    subagents((Individual Agents))
    Intent[Intent Agent]
    Escal[Escalation Agent]
    Know[Knowledge Agent]
    Coach[Coaching Agent]
    Sim[Simulator Agent]
    Sum[Summary Agent]
    
    DB[(SQLite / SQLAlchemy)]
    VDB[(ChromaDB)]
    LLM[Grok / Groq LLM API]
    
    Client -->|HTTP GET/POST| subapi
    Client <-->|ws:// messages| subws
    
    subapi --> Backend
    subws --> Backend
    
    Backend --> DB
    Backend --> Orchestrator
    
    Orchestrator --> subagents
    subagents --> Intent
    subagents --> Escal
    subagents --> Know
    subagents --> Coach
    subagents --> Sim
    subagents --> Sum
    
    Know --> VDB
    subagents --> LLM
```

---

## 3. Complete Technology Stack

| Component | Technology | Version |
| :--- | :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS | React 18, Vite 5, Tailwind 3.4 |
| **Backend** | FastAPI (Python) | 0.111 |
| **Database** | SQLite + SQLAlchemy (Async) | 2.0.30 |
| **Vector Database** | ChromaDB | 0.5.0 |
| **Embeddings** | sentence-transformers (`all-MiniLM-L6-v2`) | 3.0 |
| **LLM Provider** | Grok / Groq (OpenAI SDK Compatible) | - |
| **ORM** | SQLAlchemy | 2.0.30 |
| **Authentication** | *(Not Implemented - See Future Improvements)* | - |
| **File Processing** | LangChain Document Loaders | 0.2 |
| **Charts** | Recharts | 2.12 |
| **Deployment** | Uvicorn, Python `venv`, npm | Uvicorn 0.29 |

---

## 4. Project Folder Structure

```text
ai-csca/
├── backend/
│   ├── main.py                     (FastAPI app entry point & startup events)
│   ├── agents/                     (AI Logic)
│   │   ├── orchestrator.py         (Coordinates agent execution)
│   │   ├── intent_sentiment_agent.py
│   │   ├── escalation_agent.py
│   │   ├── knowledge_agent.py
│   │   ├── coaching_agent.py
│   │   ├── simulator_agent.py
│   │   └── summary_agent.py
│   ├── api/
│   │   ├── routers/                (REST routes: knowledge, messages, reports, sessions)
│   │   └── websocket/              (coaching_ws.py, connection_manager.py)
│   ├── config/                     
│   │   └── settings.py             (Env var parsing)
│   ├── core/                       (Dependencies, exceptions, logging)
│   ├── database/                   (SQLAlchemy engine, base, init_db.py)
│   ├── models/                     (ORM models: session, message, report, knowledge_file)
│   ├── prompts/                    (LLM system prompts per agent)
│   ├── rag/                        (chunker.py, document_loader.py, embedder.py, retriever.py)
│   ├── reports/                    (report_generator.py for charting formats)
│   ├── schemas/                    (Pydantic schemas for requests/responses)
│   ├── services/                   (Business logic: grok_client.py, session_service.py, etc.)
│   ├── utils/                      (Helpers, validators)
│   └── vectorstore/                (chroma_store.py and chroma_data/ directory)
└── frontend/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx / main.jsx      (React roots)
        ├── components/
        │   ├── coaching/           (Live AI panels: IntentCard, SuggestedResponse, etc.)
        │   ├── console/            (Console layout wrappers)
        │   ├── conversation/       (MessageBubble, MessageInput)
        │   ├── knowledge/          (KnowledgeCard, UploadModal)
        │   ├── reports/            (ScoreCard, SentimentChart, SummaryCard)
        │   └── ui/                 (Generic generic elements: Badge, Button, Modal)
        ├── context/                (SessionContext, CoachingContext)
        ├── hooks/                  (useCoaching, useSession, useWebSocket)
        ├── layouts/                (ConsoleLayout, MainLayout)
        ├── pages/                  (Dashboard, CoachingConsole, ReportPage, SessionConfig, etc.)
        ├── services/               (api.js, reportService.js, sessionService.js)
        └── utils/                  (constants.js, formatters.js)
```

---

## 5. Backend Architecture

- **`main.py`**: Initializes FastAPI, loads environment variables, registers API routers, and sets up startup/shutdown events (like initializing ChromaDB).
- **API Routers (`api/routers`)**: Defines REST endpoints handling CRUD for sessions, reports, and document uploads.
- **Services (`services/`)**: The Business Logic layer. Separates database transactions from the HTTP layer. `session_service.py` manages session state; `grok_client.py` handles API calls and retries to the LLM.
- **Database (`database/`)**: Manages the async SQLAlchemy engine (`session.py`) and table creation (`init_db.py`).
- **Schemas (`schemas/`)**: Strict Pydantic models (e.g., `agent_schema.py`) validating API payloads and structuring LLM JSON outputs.
- **Models (`models/`)**: SQLAlchemy classes mapped to SQLite tables.
- **Dependencies (`core/dependencies.py`)**: Yields the database session to the routers.
- **WebSockets (`api/websocket`)**: Maintains active connections and routes live chat messages into the `AgentOrchestrator`.
- **Reports (`reports/`)**: Transformers mapping `SummaryOutput` to Recharts-friendly JSON structures.
- **Utilities (`utils/`)**: Text parsers and timezone helpers.

---

## 6. Frontend Architecture

- **Pages**: Top-level views containing routing logic (`SessionConfig`, `CoachingConsole`, `Dashboard`, `ReportPage`).
- **Components**: Isolated, reusable UI widgets. Divided by feature (`coaching`, `conversation`, `reports`, `knowledge`).
- **Contexts**: React Context API (`CoachingContext`, `SessionContext`) holds global state (like active session ID and live AI feedback) preventing prop-drilling.
- **Hooks**: Custom logic. `useWebSocket.js` handles connection lifecycle, reconnections, and parses incoming JSON frames.
- **Services**: Axios API wrappers for abstracting HTTP calls (`sessionService.js`).
- **Utilities**: Date formatters, string capitalizers.

**State Flow**: 
User types a message -> Sent via `useWebSocket` -> Received by backend `coaching_ws` -> Orchestrator runs -> Websocket pushes JSON payload -> `useWebSocket` updates `CoachingContext` -> Components (e.g., `SuggestedResponse.jsx`) re-render instantly.

---

## 7. Multi-Agent Workflow

```mermaid
sequenceDiagram
    participant User as Human Agent
    participant WS as WebSocket Handler
    participant Orch as Orchestrator
    participant Intent as Intent Agent
    participant Escalation as Escalation Agent
    participant RAG as Knowledge Agent
    participant DB as Vector/SQL DB
    participant Coach as Coaching Agent

    User->>WS: Send Customer Message
    WS->>Orch: Process Message
    
    par Phase 1 (Parallel)
        Orch->>Intent: Analyze Intent & Sentiment
        Orch->>Escalation: Assess Risk
        Orch->>RAG: Retrieve & Synthesize
        RAG->>DB: Query ChromaDB
    end
    
    Intent-->>Orch: Intent & Emotion
    Escalation-->>Orch: Risk Score
    RAG-->>Orch: Knowledge Snippets
    
    opt Phase 2 (Sequential)
        Orch->>Coach: Generate Coaching Advice
        note right of Coach: Requires Intent & Knowledge
        Coach-->>Orch: Suggested Response & Tone Score
    end
    
    Orch->>WS: Aggregate Agent Outputs (JSON)
    WS->>User: Update UI Panels Live
    Orch->>DB: Save Message & Analysis Snapshot
```

---

## 8. Explain Every AI Agent

### 1. Intent & Sentiment Agent
- **Purpose**: Detects the customer's goal and emotional state.
- **Inputs**: Current message, recent conversation history.
- **Outputs**: `intent`, `emotion`, `frustration_level` (0-10), `sentiment_score` (-1 to 1).
- **Prompt Strategy**: System prompt strictly defining valid emotion tags and scoring bounds.
- **Execution**: Runs in Phase 1 (Parallel).

### 2. Escalation Agent
- **Purpose**: Identifies if a conversation is going off the rails and requires manager intervention.
- **Inputs**: Conversation history, message count.
- **Outputs**: `escalation_risk` (0.0 to 1.0), `recommended_action`.
- **Prompt Strategy**: Pattern matches against common escalation triggers (legal threats, repeated frustration).
- **Execution**: Runs in Phase 1 (Parallel).

### 3. Knowledge Agent
- **Purpose**: Finds the answer in the company docs.
- **Inputs**: Current message, topic.
- **Outputs**: Synthesized text, retrieved source filenames.
- **Execution**: Runs local vector search, then passes chunks to LLM for summarization. Phase 1 (Parallel).

### 4. Coaching Agent
- **Purpose**: The direct assistant to the human agent. Provides what to say and how to say it.
- **Inputs**: Conversation history, Intent output, Knowledge output.
- **Outputs**: `suggested_response`, `tone_score`, `communication_tips`.
- **Prompt Strategy**: Instructed to maintain professional empathy and explicitly utilize provided knowledge chunks.
- **Execution**: Runs in Phase 2 (Sequential).

### 5. Simulator Agent
- **Purpose**: Acts as the customer for training purposes.
- **Inputs**: Persona, Topic, previous human agent response.
- **Outputs**: Customer `message`, `is_resolved` boolean.
- **Execution**: Triggered only in Simulator Mode.

### 6. Summary Agent
- **Purpose**: Analyzes the whole conversation post-mortem for grading.
- **Inputs**: Complete transcript, all per-message analysis snapshots.
- **Outputs**: `overall_score`, `session_summary`, `coaching_recommendations`.
- **Execution**: Triggered only when Session is closed.

---

## 9. RAG Pipeline

- **Document Upload**: Users upload via `/api/routers/knowledge.py`.
- **Supported Formats**: `.txt`, `.pdf`, `.docx`.
- **Parsing & Chunking (`document_loader.py`, `chunker.py`)**: Text is extracted and split into 500-token chunks with a 50-token overlap to maintain semantic continuity.
- **Embedding (`embedder.py`)**: Uses local `sentence-transformers` (`all-MiniLM-L6-v2`) to convert text to vectors.
- **Vector Storage (`chroma_store.py`)**: Stored locally in SQLite/ChromaDB.
- **Retriever (`retriever.py`)**: Uses cosine similarity to fetch the top-K chunks.
- **LLM Injection**: Retrieved text is appended to the system prompt of the `KnowledgeAgent` to ground the AI response and prevent hallucinations.

---

## 10. Database Design

| Table | Primary Key | Fields (Selected) | Relationships |
| :--- | :--- | :--- | :--- |
| `sessions` | `id` (UUID) | `mode`, `status`, `title`, `topic`, `metadata_json` | Has Many `messages`, Has One `report` |
| `messages` | `id` (UUID) | `session_id` (FK), `role`, `content`, `analysis_json` | Belongs To `session` |
| `reports` | `id` (UUID) | `session_id` (FK), `overall_score`, `summary`, `intent_timeline_json` | Belongs To `session` |
| `knowledge_files`| `id` (UUID) | `filename`, `file_type`, `status`, `chunk_count` | N/A (Tracks RAG uploads) |

---

## 11. API Documentation

| Method | Endpoint | Description | Request Payload | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/sessions` | Create new session | `{mode: "manual", topic: "billing"}` | `SessionResponse` |
| `GET`  | `/sessions` | List sessions | Query params: `limit`, `offset` | `SessionListResponse` |
| `POST` | `/sessions/{id}/close` | End session | N/A | `SessionResponse` |
| `POST` | `/reports/{id}/generate`| Trigger SummaryAgent | N/A | `ReportModel` |
| `GET`  | `/reports/analytics` | Fetch Dashboard KPI | N/A | Aggregated JSON |
| `POST` | `/knowledge/upload` | Upload RAG File | `multipart/form-data` | `KnowledgeFileModel` |

---

## 12. WebSocket Documentation

- **Connection**: `ws://localhost:8000/ws/coaching/{session_id}`
- **Payloads**: Uses JSON format.
  - *Incoming*: `{"role": "customer", "content": "I need help", "request_simulator": false}`
  - *Outgoing*: `{"session_id": "...", "intent_analysis": {...}, "coaching": {...}}`
- **Events**: Handled natively in React via `useWebSocket`. Reconnects automatically on drop.
- **Error Handling**: Backend catches `WebSocketDisconnect` gracefully. Malformed JSON returns an error frame.

---

## 13. Session Modes

- **Simulator Mode**: Human Agent sends message -> `SimulatorAgent` generates customer response -> Orchestrator runs coaching pipeline -> UI updates.
- **Manual Mode**: Real customer message pasted -> Orchestrator runs pipeline -> Human agent reads advice -> Human agent responds.
- **Replay Mode**: Historical JSON transcript uploaded -> Messages played sequentially -> Orchestrator runs pipeline on each message to demonstrate missed coaching opportunities.

---

## 14. Dashboard

Located at `/`. Aggregates all SQLite `reports`.
- **KPIs**: Total Sessions, Average Resolution Score, Average Empathy Score, Escalation Rate.
- **Charts**: Recharts line graph showing `score_trend` over time.
- **Analytics**: Intent distribution showing the most common customer issues.

---

## 15. Performance Reports

Located at `/report/{session_id}`.
- **Resolution Score**: Graded 0-100 by the `SummaryAgent`.
- **Tone Score**: Aggregated from the `CoachingAgent`'s live feedback.
- **Sentiment Journey**: Line chart mapping message index to sentiment (-1.0 to 1.0).
- **Escalation Summary**: Displays if a threshold was breached.
- **Knowledge Usage**: Lists the exact files the AI referenced during the chat.

---

## 16. Project Workflow

```text
User opens Application
         ↓
Selects "New Session" (Chooses Manual/Simulator)
         ↓
Live Conversation UI Loads
         ↓
Messages Sent over WebSocket
         ↓
AI Processing (Orchestrator + Agents)
         ↓
Live Coaching Rendered (Intent, Suggestions)
         ↓
User Clicks "End Session"
         ↓
SummaryAgent Generates Report
         ↓
User redirected to Performance Report
         ↓
Stats aggregated on Dashboard
```

---

## 17. Mapping to Infosys Requirements

| Infosys Requirement | Implemented Component | Status | Notes |
| :--- | :--- | :--- | :--- |
| Real-Time Live Coaching | WebSocket + `CoachingAgent` | ✅ Completed | Sub-second latency |
| Multi-Agent Architecture | `AgentOrchestrator` + 6 Agents | ✅ Completed | Parallel pipeline |
| Vector Knowledge Base | ChromaDB + `retriever.py` | ✅ Completed | PDF/TXT/DOCX supported |
| Performance Reporting | `SummaryAgent` + `ReportPage.jsx` | ✅ Completed | Detailed scoring |
| User Authentication | `JWT Auth Middleware` | ❌ Not Implemented | See Future Improvements |
| Role-based Dashboards | `Dashboard.jsx` | 🟡 Partial | Global dashboard exists, but no user scoping |

---

## 18. Future Improvements

1. **Authentication & Authorization**: Implement JWT-based login (OAuth2) with roles (Agent vs. Manager).
2. **Redis Integration**: Use Redis Pub/Sub for WebSockets to allow the backend to scale horizontally across multiple workers.
3. **Database Migration**: Move from SQLite to PostgreSQL for production concurrency.
4. **Caching**: Cache RAG embeddings and LLM responses for frequently asked identical questions.
5. **CI/CD & Docker**: Containerize the frontend and backend using `docker-compose` for 1-click deployments.

---

## 19. Detailed Frontend Pages & User Experience

This section provides a comprehensive breakdown of the frontend React pages, their look, functionality, and features.

### 1. Landing Page (`/`)
- **Look & Feel:** A premium, dark-mode aesthetic (deep slate/black background `#0E0F13`) accented with vibrant purple (`#A855F7`). Features a large, centered hero section with dynamic typography.
- **Functionality:** The entry point to the application. It pitches the core value of real-time coaching and provides immediate access to start a session.
- **Features:** 
  - Responsive hero banner with a clear Call to Action (CTA).
  - Three distinct mode selection cards (Simulator, Manual, Replay) that route directly to the configuration page with the chosen mode pre-selected.

### 2. Dashboard (`/dashboard`)
- **Look & Feel:** An analytical, data-rich view using dark glassmorphism. Uses Recharts to render vivid, colorful charts (teal, purple, copper) against a dark grid.
- **Functionality:** The manager's high-level view. It aggregates performance metrics across all coaching sessions to track agent improvement and common issues.
- **Features:**
  - **Top KPI Cards:** Displays Average Overall Score, Total Sessions, Escalation Rate, and Average Duration.
  - **Radar Chart:** Visualizes Average Competency Scores (Resolution, Communication, Empathy, Professionalism).
  - **Bar Chart (Horizontal):** Shows the distribution of Common Intents Handled (e.g., Billing, Technical Support).
  - **Line Chart:** Tracks the Overall Score Trend over time.
  - **Loading State:** Features sleek skeleton loaders for smooth UX during data fetching.

### 3. Session Configuration (`/configure`)
- **Look & Feel:** A clean, focused form layout on a dark background. Uses rounded inputs and stylized, selectable buttons that glow purple when active.
- **Functionality:** Allows the user (agent or manager) to set up the parameters for a new session before entering the live coaching console.
- **Features:**
  - **Mode Picker:** Toggle between Simulator, Manual, and Replay.
  - **Simulator Options:** Dropdowns for Support Topic, Difficulty Level, and a visually engaging grid of Customer Personas (complete with emojis and descriptions).
  - **Replay Options:** A drag-and-drop file upload zone for transcript files (.json, .csv, .txt, .pdf, .docx) with real-time parsing and validation.
  - **Dynamic Validation:** The "Start Session" button remains disabled until all required fields for the chosen mode are valid.

### 4. Coaching Console (`/console/:sessionId`)
- **Look & Feel:** The core workspace. A dense, two-panel layout optimized for live, fast-paced monitoring. The top bar contains real-time stat trackers. The left panel is the conversational feed, and the right is the AI Coaching sidebar.
- **Functionality:** The live interface where agents receive sub-second AI assistance, intent tracking, and RAG-powered knowledge during an active chat.
- **Features:**
  - **Live Session Stats Bar:** Displays Current Intent, color-coded Sentiment, Message Count, and a live Duration timer.
  - **Simulator Controls:** If in Simulator mode, agents can change the scenario, force a "Send Customer Reply", or "Restart Simulation".
  - **Conversation Panel:** Renders customer and agent chat bubbles. Handles text input for manual mode or auto-play fast-forwarding for replay mode.
  - **Coach Panel (Right Sidebar):** 
    - **Intent Analysis:** Frustration level (0-10) and detected emotions.
    - **Knowledge Base Results:** Relevant snippets and policies retrieved via RAG.
    - **Suggested Response:** AI-generated, empathetic replies that the agent can read or inject.
    - **Escalation Warnings:** Visual alerts if the risk level spikes.
  - **Replay Controls:** A floating bottom widget with play/pause, next/prev, speed toggle (1x/2x), and progress counter for reviewing past sessions step-by-step.

### 5. Report Page (`/report/:sessionId`)
- **Look & Feel:** A stark contrast to the rest of the app. It uses a **light theme** (slate-50 background, white cards, dark slate text) to resemble a professional, printable document or executive summary. Uses emerald greens, ambers, and reds for clear scoring feedback.
- **Functionality:** The post-mortem analysis of a completed session. Provides a deep dive into how the agent performed and what they can improve.
- **Features:**
  - **Overall Performance Card:** A large circular progress indicator showing the final score out of 100.
  - **Customer Sentiment Journey:** A detailed LineChart tracking sentiment score over the conversation turns, highlighting when frustration peaked and when recovery began.
  - **Agent Performance Summary:** Explicitly lists Strengths (green checks) and Areas for Improvement (amber warnings).
  - **Personalized Coaching:** Specific, actionable recommendations showing Observation, Why it matters, and a Suggested approach/example.
  - **Conversation Highlights:** Excerpts key turns where escalation risk peaked, showing the exact exchange and the AI's evaluation.
  - **Export:** "Download Report" button to export the JSON payload.

### 6. History Page (`/history`)
- **Look & Feel:** A straightforward, list-based view with a dark theme. Each row represents a past session with subtle hover effects.
- **Functionality:** Allows users to view, manage, and resume past or active sessions.
- **Features:**
  - **Session List:** Displays title, mode, date/time, topic, and status (e.g., Active).
  - **Actions:** Quick links to "Resume" active sessions, "View Report" for completed ones, and "Delete" capabilities.

### 7. Knowledge Base (`/knowledge`)
- **Look & Feel:** A dark-themed data table layout with a prominent modal for uploads. Status chips use distinct colors (teal for Indexed, amber for Indexing, copper for Error).
- **Functionality:** Manages the documents used by the Vector RAG system (ChromaDB) for the Knowledge Agent.
- **Features:**
  - **Document List:** Table showing Filename, Chunk count, Date Added, and indexing Status.
  - **Upload Modal:** A drag-and-drop zone for uploading .pdf, .txt, and .docx files (up to 20MB). Features a real-time upload and indexing progress bar.
  - **Empty State:** A guided prompt to upload the first document if the list is empty.

---

## 20. Screenshots Section

*(Placeholders for project submission)*

![Landing Page](#)
![Session Config](#)
![Simulator Mode](#)
![Manual Mode](#)
![Replay Mode](#)
![Dashboard Overview](#)
![Performance Reports](#)

---

## 21. README & Setup Improvements

### Requirements
- Python 3.11+
- Node.js 18+
- Grok or Groq API Key

### Installation & Setup

**1. Backend**
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # Windows
pip install -r requirements.txt
cp .env.example .env        # Add LLM API Keys here
python -m database.init_db  # Create SQLite tables
uvicorn main:app --reload --port 8000
```

**2. Frontend**
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

### Environment Variables
**Backend (`backend/.env`)**
```env
GROK_API_KEY=your_key_here
GROK_BASE_URL=https://api.groq.com/openai/v1
GROK_MODEL=llama-3.3-70b-versatile
```

**Frontend (`frontend/.env.local`)**
```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_WS_URL=ws://localhost:8000/ws
```
