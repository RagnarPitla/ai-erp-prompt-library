import { useState, useCallback, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MoreVertical,
  AlertCircle,
  LogIn,
} from "lucide-react";
import { roles, processes } from "../data/roles";
import { Message, Prompt } from "../types";
import { RoleIcon } from "../components/RoleIcon";
import { EntitySelector } from "../components/EntitySelector";
import { CopilotStyleChat } from "../components/CopilotStyleChat";
import { Sidebar } from "../components/Sidebar";
import { agentService, Activity } from "../services/agentService";
import { useAuth } from "../context/AuthContext";

export function RoleDetailPage() {
  const { roleId } = useParams<{ roleId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, getCopilotStudioToken } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAgentConfigured, setIsAgentConfigured] = useState(false);
  const [requiresAuth, setRequiresAuth] = useState(false);
  const [selectedEntity] = useState({
    code: "USMF",
    name: "Contoso Entertainment System USA",
  });
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const allRoles = [...roles, ...processes];
  const role = allRoles.find((r) => r.id === roleId);

  // Determine if this is a role or process - must be before any conditional returns (React hooks rules)
  const isProcess = processes.some((p) => p.id === roleId);
  const [activeTab, setActiveTab] = useState<"role" | "process">(
    isProcess ? "process" : "role"
  );

  // Check if agent is configured and set up token provider
  useEffect(() => {
    const configured = agentService.isConfigured();
    setIsAgentConfigured(configured);
    setRequiresAuth(agentService.requiresAuthentication());

    // Check if running in Power Apps (external calls blocked)
    if (agentService.isExternalCallsBlocked()) {
      setIsAgentConfigured(false); // Force demo mode in Power Apps
    }

    // Set up the token provider for the agent service
    agentService.setTokenProvider(getCopilotStudioToken);
  }, [getCopilotStudioToken]);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, []);

  // Generate a lighter shade for gradient end
  const lightenColor = (hex: string, percent: number) => {
    const num = parseInt(hex.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = ((num >> 8) & 0x00ff) + amt;
    const B = (num & 0x0000ff) + amt;
    return (
      "#" +
      (
        0x1000000 +
        (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
        (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
        (B < 255 ? (B < 1 ? 0 : B) : 255)
      )
        .toString(16)
        .slice(1)
    );
  };

  const generateId = () => Math.random().toString(36).substring(2, 9);

  // Simulate AI response for demo mode (when agent is not configured)
  const simulateAIResponse = async (userMessage: string): Promise<string> => {
    await new Promise((resolve) =>
      setTimeout(resolve, 1000 + Math.random() * 1000)
    );

    const responses = [
      `I understand you're asking about "${userMessage.slice(
        0,
        50
      )}...". Let me help you with that!`,
      `Great question! Based on your ${
        role?.name || "user"
      } role, here's what I'd suggest...`,
      `Thanks for your message. As your AI assistant, I can help you explore this topic further.`,
      `I've analyzed your request. Here are some insights that might be helpful for you.`,
    ];

    return (
      responses[Math.floor(Math.random() * responses.length)] +
      `\n\n⚠️ This is a demo response. Configure your Copilot Studio connection in Settings for real AI-powered responses.`
    );
  };

  // Poll for agent responses
  const pollForResponses = async () => {
    try {
      const activities = await agentService.pollMessages();

      const botMessages = activities.filter(
        (activity: Activity) =>
          (activity.from.role === "bot" || activity.from.id === "bot") &&
          activity.type === "message"
      );

      botMessages.forEach((activity: Activity) => {
        const existingMessage = messages.find((m) => m.id === activity.id);
        if (!existingMessage && activity.text) {
          const assistantMessage: Message = {
            id: activity.id || generateId(),
            content: activity.text,
            role: "assistant",
            timestamp: new Date(activity.timestamp || Date.now()),
          };
          setMessages((prev) => [...prev, assistantMessage]);
          setIsLoading(false);

          // Stop polling after receiving a response
          if (pollingRef.current) {
            clearInterval(pollingRef.current);
            pollingRef.current = null;
          }
        }
      });
    } catch (error) {
      console.error("Error polling for responses:", error);
    }
  };

  const handleSendMessage = useCallback(
    async (content: string) => {
      if (!content.trim()) return;

      const userMessage: Message = {
        id: generateId(),
        content,
        role: "user",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      try {
        if (isAgentConfigured) {
          // Use real agent service
          await agentService.sendMessage(content, selectedEntity);

          // Start polling for responses
          pollingRef.current = setInterval(pollForResponses, 1000);

          // Stop polling after 30 seconds timeout
          setTimeout(() => {
            if (pollingRef.current) {
              clearInterval(pollingRef.current);
              pollingRef.current = null;
              setIsLoading(false);
            }
          }, 30000);
        } else {
          // Use simulated response
          const response = await simulateAIResponse(content);

          const assistantMessage: Message = {
            id: generateId(),
            content: response,
            role: "assistant",
            timestamp: new Date(),
          };

          setMessages((prev) => [...prev, assistantMessage]);
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Error getting response:", error);

        const errorMessage: Message = {
          id: generateId(),
          content: `❌ Error: ${
            error instanceof Error ? error.message : "Failed to get response"
          }. Please check your connection settings.`,
          role: "assistant",
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, errorMessage]);
        setIsLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isAgentConfigured, selectedEntity, messages]
  );

  const handlePromptClick = (_prompt: Prompt) => {
    // Handled by CopilotStyleChat - this is just for compatibility
  };

  if (!role) {
    return (
      <div className="app-layout">
        <Sidebar activeTab="role" onTabChange={() => {}} />
        <div className="main-area">
          <div className="role-detail-page">
            <div className="role-not-found">
              <h2>Role not found</h2>
              <button type="button" onClick={() => navigate("/")}>Go back home</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const headerGradientStyle = role
    ? {
        borderImage: `linear-gradient(90deg, ${role.color} 0%, ${lightenColor(
          role.color,
          30
        )} 100%) 1`,
      }
    : {};

  return (
    <div className="app-layout">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="main-area">
        <div className="role-detail-page">
          <header className="role-detail-header" style={headerGradientStyle}>
            <button type="button" className="back-button" onClick={() => navigate("/")} title="Go back">
              <ArrowLeft size={20} />
            </button>
            <div className="role-detail-title">
              <RoleIcon icon={role.icon} size={24} color={role.color} />
              <span>{role.name}</span>
            </div>
            <div className="role-header-spacer"></div>
            <EntitySelector />
            <div className="role-detail-actions">
              <button type="button" className="icon-btn" title="More options">
                <MoreVertical size={18} />
              </button>
            </div>
          </header>

          {/* Auth/Config Banners */}
          {isAgentConfigured && requiresAuth && !isAuthenticated && (
            <div className="agent-warning-banner auth-required">
              <AlertCircle size={18} />
              <span>
                Sign in required to connect to the Copilot Studio agent.
              </span>
              <button type="button" onClick={() => navigate("/login")} className="banner-link">
                <LogIn size={14} />
                Sign in with Microsoft
              </button>
            </div>
          )}

          {/* Copilot Style Chat */}
          <div className="role-detail-content copilot-content">
            <CopilotStyleChat
              roleName={role.name}
              roleIcon={role.icon}
              roleColor={role.color}
              prompts={role.prompts}
              messages={messages}
              isLoading={isLoading}
              onSendMessage={handleSendMessage}
              onPromptClick={handlePromptClick}
              isConfigured={isAgentConfigured}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

