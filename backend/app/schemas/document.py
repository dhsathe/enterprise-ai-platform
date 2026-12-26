from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class DocumentResponse(BaseModel):
    id: UUID
    filename: str
    file_type: str
    content_type: str
    size_bytes: int
    status: str
    extracted_characters: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DocumentDetailResponse(DocumentResponse):
    extracted_text: str


class DocumentListResponse(BaseModel):
    documents: list[DocumentResponse]
    total: int


class DocumentDeleteResponse(BaseModel):
    id: UUID
    message: str


class DocumentChunkResponse(BaseModel):
    id: UUID
    document_id: UUID
    chunk_index: int
    chunk_text: str
    start_char: int
    end_char: int
    created_at: datetime


class DocumentChunksResponse(BaseModel):
    document_id: UUID
    total: int
    chunks: list[DocumentChunkResponse]