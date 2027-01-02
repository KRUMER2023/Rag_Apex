from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.config import settings
from app.core.database import Base, engine
from app.core.qdrant import ensure_qdrant_collection, qdrant_client
from app.models import ChatMessage, ChatSession, Document  # noqa: F401


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Ensure local storage directories exist
    settings.uploads_dir.mkdir(parents=True, exist_ok=True)
    settings.extracted_images_dir.mkdir(parents=True, exist_ok=True)

    # Ensure database tables and Qdrant collection exist
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    await ensure_qdrant_collection()

    yield

    await qdrant_client.close()
    await engine.dispose()


app = FastAPI(
    title="Rag_Apex API",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check() -> dict[str, str]:
    postgres_status = "ok"
    qdrant_status = "ok"

    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
    except Exception as exc:
        postgres_status = f"error: {exc}"

    try:
        await qdrant_client.get_collections()
    except Exception as exc:
        qdrant_status = f"error: {exc}"

    overall = "ok" if postgres_status == "ok" and qdrant_status == "ok" else "degraded"
    return {
        "status": overall,
        "postgres": postgres_status,
        "qdrant": qdrant_status,
    }
