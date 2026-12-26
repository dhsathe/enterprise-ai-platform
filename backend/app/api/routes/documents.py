import logging
from functools import lru_cache
from uuid import UUID

from fastapi import (
    APIRouter,
    File,
    HTTPException,
    UploadFile,
    status,
)

from app.schemas.document import (
    DocumentChunksResponse,
    DocumentChunkResponse,
    DocumentDeleteResponse,
    DocumentDetailResponse,
    DocumentListResponse,
    DocumentResponse,
)
from app.services.document_service import DocumentService


logger = logging.getLogger(__name__)

router = APIRouter()


@lru_cache(maxsize=1)
def get_document_service() -> DocumentService:
    return DocumentService()


@router.post(
    "/documents/upload",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_document(
    file: UploadFile = File(...),
) -> DocumentResponse:
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Filename is required.",
        )

    content = await file.read()

    try:
        record = get_document_service().upload_document(
            filename=file.filename,
            content_type=file.content_type or "",
            content=content,
        )

        return DocumentResponse.model_validate(record)

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    except Exception as exc:
        logger.exception("Document upload failed.")

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to process the uploaded document.",
        ) from exc

    finally:
        await file.close()


@router.get(
    "/documents",
    response_model=DocumentListResponse,
)
async def list_documents() -> DocumentListResponse:
    records = get_document_service().list_documents()

    documents = [
        DocumentResponse.model_validate(record)
        for record in records
    ]

    return DocumentListResponse(
        documents=documents,
        total=len(documents),
    )


@router.get(
    "/documents/{document_id}",
    response_model=DocumentDetailResponse,
)
async def get_document(
    document_id: UUID,
) -> DocumentDetailResponse:
    record = get_document_service().get_document(document_id)

    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found.",
        )

    return DocumentDetailResponse.model_validate(record)


@router.get(
    "/documents/{document_id}/chunks",
    response_model=DocumentChunksResponse,
)
async def get_document_chunks(
    document_id: UUID,
) -> DocumentChunksResponse:
    service = get_document_service()

    # Verify the parent document exists before retrieving chunks.
    document = service.get_document(document_id)

    if document is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found.",
        )

    records = service.get_document_chunks(document_id)

    chunks = [
        DocumentChunkResponse.model_validate(record)
        for record in records
    ]

    return DocumentChunksResponse(
        document_id=document_id,
        total=len(chunks),
        chunks=chunks,
    )


@router.delete(
    "/documents/{document_id}",
    response_model=DocumentDeleteResponse,
)
async def delete_document(
    document_id: UUID,
) -> DocumentDeleteResponse:
    deleted = get_document_service().delete_document(document_id)

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found.",
        )

    return DocumentDeleteResponse(
        id=document_id,
        message="Document deleted successfully.",
    )