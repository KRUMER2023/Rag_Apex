<div align="center">

# 🚀 RAG Apex
### Industrial-Grade Enterprise Retrieval-Augmented Generation Platform

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![n8n](https://img.shields.io/badge/Orchestrator-n8n-FF6584?style=for-the-badge&logo=n8n&logoColor=white)](https://n8n.io/)
[![Supabase](https://img.shields.io/badge/Vector_DB-Supabase_pgvector-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Google Gemini](https://img.shields.io/badge/AI_&_Embeddings-Google_Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://aistudio.google.com/)
[![Docker](https://img.shields.io/badge/Deployment-Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

<p align="center">
  <b>Transforming organizational documents into precise, grounded, and version-aware enterprise intelligence.</b>
</p>

</div>

---

## 📌 Table of Contents

- [Overview](#-overview)
- [The Problem Statement](#-the-problem-statement)
- [System Architecture](#-system-architecture)
- [Key Features & Design Principles](#-key-features--design-principles)
- [Technology Stack](#-technology-stack)
- [Evolutionary Roadmap (V1 to V4)](#-evolutionary-roadmap-v1-to-v4)
- [V1 Architecture & Database Schema](#-v1-architecture--database-schema)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment Configuration](#environment-configuration)
  - [Database Setup (Supabase pgvector)](#database-setup-supabase-pgvector)
  - [n8n Workflow Setup](#n8n-workflow-setup)
  - [Running the Backend](#running-the-backend)
- [Workflows & Pipelines](#-workflows--pipelines)
- [Contributing & License](#-contributing--license)

---

## 📖 Overview

**RAG Apex** is an industrial-level, enterprise Retrieval-Augmented Generation (RAG) platform designed to eliminate knowledge silos in documentation-heavy industries (e.g., manufacturing, engineering, healthcare, and compliance). 

Organizations accumulate hundreds of Standard Operating Procedures (SOPs), equipment manuals, technical specifications, and safety guidelines. Traditional keyword search forces users to manually dig through hundreds of pages across ambiguous versions. **RAG Apex** delivers direct, hallucination-resistant answers grounded strictly in organizational knowledge, accompanied by exact source citations and section/page references.

---

## ⚡ The Problem Statement

```text
Without RAG Apex:
Employee ──► Search File Server ──► Open 200-page Manual ──► Ctrl+F ──► Verify SOP Version ──► Guess/Interpret

With RAG Apex:
Employee ──► Natural Language Query ──► Semantic Retrieval ──► Grounded Answer + Exact Page Citation (Active Version)
```

### Key Target Personas:
1. **👨‍💼 Administrator**: Manages the organizational knowledge base, uploads/re-indexes documents, tracks ingestion health, and configures access permissions.
2. **👨‍🔧 Employee / Knowledge Worker**: Queries the system in natural language to receive instantaneous, grounded answers with citations.
3. **👨‍💻 Autonomous System**: Ingests, parses, chunks, embeds, retrieves, reranks, answers, and monitors query latency and faithfulness.

---

## 🏛️ System Architecture

RAG Apex operates on a decoupled, modular architecture combining a **FastAPI** application backend, an **n8n** visual pipeline orchestrator, **Supabase PostgreSQL with pgvector** for persistent vector storage, and **Google Gemini** for embeddings and LLM reasoning.

```mermaid
flowchart TB
    subgraph UI ["Client Layer"]
        Admin[👨‍💼 Admin User]
        User[👨‍🔧 Employee User]
        Frontend[React / Streamlit Frontend]
    end

    subgraph BackendLayer ["Application Layer"]
        FastAPI[FastAPI Backend Server]
    end

    subgraph Orchestration ["Orchestration Engine (n8n)"]
        IngestFlow[Ingestion Workflow]
        RetrievalFlow[Retrieval Workflow]
    end

    subgraph Storage ["Data & AI Services"]
        Supabase[(Supabase pgvector)]
        GeminiEmbed[Google Gemini Embeddings<br/>gemini-embedding-001]
        GeminiLLM[Google Gemini LLM<br/>Reasoning & Synthesis]
    end

    Admin -->|Uploads PDF / Doc| Frontend
    User -->|Asks Question| Frontend
    Frontend --> FastAPI

    FastAPI -->|Trigger Ingestion| IngestFlow
    FastAPI -->|Query Vector Search| RetrievalFlow

    IngestFlow -->|Extract & Chunk| IngestFlow
    IngestFlow -->|Generate Vector| GeminiEmbed
    GeminiEmbed -->|Store Vectors & Metadata| Supabase

    RetrievalFlow -->|Embed Query| GeminiEmbed
    RetrievalFlow -->|Cosine Similarity Search| Supabase
    Supabase -->|Top-K Chunks| RetrievalFlow
    RetrievalFlow -->|Construct Grounded Prompt| GeminiLLM
    GeminiLLM -->|Answer + Citations| FastAPI
    FastAPI --> Frontend
```

---

## 🎯 Key Features & Design Principles

- 🛡️ **Zero-Hallucination Fallback**: If retrieved documents do not contain sufficient evidence, the system refuses to guess and explicitly states: *"I couldn't find sufficient information in the organization's knowledge base to answer this question."*
- 📌 **Exact Source Citations**: Every generated response links directly to its source document, chapter, section, and page number.
- 🔄 **Document Version Awareness**: Prioritizes current active versions (e.g., `SOP v3.2`) and prevents stale guidance from deprecated documents (`SOP v1.0`).
- 🧩 **Modular & Pluggable**: Every component (embedding model, vector store, reranker, LLM) can be replaced or scaled independently without rewriting the core system.
- ⚡ **Dual Pipeline Model**: Clean separation between asynchronous document ingestion and low-latency retrieval.

---

## 🛠️ Technology Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Backend API** | [FastAPI](https://fastapi.tiangolo.com/) | High-performance asynchronous Python REST API |
| **Pipeline Orchestrator** | [n8n](https://n8n.io/) | Node-based workflow automation for ETL & RAG pipelines |
| **Vector Storage** | [Supabase](https://supabase.com/) | Managed PostgreSQL with `pgvector` extension |
| **Embedding Model** | [Google Gemini](https://ai.google.dev/) | `gemini-embedding-001` (768 dimensions, Cosine similarity) |
| **Large Language Model** | [Google Gemini](https://ai.google.dev/) | Gemini 3.1 / 3.5 for grounded text generation |
| **Frontend** | React / Streamlit | Modern interactive web interface for Chat & Admin |
| **Containerization** | Docker & Docker Compose | Containerized local & production deployments |

---

## 🗺️ Evolutionary Roadmap (V1 to V4)

RAG Apex is engineered across four progressive stages, where each version represents a fully working, production-improving milestone:

```text
V1: Basic RAG ──► V2: Reliable RAG ──► V3: Enterprise RAG ──► V4: Industrial RAG
```

```
V1
│── Single PDF document ingestion
│── Basic text extraction & fixed-size chunking
│── Vector similarity search (Supabase pgvector)
│── Single-turn QA with Google Gemini
└── FastAPI + n8n + Supabase base architecture
        │
        ▼
V2
│── Multi-document ingestion & document management (CRUD)
│── Chunk overlap & metadata tagging (filename, document_id)
│── Source citations (document title, page reference)
│── Session-based conversational context (follow-up queries)
└── Docker Compose multi-service setup
        │
        ▼
V3
│── Role-Based Access Control (Admin vs. Employee)
│── Document version awareness & active lifecycle management
│── Hybrid Search (Vector similarity + Full-text keyword search)
│── Reranking & Access-controlled retrieval filtering
│── Persistent conversation history in database
└── Strict hallucination guardrails
        │
        ▼
V4
│── Semantic chunking & structure detection (tables, headers)
│── Conversational query transformation & query rewriting
│── Full RAG Evaluation suite (Faithfulness, Recall, Precision, Latency)
│── End-to-end observability & distributed latency tracing
│── User feedback loop (👍 / 👎 evaluation telemetry)
└── High-availability, horizontally scalable industrial deployment
```

---

## 🗄️ V1 Architecture & Database Schema

In Version 1, RAG Apex focuses on proving the core ingestion-retrieval loop with structured PostgreSQL + `pgvector` tables.

### 1. `documents` Table
Tracks uploaded files and processing state:
```sql
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    filename TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending', -- pending, processing, completed, failed
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 2. `document_chunks` Table
Stores extracted content chunks along with 768-dimensional vector embeddings:
```sql
-- Enable the vector extension
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE document_chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    chunk_index INTEGER NOT NULL,
    content TEXT NOT NULL,
    embedding VECTOR(768)
);

-- Cosine similarity index for high-speed retrieval
CREATE INDEX ON document_chunks USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);
```

---

## 📂 Project Structure

```text
Rag_Apex/
├── backend/                  # FastAPI Application source code
│   ├── app/
│   │   ├── api/              # Endpoints for chat, documents, health
│   │   ├── core/             # Configuration and environment settings
│   │   ├── models/           # Pydantic schemas & database models
│   │   └── services/         # n8n webhook triggers & Supabase client
│   └── requirements.txt      # Python dependencies
├── docs/                     # Architectural documentation & project plans
│   ├── 1. RagApex Doc.md     # Core project requirements and problem statement
│   ├── 2. Versions.md        # Detailed V1-V4 roadmap specification
│   ├── 3. RagApex V1 Plan.md # Technical implementation plan for V1
│   └── 4. RagApex V2 Plan.md # Planning document for V2
├── frontend/                 # React or Streamlit user interface
├── workflows/                # Exported n8n visual automation workflows
│   └── RagApex V1/
│       ├── Rag Apex V1 Ingestion Pipeline.json
│       ├── Rag Apex V1 Retrieval Pipeline.json
│       └── Rag Apex V1 Chunk Retrieval Tool.json
├── .env.example              # Environment variable template
├── .gitignore                # Git ignore configuration
├── Project_Structure.md      # Directory layout reference
└── README.md                 # Main repository documentation
```

---

## 🚀 Getting Started

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** (for frontend)
- **Docker & Docker Compose** (optional, recommended)
- **Supabase Account** with a PostgreSQL database
- **Google AI Studio API Key** (Gemini)

### Environment Configuration
Copy the template and configure your secrets:
```bash
cp .env.example .env
```

Fill in your API credentials:
```ini
GEMINI_API_KEY=your_gemini_api_key_here
SUPABASE_PROJECT_URL=https://your-project-id.supabase.co
SUPABASE_PROJECT_SECRET_KEY=your_supabase_service_role_key
BACKEND_HOST=0.0.0.0
BACKEND_PORT=8000
N8N_INGESTION_WEBHOOK_URL=http://localhost:5678/webhook/ingest
N8N_RETRIEVAL_WEBHOOK_URL=http://localhost:5678/webhook/retrieve
```

### Database Setup (Supabase pgvector)
1. Open your **Supabase Dashboard** -> **SQL Editor**.
2. Run the SQL schema script provided in [V1 Architecture & Database Schema](#-v1-architecture--database-schema).
3. Verify that `vector` extension is enabled and the `documents` and `document_chunks` tables are created.

### n8n Workflow Setup
1. Launch your local or cloud n8n instance:
   ```bash
   npx n8n
   ```
2. Navigate to **Workflows** -> **Import from File**.
3. Import the workflows from the [`workflows/RagApex V1/`](file:///e:/GIT/Rag_Apex/workflows/RagApex%20V1) folder:
   - `Rag Apex V1 Ingestion Pipeline.json`
   - `Rag Apex V1 Retrieval Pipeline.json`
   - `Rag Apex V1 Chunk Retrieval Tool.json`
4. Configure credentials in n8n for **Supabase** and **Google Gemini AI**.
5. Activate the workflows.

### Running the Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Interactive API docs will be available at: `http://localhost:8000/docs`.

---

## 🔄 Workflows & Pipelines

### 1. Ingestion Pipeline (`workflows/RagApex V1/Rag Apex V1 Ingestion Pipeline.json`)
- Receives uploaded PDF binary via FastAPI webhook.
- Extracts raw text and cleans whitespace/unwanted symbols.
- Chunks text into fixed-size segments.
- Generates 768-dimensional embeddings via Google Gemini.
- Stores chunks and vectors in Supabase PostgreSQL (`document_chunks`).

### 2. Retrieval Pipeline (`workflows/RagApex V1/Rag Apex V1 Retrieval Pipeline.json`)
- Receives user query from FastAPI.
- Converts query into a vector embedding.
- Executes cosine similarity search against `document_chunks`.
- Packages top-K relevant chunks into a structured prompt.
- Calls Google Gemini to generate a factual response with source citations.

---

## 📄 License & Contribution

Distributed under the MIT License. Contributions, issues, and feature requests are welcome!
