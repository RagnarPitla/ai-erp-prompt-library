import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Settings,
  Save,
  TestTube,
  CheckCircle,
  XCircle,
  Loader2,
  Link,
  Eye,
  EyeOff,
  Copy,
  ClipboardPaste,
  ExternalLink,
  Bot,
  Database,
  Palette,
  ToggleLeft,
  ToggleRight,
  Server,
  MessageSquare,
  FileText,
  Grid3x3,
  Download,
} from "lucide-react";
import { roles, processes } from "../data/roles";
import { agentService } from "../services/agentService";
import { useSettingsContext } from "../context/SettingsContext";
import { mcpService } from "../services/mcpService";
import { demoEntities } from "../data/demoEntities";

interface AgentConfiguration {
  name: string;
  value: string;
}

interface LocalSettingsState {
  connectionString: string;
  theme: "light" | "dark" | "system";
  defaultEntity: string;
  agentConfig: AgentConfiguration;
}

export function SettingsPage() {
  const navigate = useNavigate();
  const { settings: appSettings, updateSettings: updateAppSettings } = useSettingsContext();

  const [localSettings, setLocalSettings] = useState<LocalSettingsState>({
    connectionString: "",
    theme: "light",
    defaultEntity: "USMF",
    agentConfig: {
      name: "",
      value: "",
    },
  });
  const [showConnectionString, setShowConnectionString] = useState(false);
  const [showMcpEndpoint, setShowMcpEndpoint] = useState(false);
  const [testStatus, setTestStatus] = useState<
    "idle" | "testing" | "success" | "error"
  >("idle");
  const [testMessage, setTestMessage] = useState("");
  const [mcpTestStatus, setMcpTestStatus] = useState<
    "idle" | "testing" | "success" | "error"
  >("idle");
  const [mcpTestMessage, setMcpTestMessage] = useState("");
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">(
    "idle"
  );
  const [activeSection, setActiveSection] = useState<
    "copilot" | "appearance" | "data" | "admin"
  >("data");

  const allRoles = [...roles, ...processes];
  const allPrompts = allRoles.flatMap((role) =>
    role.prompts.map((prompt) => ({
      ...prompt,
      roleId: role.id,
      roleName: role.name,
    }))
  );

  useEffect(() => {
    // Load saved settings
    const savedConnectionString = agentService.getConnectionString();
    const savedTheme =
      (localStorage.getItem("app_theme") as "light" | "dark" | "system") ||
      "light";
    const savedEntity = localStorage.getItem("default_entity") || "USMF";
    const savedAgentName = localStorage.getItem("agent_config_name") || "";
    const savedAgentValue = localStorage.getItem("agent_config_value") || savedConnectionString;

    setLocalSettings({
      connectionString: savedConnectionString,
      theme: savedTheme,
      defaultEntity: savedEntity,
      agentConfig: {
        name: savedAgentName,
        value: savedAgentValue,
      },
    });
  }, []);

  const handleSave = () => {
    setSaveStatus("saving");

    // Save agent configuration (Name/Value pattern)
    localStorage.setItem("agent_config_name", localSettings.agentConfig.name);
    localStorage.setItem("agent_config_value", localSettings.agentConfig.value);

    // Also set the connection string for backward compatibility
    agentService.setConnectionString(localSettings.agentConfig.value);

    // Save other settings
    localStorage.setItem("app_theme", localSettings.theme);
    localStorage.setItem("default_entity", localSettings.defaultEntity);

    // Update app settings context (includes demo mode, MCP endpoint, etc.)
    updateAppSettings({
      defaultEntity: localSettings.defaultEntity,
      theme: localSettings.theme,
      copilotConnectionString: localSettings.agentConfig.value,
    });

    setTimeout(() => {
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    }, 500);
  };

  const handleTestMcpConnection = async () => {
    if (!appSettings.mcpEndpoint) {
      setMcpTestStatus("error");
      setMcpTestMessage("Please enter an MCP endpoint first");
      return;
    }

    setMcpTestStatus("testing");
    setMcpTestMessage("");

    try {
      mcpService.setEndpoint(appSettings.mcpEndpoint);
      const result = await mcpService.testConnection();
      if (result.success) {
        setMcpTestStatus("success");
        setMcpTestMessage(result.message);
      } else {
        setMcpTestStatus("error");
        setMcpTestMessage(result.message);
      }
    } catch (error) {
      setMcpTestStatus("error");
      setMcpTestMessage(
        error instanceof Error ? error.message : "MCP connection test failed"
      );
    }
  };

  const handleTestConnection = async () => {
    if (!localSettings.agentConfig.value) {
      setTestStatus("error");
      setTestMessage("Please enter a connection value first");
      return;
    }

    setTestStatus("testing");
    setTestMessage("");

    // Temporarily set the connection string for testing
    agentService.setConnectionString(localSettings.agentConfig.value);

    try {
      const result = await agentService.testConnection();
      if (result.success) {
        setTestStatus("success");
        setTestMessage(result.message);
      } else {
        setTestStatus("error");
        setTestMessage(result.message);
      }
    } catch (error) {
      setTestStatus("error");
      setTestMessage(
        error instanceof Error ? error.message : "Connection test failed"
      );
    }
  };

  const handleCopyValue = () => {
    navigator.clipboard.writeText(localSettings.agentConfig.value);
  };

  const handlePasteValue = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setLocalSettings({
        ...localSettings,
        agentConfig: { ...localSettings.agentConfig, value: text },
      });
    } catch (error) {
      console.error("Failed to paste from clipboard:", error);
    }
  };

  const downloadCSV = (csv: string, filename: string) => {
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportRolesCSV = () => {
    const headers = ["ID", "Name", "Description", "Icon", "Color", "Type"];
    const rows = allRoles.map((role) => [
      role.id,
      role.name,
      role.description,
      role.icon,
      role.color,
      role.type,
    ]);
    const csv = [headers.join("\t"), ...rows.map((row) => row.join("\t"))].join("\n");
    downloadCSV(csv, "roles_export.csv");
  };

  const handleExportPromptsCSV = () => {
    const headers = ["Role ID", "Role Name", "Prompt ID", "Title", "Text", "Category", "Role"];
    const rows = allPrompts.map((prompt) => [
      prompt.roleId,
      prompt.roleName,
      prompt.id,
      prompt.title,
      prompt.text,
      prompt.category,
      prompt.role,
    ]);
    const csv = [headers.join("\t"), ...rows.map((row) => row.join("\t"))].join("\n");
    downloadCSV(csv, "prompts_export.csv");
  };

  const renderCopilotSettings = () => (
    <div className="settings-section">
      <div className="settings-section-header">
        <Bot size={24} className="settings-section-icon" />
        <div>
          <h2>Microsoft 365 Agents SDK</h2>
          <p>Connect your app to a Copilot Studio agent using the Agents SDK</p>
        </div>
      </div>

      <div className="settings-card">
        <div className="form-group">
          <label htmlFor="agentConfigName">
            <Link size={16} />
            Agent Name
          </label>
          <p className="form-help-text">
            A friendly name to identify this agent connection
          </p>
          <input
            id="agentConfigName"
            type="text"
            value={localSettings.agentConfig.name}
            onChange={(e) =>
              setLocalSettings({
                ...localSettings,
                agentConfig: { ...localSettings.agentConfig, name: e.target.value },
              })
            }
            placeholder="ERP Prompt Library Agent"
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="agentConfigValue">
            <Link size={16} />
            Token Endpoint
          </label>
          <p className="form-help-text">
            The Direct Line token endpoint URL from Copilot Studio
          </p>
          <div className="input-with-actions">
            <input
              id="agentConfigValue"
              type={showConnectionString ? "text" : "password"}
              value={localSettings.agentConfig.value}
              onChange={(e) =>
                setLocalSettings({
                  ...localSettings,
                  agentConfig: { ...localSettings.agentConfig, value: e.target.value },
                })
              }
              placeholder="https://...environment.api.powerplatform.com/powervirtualagents/botsbyschema/copilots.../directline/token?api-version=2022-03-01-preview"
              className="form-input"
            />
            <button
              type="button"
              className="input-action-btn"
              onClick={() => setShowConnectionString(!showConnectionString)}
              title={showConnectionString ? "Hide" : "Show"}
            >
              {showConnectionString ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            <button
              type="button"
              className="input-action-btn"
              onClick={handlePasteValue}
              title="Paste from clipboard"
            >
              <ClipboardPaste size={18} />
            </button>
            <button
              type="button"
              className="input-action-btn"
              onClick={handleCopyValue}
              title="Copy"
              disabled={!localSettings.agentConfig.value}
            >
              <Copy size={18} />
            </button>
          </div>
        </div>

        <div className="settings-actions-row">
          <button
            type="button"
            className={`btn btn-secondary ${
              testStatus === "testing" ? "btn-loading" : ""
            }`}
            onClick={handleTestConnection}
            disabled={testStatus === "testing" || !localSettings.agentConfig.value}
          >
            {testStatus === "testing" ? (
              <>
                <Loader2 size={18} className="spin" />
                Testing...
              </>
            ) : (
              <>
                <TestTube size={18} />
                Test Connection
              </>
            )}
          </button>

          {testStatus === "success" && (
            <div className="test-result success">
              <CheckCircle size={18} />
              {testMessage}
            </div>
          )}

          {testStatus === "error" && (
            <div className="test-result error">
              <XCircle size={18} />
              {testMessage}
            </div>
          )}
        </div>

        <div className="settings-info-box">
          <h4>How to get your agent configuration:</h4>
          <ol>
            <li>
              Open{" "}
              <a
                href="https://copilotstudio.microsoft.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                Copilot Studio <ExternalLink size={12} />
              </a>
            </li>
            <li>Select your agent</li>
            <li>
              Go to <strong>Settings</strong> → <strong>Channels</strong> → <strong>Mobile app</strong>
            </li>
            <li>Copy the <strong>Token Endpoint</strong> URL as the Value</li>
          </ol>
          <p className="form-help-text" style={{ marginTop: "12px" }}>
            Learn more about the{" "}
            <a
              href="https://learn.microsoft.com/en-us/microsoft-365/agents-sdk/quickstart"
              target="_blank"
              rel="noopener noreferrer"
            >
              Microsoft 365 Agents SDK <ExternalLink size={12} />
            </a>
          </p>
        </div>
      </div>
    </div>
  );

  const renderAppearanceSettings = () => (
    <div className="settings-section">
      <div className="settings-section-header">
        <Palette size={24} className="settings-section-icon" />
        <div>
          <h2>Appearance</h2>
          <p>Customize the look and feel of your application</p>
        </div>
      </div>

      <div className="settings-card">
        <div className="form-group">
          <label>Theme</label>
          <div className="theme-selector">
            {(["light", "dark", "system"] as const).map((theme) => (
              <button
                type="button"
                key={theme}
                className={`theme-option ${
                  localSettings.theme === theme ? "active" : ""
                }`}
                onClick={() => setLocalSettings({ ...localSettings, theme })}
              >
                {theme.charAt(0).toUpperCase() + theme.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Chat Mode</label>
          <p className="form-help-text">
            Choose how the chat interface is displayed
          </p>
          <div className="theme-selector">
            {(["embedded", "fullpage"] as const).map((mode) => (
              <button
                type="button"
                key={mode}
                className={`theme-option ${
                  appSettings.chatMode === mode ? "active" : ""
                }`}
                onClick={() => updateAppSettings({ chatMode: mode })}
              >
                <MessageSquare size={16} />
                {mode === "embedded" ? "Embedded" : "Full Page"}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderDataSettings = () => (
    <div className="settings-section">
      <div className="settings-section-header">
        <Database size={24} className="settings-section-icon" />
        <div>
          <h2>Data & Defaults</h2>
          <p>Configure data sources and default values</p>
        </div>
      </div>

      {/* Demo Mode Toggle */}
      <div className="settings-card">
        <div className="form-group">
          <div className="toggle-row">
            <div className="toggle-label">
              <label>Demo Mode</label>
              <p className="form-help-text">
                When enabled, the app uses sample data instead of connecting to live data sources.
                Useful for demonstrations and testing.
              </p>
            </div>
            <button
              type="button"
              className={`toggle-button ${appSettings.enableDemoData ? "active" : ""}`}
              onClick={() => updateAppSettings({ enableDemoData: !appSettings.enableDemoData })}
              aria-pressed={appSettings.enableDemoData ? "true" : "false"}
            >
              {appSettings.enableDemoData ? (
                <ToggleRight size={32} className="toggle-icon on" />
              ) : (
                <ToggleLeft size={32} className="toggle-icon off" />
              )}
              <span className="toggle-text">
                {appSettings.enableDemoData ? "Enabled" : "Disabled"}
              </span>
            </button>
          </div>
        </div>

        {appSettings.enableDemoData && (
          <div className="settings-info-box info">
            <p>
              <strong>Demo Mode Active:</strong> The app is using sample data.
              Legal entities, prompts, and other data will be loaded from built-in demo datasets.
            </p>
          </div>
        )}
      </div>

      {/* MCP Configuration */}
      <div className="settings-card">
        <div className="form-group">
          <label htmlFor="mcpEndpoint">
            <Server size={16} />
            MCP Endpoint (F&O Integration)
          </label>
          <p className="form-help-text">
            Connect to your F&O MCP server to fetch live legal entities and other data.
            {appSettings.enableDemoData && " (Disabled while Demo Mode is active)"}
          </p>
          <div className="input-with-actions">
            <input
              id="mcpEndpoint"
              type={showMcpEndpoint ? "text" : "password"}
              value={appSettings.mcpEndpoint}
              onChange={(e) => updateAppSettings({ mcpEndpoint: e.target.value })}
              placeholder="http://localhost:3000/mcp or your MCP server URL"
              className="form-input"
              disabled={appSettings.enableDemoData}
            />
            <button
              type="button"
              className="input-action-btn"
              onClick={() => setShowMcpEndpoint(!showMcpEndpoint)}
              title={showMcpEndpoint ? "Hide" : "Show"}
            >
              {showMcpEndpoint ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="settings-actions-row">
          <button
            type="button"
            className={`btn btn-secondary ${
              mcpTestStatus === "testing" ? "btn-loading" : ""
            }`}
            onClick={handleTestMcpConnection}
            disabled={mcpTestStatus === "testing" || !appSettings.mcpEndpoint || appSettings.enableDemoData}
          >
            {mcpTestStatus === "testing" ? (
              <>
                <Loader2 size={18} className="spin" />
                Testing...
              </>
            ) : (
              <>
                <TestTube size={18} />
                Test MCP Connection
              </>
            )}
          </button>

          {mcpTestStatus === "success" && (
            <div className="test-result success">
              <CheckCircle size={18} />
              {mcpTestMessage}
            </div>
          )}

          {mcpTestStatus === "error" && (
            <div className="test-result error">
              <XCircle size={18} />
              {mcpTestMessage}
            </div>
          )}
        </div>
      </div>

      {/* Default Entity */}
      <div className="settings-card">
        <div className="form-group">
          <label htmlFor="defaultEntity">Default Entity</label>
          <p className="form-help-text">
            The entity that will be selected by default when the app loads
          </p>
          <select
            id="defaultEntity"
            value={localSettings.defaultEntity}
            onChange={(e) =>
              setLocalSettings({ ...localSettings, defaultEntity: e.target.value })
            }
            className="form-select"
          >
            {demoEntities.map((entity) => (
              <option key={entity.code} value={entity.code}>
                {entity.code} - {entity.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );

  const renderAdminSettings = () => (
    <div className="settings-section">
      <div className="settings-section-header">
        <Grid3x3 size={24} className="settings-section-icon" />
        <div>
          <h2>Content Management</h2>
          <p>Export and manage roles and prompts</p>
        </div>
      </div>

      {/* Roles Management */}
      <div className="settings-card">
        <div className="form-group">
          <label>
            <Grid3x3 size={16} />
            Roles & Tiles
          </label>
          <p className="form-help-text">
            Export your roles and tiles data for backup or migration. Currently {allRoles.length} roles configured.
          </p>
          <div className="settings-actions-row">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleExportRolesCSV}
            >
              <Download size={18} />
              Export Roles CSV
            </button>
          </div>
        </div>
      </div>

      {/* Prompts Management */}
      <div className="settings-card">
        <div className="form-group">
          <label>
            <FileText size={16} />
            Prompts
          </label>
          <p className="form-help-text">
            Export your prompts data for backup or migration. Currently {allPrompts.length} prompts configured.
          </p>
          <div className="settings-actions-row">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleExportPromptsCSV}
            >
              <Download size={18} />
              Export Prompts CSV
            </button>
          </div>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="settings-card">
        <div className="settings-info-box info">
          <h4>Content Summary</h4>
          <ul style={{ margin: "12px 0 0 0", paddingLeft: "20px" }}>
            <li><strong>{roles.length}</strong> Roles</li>
            <li><strong>{processes.length}</strong> Processes</li>
            <li><strong>{allPrompts.length}</strong> Total Prompts</li>
          </ul>
        </div>
      </div>
    </div>
  );

  return (
    <div className="settings-page">
      <header className="settings-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          <ArrowLeft size={20} />
        </button>
        <div className="settings-header-title">
          <Settings size={24} />
          <h1>Settings</h1>
        </div>
        <button
          className={`btn btn-primary ${
            saveStatus === "saving" ? "btn-loading" : ""
          }`}
          onClick={handleSave}
        >
          {saveStatus === "saving" ? (
            <>
              <Loader2 size={18} className="spin" />
              Saving...
            </>
          ) : saveStatus === "saved" ? (
            <>
              <CheckCircle size={18} />
              Saved!
            </>
          ) : (
            <>
              <Save size={18} />
              Save Changes
            </>
          )}
        </button>
      </header>

      <div className="settings-layout">
        <nav className="settings-nav">
          <button
            className={`settings-nav-item ${
              activeSection === "copilot" ? "active" : ""
            }`}
            onClick={() => setActiveSection("copilot")}
          >
            <Bot size={20} />
            Copilot Studio
          </button>
          <button
            className={`settings-nav-item ${
              activeSection === "appearance" ? "active" : ""
            }`}
            onClick={() => setActiveSection("appearance")}
          >
            <Palette size={20} />
            Appearance
          </button>
          <button
            className={`settings-nav-item ${
              activeSection === "data" ? "active" : ""
            }`}
            onClick={() => setActiveSection("data")}
          >
            <Database size={20} />
            Data & Defaults
          </button>
          <button
            className={`settings-nav-item ${
              activeSection === "admin" ? "active" : ""
            }`}
            onClick={() => setActiveSection("admin")}
          >
            <Grid3x3 size={20} />
            Content Management
          </button>
        </nav>

        <main className="settings-content">
          {activeSection === "copilot" && renderCopilotSettings()}
          {activeSection === "appearance" && renderAppearanceSettings()}
          {activeSection === "data" && renderDataSettings()}
          {activeSection === "admin" && renderAdminSettings()}
        </main>
      </div>
    </div>
  );
}
