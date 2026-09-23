# Here are the queries that need to set up the database on a supabase

## Create documents table

```
create table documents (
    id uuid primary key default gen_random_uuid(),
    filename text not null,
    status text not null default 'pending',
    created_at timestamptz not null default now(),

    constraint documents_status_check
        check (status in ('pending', 'processing', 'completed', 'failed'))
);
```

## create document_chunks table

```
create table document_chunks (
    id uuid primary key default gen_random_uuid(),

    document_id uuid not null
        references documents(id)
        on delete cascade,

    chunk_index integer not null,
    content text not null,
    embedding vector(768) not null
);
```
## cosine similarity searches

```
create index document_chunks_embedding_idx
on document_chunks
using hnsw (embedding vector_cosine_ops);
```

## create retrieval function

```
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
## test retrieval function
```
select *
from match_document_chunks(
  (select embedding from document_chunks limit 1),
  5
);
```
