from qdrant_client import AsyncQdrantClient
from qdrant_client.models import Distance, VectorParams

from app.core.config import settings

qdrant_client = AsyncQdrantClient(url=settings.qdrant_url)


async def ensure_qdrant_collection() -> None:
    """Create the Qdrant collection on startup if it does not already exist."""
    exists = await qdrant_client.collection_exists(settings.qdrant_collection)
    if not exists:
        await qdrant_client.create_collection(
            collection_name=settings.qdrant_collection,
            vectors_config=VectorParams(
                size=settings.embedding_dimension,
                distance=Distance.COSINE,
            ),
        )
