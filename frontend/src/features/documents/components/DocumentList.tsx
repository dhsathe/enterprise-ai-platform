import type { DocumentResponse } from "../types/document";

import "./DocumentList.css";

interface DocumentListProps {
  documents: DocumentResponse[];
  isLoading: boolean;
  deletingDocumentId: string | null;
  onView: (documentId: string) => Promise<void>;
  onDelete: (documentId: string) => Promise<void>;
}

function formatFileSize(sizeBytes: number): string {
  if (sizeBytes < 1024) {
    return `${sizeBytes} B`;
  }

  if (sizeBytes < 1024 * 1024) {
    return `${(sizeBytes / 1024).toFixed(1)} KB`;
  }

  return `${(sizeBytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(dateValue: string): string {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function DocumentList({
  documents,
  isLoading,
  deletingDocumentId,
  onView,
  onDelete,
}: DocumentListProps) {
  if (isLoading) {
    return <p className="document-list__message">Loading documents...</p>;
  }

  if (documents.length === 0) {
    return (
      <div className="document-list__empty">
        <h3>No documents uploaded</h3>
        <p>Upload your first document to get started.</p>
      </div>
    );
  }

  return (
    <section className="document-list">
      <div className="document-list__header">
        <h3>Uploaded documents</h3>
        <span>{documents.length} documents</span>
      </div>

      <div className="document-list__items">
        {documents.map((document) => (
          <article className="document-item" key={document.id}>
            <div className="document-item__information">
              <div className="document-item__icon" aria-hidden="true">
                {document.file_type.toUpperCase()}
              </div>

              <div className="document-item__details">
                <h4>{document.filename}</h4>

                <p>
                  {formatFileSize(document.size_bytes)}
                  {" · "}
                  {document.extracted_characters.toLocaleString()} characters
                </p>

                <span>{formatDate(document.created_at)}</span>
              </div>
            </div>

            <div className="document-item__actions">
              <button
                type="button"
                onClick={() => {
                  void onView(document.id);
                }}
                disabled={deletingDocumentId === document.id}
              >
                View
              </button>

              <button
                type="button"
                className="document-item__delete"
                onClick={() => {
                  if (
                    window.confirm(
                      `Are you sure you want to delete "${document.filename}"?`,
                    )
                  ) {
                    void onDelete(document.id);
                  }
                }}
                disabled={deletingDocumentId === document.id}
              >
                {deletingDocumentId === document.id ? "Deleting..." : "Delete"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
