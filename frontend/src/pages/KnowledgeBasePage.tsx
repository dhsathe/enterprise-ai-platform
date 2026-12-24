import "./KnowledgeBasePage.css";

export function KnowledgeBasePage() {
  return (
    <section className="knowledge-base-page">
      <div className="knowledge-base-heading">
        <div>
          <h1>Knowledge Base</h1>
          <p>Search enterprise knowledge using semantic search and RAG.</p>
        </div>

        <span className="knowledge-base-status">Coming Soon</span>
      </div>

      <div className="knowledge-base-content">
        <h2>Enterprise Knowledge</h2>
        <p>
          Your indexed documents and searchable knowledge sources will appear
          here.
        </p>
      </div>
    </section>
  );
}
