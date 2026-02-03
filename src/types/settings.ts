/**
 * Application Settings Types
 */

export interface AppSettings {
  /** Enable demo mode - use static data instead of Dataverse/MCP */
  enableDemoData: boolean;
  /** MCP endpoint URL for F&O integration */
  mcpEndpoint: string;
  /** Default legal entity code */
  defaultEntity: string;
  /** Theme preference */
  theme: 'light' | 'dark' | 'system';
  /** Chat mode preference */
  chatMode: 'embedded' | 'fullpage';
  /** Copilot Studio connection string */
  copilotConnectionString?: string;
}

export interface MicrosoftPrompt {
  id: string;
  name: string;
  title: string;
  promptText: string;
  category: string;
  processId?: string;
  roleId?: string;
  tags?: string;
  isActive: boolean;
  sortOrder: number;
  version?: string;
  source: 'microsoft';
}

export interface CustomerPrompt {
  id: string;
  name: string;
  title: string;
  promptText: string;
  category: string;
  processId?: string;
  roleId?: string;
  basedOnMsPromptId?: string;
  isShared: boolean;
  tags?: string;
  isActive: boolean;
  sortOrder: number;
  createdOn: string;
  modifiedOn: string;
  source: 'customer';
}

export type UnifiedPrompt = (MicrosoftPrompt | CustomerPrompt) & {
  isEditable: boolean;
};

export interface BusinessProcess {
  id: string;
  name: string;
  displayName: string;
  description: string;
  icon: string;
  color: string;
  isActive: boolean;
  sortOrder: number;
}

export interface LegalEntity {
  id: string;
  code: string;
  name: string;
  source: 'mcp' | 'demo' | 'manual';
  lastSynced?: string;
  isActive: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  enableDemoData: true,
  mcpEndpoint: '',
  defaultEntity: 'USMF',
  theme: 'light',
  chatMode: 'embedded',
  copilotConnectionString: '',
};

export const SETTINGS_STORAGE_KEY = 'aierp_app_settings';
