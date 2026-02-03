// Todo Page for Setup Tasks

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  ExternalLink,
  Copy,
  Check,
  ClipboardList,
  Settings,
  Key,
  FileCode,
  RefreshCw,
  LogIn,
} from "lucide-react";

interface TodoItem {
  id: string;
  title: string;
  description?: string;
  steps?: string[];
  link?: { url: string; text: string };
  code?: string;
  completed: boolean;
}

const STORAGE_KEY = "setup_todos";

const initialTodos: TodoItem[] = [
  {
    id: "azure-app-registration",
    title: "Create Azure AD App Registration",
    description:
      "Register your application in Azure Portal to enable Microsoft authentication.",
    steps: [
      "Go to Azure Portal → Microsoft Entra ID → App registrations",
      "Click 'New registration'",
      "Name: 'Copilot Prompt Library' (or your preferred name)",
      "Supported account types: Choose based on your organization",
      "Redirect URI: Select 'Single-page application (SPA)' → http://localhost:5174",
      "Click 'Register'",
      "Copy the 'Application (client) ID' from the Overview page",
      "Copy the 'Directory (tenant) ID' from the Overview page",
    ],
    link: {
      url: "https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade",
      text: "Open Azure Portal - App Registrations",
    },
    completed: false,
  },
  {
    id: "api-permissions",
    title: "Configure API Permissions (Optional)",
    description: "Add required API permissions for Copilot Studio access.",
    steps: [
      "In your App Registration, go to 'API permissions'",
      "Click 'Add a permission'",
      "Select 'Microsoft Graph' → 'Delegated permissions'",
      "Add: User.Read, profile, openid, email",
      "Optionally add Power Platform API permissions if available",
      "Click 'Grant admin consent' if you have admin rights",
    ],
    completed: false,
  },
  {
    id: "create-env-file",
    title: "Create .env.local File",
    description:
      "Create the environment configuration file with your Azure AD credentials.",
    steps: [
      "Create a new file named '.env.local' in your project root",
      "Add your Azure AD configuration (see code below)",
      "Replace the placeholder values with your actual IDs",
    ],
    code: `VITE_AZURE_CLIENT_ID=your-application-client-id-here
VITE_AZURE_TENANT_ID=your-directory-tenant-id-here
VITE_REDIRECT_URI=http://localhost:5174`,
    completed: false,
  },
  {
    id: "restart-server",
    title: "Restart Development Server",
    description:
      "Restart the dev server to load the new environment variables.",
    steps: [
      "Stop the current dev server (Ctrl+C in terminal)",
      "Run 'npm run dev' to restart",
      "Verify the app loads at http://localhost:5174",
    ],
    completed: false,
  },
  {
    id: "test-login",
    title: "Test Microsoft Sign-In",
    description: "Navigate to the login page and test the authentication flow.",
    steps: [
      "Navigate to /login in your app",
      "Click 'Sign in with Microsoft'",
      "Complete the Microsoft sign-in flow",
      "Verify you are redirected back to the app",
      "Check that your name appears in the header",
    ],
    link: {
      url: "/login",
      text: "Go to Login Page",
    },
    completed: false,
  },
  {
    id: "configure-copilot",
    title: "Configure Copilot Studio Connection",
    description: "Add your Copilot Studio connection string in Settings.",
    steps: [
      "Navigate to Settings (gear icon in header)",
      "Paste your Copilot Studio connection string",
      "Click 'Test Connection' to verify",
      "Save your settings",
    ],
    link: {
      url: "/settings",
      text: "Go to Settings",
    },
    completed: false,
  },
];

export function TodoPage() {
  const navigate = useNavigate();
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Load todos from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const savedTodos = JSON.parse(saved);
      // Merge with initial todos to handle new items
      const merged = initialTodos.map((initial) => {
        const saved = savedTodos.find((s: TodoItem) => s.id === initial.id);
        return saved ? { ...initial, completed: saved.completed } : initial;
      });
      setTodos(merged);
    } else {
      setTodos(initialTodos);
    }
  }, []);

  // Save todos to localStorage
  useEffect(() => {
    if (todos.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    }
  }, [todos]);

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const copyCode = async (code: string, id: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const resetTodos = () => {
    setTodos(initialTodos);
    localStorage.removeItem(STORAGE_KEY);
  };

  const completedCount = todos.filter((t) => t.completed).length;
  const progress = todos.length > 0 ? (completedCount / todos.length) * 100 : 0;

  return (
    <div className="todo-page">
      <header className="todo-header">
        <button className="back-btn" onClick={() => navigate("/")}>
          <ArrowLeft size={20} />
          Back
        </button>
        <div className="todo-header-content">
          <div className="todo-header-icon">
            <ClipboardList size={28} />
          </div>
          <div>
            <h1>Setup Checklist</h1>
            <p>Complete these steps to configure Azure AD authentication</p>
          </div>
        </div>
        <button
          className="reset-btn"
          onClick={resetTodos}
          title="Reset all tasks"
        >
          <RefreshCw size={16} />
          Reset
        </button>
      </header>

      <div className="todo-progress">
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="progress-text">
          {completedCount} of {todos.length} completed
        </span>
      </div>

      <div className="todo-list">
        {todos.map((todo, index) => (
          <div
            key={todo.id}
            className={`todo-item ${todo.completed ? "completed" : ""}`}
          >
            <div
              className="todo-item-header"
              onClick={() => toggleTodo(todo.id)}
            >
              <div className="todo-checkbox">
                {todo.completed ? (
                  <CheckCircle2 size={24} className="checked" />
                ) : (
                  <Circle size={24} />
                )}
              </div>
              <div className="todo-number">{index + 1}</div>
              <div className="todo-title-section">
                <h3>{todo.title}</h3>
                {todo.description && <p>{todo.description}</p>}
              </div>
            </div>

            {todo.steps && (
              <ol className="todo-steps">
                {todo.steps.map((step, stepIndex) => (
                  <li key={stepIndex}>{step}</li>
                ))}
              </ol>
            )}

            {todo.code && (
              <div className="todo-code">
                <div className="code-header">
                  <FileCode size={14} />
                  <span>.env.local</span>
                  <button
                    className="copy-btn"
                    onClick={() => copyCode(todo.code!, todo.id)}
                  >
                    {copiedId === todo.id ? (
                      <>
                        <Check size={14} />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <pre>{todo.code}</pre>
              </div>
            )}

            {todo.link && (
              <a
                href={todo.link.url}
                target={todo.link.url.startsWith("http") ? "_blank" : undefined}
                rel={
                  todo.link.url.startsWith("http")
                    ? "noopener noreferrer"
                    : undefined
                }
                className="todo-link"
                onClick={(e) => {
                  if (!todo.link!.url.startsWith("http")) {
                    e.preventDefault();
                    navigate(todo.link!.url);
                  }
                }}
              >
                {todo.link.url.startsWith("http") ? (
                  <ExternalLink size={14} />
                ) : todo.link.url === "/login" ? (
                  <LogIn size={14} />
                ) : (
                  <Settings size={14} />
                )}
                {todo.link.text}
              </a>
            )}
          </div>
        ))}
      </div>

      <div className="todo-footer">
        <Key size={16} />
        <span>
          Once all steps are complete, you'll be able to authenticate with
          Microsoft and connect to your Copilot Studio agent.
        </span>
      </div>
    </div>
  );
}
