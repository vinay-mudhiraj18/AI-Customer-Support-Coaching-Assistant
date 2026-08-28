# AI-CSCA: AI-Powered Customer Support Assistant with Live Response Guidance
**Official Technical Documentation**

---

## 1. Document Information
- **Project Name:** AI-CSCA (AI-Powered Customer Support Assistant)
- **Document Title:** Enterprise Technical Documentation & Architecture Guide
- **Documentation Purpose:** Provide a comprehensive, code-accurate technical specification of the implemented system for developers, architects, and reviewers.
- **Current Project Status:** Implemented / Alpha
- **Repository Structure:** Monorepo containing a Python/FastAPI backend and a React/Vite frontend.

---

## 2. Executive Summary
AI-CSCA is a real-time, AI-driven SaaS platform designed to assist customer support agents during live text-based interactions. The system solves the dual problems of slow knowledge retrieval and inconsistent agent empathy by actively "listening" to conversations via WebSockets and providing immediate, on-screen coaching. 

Rather than a simple chatbot, AI-CSCA acts as an invisible supervisor—retrieving company policies via a local RAG vector database, assessing customer frustration, calculating escalation risks, and generating empathetic suggested responses. The architecture prioritizes sub-second latency by consolidating AI analysis into a specialized `UnifiedAgent`.

---

## 3. Problem Statement
Customer support operations face several critical challenges:
- **High Average Handle Time (AHT):** Agents spend excessive time manually searching disjointed knowledge bases while the customer waits.
- **Escalation Risk:** Junior agents may fail to recognize escalating frustration early enough to prevent negative outcomes.
- **Inconsistent Quality:** Maintaining professional empathy during highly volatile interactions is difficult.
- **Ineffective Training:** Traditional mock-chats lack dynamic realism and immediate data-driven feedback.

---

## 4. Project Objectives

### Implemented Objectives
- **Real-time Conversation Analysis:** Live tracking of customer intent and sentiment via WebSockets.
- **Automated Knowledge Retrieval:** Semantic RAG integration directly injected into the AI's context.
- **Dynamic Coaching Generation:** Suggested responses customized to current tone and retrieved policies.
- **Authentication:** Secure JWT-based registration and login system.
- **Training Simulation:** Full LLM-driven "Simulator" persona for agent practice.
- **Performance Analytics:** Comprehensive post-session reporting and grading.

### Future Objectives
- **Role-Based Access Control (RBAC):** Differentiating 'Agent' vs 'Manager' dashboard views.
- **Horizontal Scaling:** Migrating from SQLite to PostgreSQL and implementing Redis Pub/Sub for WebSockets.

---

## 5. Key Features
- **Real-Time Coaching Console:** A dual-pane interface showing the chat alongside live AI metrics (intent, sentiment, suggested replies, escalation warnings).
- **Multi-Mode Sessions:** Supports Manual (live text), Simulator (AI customer), and Replay (historical transcript) modes.
- **RAG Knowledge Base:** File upload interface supporting `.txt`, `.pdf`, and `.docx`. Files are chunked and embedded locally using ChromaDB.
- **Unified AI Pipeline:** A highly optimized LLM call that extracts structured JSON containing sentiment, intent, risk, and coaching advice simultaneously.
- **JWT Authentication:** Complete user registration, login, and token validation flow.
- **Post-Session Reports:** Automatic grading by a `SummaryAgent` that renders interactive timeline charts of customer sentiment.

---

## 6. User Roles / Actors
- **Customer Support Agent (Implemented):** Logs in, configures sessions, interacts with customers (or simulator), and receives coaching.
- **Customer (Simulated/External):** The entity generating incoming messages. Simulated by the `SimulatorAgent` during training mode.
- **System Administrator (Conceptual):** Future role for managing global knowledge bases and agent metrics.

---

## 7. System Architecture

```mermaid
graph TD
    Client[React/Vite Frontend]
    
    subapi["REST APIs (Auth, Sessions, RAG)"]
    subws[WebSocket Connection]
    
    Backend[FastAPI Backend]
    DB[(SQLite/SQLAlchemy)]
    VDB[(ChromaDB)]
    LLM[Grok / Groq API]
    
    Orch[Agent Orchestrator]
    
    Client -->|HTTP / JSON| subapi
    Client <-->|ws:// Real-time| subws
    
    subapi --> Backend
    subws --> Backend
    
    Backend --> DB
    Backend --> Orch
    
    Orch -->|1. Vector Search| Know[Knowledge Agent]
    Know --> VDB
    
    Orch -->|2. Concurrent LLM Calls| AI_Agents
    
    subgraph AI_Agents[AI Processing]
        Unified[Unified Agent<br>Intent + Escalation + Coaching]
        Sim[Simulator Agent]
    end
    
    AI_Agents --> LLM
```

---

## 8. Technology Stack

| Layer | Technology | Version | Purpose |
| ----- | ---------- | ------- | ------- |
| **Frontend UI** | React | 18 | Component-based UI rendering |
| **Frontend Build**| Vite | 5 | Fast development server and bundler |
| **Styling** | Tailwind CSS | 3.4 | Utility-first CSS styling |
| **Charts** | Recharts | 2.12 | Post-session analytics visualization |
| **Backend API** | FastAPI | 0.111 | High-performance async Python web framework |
| **Database** | SQLite + SQLAlchemy | 2.0.30 | Relational data persistence and ORM |
| **Vector DB** | ChromaDB | 0.5.0 | Local vector database for semantic search |
| **Embeddings** | sentence-transformers | 3.0 | Generates vectors (`all-MiniLM-L6-v2`) |
| **LLM Provider** | Grok / Groq (xAI) | - | Core reasoning engine via OpenAI SDK compatibility |
| **WebSockets** | FastAPI WebSockets | - | Real-time duplex communication |

---

## 9. Complete Repository Structure

```text
ai-csca/
├── backend/
│   ├── agents/          # Core AI logic (UnifiedAgent, KnowledgeAgent, Orchestrator)
│   ├── api/             # REST Routers and WebSocket handlers
│   ├── config/          # Environment variable loading (settings.py)
│   ├── core/            # Security (JWT), exceptions, logging
│   ├── database/        # DB engine, session factory, initialization
│   ├── models/          # SQLAlchemy ORM definitions
│   ├── prompts/         # System instructions for LLM
│   ├── rag/             # Loaders, chunkers, and embedders for knowledge docs
│   ├── reports/         # Transformation logic for Recharts
│   ├── schemas/         # Pydantic validation (Request/Response models)
│   ├── services/        # Business logic separating DB from HTTP layer
│   ├── tests/           # Automated test suites
│   ├── utils/           # Helper functions
│   ├── vectorstore/     # ChromaDB wrapper integration
│   ├── requirements.txt # Python dependencies
│   └── main.py          # FastAPI application entry point
├── frontend/
│   ├── public/          # Static assets
│   ├── src/
│   │   ├── components/  # Isolated UI elements (coaching cards, chat bubbles, UI primitives)
│   │   ├── context/     # React state (AuthContext, SessionContext, CoachingContext)
│   │   ├── hooks/       # Custom React hooks (useWebSocket.js)
│   │   ├── layouts/     # Page layout wrappers (ConsoleLayout)
│   │   ├── pages/       # High-level route views (Dashboard, CoachingConsole)
│   │   ├── services/    # Axios HTTP API wrappers
│   │   ├── utils/       # Formatters and constants
│   │   ├── App.jsx      # Router configuration
│   │   └── main.jsx     # React DOM entry point
│   ├── package.json     # Node dependencies
│   └── vite.config.js   # Vite configuration
├── docker-compose.yml   # Deployment configuration
└── README.md            # Quick-start guide
```

---

## 10. Backend Architecture

### Application Entry Point
`backend/main.py` bootstraps the FastAPI application. It configures CORS, registers all routers, sets up global exception handlers, and uses FastAPI's `lifespan` event to initialize the database and connect to ChromaDB upon startup.

### API Layer
Located in `backend/api/routers/`. Validates incoming payloads using Pydantic schemas and passes them to Services.
- `auth.py`: JWT Registration/Login.
- `sessions.py`: CRUD for coaching sessions.
- `messages.py`: Historical message retrieval.
- `knowledge.py`: RAG document uploads.
- `reports.py`: Dashboard analytics and generation.

### Services
Located in `backend/services/`. Encapsulates business logic. Examples include `session_service.py` for managing session state and `grok_client.py` for executing resilient HTTP calls to the LLM API.

### Models & Schemas
- `models/`: SQLAlchemy classes mapped to SQLite tables.
- `schemas/`: Pydantic models ensuring strict type safety for APIs and structuring LLM JSON outputs (e.g., `UnifiedCoachingOutput`).

---

## 11. Frontend Architecture

The React application uses Vite for compilation.
- **Routing:** Handled by `react-router-dom` in `App.jsx`.
- **State Management:** Avoids Redux in favor of React Context (`AuthContext`, `SessionContext`, `CoachingContext`) combined with custom hooks (`useWebSocket`) to manage real-time streams globally without prop-drilling.
- **API Communication:** Abstracted into `services/` using Axios with request interceptors to automatically attach JWT Bearer tokens.

---

## 12. Frontend Pages and User Experience

| Route | Page Component | Purpose & Implementation |
| ----- | -------------- | ------------------------ |
| `/` | `LandingPage.jsx` | Marketing entry point with hero section and CTA. |
| `/login` | `LoginPage.jsx` | User authentication via JWT. |
| `/register` | `RegisterPage.jsx` | Account creation. |
| `/dashboard` | `Dashboard.jsx` | Aggregated analytics, Recharts KPIs, and recent sessions. |
| `/configure` | `SessionConfig.jsx` | Form to create a new session (selects Mode, Persona, Topic). |
| `/console/:id` | `CoachingConsole.jsx` | The core workspace. Two-panel layout with real-time chat (left) and AI coaching cards (right). |
| `/knowledge` | `KnowledgeBasePage.jsx` | Upload modal and status table for RAG documents. |
| `/report/:id` | `ReportPage.jsx` | Post-mortem analytics showing overall score and sentiment timelines. |
| `/history` | `HistoryPage.jsx` | List of past coaching sessions. |

---

## 13. AI Architecture

The system utilizes an OpenAI-compatible SDK pointing to Grok/Groq. 
To minimize latency during real-time chat, the architecture uses a **Unified Prompting Strategy**. Instead of chaining multiple LLM calls (which causes UI delays), the system requests a single structured JSON response from the LLM containing intent, escalation risk, and coaching advice all at once.

- **LLM Client:** `services/grok_client.py` handles parsing `response_format={"type": "json_object"}`.
- **Context Management:** `AgentOrchestrator` formats the last 10 messages of the conversation to prevent token overflow.

---

## 14. AI Agents

### 1. UnifiedAgent
- **Purpose:** Performs intent analysis, risk assessment, and response generation in one pass.
- **Input:** Conversation history, latest customer message, RAG snippets.
- **Output:** `UnifiedCoachingOutput` (JSON with sentiment, risk score, suggested text, tone).
- **Execution Stage:** WebSocket pipeline (Phase 2).

### 2. KnowledgeAgent
- **Purpose:** Vector search wrapper.
- **Input:** Customer message string.
- **Output:** Synthesized context snippets from ChromaDB.
- **Execution Stage:** WebSocket pipeline (Phase 1).

### 3. SimulatorAgent
- **Purpose:** Acts as a realistic customer for training.
- **Input:** Topic, persona, conversation history.
- **Output:** The next customer message text.
- **Execution Stage:** Runs concurrently with UnifiedAgent in Simulator Mode.

### 4. SummaryAgent
- **Purpose:** Post-mortem grading.
- **Input:** Entire session transcript.
- **Output:** `ReportModel` (Overall score, empathy ratings, recommendations).
- **Execution Stage:** Triggered via REST API upon session closure.

---

## 15. Multi-Agent Workflow

```mermaid
sequenceDiagram
    participant UI as React UI
    participant WS as WebSocket (FastAPI)
    participant Orch as AgentOrchestrator
    participant RAG as KnowledgeAgent
    participant Unified as UnifiedAgent
    participant Sim as SimulatorAgent

    UI->>WS: Send Message Payload
    WS->>Orch: Process Turn
    
    Orch->>RAG: Retrieve Local Context
    RAG-->>Orch: Context Snippets (Fast)
    
    par Concurrent LLM Calls
        Orch->>Unified: Analyze & Coach
        opt Simulator Mode
            Orch->>Sim: Generate Customer Reply
        end
    end
    
    Unified-->>Orch: Structured JSON Output
    Sim-->>Orch: Customer Text
    
    Orch->>Orch: Map UnifiedOutput to Legacy Schemas
    Orch->>WS: Aggregate JSON Frame
    WS->>UI: Update Context (Sub-second Render)
```

---

## 16. RAG / Knowledge Base Architecture

1. **Document Upload:** `/knowledge/upload` accepts `.pdf`, `.txt`, `.docx`.
2. **Document Loading:** `rag/document_loader.py` extracts raw text based on file extension.
3. **Chunking:** `rag/chunker.py` splits text into 500-token blocks with 50-token overlap to preserve semantic context across boundaries.
4. **Embedding:** `rag/embedder.py` uses local `sentence-transformers` (`all-MiniLM-L6-v2`) to convert text to dense vectors.
5. **Storage:** `vectorstore/chroma_store.py` persists vectors locally in `backend/chroma_data/`.
6. **Retrieval:** `KnowledgeAgent` queries ChromaDB for the Top-K (default: 3) most similar chunks to the customer's message.
7. **Injection:** Snippets are appended to the system prompt of the `UnifiedAgent`.

---

## 17. Database Architecture

**Stack:** SQLite with asynchronous SQLAlchemy (`asyncpg`/`aiosqlite`).

```mermaid
erDiagram
    UserModel ||--o{ SessionModel : owns
    SessionModel ||--o{ MessageModel : contains
    SessionModel ||--|| ReportModel : generates
    KnowledgeFileModel
```

- **UserModel:** `id`, `email`, `hashed_password`, `full_name`.
- **SessionModel:** `id`, `user_id`, `mode` (manual/simulator), `status`, `topic`.
- **MessageModel:** `id`, `session_id`, `role` (customer/agent), `content`, `analysis_json`.
- **ReportModel:** `id`, `session_id`, `overall_score`, `summary`, `intent_timeline_json`.
- **KnowledgeFileModel:** `id`, `filename`, `status`, `chunk_count`.

---

## 18. API Documentation

| Method | Endpoint | Purpose | Request | Response |
| ------ | -------- | ------- | ------- | -------- |
| `POST` | `/api/v1/auth/register` | Create user | `UserCreate` | JWT Token |
| `POST` | `/api/v1/auth/login` | Authenticate | `OAuth2PasswordRequest`| JWT Token |
| `POST` | `/api/v1/sessions/` | New session | `{mode, topic, persona}`| `SessionResponse` |
| `GET`  | `/api/v1/sessions/` | List sessions | `limit, offset` | `List[SessionResponse]` |
| `POST` | `/api/v1/sessions/{id}/close`| End session | - | `SessionResponse` |
| `POST` | `/api/v1/reports/{id}/generate`| Grade session | - | `ReportModel` |
| `POST` | `/api/v1/knowledge/upload` | Add RAG doc | `multipart/form-data` | `KnowledgeFile` |

---

## 19. WebSocket Documentation

- **URL:** `ws://<host>/ws/coaching/{session_id}`
- **Lifecycle:** Initiated by `useWebSocket.js` upon entering the Coaching Console. 
- **Incoming Message (from UI):** 
  ```json
  {
    "role": "agent",
    "content": "How can I help you today?",
    "request_simulator": true,
    "persona": "Angry Customer",
    "topic": "Billing"
  }
  ```
- **Outgoing Message (from Server):**
  ```json
  {
    "session_id": "uuid",
    "intent_analysis": {"intent": "Refund Request", "frustration_level": 8, ...},
    "coaching": {"suggested_response": "I understand...", "tone_score": 9},
    "escalation": {"escalation_risk": 0.8},
    "simulator_message": {"content": "I want my money back!"}
  }
  ```

---

## 20. Session Modes

- **Simulator Mode:** Training mode. The human agent types a message -> Server generates coaching + `SimulatorAgent` generates the fake customer's reply concurrently.
- **Manual Mode:** Standard operation. The agent pastes external customer messages into the console. The system analyzes the text and provides coaching.
- **Replay Mode:** Uploads a historical JSON transcript to view what the AI *would* have suggested at each step of a past interaction.

---

## 21. Authentication and Security

- **Implementation:** Fully implemented JWT (JSON Web Token) authentication flow via FastAPI Security utilities.
- **Endpoints:** `/api/v1/auth/login` and `/register`.
- **Password Handling:** Bcrypt hashing via `passlib`.
- **CORS:** Configurable via environment variables to restrict frontend access.
- **Dependencies:** Protected API routes require the `get_current_user` dependency to validate the Bearer token.

---

## 22. Error Handling and Logging

- **Logging:** Global implementation using `loguru`. Captures application state, pipeline execution times, and payload errors.
- **Exceptions:** Custom HTTP exception handlers in `core/exceptions.py`.
- **WebSockets:** Backend catches `WebSocketDisconnect` cleanly. Malformed JSON results in an error frame sent back to the client without dropping the connection.

---

## 23. Environment Configuration

### Backend (`backend/.env`)
| Variable | Required | Purpose |
| -------- | -------- | ------- |
| `GROK_API_KEY` | Yes | API key for LLM execution |
| `GROK_BASE_URL` | Yes | LLM host (e.g., `https://api.groq.com/openai/v1`) |
| `GROK_MODEL` | Yes | Specific model name (e.g., `llama-3.3-70b-versatile`) |
| `SECRET_KEY` | Yes | JWT signing key |

### Frontend (`frontend/.env.local`)
| Variable | Required | Purpose |
| -------- | -------- | ------- |
| `VITE_API_URL` | Yes | REST base (e.g., `http://localhost:8000/api/v1`) |
| `VITE_WS_URL` | Yes | WS base (e.g., `ws://localhost:8000/ws`) |

---

## 24. Installation and Setup

### Prerequisites
- Python 3.11+
- Node.js 18+

### Backend Setup
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate | Mac/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env # Configure API Keys and SECRET_KEY
python -m database.init_db # Creates SQLite tables
uvicorn main:app --reload --port 8000
```

### Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env.local # Configure VITE_ URLs
npm run dev
```

---

## 25. Application Workflow

```text
User Logs In
        ↓
Navigates to Dashboard -> Selects "New Session"
        ↓
Selects Mode (e.g., Simulator) -> Clicks Start
        ↓
WebSocket Connection Established
        ↓
User sends greeting message
        ↓
Orchestrator invokes UnifiedAgent + SimulatorAgent
        ↓
React State updates with AI JSON -> UI Renders Coaching & Customer Reply
        ↓
Conversation continues
        ↓
User clicks "End Session"
        ↓
SummaryAgent processes transcript -> Generates Report
        ↓
User redirected to Performance Report Page
```

---

## 26. Detailed User Journey
1. **Authentication:** User registers an account and logs in.
2. **Dashboard:** User views aggregate statistics (AHT, average score).
3. **Knowledge Base:** User uploads a `.pdf` of the latest refund policy. The system chunks and indexes it locally.
4. **Session Config:** User starts a "Simulator" session, picking the "Angry Customer" persona.
5. **Live Console:** As the user chats with the AI customer, the RAG pipeline automatically retrieves the refund policy and the UnifiedAgent suggests empathetic responses compliant with the policy.
6. **Reporting:** Upon ending, the user reviews a timeline chart showing exactly where the customer's sentiment improved.

---

## 27. Dashboard and Analytics
- **Route:** `/dashboard`
- **Data Source:** Fetches aggregations from `/api/v1/reports/analytics`.
- **Metrics:** Total Sessions, Average Overall Score, Escalation Rate.
- **Charts:** Utilizes Recharts to render Radar charts (competency spread) and Line charts (score trends over time). Data is aggregated server-side via SQLAlchemy group-by queries.

---

## 28. Reporting System
Upon session closure, the `/reports/{id}/generate` endpoint is hit.
The `SummaryAgent` reads all `MessageModels` tied to the session and generates a structured `ReportModel`. The frontend `/report/:id` page visualizes this data, explicitly highlighting a **Sentiment Timeline** and actionable "Strengths & Weaknesses".

---

## 29. Performance Considerations
- **Unified Prompting:** Merging Intent, Escalation, and Coaching into a single LLM call fundamentally solves the latency issue of serial LLM requests.
- **Local RAG:** Embedding generation and vector search run entirely locally (CPU-bound) using `sentence-transformers` and ChromaDB, avoiding network latency to external embedding APIs.
- **Async I/O:** Entire FastAPI backend uses `async/await`, including database transactions (`aiosqlite`), maximizing concurrent throughput.

---

## 30. Testing
- **Framework:** `pytest`
- **Location:** `backend/tests/`
- **Coverage:** Contains structural files (`test_api.py`, `test_agents.py`, `test_rag.py`). *(Note: Implementations may require expansion for full coverage).*

---

## 31. Deployment
- **Docker:** A `docker-compose.yml` file is located at the project root for containerized deployment of both the frontend (Node/Nginx) and backend (Uvicorn).
- **Environment:** Designed for 12-factor app deployment via environment variables.

---

## 32. Git/GitHub Project Structure
- Standard monorepo approach.
- `.gitignore` properly excludes `.env`, `__pycache__`, Node modules, ChromaDB data (`chroma_data/`), and SQLite binary files.

---

## 33. Current Implementation Status

| Feature | Status | Notes |
| ------- | ------ | ----- |
| JWT Authentication | Implemented | fully functional `/auth` routes |
| Live WebSocket AI | Implemented | Sub-second latency via UnifiedAgent |
| RAG Vector DB | Implemented | ChromaDB and Local Embeddings active |
| Dashboard / Reports | Implemented | Complete visual charting |
| Simulator Mode | Implemented | Fully functional mock-training |
| Replay Mode | Partial | UI exists, file parsing requires specific formatting |

---

## 34. Known Limitations
- **Scaling SQLite:** SQLite limits horizontal scalability. Database locks may occur under heavy concurrent load.
- **WebSocket State:** WebSockets are currently bound to application memory. Multi-container deployments require a Pub/Sub layer (e.g., Redis).
- **LLM Rate Limits:** System is dependent on Grok/Groq API rate limits.

---

## 35. Future Improvements

### Short-Term
- Improve test coverage in `backend/tests/`.
- Add caching for frequent RAG queries.

### Medium-Term
- Migrate SQLite to PostgreSQL via Alembic.
- Implement Redis as a WebSocket connection manager backplane.

### Long-Term
- Add Manager vs. Agent RBAC (Role-Based Access Control) to the Dashboard.

---

## 36. Troubleshooting
- **Frontend WebSocket Drops:** Ensure `VITE_WS_URL` correctly matches the backend port and uses `ws://` not `http://`.
- **Database Locked:** Delete `ai_csca.db` and re-run `python -m database.init_db` if schema crashes occur during local development.
- **ChromaDB Errors:** Delete the `backend/chroma_data/` folder to hard-reset the vector database index if corruption occurs.

---

## 37. Developer Guide
- **Adding an API:** Create a new router in `backend/api/routers/`, add Pydantic schemas in `schemas/`, and register it in `main.py`.
- **Modifying Prompts:** All system instructions are centralized in `backend/prompts/`. Adjust `unified_prompt.py` to change coaching behavior.
- **Adding Frontend Pages:** Create the component in `frontend/src/pages/` and add the route in `App.jsx`.

---

## 38. Adding a New AI Agent
1. **Define Schema:** Add input/output structures to `schemas/agent_schema.py`.
2. **Create Prompt:** Add instructions to `prompts/`.
3. **Implement Logic:** Create `backend/agents/new_agent.py` injecting the Grok client.
4. **Orchestrate:** Instantiate and await the agent inside `AgentOrchestrator.process_customer_message()`.
5. **Update WS:** Map output to `WebSocketOutgoing` and handle it in React's `useWebSocket.js`.

---

## 39. Adding a New Knowledge Document
1. User uploads file to `/api/v1/knowledge/upload`.
2. `document_loader.py` reads bytes based on extension.
3. `chunker.py` creates overlapping segments.
4. `embedder.py` generates local dense vectors.
5. `chroma_store.py` saves vectors to SQLite/Chroma collection.
6. Future queries instantly use Cosine Similarity to retrieve chunks.

---

## 40. Data Flow
### System Global Data Flow
```mermaid
graph LR
    User((User)) -->|Input| React
    React -->|WS| FastAPI
    FastAPI -->|Extract| ChromaDB
    FastAPI -->|Prompt| LLM[LLM API]
    LLM -->|JSON| FastAPI
    FastAPI -->|WS| React
    React -->|Render| User
```

---

## 41. Sequence Diagrams
*(Refer to Section 15 for the comprehensive Multi-Agent Sequence Diagram).*

---

## 42. API + Component Mapping

| Frontend Component | Backend API | Purpose |
| ------------------ | ----------- | ------- |
| `LoginPage.jsx` | `/auth/login` | Authenticate user |
| `SessionConfig.jsx`| `/sessions/` | Create DB session entry |
| `CoachingConsole.jsx`| `ws://.../coaching` | Live bidirectional data |
| `KnowledgeBasePage`| `/knowledge/upload` | RAG ingestion |
| `Dashboard.jsx` | `/reports/analytics` | Fetch KPIs |
| `ReportPage.jsx` | `/reports/{id}/generate`| Trigger Post-mortem Summary |

---

## 43. Glossary
- **AHT (Average Handle Time):** Time an agent spends resolving an issue.
- **FCR (First-Contact Resolution):** Solving the issue on the first try.
- **RAG (Retrieval-Augmented Generation):** Giving the LLM relevant company documents so it doesn't hallucinate.
- **Orchestrator:** The backend Python class managing AI timing and concurrency.
- **UnifiedAgent:** A performance-optimized prompt mapping multiple tasks to one API call.

---

## 44. FAQ
- **Why use WebSockets instead of REST?** REST requires polling which causes unacceptable UI latency for live chat. WebSockets push AI suggestions instantly.
- **Why use ChromaDB locally?** To ensure privacy and eliminate network overhead when searching embeddings.
- **Where are user passwords stored?** Secured with bcrypt in the `UserModel` SQLite table.

---

## 45. Conclusion
AI-CSCA represents a production-ready baseline for modern, AI-augmented customer support. By utilizing a highly decoupled React/FastAPI architecture, local RAG implementation, and a latency-optimized Unified AI agent pipeline, it provides an immediate, scalable foundation for enterprise coaching deployments.
