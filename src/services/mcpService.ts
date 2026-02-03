/**
 * MCP Service
 * Model Context Protocol integration for F&O data
 * Connects to user's MCP server to fetch legal entities and other F&O data
 */

import { LegalEntity } from '../types/settings';
import { demoEntities } from '../data/demoEntities';

// MCP Message types based on Model Context Protocol
interface MCPRequest {
  jsonrpc: '2.0';
  id: string | number;
  method: string;
  params?: Record<string, unknown>;
}

interface MCPResponse<T = unknown> {
  jsonrpc: '2.0';
  id: string | number;
  result?: T;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

interface MCPLegalEntity {
  DataAreaId: string;
  Name: string;
  LegalEntityId?: string;
  PartyNumber?: string;
}

interface MCPConnectionStatus {
  isConnected: boolean;
  serverInfo?: {
    name: string;
    version: string;
    capabilities: string[];
  };
  error?: string;
}

class MCPService {
  private endpoint: string = '';
  private isInitialized: boolean = false;
  private requestId: number = 0;
  private connectionStatus: MCPConnectionStatus = { isConnected: false };
  private isPowerAppsContext: boolean = false;

  constructor() {
    this.isPowerAppsContext = this.detectPowerAppsContext();
  }

  // Detect if running inside Power Apps iframe
  private detectPowerAppsContext(): boolean {
    try {
      if (window.parent === window) return false;
      if ((window as unknown as { __IS_POWER_APPS__?: boolean }).__IS_POWER_APPS__) {
        return true;
      }
      const ancestorOrigins = window.location.ancestorOrigins;
      if (ancestorOrigins && ancestorOrigins.length > 0) {
        const origin = ancestorOrigins[0];
        return origin.includes('powerapps.com') ||
               origin.includes('dynamics.com') ||
               origin.includes('powerplatform');
      }
      return false;
    } catch {
      return false;
    }
  }

  /**
   * Set the MCP server endpoint URL
   */
  setEndpoint(endpoint: string): void {
    this.endpoint = endpoint;
    this.isInitialized = false;
    this.connectionStatus = { isConnected: false };
  }

  /**
   * Get the current endpoint
   */
  getEndpoint(): string {
    return this.endpoint;
  }

  /**
   * Check if MCP endpoint is configured
   */
  isConfigured(): boolean {
    return this.endpoint.length > 0;
  }

  /**
   * Initialize connection to MCP server
   */
  async initialize(): Promise<MCPConnectionStatus> {
    if (!this.endpoint) {
      this.connectionStatus = {
        isConnected: false,
        error: 'MCP endpoint not configured',
      };
      return this.connectionStatus;
    }

    try {
      // Send initialize request to MCP server
      const response = await this.sendRequest<{
        serverInfo: { name: string; version: string };
        capabilities: { tools?: { listTools: boolean } };
      }>('initialize', {
        protocolVersion: '2024-11-05',
        capabilities: {
          tools: {},
        },
        clientInfo: {
          name: 'AI ERP Prompt Library',
          version: '1.0.0',
        },
      });

      if (response.result) {
        this.isInitialized = true;
        this.connectionStatus = {
          isConnected: true,
          serverInfo: {
            name: response.result.serverInfo?.name || 'MCP Server',
            version: response.result.serverInfo?.version || 'unknown',
            capabilities: response.result.capabilities?.tools ? ['tools'] : [],
          },
        };

        // Send initialized notification
        await this.sendNotification('notifications/initialized', {});
      } else if (response.error) {
        this.connectionStatus = {
          isConnected: false,
          error: response.error.message,
        };
      }
    } catch (error) {
      this.connectionStatus = {
        isConnected: false,
        error: error instanceof Error ? error.message : 'Failed to connect to MCP server',
      };
    }

    return this.connectionStatus;
  }

  /**
   * Test connection to MCP server
   */
  async testConnection(): Promise<{ success: boolean; message: string }> {
    if (!this.endpoint) {
      return { success: false, message: 'MCP endpoint not configured' };
    }

    try {
      const status = await this.initialize();
      if (status.isConnected) {
        return {
          success: true,
          message: `Connected to ${status.serverInfo?.name} v${status.serverInfo?.version}`,
        };
      } else {
        return {
          success: false,
          message: status.error || 'Failed to connect',
        };
      }
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  /**
   * Get legal entities from F&O via MCP
   */
  async getLegalEntities(): Promise<LegalEntity[]> {
    // Return demo entities when running in Power Apps (external calls blocked)
    if (this.isPowerAppsContext) {
      console.log('Running in Power Apps context, returning demo entities');
      return demoEntities;
    }

    if (!this.isConfigured()) {
      console.log('MCP not configured, returning demo entities');
      return demoEntities;
    }

    if (!this.isInitialized) {
      const status = await this.initialize();
      if (!status.isConnected) {
        console.warn('MCP connection failed, falling back to demo entities');
        return demoEntities;
      }
    }

    try {
      // Call the F&O tool to get legal entities
      const response = await this.sendRequest<{
        content: Array<{ type: 'text'; text: string }>;
      }>('tools/call', {
        name: 'get_legal_entities',
        arguments: {},
      });

      if (response.result?.content) {
        const textContent = response.result.content.find((c) => c.type === 'text');
        if (textContent) {
          const data = JSON.parse(textContent.text) as MCPLegalEntity[];
          return data.map((entity) => ({
            id: entity.LegalEntityId || entity.DataAreaId.toLowerCase(),
            code: entity.DataAreaId,
            name: entity.Name,
            source: 'mcp' as const,
            lastSynced: new Date().toISOString(),
            isActive: true,
          }));
        }
      }

      // If no result, fall back to demo
      console.warn('No legal entities returned from MCP, falling back to demo');
      return demoEntities;
    } catch (error) {
      console.error('Failed to get legal entities from MCP:', error);
      return demoEntities;
    }
  }

  /**
   * Send a JSON-RPC request to the MCP server
   */
  private async sendRequest<T>(method: string, params?: Record<string, unknown>): Promise<MCPResponse<T>> {
    const request: MCPRequest = {
      jsonrpc: '2.0',
      id: ++this.requestId,
      method,
      params,
    };

    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`MCP request failed: ${response.status} ${response.statusText}`);
    }

    return response.json() as Promise<MCPResponse<T>>;
  }

  /**
   * Send a JSON-RPC notification (no response expected)
   */
  private async sendNotification(method: string, params?: Record<string, unknown>): Promise<void> {
    const notification = {
      jsonrpc: '2.0',
      method,
      params,
    };

    await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(notification),
    });
  }

  /**
   * Get connection status
   */
  getConnectionStatus(): MCPConnectionStatus {
    return this.connectionStatus;
  }

  /**
   * Reset the service
   */
  reset(): void {
    this.endpoint = '';
    this.isInitialized = false;
    this.connectionStatus = { isConnected: false };
    this.requestId = 0;
  }
}

// Singleton instance
export const mcpService = new MCPService();

// Export class for testing
export { MCPService };
export type { MCPConnectionStatus, MCPLegalEntity };
