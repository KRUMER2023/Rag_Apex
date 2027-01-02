from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # Gemini
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash-lite"
    gemini_embedding_model: str = "text-embedding-004"
    embedding_dimension: int = 768

    # PostgreSQL
    database_url: str = "postgresql+asyncpg://rag_apex:rag_apex_dev@localhost:5432/rag_apex"

    # Qdrant
    qdrant_url: str = "http://localhost:6333"
    qdrant_collection: str = "rag_apex_chunks"

    # Local storage
    data_dir: Path = Path("../data")

    @property
    def uploads_dir(self) -> Path:
        return self.data_dir / "uploads"

    @property
    def extracted_images_dir(self) -> Path:
        return self.data_dir / "extracted_images"


settings = Settings()
