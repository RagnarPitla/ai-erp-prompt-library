/**
 * Agent Orchestration Service
 *
 * This service provides the core functionality for interacting with
 * Copilot Studio agents via Direct Line API, adapted from the
 * D365 Implementation Agent solution.
 */

// ============================================
// Types and Interfaces
// ============================================

export interface AgentConfig {
  name: string;
  directLineEndpoint: string;
  projectId?: string;
}

export interface ConversationContext {
  type: 'Deliverable' | 'Task' | 'Project' | 'Custom';
  id: string;
  name: string;
  metadata?: Record<string, unknown>;
}

export interface AgentConversation {
  id: string;
  name: string;
  status: ConversationStatus;
  targetAgent: TargetAgent;
  context: ConversationContext;
  projectId: string;
  createdOn: Date;
  modifiedOn: Date;
}

export interface DirectLineActivity {
  type: 'message' | 'event';
  text?: string;
  value?: Record<string, unknown>;
  attachments?: Attachment[];
}

export interface Attachment {
  contentType: string;
  content: unknown;
}

// Status Enums (matching Dataverse option sets)
export enum TaskStatus {
  NEW = 100000100,
  SUBMITTED = 100000200,
  SCHEDULED = 100000300,
  IN_PROGRESS = 100000400,
  WAIT_FOR_REVIEW = 100000500,
  PENDING = 100000600,
  COMPLETED = 100000700,
  COMPLETED_WARNING = 100000800,
  FAILED = 100000900
}

export enum ConversationStatus {
  NEW = 100000100,
  IN_PROGRESS = 100000200,
  WAIT_FOR_REVIEW = 100000300,
  HAND_OVER = 100000400,
  PENDING = 100000500,
  CLOSED = 100000600
}

export enum TargetAgent {
  ORCHESTRATOR = 100000100,
  CONFIGURATION = 100000200,
  PLANNING = 100000300
}

// ============================================
// Direct Line State
// ============================================

interface DirectLineState {
  endpoint: string | null;
  conversationId: string | null;
  token: string | null;
  watermark: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  pollInterval: ReturnType<typeof setInterval> | null;
}

const DIRECT_LINE_BASE_URL = 'https://directline.botframework.com/v3/directline';

// ============================================
// Agent Orchestration Service Class
// ============================================

export class AgentOrchestrationService {
  private state: DirectLineState = {
    endpoint: null,
    conversationId: null,
    token: null,
    watermark: null,
    isConnected: false,
    isConnecting: false,
    pollInterval: null
  };

  private config: AgentConfig;
  private onMessageReceived?: (activity: DirectLineActivity) => void;
  private onStatusChanged?: (status: 'connecting' | 'connected' | 'error' | 'disconnected') => void;

  constructor(config: AgentConfig) {
    this.config = config;
  }

  // ----------------------------------------
  // Event Handlers
  // ----------------------------------------

  public onMessage(callback: (activity: DirectLineActivity) => void): void {
    this.onMessageReceived = callback;
  }

  public onConnectionStatus(callback: (status: 'connecting' | 'connected' | 'error' | 'disconnected') => void): void {
    this.onStatusChanged = callback;
  }

  // ----------------------------------------
  // Connection Management
  // ----------------------------------------

  /**
   * Initialize Direct Line connection
   * 1. Fetch token from endpoint
   * 2. Start conversation
   * 3. Begin message polling
   */
  public async connect(): Promise<boolean> {
    if (this.state.isConnecting || this.state.isConnected) {
      return this.state.isConnected;
    }

    this.state.isConnecting = true;
    this.onStatusChanged?.('connecting');

    try {
      // Step 1: Get token from Copilot Studio endpoint
      const tokenEndpoint = this.config.directLineEndpoint;
      if (!tokenEndpoint) {
        throw new Error('Direct Line endpoint not configured');
      }

      console.log('[AgentOrchestration] Fetching token from:', tokenEndpoint);

      const tokenResponse = await fetch(tokenEndpoint, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!tokenResponse.ok) {
        throw new Error(`Failed to get token: ${tokenResponse.status}`);
      }

      const tokenData = await tokenResponse.json();
      const token = tokenData.token;

      if (!token) {
        throw new Error('No token received from endpoint');
      }

      this.state.token = token;
      this.state.endpoint = DIRECT_LINE_BASE_URL;

      // Step 2: Start a conversation
      console.log('[AgentOrchestration] Starting conversation...');

      const conversationResponse = await fetch(`${DIRECT_LINE_BASE_URL}/conversations`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!conversationResponse.ok) {
        throw new Error(`Failed to start conversation: ${conversationResponse.status}`);
      }

      const conversationData = await conversationResponse.json();
      this.state.conversationId = conversationData.conversationId;

      // Update token if refreshed
      if (conversationData.token) {
        this.state.token = conversationData.token;
      }

      this.state.isConnected = true;
      this.state.isConnecting = false;

      console.log('[AgentOrchestration] Connected:', this.state.conversationId);
      this.onStatusChanged?.('connected');

      // Step 3: Start polling for messages
      this.startMessagePolling();

      // Send project context if available
      if (this.config.projectId) {
        await this.sendProjectContext();
      }

      return true;

    } catch (error) {
      console.error('[AgentOrchestration] Connection error:', error);
      this.state.isConnecting = false;
      this.state.isConnected = false;
      this.onStatusChanged?.('error');
      return false;
    }
  }

  /**
   * Disconnect and cleanup
   */
  public disconnect(): void {
    this.stopMessagePolling();
    this.state = {
      endpoint: null,
      conversationId: null,
      token: null,
      watermark: null,
      isConnected: false,
      isConnecting: false,
      pollInterval: null
    };
    this.onStatusChanged?.('disconnected');
  }

  /**
   * Reconnect with new project context
   */
  public async reconnect(projectId?: string): Promise<boolean> {
    this.disconnect();
    if (projectId) {
      this.config.projectId = projectId;
    }
    return this.connect();
  }

  // ----------------------------------------
  // Message Handling
  // ----------------------------------------

  /**
   * Send a message to the agent
   */
  public async sendMessage(text: string, value?: Record<string, unknown>): Promise<boolean> {
    return this.sendActivity({
      type: 'message',
      text,
      value
    });
  }

  /**
   * Send an activity (message or event) to Direct Line
   */
  public async sendActivity(activity: DirectLineActivity): Promise<boolean> {
    if (!this.state.isConnected || !this.state.conversationId || !this.state.token) {
      console.warn('[AgentOrchestration] Not connected, cannot send activity');
      return false;
    }

    try {
      const response = await fetch(
        `${this.state.endpoint}/conversations/${this.state.conversationId}/activities`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.state.token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            type: activity.type,
            from: { id: 'user' },
            text: activity.text,
            value: activity.value
          })
        }
      );

      if (!response.ok) {
        console.error('[AgentOrchestration] Failed to send activity:', response.status);
        return false;
      }

      return true;

    } catch (error) {
      console.error('[AgentOrchestration] Error sending activity:', error);
      return false;
    }
  }

  /**
   * Send project context to agent
   */
  private async sendProjectContext(): Promise<void> {
    if (!this.config.projectId) return;

    const contextMessage = `Project Context: ${this.config.projectId}`;

    await this.sendActivity({
      type: 'message',
      text: contextMessage,
      value: {
        action: 'setProjectContext',
        projectId: this.config.projectId
      }
    });
  }

  // ----------------------------------------
  // Message Polling
  // ----------------------------------------

  private startMessagePolling(): void {
    if (this.state.pollInterval) {
      clearInterval(this.state.pollInterval);
    }

    this.state.pollInterval = setInterval(async () => {
      if (!this.state.isConnected || !this.state.conversationId) {
        return;
      }

      try {
        let url = `${this.state.endpoint}/conversations/${this.state.conversationId}/activities`;
        if (this.state.watermark) {
          url += `?watermark=${this.state.watermark}`;
        }

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.state.token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          console.error('[AgentOrchestration] Poll error:', response.status);
          return;
        }

        const data = await response.json();
        this.state.watermark = data.watermark;

        // Process new activities (only bot messages)
        if (data.activities?.length > 0) {
          data.activities.forEach((activity: DirectLineActivity & { from?: { role?: string } }) => {
            if (activity.type === 'message' && activity.from?.role === 'bot') {
              this.onMessageReceived?.(activity);
            }
          });
        }

      } catch (error) {
        console.error('[AgentOrchestration] Polling error:', error);
      }
    }, 1000); // Poll every 1 second
  }

  private stopMessagePolling(): void {
    if (this.state.pollInterval) {
      clearInterval(this.state.pollInterval);
      this.state.pollInterval = null;
    }
  }

  // ----------------------------------------
  // Getters
  // ----------------------------------------

  public get isConnected(): boolean {
    return this.state.isConnected;
  }

  public get conversationId(): string | null {
    return this.state.conversationId;
  }
}

// ============================================
// Dataverse API Service (for Power Pages)
// ============================================

export class DataverseService {
  private baseUrl: string;
  private getAccessToken: () => Promise<string>;

  constructor(baseUrl: string, getAccessToken: () => Promise<string>) {
    this.baseUrl = baseUrl;
    this.getAccessToken = getAccessToken;
  }

  /**
   * Retrieve multiple records
   */
  public async retrieveMultiple<T>(entityName: string, options?: string): Promise<T[]> {
    const token = await this.getAccessToken();
    const url = `${this.baseUrl}/_api/${entityName}${options || ''}`;

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'OData-MaxVersion': '4.0',
        'OData-Version': '4.0'
      }
    });

    if (!response.ok) {
      throw new Error(`Dataverse error: ${response.status}`);
    }

    const data = await response.json();
    return data.value as T[];
  }

  /**
   * Retrieve single record
   */
  public async retrieve<T>(entityName: string, id: string, options?: string): Promise<T> {
    const token = await this.getAccessToken();
    const url = `${this.baseUrl}/_api/${entityName}(${id})${options || ''}`;

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'OData-MaxVersion': '4.0',
        'OData-Version': '4.0'
      }
    });

    if (!response.ok) {
      throw new Error(`Dataverse error: ${response.status}`);
    }

    return response.json() as Promise<T>;
  }

  /**
   * Create record
   */
  public async create<T>(entityName: string, data: Record<string, unknown>): Promise<T> {
    const token = await this.getAccessToken();
    const url = `${this.baseUrl}/_api/${entityName}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'OData-MaxVersion': '4.0',
        'OData-Version': '4.0'
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error(`Dataverse error: ${response.status}`);
    }

    return response.json() as Promise<T>;
  }

  /**
   * Update record
   */
  public async update(entityName: string, id: string, data: Record<string, unknown>): Promise<void> {
    const token = await this.getAccessToken();
    const url = `${this.baseUrl}/_api/${entityName}(${id})`;

    const response = await fetch(url, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'OData-MaxVersion': '4.0',
        'OData-Version': '4.0'
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error(`Dataverse error: ${response.status}`);
    }
  }

  /**
   * Delete record
   */
  public async delete(entityName: string, id: string): Promise<void> {
    const token = await this.getAccessToken();
    const url = `${this.baseUrl}/_api/${entityName}(${id})`;

    const response = await fetch(url, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'OData-MaxVersion': '4.0',
        'OData-Version': '4.0'
      }
    });

    if (!response.ok) {
      throw new Error(`Dataverse error: ${response.status}`);
    }
  }
}

// ============================================
// Agent Conversation Manager
// ============================================

export class AgentConversationManager {
  private dataverse: DataverseService;
  private entityName = 'ft_agentconversations';

  constructor(dataverse: DataverseService) {
    this.dataverse = dataverse;
  }

  /**
   * Create a new agent conversation record
   */
  public async createConversation(
    name: string,
    projectId: string,
    context: ConversationContext,
    targetAgent: TargetAgent = TargetAgent.ORCHESTRATOR
  ): Promise<AgentConversation> {
    const data = {
      ft_name: name,
      ft_conversationstatus: ConversationStatus.NEW,
      ft_context: JSON.stringify(context),
      ft_targetagent: targetAgent.toString(),
      'ft_project@odata.bind': `/ft_projects(${projectId})`
    };

    const result = await this.dataverse.create<{ ft_agentconversationid: string }>(
      this.entityName,
      data
    );

    return {
      id: result.ft_agentconversationid,
      name,
      status: ConversationStatus.NEW,
      targetAgent,
      context,
      projectId,
      createdOn: new Date(),
      modifiedOn: new Date()
    };
  }

  /**
   * Get conversation status
   */
  public async getConversationStatus(conversationId: string): Promise<ConversationStatus> {
    const result = await this.dataverse.retrieve<{ ft_conversationstatus: number }>(
      this.entityName,
      conversationId,
      '?$select=ft_conversationstatus'
    );
    return result.ft_conversationstatus as ConversationStatus;
  }

  /**
   * Update conversation status
   */
  public async updateStatus(conversationId: string, status: ConversationStatus): Promise<void> {
    await this.dataverse.update(this.entityName, conversationId, {
      ft_conversationstatus: status
    });
  }

  /**
   * Get recent conversations for a project
   */
  public async getRecentConversations(projectId: string, limit = 10): Promise<AgentConversation[]> {
    const results = await this.dataverse.retrieveMultiple<{
      ft_agentconversationid: string;
      ft_name: string;
      ft_conversationstatus: number;
      ft_targetagent: string;
      ft_context: string;
      createdon: string;
      modifiedon: string;
    }>(
      this.entityName,
      `?$filter=_ft_project_value eq ${projectId}&$select=ft_agentconversationid,ft_name,ft_conversationstatus,ft_targetagent,ft_context,createdon,modifiedon&$orderby=modifiedon desc&$top=${limit}`
    );

    return results.map(r => ({
      id: r.ft_agentconversationid,
      name: r.ft_name,
      status: r.ft_conversationstatus as ConversationStatus,
      targetAgent: parseInt(r.ft_targetagent) as TargetAgent,
      context: JSON.parse(r.ft_context || '{}'),
      projectId,
      createdOn: new Date(r.createdon),
      modifiedOn: new Date(r.modifiedon)
    }));
  }

  /**
   * Poll conversation until status changes
   */
  public async pollUntilComplete(
    conversationId: string,
    onStatusChange?: (status: ConversationStatus) => void,
    pollInterval = 3000,
    timeout = 300000
  ): Promise<ConversationStatus> {
    const startTime = Date.now();

    return new Promise((resolve, reject) => {
      const poll = async () => {
        if (Date.now() - startTime > timeout) {
          reject(new Error('Conversation polling timeout'));
          return;
        }

        try {
          const status = await this.getConversationStatus(conversationId);
          onStatusChange?.(status);

          if (status === ConversationStatus.CLOSED ||
              status === ConversationStatus.HAND_OVER) {
            resolve(status);
            return;
          }

          setTimeout(poll, pollInterval);
        } catch (error) {
          reject(error);
        }
      };

      poll();
    });
  }
}

// ============================================
// Export Default Instance Factory
// ============================================

export function createAgentOrchestration(config: AgentConfig): {
  agent: AgentOrchestrationService;
  dataverse: DataverseService;
  conversations: AgentConversationManager;
} {
  const agent = new AgentOrchestrationService(config);

  // Create Dataverse service (assumes Power Pages context)
  const dataverse = new DataverseService(
    window.location.origin,
    async () => {
      // For Power Pages, get token from shell API
      // @ts-expect-error Power Pages shell API
      return window.shell?.getAccessToken?.() || '';
    }
  );

  const conversations = new AgentConversationManager(dataverse);

  return { agent, dataverse, conversations };
}
