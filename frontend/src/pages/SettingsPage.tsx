import "./SettingsPage.css";

export function SettingsPage() {
  return (
    <section className="settings-page">
      <h1>Settings</h1>

      <p className="settings-description">
        Manage application preferences and platform configuration.
      </p>

      <div className="settings-card">
        <h2>Application Information</h2>

        <div className="settings-row">
          <span>Application</span>
          <strong>Enterprise AI Knowledge Platform</strong>
        </div>

        <div className="settings-row">
          <span>Version</span>
          <strong>0.1.0</strong>
        </div>

        <div className="settings-row">
          <span>AI Provider</span>
          <strong>Gemini</strong>
        </div>

        <div className="settings-row">
          <span>Environment</span>
          <strong>Development</strong>
        </div>
      </div>
    </section>
  );
}
