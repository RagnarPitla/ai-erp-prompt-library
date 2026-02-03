// Agent Service for Copilot Studio Integration
// Supports both Direct Line and Copilot Studio Dataverse-backed authenticated endpoints

export interface DirectLineToken {
  token: string;
  expires_in: number;
  conversationId: string;
}

export interface Activity {
  id?: string;
  type: string;
  from: {
    id: string;
    name?: string;
    role?: string;
  };
  text?: string;
  timestamp?: string;
  attachments?: Attachment[];
  suggestedActions?: SuggestedActions;
  value?: unknown;
}

export interface Attachment {
  contentType: string;
  content?: unknown;
  contentUrl?: string;
  name?: string;
}

export interface SuggestedActions {
  actions: CardAction[];
}

export interface CardAction {
  type: string;
  title: string;
  value: string;
}

export interface Conversation {
  conversationId: string;
  token?: string;
  expires_in?: number;
  streamUrl?: string;
}

export interface CopilotStudioResponse {
  conversationId: string;
  activities?: Activity[];
}

export interface AgentConfig {
  connectionString: string;
  apiKey?: string;
}

// Token provider function type - allows injecting the auth context's getAccessToken
type TokenProvider = () => Promise<string | null>;

// Storage keys
const STORAGE_KEYS = {
  CONNECTION_STRING: "copilot_connection_string",
  API_KEY: "copilot_api_key",
  CONVERSATION_ID: "copilot_conversation_id",
};

class AgentService {
  private connectionString: string = "";
  private apiKey: string = "";
  private conversationId: string = "";
  private isDataverseBacked: boolean = false;
  private webSocket: WebSocket | null = null;
  private messageCallbacks: ((activity: Activity) => void)[] = [];
  private tokenProvider: TokenProvider | null = null;
  private cachedToken: string | null = null;
  private isPowerAppsContext: boolean = false;

  constructor() {
    // Check if running inside Power Apps
    this.isPowerAppsContext = this.detectPowerAppsContext();

    // Load saved settings
    this.connectionString =
      localStorage.getItem(STORAGE_KEYS.CONNECTION_STRING) || "";
    this.apiKey = localStorage.getItem(STORAGE_KEYS.API_KEY) || "";
    this.detectEndpointType();
  }

  // Detect if running inside Power Apps iframe
  private detectPowerAppsContext(): boolean {
    try {
      // Check if we're in an iframe
      if (window.parent === window) return false;

      // Check for Power Apps specific context
      if ((window as unknown as { __IS_POWER_APPS__?: boolean }).__IS_POWER_APPS__) {
        return true;
      }

      // Check ancestor origins for Power Apps domains
      const ancestorOrigins = window.location.ancestorOrigins;
      if (ancestorOrigins && ancestorOrigins.length > 0) {
        const origin = ancestorOrigins[0];
        return origin.includes('powerapps.com') ||
               origin.includes('dynamics.com') ||
               origin.includes('powerplatform');
      }

      return false;
    } catch {
      // If we can't access parent (cross-origin), assume not Power Apps
      return false;
    }
  }

  // Check if external API calls are blocked
  isExternalCallsBlocked(): boolean {
    return this.isPowerAppsContext;
  }

  private detectEndpointType(): void {
    // Detect if this is a Dataverse-backed authenticated endpoint
    this.isDataverseBacked = this.connectionString.includes(
      "dataverse-backed/authenticated"
    );
  }

  // Set the token provider (called from AuthContext)
  setTokenProvider(provider: TokenProvider): void {
    this.tokenProvider = provider;
  }

  // Set a direct access token (for immediate use)
  setAccessToken(token: string | null): void {
    this.cachedToken = token;
  }

  // Get the current access token (from provider or cached)
  private async getAccessToken(): Promise<string | null> {
    if (this.tokenProvider) {
      const token = await this.tokenProvider();
      if (token) {
        this.cachedToken = token;
        return token;
      }
    }
    return this.cachedToken || this.apiKey || null;
  }

  // Configuration methods
  getConnectionString(): string {
    return this.connectionString;
  }

  setConnectionString(connectionString: string): void {
    this.connectionString = connectionString;
    localStorage.setItem(STORAGE_KEYS.CONNECTION_STRING, connectionString);
    this.detectEndpointType();
    // Reset conversation when connection string changes
    this.conversationId = "";
  }

  getApiKey(): string {
    return this.apiKey;
  }

  setApiKey(apiKey: string): void {
    this.apiKey = apiKey;
    localStorage.setItem(STORAGE_KEYS.API_KEY, apiKey);
  }

  isConfigured(): boolean {
    return !!this.connectionString;
  }

  getEndpointType(): string {
    if (this.isDataverseBacked) {
      return "Copilot Studio (Authenticated)";
    }
    if (this.connectionString.includes("directline")) {
      return "Direct Line";
    }
    if (this.connectionString.includes("copilotstudio")) {
      return "Copilot Studio";
    }
    return "Unknown";
  }

  // Check if authentication is required for the current endpoint
  requiresAuthentication(): boolean {
    return this.isDataverseBacked;
  }

  // Check if we have a valid token
  async hasValidToken(): Promise<boolean> {
    const token = await this.getAccessToken();
    return !!token;
  }

  // Start a new conversation with Copilot Studio
  async startConversation(): Promise<Conversation> {
    if (!this.connectionString) {
      throw new Error(
        "Connection string not configured. Please set it in Settings."
      );
    }

    // Block external calls in Power Apps context
    if (this.isPowerAppsContext) {
      throw new Error(
        "External API calls are not supported when running inside Power Apps. Please use Power Apps connectors or run the app standalone."
      );
    }

    try {
      // For Copilot Studio endpoints, POST to start a conversation
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };

      // Get access token for authenticated endpoints
      const accessToken = await this.getAccessToken();
      if (accessToken) {
        headers["Authorization"] = `Bearer ${accessToken}`;
      } else if (this.isDataverseBacked) {
        throw new Error(
          "Authentication required. Please sign in with your Microsoft account to use this agent."
        );
      }

      const response = await fetch(this.connectionString, {
        method: "POST",
        headers,
        body: JSON.stringify({
          // Empty body to start conversation
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to start conversation: ${response.status} - ${errorText}`
        );
      }

      const data: CopilotStudioResponse = await response.json();
      this.conversationId = data.conversationId;

      // Store conversation ID for session persistence
      localStorage.setItem(STORAGE_KEYS.CONVERSATION_ID, this.conversationId);

      return {
        conversationId: this.conversationId,
      };
    } catch (error) {
      console.error("Error starting conversation:", error);
      throw error;
    }
  }

  // Send a message to the agent
  async sendMessage(
    text: string,
    entityContext?: { code: string; name: string }
  ): Promise<Activity[]> {
    if (!this.conversationId) {
      await this.startConversation();
    }

    // Build the conversation URL with the conversation ID
    const conversationUrl = this.buildConversationUrl();

    const activity: Activity = {
      type: "message",
      from: {
        id: "user",
        name: "User",
      },
      text: text,
      value: entityContext
        ? {
            entity: entityContext.code,
            entityName: entityContext.name,
          }
        : undefined,
    };

    try {
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };

      // Get access token for authenticated endpoints
      const accessToken = await this.getAccessToken();
      if (accessToken) {
        headers["Authorization"] = `Bearer ${accessToken}`;
      }

      const response = await fetch(conversationUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          activity,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to send message: ${response.status} - ${errorText}`
        );
      }

      const data = await response.json();

      // Return bot activities from the response
      if (data.activities) {
        return data.activities.filter(
          (a: Activity) => a.from.role === "bot" || a.from.id === "bot"
        );
      }

      return [];
    } catch (error) {
      console.error("Error sending message:", error);
      throw error;
    }
  }

  private buildConversationUrl(): string {
    // For Copilot Studio, the conversation URL includes the conversation ID
    // Format: baseUrl/conversations/{conversationId}/activities
    const baseUrl = this.connectionString.split("/conversations")[0];
    const apiVersion = this.connectionString.includes("api-version=")
      ? this.connectionString.split("api-version=")[1].split("&")[0]
      : "2022-03-01-preview";

    return `${baseUrl}/conversations/${this.conversationId}/activities?api-version=${apiVersion}`;
  }

  // Poll for new messages (for non-WebSocket scenarios)
  async pollMessages(): Promise<Activity[]> {
    if (!this.conversationId) {
      return [];
    }

    try {
      const conversationUrl = this.buildConversationUrl();
      const headers: HeadersInit = {};

      // Get access token for authenticated endpoints
      const accessToken = await this.getAccessToken();
      if (accessToken) {
        headers["Authorization"] = `Bearer ${accessToken}`;
      }

      const response = await fetch(conversationUrl, {
        method: "GET",
        headers,
      });

      if (!response.ok) {
        return [];
      }

      const data = await response.json();
      return data.activities || [];
    } catch (error) {
      console.error("Error polling messages:", error);
      return [];
    }
  }

  // Connect to WebSocket for real-time messages (if available)
  connectWebSocket(onMessage: (activity: Activity) => void): void {
    this.messageCallbacks.push(onMessage);
    // Note: Copilot Studio authenticated endpoints may not support WebSocket
    // Messages are typically received in the response to sendMessage
    console.log(
      "WebSocket connection is not supported for authenticated Copilot Studio endpoints. Using request/response pattern."
    );
  }

  // Disconnect WebSocket
  disconnectWebSocket(): void {
    if (this.webSocket) {
      this.webSocket.close();
      this.webSocket = null;
    }
    this.messageCallbacks = [];
  }

  // End the current conversation
  endConversation(): void {
    this.conversationId = "";
    localStorage.removeItem(STORAGE_KEYS.CONVERSATION_ID);
    this.disconnectWebSocket();
  }

  // Test connection by starting a test conversation
  async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      const conversation = await this.startConversation();
      // End the test conversation
      this.endConversation();
      return {
        success: true,
        message: `Connection successful! Endpoint type: ${this.getEndpointType()}. Conversation ID: ${conversation.conversationId.substring(
          0,
          8
        )}...`,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Connection failed";

      // Provide helpful hints based on error
      let hint = "";
      if (errorMessage.includes("401") || errorMessage.includes("403")) {
        hint =
          " This endpoint requires authentication. You may need to configure an API key or use Azure AD authentication.";
      } else if (errorMessage.includes("404")) {
        hint =
          " The endpoint was not found. Please verify your connection string is correct and the bot is published.";
      } else if (
        errorMessage.includes("CORS") ||
        errorMessage.includes("fetch")
      ) {
        hint =
          " There may be a CORS issue. The Copilot Studio endpoint may not allow browser requests. Consider using a backend proxy.";
      }

      return {
        success: false,
        message: errorMessage + hint,
      };
    }
  }
}

// Export singleton instance
export const agentService = new AgentService();
