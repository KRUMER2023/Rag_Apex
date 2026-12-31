# Rag_Apex — Local-First Multi-Modal RAG

A local-first, multi-modal Retrieval-Augmented Generation (RAG) system for ingesting complex PDFs (text, tables, and images/diagrams) and chatting with them using grounded citations, rendered tables, and extracted visual references.

---

## Project Goal

Build a self-contained, local-first RAG application where:
- Users can upload PDFs and track ingestion status in real time.
- Text, structured tables, and embedded images/diagrams are extracted, stored locally, and indexed for semantic retrieval.
- Users can chat across all documents (or filter to specific documents) with streaming responses, persistent session history, and clickable source citations showing exact text snippets, HTML tables, and extracted images.
- All stateful data (PostgreSQL, Qdrant vectors, uploaded PDFs, extracted images) stays inside the project directory with zero reliance on external cloud databases.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React (Vite + TypeScript), Tailwind CSS, Shadcn UI |
| **Backend** | Python FastAPI (async API, background ingestion orchestration, SSE streaming) |
| **Parsing / Extraction** | Unstructured.io (`partition_pdf` with `hi_res` strategy, table & image extraction) |
| **Embeddings & LLM** | Google Gemini (`gemini-embedding-2` / `text-embedding-004`, `gemini-3.5-flash-lite` or Gemini multimodal models) |
| **Vector Store** | Qdrant (local Docker container) |
| **Metadata & Chat DB** | PostgreSQL (local Docker container, accessed via SQLAlchemy async + `asyncpg`) |
| **Pipeline Orchestration** | Modular Python-native pipeline integrated into FastAPI (`BackgroundTasks` / `asyncio`, upgradable to Celery) |

---

## Target Project Structure

```text
Rag_Apex/
├── docker-setup/               # Isolated Docker infrastructure
│   ├── docker-compose.yml      # PostgreSQL + Qdrant services
│   ├── .env                    # Container-only env vars (DB user/pass/ports)
│   └── volumes/                # Local bind-mounted DB storage (gitignored)
│       ├── postgres/
│       └── qdrant/
├── data/                       # Local document & media storage (gitignored)
│   ├── uploads/                # Raw uploaded PDFs
│   └── extracted_images/       # Extracted images scoped per document (<doc_id>/)
├── backend/
│   ├── .env                    # App env vars (GEMINI_API_KEY, DATABASE_URL, QDRANT_URL)
│   ├── pyproject.toml
│   └── app/
│       ├── main.py             # FastAPI entrypoint, CORS, static media serving
│       ├── core/               # Settings, async DB engine, Qdrant client
│       ├── models/             # SQLAlchemy models (Document, ChatSession, ChatMessage)
│       ├── schemas/            # Pydantic request/response models
│       ├── services/
│       │   ├── ingestion.py    # Unstructured parsing -> chunking -> AI summary -> Qdrant
│       │   ├── retrieval.py    # Query embedding -> Qdrant search -> citation assembly
│       │   └── chat.py         # History loading -> multimodal prompt -> streaming SSE
│       └── api/                # Routers: /documents, /chat, /sessions, /media
└── frontend/                   # React + Vite + Tailwind + Shadcn UI
    ├── src/
    │   ├── components/         # Sidebar, ChatWindow, SourceViewer, UploadModal
    │   ├── hooks/              # SSE streaming chat, ingestion status polling
    │   └── lib/                # Typed API client
    └── package.json
```

---

## Architecture & Multi-Modal Strategy

### 1. Ingestion Pipeline (`services/ingestion.py`)
1. **Upload & Track:** FastAPI saves the uploaded PDF to `data/uploads/` and creates a `Document` record in PostgreSQL with status `pending` → `processing`.
2. **Partitioning:** `unstructured.partition.pdf.partition_pdf` runs with `strategy="hi_res"`, `infer_table_structure=True`, and `extract_image_block_types=["Image"]`, writing extracted images to `data/extracted_images/<doc_id>/`.
3. **Title-Based Chunking:** `chunk_by_title` groups elements into coherent semantic chunks (`max_characters=3000`, `new_after_n_chars=2400`, `combine_text_under_n_chars=500`).
4. **AI-Enhanced Searchable Summaries:**
   - Pure text chunks are embedded directly.
   - Chunks containing **tables** (HTML) or **images** (local paths) are sent to Gemini multimodal to generate a rich, searchable text description covering key facts, numbers, visual patterns, and potential user questions.
   - That searchable description is embedded into Qdrant, while the **original raw text, table HTML, and local image paths** are preserved in the Qdrant payload.
5. **Vector Upsert:** Chunks are embedded and upserted into Qdrant with top-level filterable metadata (`doc_id`, `filename`, `page_numbers`, `chunk_index`) plus `original_content`. PostgreSQL status is updated to `ready`.

### 2. Retrieval & Generation (`services/retrieval.py` & `services/chat.py`)
1. **Search:** User query is embedded with Gemini and matched against Qdrant (with optional `doc_id` filtering).
2. **Context Assembly:** Retrieved chunks unpack `original_content`—supplying the LLM with exact raw text, HTML tables, and base64-encoded local images (`image_to_url`).
3. **Memory & Streaming:** Recent messages from PostgreSQL (`chat_messages`) provide conversation context. Gemini streams the grounded response over Server-Sent Events (SSE), and the final answer + structured `sources` (JSONB) are persisted to PostgreSQL.

---

## Infrastructure & Environment Strategy

- **Dedicated `docker-setup/` folder:** Keeps container orchestration (`docker-compose.yml`) and container credentials (`docker-setup/.env`) cleanly separated from application secrets (`backend/.env`).
- **Local Bind Mounts (No Hidden System Volumes):** Both PostgreSQL and Qdrant mount directly to `./volumes/postgres` and `./volumes/qdrant` inside `docker-setup/` so Docker does not store data elsewhere on the host machine.
- **Running Docker Services:**
  ```bash
  cd docker-setup
  docker compose up -d
  ```
  *(Or from the repo root: `docker compose -f docker-setup/docker-compose.yml --env-file docker-setup/.env up -d`)*
- **Credential Alignment:** Keep `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, and `POSTGRES_PORT` in `docker-setup/.env` aligned with `DATABASE_URL` in `backend/.env`.

---

## Implementation Roadmap

### Phase 1: Local Infrastructure & Scaffolding
- Create `docker-setup/docker-compose.yml` and `docker-setup/.env.example` for PostgreSQL (`postgres:16-alpine`) and Qdrant (`qdrant/qdrant:latest`) with `./volumes/` bind mounts.
- Update `.gitignore` for `docker-setup/volumes/`, `data/`, `.env` files, and build artifacts.
- Initialize FastAPI backend (`backend/`) and React + Vite + Tailwind + Shadcn UI frontend (`frontend/`).

### Phase 2: Database & Vector Store Setup
- Configure SQLAlchemy async + `asyncpg` + Alembic migrations for:
  - `documents` (`id`, `filename`, `file_path`, `status`, `error_message`, `page_count`, `created_at`)
  - `chat_sessions` (`id`, `title`, `created_at`, `updated_at`)
  - `chat_messages` (`id`, `session_id`, `role`, `content`, `sources` JSONB, `created_at`)
- Initialize Qdrant collection on backend startup (`Cosine` distance, matching Gemini embedding dimensions).

### Phase 3: Multi-Modal Ingestion Pipeline
Port and harden the prototype pipeline from `test/test_p/multi_modal_rag(gemini+qdrant).ipynb`:
- Fix image detection to check `element.metadata.image_path` (instead of `image_base64` when saving images to disk).
- Scope extracted image directories per `doc_id` (`data/extracted_images/<doc_id>/`) to prevent filename collisions across PDFs.
- Replace embedded Qdrant (`force_recreate=True`) with persistent Qdrant server `add_documents(...)` and `doc_id`-based filtering/deletion.
- Run ingestion asynchronously via FastAPI `BackgroundTasks` with rate-limited concurrency (`asyncio.Semaphore`) for Gemini summary calls.

### Phase 4: RAG Retrieval & Streaming Chat API
- Implement `/documents` endpoints (upload, list/status, delete from Postgres + Qdrant + disk).
- Implement `/sessions` endpoints (create, list, rename, delete, fetch history).
- Implement `/chat` endpoint with SSE streaming and structured source citations.
- Serve extracted images securely via a `/media/{doc_id}/{filename}` route.

### Phase 5: Frontend UI (React + Shadcn)
- **Sidebar:** Chat session management + document filter checkboxes.
- **Upload & Status Drawer:** Drag-and-drop PDF upload with live ingestion status badges.
- **Chat Workspace:** Streaming Markdown responses with table rendering and clickable inline citations (`[1]`, `[2]`).
- **Source Citation Panel:** Displays exact retrieved text, rendered HTML tables, page numbers, and extracted images.

### Phase 6: Polish & Verification
- Tune chunking parameters and retrieval `k` / score thresholds.
- Add end-to-end tests for ingestion, retrieval, table/diagram QA, and unanswerable-question handling.
