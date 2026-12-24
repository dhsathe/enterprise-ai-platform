import DocumentList from "../features/documents/components/DocumentList";
import DocumentUpload from "../features/documents/components/DocumentUpload";
import { useDocuments } from "../features/documents/hooks/useDocuments";

import "./DocumentsPage.css";

export default function DocumentsPage() {
  const {
    documents,
    selectedDocument,
    isLoading,
    isUploading,
    isLoadingDetail,
    deletingDocumentId,
    error,
    upload,
    remove,
    view,
    closeDetail,
  } = useDocuments();

  return (
    <main className="documents-page">
      <header className="documents-page__header">
        <div>
          <h1>Knowledge Base</h1>
          <p>
            Upload and manage documents used by your enterprise AI platform.
          </p>
        </div>

        <div className="documents-page__count">
          {documents.length} documents
        </div>
      </header>

      <DocumentUpload isUploading={isUploading} onUpload={upload} />

      {error && (
        <div className="documents-page__error" role="alert">
          {error}
        </div>
      )}

      <DocumentList
        documents={documents}
        isLoading={isLoading}
        deletingDocumentId={deletingDocumentId}
        onView={view}
        onDelete={remove}
      />

      {(isLoadingDetail || selectedDocument) && (
        <section className="documents-page__detail" aria-live="polite">
          <div className="documents-page__detail-header">
            <h3>Document content</h3>

            <button type="button" onClick={closeDetail}>
              Close
            </button>
          </div>

          {isLoadingDetail ? (
            <p>Loading extracted document text...</p>
          ) : selectedDocument ? (
            <>
              <h4>{selectedDocument.filename}</h4>

              <pre className="documents-page__extracted-text">
                {selectedDocument.extracted_text}
              </pre>
            </>
          ) : null}
        </section>
      )}
    </main>
  );
}
