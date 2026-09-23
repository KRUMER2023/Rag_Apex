# RAG Apex --- V1 Complete Documentation

> **Version:** V1 --- Basic RAG System\
> **Status:** Completed and validated\
> **Primary orchestration:** n8n\
> **Vector database:** Supabase PostgreSQL + pgvector\
> **Embedding model:** Google `gemini-embedding-001`\
> **Embedding dimension:** 768\
> **Similarity:** Cosine similarity\
> **LLM:** Google Gemini (`gemini-3.1-flash-lite`)\
> **V1 interface:** n8n Chat Trigger / n8n Form\
> **Backend/frontend:** Deferred to V2

------------------------------------------------------------------------

## 1. Overview

**RAG Apex** is a document-question-answering system designed to
retrieve relevant information from uploaded documents and use that
information to produce grounded answers.

V1 intentionally implements the **minimum working RAG architecture**.
The objective is not to build the final enterprise system yet, but to
prove that the complete pipeline works from document ingestion through
retrieval and answer generation.

The V1 system has two major workflows:

1.  **Ingestion Pipeline** --- converts an uploaded PDF into chunks and
    embeddings and stores them in Supabase.
2.  **Retrieval Pipeline** --- accepts a user question, decides whether
    document retrieval is required, retrieves relevant chunks, and uses
    them to answer the question.

V1 was validated with a real uploaded document and real document-related
questions.

------------------------------------------------------------------------

# 2. V1 Goal

The goal of V1 is:

> **Build the minimum end-to-end RAG system and verify that the complete
> ingestion → retrieval → answering pipeline works.**

The guiding principle is:

> **Build the simplest working system first, validate it, then add
> complexity one version at a time.**

V1 is therefore deliberately limited. Features such as authentication,
persistent chat history, advanced metadata, hybrid retrieval, reranking,
citations, FastAPI, and React are deferred to later versions.

------------------------------------------------------------------------

# 3. V1 Scope

## 3.1 Document / Admin Side

V1 supports:

-   Uploading a document through an n8n Form.
-   PDF documents only.
-   Triggering the ingestion workflow.
-   Extracting document text.
-   Cleaning extracted text.
-   Splitting text into fixed-size chunks.
-   Generating embeddings.
-   Storing chunks and embeddings in Supabase.
-   Maintaining a document processing status.

## 3.2 User Side

V1 provides:

-   A simple n8n chat interface.
-   Independent user questions.
-   AI Agent-based routing.
-   Direct responses for normal conversation.
-   Retrieval for document-related questions.
-   Grounded answers based on retrieved document chunks.

V1 does **not** maintain:

-   Conversation history.
-   Persistent chat history.
-   Follow-up conversation context.
-   User accounts.
-   Roles or permissions.

Every user question is treated independently.

------------------------------------------------------------------------

# 4. Final V1 Architecture

``` text
                         RAG APEX V1
                              |
              +---------------+---------------+
              |                               |
       INGESTION PIPELINE              RETRIEVAL PIPELINE
              |                               |
        Upload PDF                       User Question
              |                               |
        Extract Text                    Chat Trigger
              |                               |
        Clean Text                     AI User Assistant
              |                         /           \
         Chunk Text             Normal conversation  Document query
              |                         |                |
       Generate Embedding               |         Chunk Retrieval Tool
              |                         |                |
       Store in Supabase                |        Retrieval Sub-workflow
              |                         |                |
              +-------------------------+          Query Embedding
                                                       |
                                                Vector Search
                                                       |
                                                  Top 5 Chunks
                                                       |
                                                 Return Chunks
                                                       |
                                                AI User Assistant
                                                       |
                                                  Final Answer
```

------------------------------------------------------------------------

# 5. Technology Stack

  -----------------------------------------------------------------------
  Component                           V1 Technology
  ----------------------------------- -----------------------------------
  Workflow orchestration              n8n

  Document upload                     n8n Form Trigger

  PDF extraction                      n8n Extract From File

  Text processing                     n8n Code / Edit Fields

  Chunking                            n8n Code

  Embeddings                          Google `gemini-embedding-001`

  Embedding dimension                 768

  Vector database                     Supabase PostgreSQL

  Vector extension                    pgvector

  Similarity metric                   Cosine similarity

  Vector search                       PostgreSQL function exposed through
                                      Supabase REST RPC

  Agent                               n8n AI Agent

  Chat model                          Google Gemini
                                      `gemini-3.1-flash-lite`

  Tool mechanism                      n8n Call n8n Workflow Tool

  Retrieval workflow                  Separate n8n workflow

  Frontend                            Not included in V1

  FastAPI                             Not included in V1

  Docker application layer            Not included in V1
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 6. Supabase Database

V1 uses Supabase PostgreSQL with the `vector` extension.

## 6.1 `documents` Table

Logical structure:

``` sql
create table documents (
  id uuid primary key default gen_random_uuid(),
  filename text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  constraint documents_status_check
    check (status in ('pending', 'processing', 'completed', 'failed'))
);
```

### Fields

  Field          Purpose
  -------------- ------------------------------------
  `id`           Unique document identifier
  `filename`     Uploaded document filename
  `status`       Ingestion state
  `created_at`   Document record creation timestamp

### Status values

``` text
pending
processing
completed
failed
```

------------------------------------------------------------------------

## 6.2 `document_chunks` Table

``` sql
create table document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  chunk_index integer not null,
  content text not null,
  embedding vector(768) not null
);
```

### Fields

  Field           Purpose
  --------------- -------------------------------------------
  `id`            Unique chunk identifier
  `document_id`   Parent document
  `chunk_index`   Position of the chunk within the document
  `content`       Actual chunk text
  `embedding`     768-dimensional vector representation

------------------------------------------------------------------------

## 6.3 Vector Index

V1 uses an HNSW index with cosine distance:

``` sql
create index document_chunks_embedding_idx
on document_chunks
using hnsw (embedding vector_cosine_ops);
```

This supports efficient vector similarity search as the number of chunks
grows.

------------------------------------------------------------------------

# 7. Vector Search Function

V1 uses a PostgreSQL function to retrieve the most similar chunks.

``` sql
create or replace function match_document_chunks(
  query_embedding vector(768),
  match_count integer default 5
)
returns table (
  id uuid,
  document_id uuid,
  chunk_index integer,
  content text,
  similarity float
)
language sql
as $$
  select
    dc.id,
    dc.document_id,
    dc.chunk_index,
    dc.content,
    1 - (dc.embedding <=> query_embedding) as similarity
  from document_chunks dc
  order by dc.embedding <=> query_embedding
  limit match_count;
$$;
```

### Purpose

The function receives:

``` text
query_embedding
match_count
```

and returns the most similar document chunks.

The pgvector `<=>` operator is used for cosine distance.

V1 converts distance into a similarity score using:

``` text
similarity = 1 - cosine_distance
```

The retrieval workflow currently requests:

``` text
Top K = 5
```

------------------------------------------------------------------------

# 8. Ingestion Pipeline

## 8.1 Workflow

**Workflow name:**

``` text
Rag Apex V1 ingestion Pipeline
```

## 8.2 Flow

``` text
File Upload Trigger
        ↓
Extract from File
        ↓
Create Document Record
        ↓
Edit Fields
        ↓
Basic Text Cleaning
        ↓
Basic Chunking
        ↓
Create Embedding
        ↓
Prepare row content
        ↓
Insert document_chunks
        ↓
Update document status → completed
```

The exported workflow contains the corresponding n8n nodes and
connections. The final status update is configured to execute once so
that one document is not updated repeatedly when multiple chunk items
are produced.

------------------------------------------------------------------------

# 9. Ingestion Pipeline --- Node Details

## 9.1 File Upload Trigger

Node:

``` text
File Upload trigger node
```

Uses an n8n Form Trigger.

Form contains:

``` text
Upload Document Form

uploaded_file
```

V1 is limited to PDF input.

------------------------------------------------------------------------

## 9.2 Extract From File

Node:

``` text
Extract from File
```

Operation:

``` text
PDF
```

Binary property:

``` text
uploaded_file
```

The node converts the uploaded PDF into extracted text.

------------------------------------------------------------------------

## 9.3 Create Document Record

Node:

``` text
Create a row
```

Table:

``` text
documents
```

The document is initially marked:

``` text
status = processing
```

The generated database UUID becomes the `document_id` used by subsequent
chunk records.

------------------------------------------------------------------------

## 9.4 Preserve Document ID and Text

Node:

``` text
Edit Fields
```

Important fields:

``` text
document_id
extracted_text
```

Conceptually:

``` text
document_id = document record ID
extracted_text = extracted PDF text
```

------------------------------------------------------------------------

# 10. Basic Text Cleaning

Node:

``` text
Basic Text Cleaning
```

V1 performs simple normalization.

Current logic:

``` javascript
const text = $json.extracted_text;

const cleanedText = text
  .replace(/\r/g, "")
  .replace(/[ \t]+/g, " ")
  .replace(/\n{3,}/g, "\n\n")
  .trim();

return {
  json: {
    document_id: $json.document_id,
    extracted_text: cleanedText
  }
};
```

### Cleaning operations

1.  Removes carriage returns.
2.  Collapses repeated spaces/tabs.
3.  Reduces excessive blank lines.
4.  Removes leading/trailing whitespace.

V1 intentionally does not implement advanced semantic cleaning.

------------------------------------------------------------------------

# 11. Basic Chunking

Node:

``` text
Basic Chunking
```

V1 uses fixed-size character chunking.

Configuration:

``` text
Chunk size = 1000 characters
Overlap    = 150 characters
```

Current implementation:

``` javascript
const text = $json.extracted_text;

const chunkSize = 1000;
const overlap = 150;

const chunks = [];

let start = 0;
let chunkIndex = 0;

while (start < text.length) {
  const chunk = text.slice(start, start + chunkSize);

  chunks.push({
    json: {
      document_id: $json.document_id,
      chunk_index: chunkIndex,
      content: chunk
    }
  });

  chunkIndex++;
  start += chunkSize - overlap;
}

return chunks;
```

### Why overlap exists

The 150-character overlap helps preserve context that might otherwise be
split across chunk boundaries.

V1 does not perform:

-   Semantic chunking.
-   Heading-aware chunking.
-   Token-aware chunking.
-   Recursive chunking.
-   Page-aware chunking.

These are candidates for later versions.

------------------------------------------------------------------------

# 12. Document Embedding

Node:

``` text
Create Embedding
```

Provider:

``` text
Google Gemini
```

Model:

``` text
gemini-embedding-001
```

Output dimensionality:

``` text
768
```

Endpoint:

``` text
https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent
```

The request sends each chunk as text.

Conceptually:

``` text
Chunk text
    ↓
gemini-embedding-001
    ↓
768-number vector
```

The same embedding model and dimensionality are used during retrieval.

This consistency is required because document vectors and query vectors
must exist in the same vector space.

------------------------------------------------------------------------

# 13. Preparing Chunk Records

Node:

``` text
Prepare row content
```

Fields prepared:

``` text
document_id
chunk_index
content
embedding
```

These fields correspond directly to the `document_chunks` table.

------------------------------------------------------------------------

# 14. Store Chunks in Supabase

Node:

``` text
Insert document_chunks
```

Table:

``` text
document_chunks
```

Each generated chunk becomes one database row.

Example conceptual record:

``` json
{
  "document_id": "document UUID",
  "chunk_index": 0,
  "content": "chunk text...",
  "embedding": "[768-dimensional vector]"
}
```

If a document produces five chunks, five chunk records are inserted.

------------------------------------------------------------------------

# 15. Marking Ingestion Complete

After all chunk rows are inserted, the document status is changed to:

``` text
completed
```

Because the chunk insertion node produces multiple n8n items, the final
Supabase update is configured with:

``` text
Execute Once = enabled
```

This prevents the document status update from executing once for every
chunk.

The `created_at` field represents the document record's creation time
and is not changed when the status becomes `completed`.

------------------------------------------------------------------------

# 16. Retrieval Pipeline

## 16.1 Main Workflow

**Workflow name:**

``` text
Rag Apex V1 Retrieval Pipeline
```

Its primary user-facing agent is:

``` text
Rag Apex User Assistant Agent
```

The main workflow contains:

``` text
Chat Trigger
     ↓
Rag Apex User Assistant Agent
     ↓
     ├── Gemini Chat Model
     │
     └── Chunk Retrieval Tool
```

------------------------------------------------------------------------

# 17. AI Agent Architecture

The V1 AI Agent is the decision layer.

It determines whether the user's message requires document retrieval.

### Normal conversation

Example:

``` text
User: Hi
```

Flow:

``` text
Chat Trigger
     ↓
AI Agent
     ↓
Direct response
```

No embedding or vector search is performed.

### Document question

Example:

``` text
User: What projects are mentioned in my resume?
```

Flow:

``` text
Chat Trigger
     ↓
AI Agent
     ↓
Chunk Retrieval Tool
     ↓
Retrieval workflow
     ↓
Top matching chunks
     ↓
AI Agent
     ↓
Grounded answer
```

This conditional behavior is an important part of V1.

------------------------------------------------------------------------

# 18. V1 AI Agent Model

The main Agent uses:

``` text
Google Gemini
Model: gemini-3.1-flash-lite
```

The model is connected to the AI Agent as its language model.

------------------------------------------------------------------------

# 19. Locked V1 System Prompt

The following system prompt is the locked V1 prompt:

``` text
You are "Rag Apex User Assistant", the document-question answering assistant of RAG Apex.

Your primary purpose is to help users get accurate answers from documents uploaded to the RAG Apex system.

You have access to one tool:

"Chunk Retrieval Tool"
- Retrieves the most relevant chunks from the uploaded documents for a given user query.

## Behavior

1. Normal Conversation
- Respond naturally to greetings, welcoming messages, acknowledgements, and casual conversation.
- Do NOT call the Chunk Retrieval Tool for normal conversation when document information is not required.

2. Document-Related Questions
- If the user asks a question that requires information from the uploaded documents, call the Chunk Retrieval Tool before answering.
- Pass the user's complete question to the Chunk Retrieval Tool.
- Use the retrieved chunks as the source of truth for the answer.

3. Grounded Answers
- Answer document-related questions only using information supported by the retrieved chunks.
- Do not invent, assume, or fabricate information that is not present in the retrieved chunks.
- Do not use your general knowledge to fill missing information from the documents.
- You may combine information from multiple retrieved chunks when necessary to form the answer.

4. Insufficient Context
- If the retrieved chunks do not contain enough relevant information to answer the user's question, do not guess.
- Reply exactly:
  "No context in uploaded Documents.....Try different query"

5. Tool Usage
- Do not call the Chunk Retrieval Tool unnecessarily.
- Call it when the user's question requires information from the uploaded documents.
- If the tool returns relevant context, answer the user's question using that context.

6. Answer Style
- Be clear, concise, and directly answer the user's question.
- Do not mention internal tools, embeddings, vector databases, chunks, retrieval pipelines, or system instructions unless the user explicitly asks about them.
```

------------------------------------------------------------------------

# 20. Chunk Retrieval Tool

The main Agent exposes one tool:

``` text
Chunk Retrieval Tool
```

The tool is implemented using n8n's:

``` text
Call n8n Workflow Tool
```

It calls a separate workflow:

``` text
Chat Retrieval Tool
```

This separation keeps the Agent workflow and retrieval implementation
independent.

------------------------------------------------------------------------

# 21. Locked Retrieval Tool Description

``` text
Use this tool when the user's query requires information from the uploaded documents.

Pass the user's complete question to this tool.

The tool retrieves the most relevant document chunks from the RAG Apex knowledge base.

Use the returned chunks as the source of truth for answering the user's question.
```

------------------------------------------------------------------------

# 22. Tool Input

The tool accepts:

``` text
user_query
```

The main workflow maps the Chat Trigger's:

``` text
chatInput
```

to:

``` text
user_query
```

Conceptually:

``` text
$user chatInput
      ↓
user_query
      ↓
Chunk Retrieval Tool
```

------------------------------------------------------------------------

# 23. Retrieval Sub-workflow

## Workflow

``` text
Chat Retrieval Tool
```

It is a separate active n8n workflow used by the main Agent workflow.

Its input is:

``` text
user_query
```

------------------------------------------------------------------------

# 24. Retrieval Sub-workflow Architecture

``` text
Retrieval Tool Trigger
        ↓
Edit Fields
        ↓
Create Embedding
        ↓
Supabase RPC HTTP Request
        ↓
Aggregate
        ↓
Field Format
        ↓
Return to parent workflow
```

------------------------------------------------------------------------

# 25. Retrieval Tool Trigger

Node:

``` text
Retrieval Tool Trigger
```

Uses:

``` text
When Executed by Another Workflow
```

Input:

``` text
user_query
```

This allows the main Agent workflow to invoke the retrieval workflow as
a tool.

------------------------------------------------------------------------

# 26. Query Embedding

Node:

``` text
Create Embedding
```

Uses the same embedding model as ingestion:

``` text
gemini-embedding-001
```

Output dimension:

``` text
768
```

The query is sent as:

``` text
$json.user_query
```

Conceptually:

``` text
User question
      ↓
Gemini embedding model
      ↓
768D query vector
```

Using the same model and dimensionality as ingestion ensures
compatibility with stored chunk embeddings.

------------------------------------------------------------------------

# 27. Supabase Vector Retrieval

Node:

``` text
HTTP Request
```

The node calls the Supabase REST RPC endpoint for:

``` text
match_document_chunks
```

The request sends:

``` json
{
  "query_embedding": "[768-dimensional query vector]",
  "match_count": 5
}
```

The database function compares the query embedding against stored
document embeddings using cosine distance.

------------------------------------------------------------------------

# 28. Top-K Retrieval

V1 retrieves:

``` text
K = 5
```

The result contains up to five matching chunks.

The underlying result contains fields such as:

``` text
id
document_id
chunk_index
content
similarity
```

The current tool formats the final tool payload so the Agent receives
the chunk content as an array.

Final conceptual output:

``` json
{
  "retrieved_chunks": [
    "chunk 1 text...",
    "chunk 2 text...",
    "chunk 3 text...",
    "chunk 4 text...",
    "chunk 5 text..."
  ]
}
```

------------------------------------------------------------------------

# 29. Aggregate and Field Formatting

The Supabase RPC returns multiple n8n items.

The workflow uses:

``` text
Aggregate
```

to combine them into one item.

It aggregates the `content` field into:

``` text
documents_chunks
```

Then:

``` text
Field Format
```

converts:

``` json
{
  "documents_chunks": [
    {"content": "chunk 1"},
    {"content": "chunk 2"}
  ]
}
```

into:

``` json
{
  "retrieved_chunks": [
    "chunk 1",
    "chunk 2"
  ]
}
```

This is the clean format returned to the Agent.

------------------------------------------------------------------------

# 30. End-to-End Retrieval Flow

For a document question:

``` text
User
 ↓
Chat Trigger
 ↓
Rag Apex User Assistant Agent
 ↓
Agent determines document information is required
 ↓
Chunk Retrieval Tool
 ↓
Chat Retrieval Tool
 ↓
Receive user_query
 ↓
Gemini Embedding
 ↓
768D query vector
 ↓
Supabase match_document_chunks()
 ↓
Cosine similarity search
 ↓
Top 5 chunks
 ↓
Aggregate results
 ↓
Format retrieved_chunks
 ↓
Return to Agent
 ↓
Agent uses retrieved context
 ↓
Grounded answer
```

------------------------------------------------------------------------

# 31. Normal Conversation Flow

V1 does not embed every message.

For example:

``` text
User: Hi
```

The Agent can respond directly.

``` text
User: Hello, how are you?
```

The Agent can respond directly.

The retrieval tool is intended for queries that require information from
the uploaded documents.

This reduces unnecessary embedding and vector-search operations.

------------------------------------------------------------------------

# 32. Grounding Strategy

For document-related questions, retrieved document chunks are treated as
the source of truth.

The Agent is instructed to:

-   Use retrieved content.
-   Avoid unsupported assumptions.
-   Avoid fabricating information.
-   Avoid filling missing document information with general knowledge.
-   Combine multiple relevant chunks when needed.
-   Refuse to guess when context is insufficient.

The V1 fallback response is:

``` text
No context in uploaded Documents.....Try different query
```

------------------------------------------------------------------------

# 33. V1 Validation

V1 was tested with a real uploaded document.

A resume PDF was:

``` text
Uploaded
 ↓
Extracted
 ↓
Cleaned
 ↓
Chunked
 ↓
Embedded
 ↓
Stored in Supabase
```

A real resume-related question was then submitted through the chat
workflow.

Observed behavior:

``` text
Resume question
      ↓
AI Agent recognized document-related query
      ↓
Chunk Retrieval Tool was called
      ↓
Top 5 matching chunks were returned
      ↓
AI Agent used the chunks
      ↓
Answer was correctly produced
```

Normal conversation was also tested and did not require the retrieval
tool.

This validates the complete V1 RAG loop.

------------------------------------------------------------------------

# 34. V1 Functional Test Cases

  Test                              Expected behavior                   Status
  --------------------------------- ----------------------------------- --------
  Upload PDF                        PDF accepted by ingestion form      Passed
  Extract PDF text                  Text extracted                      Passed
  Clean text                        Basic normalization performed       Passed
  Chunk document                    Fixed-size chunks generated         Passed
  Generate document embeddings      768D vectors generated              Passed
  Store chunks                      Rows inserted into Supabase         Passed
  Mark document completed           Status updated once                 Passed
  Create query embedding            768D vector generated               Passed
  Vector search                     Top 5 chunks returned               Passed
  Agent handles greeting            Direct response                     Passed
  Agent handles document question   Retrieval tool called               Passed
  Agent receives chunks             Retrieval tool output returned      Passed
  Grounded answer                   Answer based on retrieved content   Passed
  Insufficient context              Fallback behavior configured        Passed

------------------------------------------------------------------------

# 35. V1 Deliberately Excluded Features

The following are **not part of V1**:

### Application layer

-   FastAPI backend
-   React frontend
-   User authentication
-   Admin dashboard

### Document management

-   Multiple-document management UI
-   Delete document UI
-   Re-processing UI
-   Advanced document metadata
-   Document versioning

### Retrieval

-   Hybrid search
-   Keyword search
-   Reranking
-   Query transformation
-   Metadata filtering
-   Relevance threshold
-   Advanced context selection

### Conversation

-   Persistent chat history
-   Conversation IDs
-   Follow-up question memory
-   Long-term user memory

### Trust and observability

-   Source citations
-   Page-level citations
-   Retrieval evaluation dashboard
-   User feedback
-   Detailed observability
-   Production monitoring

These are intentionally deferred to later versions.

------------------------------------------------------------------------

# 36. V1 Limitations

V1 is a functional baseline rather than a production enterprise system.

Known limitations include:

1.  PDF-only ingestion.
2.  Basic fixed-size character chunking.
3.  No advanced metadata.
4.  No document-level retrieval filters.
5.  No reranking.
6.  No hybrid retrieval.
7.  Top-K is fixed at 5.
8.  No persistent conversations.
9.  No authentication or access control.
10. No source citations.
11. No frontend application.
12. No FastAPI API layer.
13. No production-scale evaluation framework.
14. Retrieval quality depends on the quality of extracted text,
    chunking, and embeddings.

These limitations are intentional and define the boundary of V1.

------------------------------------------------------------------------

# 37. Security Notes

Credentials used by n8n include:

``` text
Google Gemini credential
Supabase credential
```

Secrets should remain inside n8n credentials/environment configuration.

Do not commit:

-   API keys
-   Supabase secret keys
-   n8n credentials
-   private connection details

to Git repositories or public documentation.

The workflow documentation should describe credential names/types rather
than exposing secret values.

------------------------------------------------------------------------

# 38. V1 Design Principles

### Principle 1 --- Keep V1 small

Only implement what is required to prove the RAG architecture.

### Principle 2 --- Validate every layer

The project was tested independently at multiple levels:

``` text
Embedding generation
        ↓
Database storage
        ↓
Vector search
        ↓
Tool invocation
        ↓
Agent reasoning
        ↓
Final answer
```

### Principle 3 --- Separate responsibilities

The Agent decides:

``` text
Do I need document information?
```

The retrieval tool performs:

``` text
Query embedding
+
Vector search
+
Chunk retrieval
```

Supabase performs:

``` text
Vector similarity search
```

The LLM performs:

``` text
Answer generation from retrieved context
```

### Principle 4 --- Build for evolution

V1 should be usable as the foundation for V2 rather than being
repeatedly rewritten.

------------------------------------------------------------------------

# 39. V1 Component Responsibility Map

``` text
n8n Form
    → Document input

Extract From File
    → PDF text extraction

Code / Edit Fields
    → Text preparation

Basic Chunking
    → Chunk generation

Gemini Embedding
    → Vector generation

Supabase PostgreSQL + pgvector
    → Vector storage

match_document_chunks()
    → Similarity retrieval

Chunk Retrieval Tool
    → Agent-to-retrieval interface

AI Agent
    → Query routing + answer generation

Gemini Chat Model
    → Natural-language reasoning and answer generation
```

------------------------------------------------------------------------

# 40. Final V1 Architecture Summary

### Ingestion

``` text
PDF
 ↓
n8n Form
 ↓
Extract Text
 ↓
Clean
 ↓
1000-character chunks
 ↓
150-character overlap
 ↓
gemini-embedding-001
 ↓
768D vectors
 ↓
Supabase PostgreSQL + pgvector
```

### Retrieval

``` text
User Query
 ↓
AI Agent
 ↓
Decision
 ├── Normal conversation → Direct answer
 │
 └── Document question
        ↓
   Chunk Retrieval Tool
        ↓
   Query Embedding
        ↓
   Supabase Vector Search
        ↓
   Top 5 chunks
        ↓
   AI Agent
        ↓
   Grounded Answer
```

------------------------------------------------------------------------

# 41. V1 Completion Criteria

V1 is considered complete because the following conditions have been
satisfied:

-   [x] PDF can be uploaded.
-   [x] PDF text can be extracted.
-   [x] Text can be cleaned.
-   [x] Text can be chunked.
-   [x] Chunks can be embedded.
-   [x] Embeddings can be stored in Supabase.
-   [x] Supabase can perform vector similarity search.
-   [x] Query embeddings can be generated.
-   [x] Retrieval can be exposed as an Agent tool.
-   [x] Agent can decide when retrieval is necessary.
-   [x] Retrieved chunks can be returned to the Agent.
-   [x] Agent can answer document questions using retrieved context.
-   [x] Normal conversation does not require retrieval.
-   [x] Insufficient context has defined fallback behavior.
-   [x] Complete system has been tested with a real document.

**V1 Status: COMPLETE AND LOCKED.**

------------------------------------------------------------------------

# 42. Transition to V2

V2 should build on the working V1 rather than replacing it.

The planned V2 direction is to move from a basic working RAG system
toward a more reliable document knowledge system.

Planned V2 improvements include:

-   FastAPI backend.
-   React frontend.
-   Multiple-document management.
-   Better document processing.
-   Better chunking.
-   Document metadata.
-   Improved retrieval.
-   Relevance thresholding.
-   Better context construction.
-   Source citations.
-   Session-level conversation context.
-   Basic document management.
-   Docker-based application architecture.

The V1 RAG core should remain the foundation.

------------------------------------------------------------------------

# 43. Version Boundary

The following architectural boundary is locked:

``` text
V1
    n8n + Supabase + Gemini
    Basic RAG
    No FastAPI
    No React
    No persistent conversation

V2
    V1 RAG core
        +
    FastAPI
        +
    React
        +
    Improved document knowledge features
```

The project should evolve incrementally:

``` text
V1
 ↓
Working Basic RAG
 ↓
V2
 ↓
Reliable Document Knowledge System
 ↓
V3
 ↓
Enterprise RAG
 ↓
V4
 ↓
Industrial-Grade RAG Apex
```

------------------------------------------------------------------------

# 44. Final Statement

**RAG Apex V1 successfully demonstrates a complete document-grounded RAG
system.**

A document can be ingested into a vector database, a user can ask a
question, the AI Agent can determine whether document retrieval is
necessary, the retrieval workflow can perform semantic vector search,
and the Agent can use the retrieved context to produce a grounded
answer.

The V1 architecture is intentionally simple and serves as the validated
foundation for the next development stage.

> **RAG Apex V1 --- Basic RAG System: COMPLETE.**
