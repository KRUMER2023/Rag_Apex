import asyncio
import logging
import mimetypes
import uuid
from pathlib import Path
from typing import Any

from google import genai
from google.genai import types
from qdrant_client.models import PointStruct
from sqlalchemy import update
from unstructured.chunking.title import chunk_by_title
from unstructured.partition.pdf import partition_pdf

from app.core.config import settings
from app.core.database import AsyncSessionLocal
from app.core.qdrant import qdrant_client
from app.models.document import Document

logger = logging.getLogger(__name__)

# Lazily initialized Gemini client so importing this module doesn't fail without a key
_genai_client: genai.Client | None = None


def get_genai_client() -> genai.Client:
    global _genai_client
    if _genai_client is None:
        _genai_client = genai.Client(api_key=settings.gemini_api_key)
    return _genai_client


def partition_document(file_path: Path, image_output_dir: Path) -> list[Any]:
    """Extract text, tables (HTML), and images from a PDF using Unstructured."""
    image_output_dir.mkdir(parents=True, exist_ok=True)
    logger.info("Partitioning PDF: %s (images -> %s)", file_path, image_output_dir)

    elements = partition_pdf(
        filename=str(file_path),
        strategy="hi_res",
        infer_table_structure=True,
        extract_image_block_types=["Image"],
        extract_image_block_output_dir=str(image_output_dir),
    )
    logger.info("Extracted %d elements from %s", len(elements), file_path.name)
    return elements


def create_chunks_by_title(elements: list[Any]) -> list[Any]:
    """Group elements into semantic chunks anchored by section titles."""
    chunks = chunk_by_title(
        elements,
        max_characters=3000,
        new_after_n_chars=2400,
        combine_text_under_n_chars=500,
    )
    logger.info("Created %d title-based chunks", len(chunks))
    return chunks


def separate_content_types(chunk: Any) -> dict[str, Any]:
    """Split a chunk into raw text, HTML tables, local image paths, and page numbers."""
    content_data: dict[str, Any] = {
        "text": chunk.text or "",
        "tables": [],
        "images": [],
        "types": ["text"],
        "page_numbers": [],
    }

    pages: set[int] = set()
    if hasattr(chunk, "metadata") and hasattr(chunk.metadata, "orig_elements"):
        for element in chunk.metadata.orig_elements or []:
            page_num = getattr(element.metadata, "page_number", None)
            if isinstance(page_num, int):
                pages.add(page_num)

            element_type = type(element).__name__
            if element_type == "Table":
                content_data["types"].append("table")
                table_html = getattr(element.metadata, "text_as_html", None) or element.text
                if table_html:
                    content_data["tables"].append(table_html)

            elif element_type == "Image":
                # Check image_path directly (unlike the notebook, which checked image_base64)
                image_path = getattr(element.metadata, "image_path", None)
                if image_path and Path(image_path).exists():
                    content_data["types"].append("image")
                    content_data["images"].append(str(Path(image_path).resolve()))

    if not pages and hasattr(chunk, "metadata"):
        page_num = getattr(chunk.metadata, "page_number", None)
        if isinstance(page_num, int):
            pages.add(page_num)

    content_data["types"] = sorted(set(content_data["types"]))
    content_data["page_numbers"] = sorted(pages)
    return content_data


def _build_searchable_summary_sync(
    text: str, tables: list[str], image_paths: list[str]
) -> str:
    """Use Gemini multimodal to generate a searchable description for tables/images."""
    client = get_genai_client()

    prompt_parts = [
        "You are creating a searchable description for document content retrieval.\n",
        f"TEXT CONTENT:\n{text}\n",
    ]
    if tables:
        prompt_parts.append("TABLES:\n")
        for idx, table_html in enumerate(tables, start=1):
            prompt_parts.append(f"Table {idx}:\n{table_html}\n")

    prompt_parts.append(
        "\nYOUR TASK:\n"
        "Generate a comprehensive, searchable description that covers:\n"
        "1. Key facts, numbers, and data points from text and tables\n"
        "2. Main topics and concepts discussed\n"
        "3. Questions this content could answer\n"
        "4. Visual content analysis (charts, diagrams, patterns in images)\n"
        "5. Alternative search terms users might use\n\n"
        "SEARCHABLE DESCRIPTION:"
    )

    contents: list[Any] = ["\n".join(prompt_parts)]
    for img_path in image_paths:
        mime_type = mimetypes.guess_type(img_path)[0] or "image/jpeg"
        img_bytes = Path(img_path).read_bytes()
        contents.append(types.Part.from_bytes(data=img_bytes, mime_type=mime_type))

    response = client.models.generate_content(
        model=settings.gemini_model,
        contents=contents,
    )
    return (response.text or text).strip()


def _embed_text_sync(text: str) -> list[float]:
    """Generate a vector embedding for a piece of text using Gemini."""
    client = get_genai_client()
    result = client.models.embed_content(
        model=settings.gemini_embedding_model,
        contents=text,
        config=types.EmbedContentConfig(
            output_dimensionality=settings.embedding_dimension
        ),
    )
    return list(result.embeddings[0].values)


async def _set_document_status(
    doc_id: uuid.UUID,
    status: str,
    *,
    error_message: str | None = None,
    page_count: int | None = None,
) -> None:
    values: dict[str, Any] = {"status": status, "error_message": error_message}
    if page_count is not None:
        values["page_count"] = page_count

    async with AsyncSessionLocal() as session:
        await session.execute(
            update(Document).where(Document.id == doc_id).values(**values)
        )
        await session.commit()


async def ingest_document(doc_id: uuid.UUID, file_path: Path, filename: str) -> None:
    """Full multi-modal ingestion pipeline (intended for FastAPI BackgroundTasks)."""
    await _set_document_status(doc_id, "processing")

    try:
        image_output_dir = settings.extracted_images_dir / str(doc_id)

        # Unstructured & chunking are CPU-bound sync calls; run off the event loop
        elements = await asyncio.to_thread(
            partition_document, file_path, image_output_dir
        )
        chunks = await asyncio.to_thread(create_chunks_by_title, elements)

        # Track total pages detected across all elements
        all_pages = {
            getattr(el.metadata, "page_number", None)
            for el in elements
            if hasattr(el, "metadata")
            and isinstance(getattr(el.metadata, "page_number", None), int)
        }
        page_count = max(all_pages) if all_pages else None

        # Limit concurrent Gemini calls so large PDFs don't trip rate limits
        semaphore = asyncio.Semaphore(3)

        async def process_chunk(index: int, chunk: Any) -> PointStruct | None:
            content = separate_content_types(chunk)
            has_rich_media = bool(content["tables"] or content["images"])

            if has_rich_media:
                async with semaphore:
                    searchable_text = await asyncio.to_thread(
                        _build_searchable_summary_sync,
                        content["text"],
                        content["tables"],
                        content["images"],
                    )
            else:
                searchable_text = content["text"].strip()

            if not searchable_text:
                return None

            async with semaphore:
                vector = await asyncio.to_thread(_embed_text_sync, searchable_text)

            return PointStruct(
                id=str(uuid.uuid4()),
                vector=vector,
                payload={
                    "doc_id": str(doc_id),
                    "filename": filename,
                    "chunk_index": index,
                    "page_numbers": content["page_numbers"],
                    "searchable_text": searchable_text,
                    "original_content": {
                        "raw_text": content["text"],
                        "tables_html": content["tables"],
                        "image_paths": content["images"],
                        "types": content["types"],
                    },
                },
            )

        results = await asyncio.gather(
            *(process_chunk(i, chunk) for i, chunk in enumerate(chunks))
        )
        points = [pt for pt in results if pt is not None]

        if points:
            await qdrant_client.upsert(
                collection_name=settings.qdrant_collection,
                points=points,
            )

        await _set_document_status(doc_id, "ready", page_count=page_count)
        logger.info("Ingested %s: %d chunks stored in Qdrant", filename, len(points))

    except Exception as exc:
        logger.exception("Ingestion failed for doc_id=%s (%s)", doc_id, filename)
        await _set_document_status(doc_id, "failed", error_message=str(exc))
