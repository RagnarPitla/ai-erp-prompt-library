// Login Page Component

import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogIn,
  Shield,
  Bot,
  Loader2,
  AlertCircle,
  CheckCircle,
  Settings,
  Key,
} from "lucide-react";
import { useAuth, isAuthConfigured } from "../context/AuthContext";

export function LoginPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, login, user, error } = useAuth();
  const authConfigured = isAuthConfigured();

  // Redirect to home if already authenticated
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate("/");
    }
  }, [isAuthenticated, isLoading, navigate]);

  const handleLogin = async () => {
    try {
      await login();
      navigate("/");
    } catch (err) {
      console.error("Login failed:", err);
    }
  };

  if (isLoading) {
    return (
      <div className="login-page">
        <div className="login-card">
          <div className="login-loading">
            <Loader2 size={48} className="spin" />
            <p>Checking authentication...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            <Bot size={48} />
          </div>
          <h1>AI Prompt Library</h1>
          <p>Connect to Copilot Studio with your Microsoft account</p>
        </div>

        {!authConfigured && (
          <div className="login-warning">
            <AlertCircle size={20} />
            <div>
              <strong>Azure AD Not Configured</strong>
              <p>
                You need to set up Azure AD App Registration to use
                authentication. Follow the setup guide below.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="login-error">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {isAuthenticated && user && (
          <div className="login-success">
            <CheckCircle size={20} />
            <span>Signed in as {user.userName}</span>
          </div>
        )}

        <div className="login-actions">
          <button
            className="btn btn-primary login-btn"
            onClick={handleLogin}
            disabled={!authConfigured || isLoading}
          >
            <LogIn size={20} />
            Sign in with Microsoft
          </button>

          <button className="btn btn-secondary" onClick={() => navigate("/")}>
            Continue without signing in
          </button>
        </div>

        <div className="login-divider">
          <span>Setup Guide</span>
        </div>

        <div className="login-setup-guide">
          <h3>
            <Settings size={18} />
            Azure AD App Registration Setup
          </h3>

          <ol className="setup-steps">
            <li>
              <strong>Go to Azure Portal</strong>
              <p>
                Navigate to{" "}
                <a
                  href="https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Azure Portal → App registrations
                </a>
              </p>
            </li>
            <li>
              <strong>Create New Registration</strong>
              <p>Click "New registration" and fill in:</p>
              <ul>
                <li>Name: "Copilot Prompt Library"</li>
                <li>
                  Supported account types: Choose based on your organization
                </li>
                <li>
                  Redirect URI: Select "Single-page application (SPA)" →{" "}
                  <code>http://localhost:5173</code>
                </li>
              </ul>
            </li>
            <li>
              <strong>Copy Configuration</strong>
              <p>After registration, copy:</p>
              <ul>
                <li>
                  <Key size={14} /> Application (client) ID
                </li>
                <li>
                  <Key size={14} /> Directory (tenant) ID
                </li>
              </ul>
            </li>
            <li>
              <strong>Configure API Permissions</strong>
              <p>Go to "API permissions" and add:</p>
              <ul>
                <li>Microsoft Graph → User.Read (delegated)</li>
                <li>Power Platform API → user_impersonation (if available)</li>
              </ul>
            </li>
            <li>
              <strong>Create Environment File</strong>
              <p>
                Create a <code>.env.local</code> file in your project root:
              </p>
              <pre className="code-block">
                {`VITE_AZURE_CLIENT_ID=your-client-id
VITE_AZURE_TENANT_ID=your-tenant-id
VITE_REDIRECT_URI=http://localhost:5173`}
              </pre>
            </li>
            <li>
              <strong>Restart the Development Server</strong>
              <p>
                After creating the .env.local file, restart your dev server to
                load the new environment variables.
              </p>
            </li>
          </ol>
        </div>

        <div className="login-footer">
          <Shield size={16} />
          <span>Secured by Microsoft Entra ID (Azure AD)</span>
        </div>
      </div>
    </div>
  );
}
