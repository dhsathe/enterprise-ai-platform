import { NavLink, Outlet } from "react-router";

import "./MainLayout.css";

const navigationItems = [
  { label: "Dashboard", path: "/", icon: "▦", end: true },
  { label: "AI Chat", path: "/chat", icon: "💬" },
  { label: "Knowledge Base", path: "/knowledge-base", icon: "📚" },
  { label: "Documents", path: "/documents", icon: "📄" },
  { label: "AI Agents", path: "/agents", icon: "🤖" },
  { label: "Settings", path: "/settings", icon: "⚙️" },
];

export function MainLayout() {
  return (
    <div className="platform-shell">
      <aside className="platform-sidebar">
        <div className="platform-brand">
          <h2>Enterprise AI</h2>
          <span>Knowledge Platform</span>
        </div>

        <nav className="platform-navigation" aria-label="Main navigation">
          <p className="platform-nav-heading">WORKSPACE</p>

          {navigationItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `platform-nav-item${isActive ? " active" : ""}`
              }
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="platform-sidebar-footer">
          <span>Enterprise AI Platform</span>
          <small>Version 0.1.0</small>
        </div>
      </aside>

      <div className="platform-main">
        <header className="platform-header">
          <div>
            <h3>Enterprise AI Platform</h3>
            <p>Your enterprise knowledge companion</p>
          </div>

          <div className="platform-status">
            <span className="platform-status-dot" />
            Online
          </div>
        </header>

        <main className="platform-page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
