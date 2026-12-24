import "./AgentsPage.css";

const agents = [
  {
    name: "Research Agent",
    description: "Research topics and generate structured reports.",
    icon: "🔍",
  },
  {
    name: "SQL Agent",
    description: "Understand questions and generate SQL queries.",
    icon: "🗄️",
  },
  {
    name: "Coding Assistant",
    description: "Assist with code generation and technical analysis.",
    icon: "💻",
  },
];

export function AgentsPage() {
  return (
    <section className="agents-page">
      <h1>AI Agents</h1>

      <p className="agents-description">
        Manage intelligent AI agents and multi-agent workflows.
      </p>

      <div className="agents-grid">
        {agents.map((agent) => (
          <article className="agent-card" key={agent.name}>
            <span className="agent-icon" aria-hidden="true">
              {agent.icon}
            </span>

            <h2>{agent.name}</h2>

            <p>{agent.description}</p>

            <span className="agent-status">Coming Soon</span>
          </article>
        ))}
      </div>
    </section>
  );
}
