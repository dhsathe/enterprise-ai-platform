import "./DocumentsPage.css";

export function DocumentsPage() {
  return (
    <section className="documents-page">
      <div className="documents-heading">
        <div>
          <h1>Documents</h1>
          <p>Upload, manage and process PDF, DOCX and TXT documents.</p>
        </div>

        <button type="button" disabled>
          + Upload Document
        </button>
      </div>

      <div className="documents-content">
        <div className="documents-empty-icon" aria-hidden="true">
          📄
        </div>

        <h2>No documents available</h2>

        <p>
          Uploaded documents will appear here after document management is
          implemented.
        </p>
      </div>
    </section>
  );
}
