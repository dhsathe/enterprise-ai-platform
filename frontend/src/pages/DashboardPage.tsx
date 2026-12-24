import { Link } from "react-router";

import "./DashboardPage.css";

const dashboardModules = [
  {
    title: "AI Chat",
    description: "Interact with your Gemini-powered AI assistant.",
    icon: "💬",
    path: "/chat",
  },
  {
    title: "Knowledge Base",
    description: "Search enterprise knowledge using RAG.",
    icon: "📚",
    path: "/knowledge-base",
  },
  {
    title: "Documents",
    description: "Upload and manage your enterprise documents.",
    icon: "📄",
    path: "/documents",
  },
  {
    title: "AI Agents",
    description: "Explore research, SQL and coding agents.",
    icon: "🤖",
    path: "/agents",
  },
];

export function DashboardPage() {
  return (
    <section className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to your Enterprise AI Knowledge Platform.</p>
        </div>

        <span className="dashboard-environment">Development</span>
      </div>

      <div className="dashboard-overview">
        <article className="dashboard-overview-card">
          <span>AI Provider</span>
          <h2>Gemini</h2>
          <p>Cloud AI integration</p>
        </article>

        <article className="dashboard-overview-card">
          <span>Platform Status</span>
          <h2>Development</h2>
          <p>Application environment</p>
        </article>

        <article className="dashboard-overview-card">
          <span>Available Modules</span>
          <h2>6</h2>
          <p>Application sections</p>
        </article>
      </div>

      <div className="dashboard-section-heading">
        <h2>Workspace Modules</h2>
        <p>Explore your platform capabilities.</p>
      </div>

      <div className="dashboard-module-grid">
        {dashboardModules.map((module) => (
          <Link
            key={module.path}
            to={module.path}
            className="dashboard-module-card"
          >
            <span className="dashboard-module-icon" aria-hidden="true">
              {module.icon}
            </span>

            <h3>{module.title}</h3>

            <p>{module.description}</p>

            <span className="dashboard-module-link">Open module →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
