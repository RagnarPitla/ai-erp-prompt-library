# Power Pages Agent Conversion Skill

## Skill Metadata
- **Name**: pp-agent-convert
- **Triggers**: "pp-agent-convert", "/pp-agent-convert", "convert to power pages", "add agent to app", "power pages agent"
- **Description**: Converts any web application to a Power Pages app with Copilot Studio agent integration

---

## Overview

This skill converts existing React/web applications into Power Pages deployable apps with full Copilot Studio agent integration. It handles:

1. **Project Analysis** - Analyzes existing web app structure
2. **Power Pages Conversion** - Adapts code for Power Pages deployment
3. **Agent Integration** - Adds Direct Line and Dataverse connectivity
4. **Table Generation** - Creates Dataverse table definitions
5. **Deployment Setup** - Configures PAC CLI deployment

---

## Workflow

### Phase 1: Project Analysis

When triggered, first analyze the existing project:

```
ANALYZE THE PROJECT:
1. Check for package.json - identify framework (React, Vue, Angular, vanilla)
2. Check for existing API calls - identify data sources
3. Check for authentication - identify auth method
4. Check for state management - identify patterns
5. Check build configuration - Vite, Webpack, etc.

OUTPUT:
- Framework: [detected]
- Build Tool: [detected]
- API Endpoints: [list]
- Auth Method: [detected]
- State Management: [detected]
```

### Phase 2: User Selections

Ask the user which agents they want to integrate:

```
AGENT SELECTION OPTIONS:

1. Orchestrator Agent (Required for multi-agent)
   - Central coordinator
   - Routes to sub-agents
   - Manages conversation flow

2. Configuration Agent
   - Suggests settings
   - Validates configurations
   - Handles setup tasks

3. Planning Agent
   - Creates task schedules
   - Manages dependencies
   - Optimizes workflows

4. Execution Agent
   - Runs automated tasks
   - Processes data
   - Generates outputs

5. Custom Agent
   - User-defined purpose
   - Custom prompts
   - Specific integrations

DATA TABLES TO CREATE:
□ Project Management (Project, Milestone, Task)
□ Agent Conversations (AgentConversation, AgentSkill)
□ Business Process Catalog (BusinessProcess, Process, Scenario)
□ Configuration (Configuration, Feedback)
□ Custom Tables (specify)
```

---

## Generated Files

### 1. Agent Orchestration Service

Create `src/services/agentOrchestration.ts`:

```typescript
/**
 * Agent Orchestration Service for Power Pages
 * Provides Direct Line integration with Copilot Studio agents
 */

// Status Enums (Dataverse option sets)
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
  PLANNING = 100000300,
  EXECUTION = 100000400,
  CUSTOM = 100000500
}

// Interfaces
export interface AgentConfig {
  name: string;
  directLineEndpoint: string;
  projectId?: string;
}

export interface ConversationContext {
  type: string;
  id: string;
  name: string;
  metadata?: Record<string, unknown>;
}

export interface DirectLineActivity {
  type: 'message' | 'event';
  text?: string;
  value?: Record<string, unknown>;
  attachments?: Array<{ contentType: string; content: unknown }>;
}

// Direct Line Service
const DIRECT_LINE_BASE_URL = 'https://directline.botframework.com/v3/directline';

export class AgentOrchestrationService {
  private state = {
    endpoint: null as string | null,
    conversationId: null as string | null,
    token: null as string | null,
    watermark: null as string | null,
    isConnected: false,
    isConnecting: false,
    pollInterval: null as ReturnType<typeof setInterval> | null
  };

  private config: AgentConfig;
  private onMessageReceived?: (activity: DirectLineActivity) => void;
  private onStatusChanged?: (status: string) => void;

  constructor(config: AgentConfig) {
    this.config = config;
  }

  onMessage(callback: (activity: DirectLineActivity) => void): void {
    this.onMessageReceived = callback;
  }

  onConnectionStatus(callback: (status: string) => void): void {
    this.onStatusChanged = callback;
  }

  async connect(): Promise<boolean> {
    if (this.state.isConnecting || this.state.isConnected) {
      return this.state.isConnected;
    }

    this.state.isConnecting = true;
    this.onStatusChanged?.('connecting');

    try {
      // Get token from endpoint
      const tokenResponse = await fetch(this.config.directLineEndpoint, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!tokenResponse.ok) {
        throw new Error(`Token fetch failed: ${tokenResponse.status}`);
      }

      const { token } = await tokenResponse.json();
      if (!token) throw new Error('No token received');

      this.state.token = token;
      this.state.endpoint = DIRECT_LINE_BASE_URL;

      // Start conversation
      const convResponse = await fetch(`${DIRECT_LINE_BASE_URL}/conversations`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!convResponse.ok) {
        throw new Error(`Conversation start failed: ${convResponse.status}`);
      }

      const convData = await convResponse.json();
      this.state.conversationId = convData.conversationId;
      if (convData.token) this.state.token = convData.token;

      this.state.isConnected = true;
      this.state.isConnecting = false;
      this.onStatusChanged?.('connected');

      this.startPolling();
      return true;

    } catch (error) {
      console.error('Connection error:', error);
      this.state.isConnecting = false;
      this.onStatusChanged?.('error');
      return false;
    }
  }

  disconnect(): void {
    if (this.state.pollInterval) {
      clearInterval(this.state.pollInterval);
    }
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

  async sendMessage(text: string, value?: Record<string, unknown>): Promise<boolean> {
    if (!this.state.isConnected) return false;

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
            type: 'message',
            from: { id: 'user' },
            text,
            value
          })
        }
      );
      return response.ok;
    } catch {
      return false;
    }
  }

  private startPolling(): void {
    this.state.pollInterval = setInterval(async () => {
      if (!this.state.isConnected) return;

      try {
        let url = `${this.state.endpoint}/conversations/${this.state.conversationId}/activities`;
        if (this.state.watermark) url += `?watermark=${this.state.watermark}`;

        const response = await fetch(url, {
          headers: { 'Authorization': `Bearer ${this.state.token}` }
        });

        if (response.ok) {
          const data = await response.json();
          this.state.watermark = data.watermark;

          data.activities?.forEach((activity: DirectLineActivity & { from?: { role?: string } }) => {
            if (activity.type === 'message' && activity.from?.role === 'bot') {
              this.onMessageReceived?.(activity);
            }
          });
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    }, 1000);
  }

  get isConnected(): boolean {
    return this.state.isConnected;
  }
}
```

### 2. Dataverse API Service

Create `src/services/dataverseApi.ts`:

```typescript
/**
 * Dataverse API Service for Power Pages
 * Handles CRUD operations with Dataverse tables
 */

export class DataverseService {
  private baseUrl: string;
  private getToken: () => Promise<string>;

  constructor(baseUrl: string, getToken: () => Promise<string>) {
    this.baseUrl = baseUrl;
    this.getToken = getToken;
  }

  private async request<T>(
    method: string,
    endpoint: string,
    body?: unknown
  ): Promise<T> {
    const token = await this.getToken();
    const response = await fetch(`${this.baseUrl}/_api/${endpoint}`, {
      method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'OData-MaxVersion': '4.0',
        'OData-Version': '4.0'
      },
      body: body ? JSON.stringify(body) : undefined
    });

    if (!response.ok) {
      throw new Error(`Dataverse error: ${response.status}`);
    }

    if (method === 'DELETE' || response.status === 204) {
      return undefined as T;
    }

    return response.json();
  }

  async list<T>(entitySet: string, query?: string): Promise<T[]> {
    const result = await this.request<{ value: T[] }>(
      'GET',
      `${entitySet}${query || ''}`
    );
    return result.value;
  }

  async get<T>(entitySet: string, id: string, query?: string): Promise<T> {
    return this.request<T>('GET', `${entitySet}(${id})${query || ''}`);
  }

  async create<T>(entitySet: string, data: Record<string, unknown>): Promise<T> {
    return this.request<T>('POST', entitySet, data);
  }

  async update(entitySet: string, id: string, data: Record<string, unknown>): Promise<void> {
    await this.request<void>('PATCH', `${entitySet}(${id})`, data);
  }

  async delete(entitySet: string, id: string): Promise<void> {
    await this.request<void>('DELETE', `${entitySet}(${id})`);
  }
}

// Factory for Power Pages environment
export function createDataverseService(): DataverseService {
  return new DataverseService(
    window.location.origin,
    async () => {
      // Power Pages shell API for token
      // @ts-expect-error Power Pages global
      const token = await window.shell?.getAccessToken?.();
      return token || '';
    }
  );
}
```

### 3. React Hook for Agent Integration

Create `src/hooks/useAgent.ts`:

```typescript
/**
 * React Hook for Agent Integration
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { AgentOrchestrationService, DirectLineActivity } from '../services/agentOrchestration';

export interface AgentMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
  timestamp: Date;
}

export interface UseAgentOptions {
  directLineEndpoint: string;
  projectId?: string;
  autoConnect?: boolean;
}

export function useAgent(options: UseAgentOptions) {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const agentRef = useRef<AgentOrchestrationService | null>(null);
  const msgIdRef = useRef(0);

  useEffect(() => {
    agentRef.current = new AgentOrchestrationService({
      name: 'Agent',
      directLineEndpoint: options.directLineEndpoint,
      projectId: options.projectId
    });

    agentRef.current.onMessage((activity: DirectLineActivity) => {
      if (activity.text) {
        setMessages(prev => [...prev, {
          id: `msg-${++msgIdRef.current}`,
          role: 'bot',
          text: activity.text || '',
          timestamp: new Date()
        }]);
      }
    });

    agentRef.current.onConnectionStatus((status) => {
      setIsConnecting(status === 'connecting');
      setIsConnected(status === 'connected');
      setError(status === 'error' ? 'Connection failed' : null);
    });

    if (options.autoConnect) {
      agentRef.current.connect();
    }

    return () => agentRef.current?.disconnect();
  }, [options.directLineEndpoint, options.projectId, options.autoConnect]);

  const connect = useCallback(async () => {
    return agentRef.current?.connect() ?? false;
  }, []);

  const disconnect = useCallback(() => {
    agentRef.current?.disconnect();
  }, []);

  const sendMessage = useCallback(async (text: string) => {
    setMessages(prev => [...prev, {
      id: `msg-${++msgIdRef.current}`,
      role: 'user',
      text,
      timestamp: new Date()
    }]);
    return agentRef.current?.sendMessage(text) ?? false;
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    isConnected,
    isConnecting,
    error,
    messages,
    connect,
    disconnect,
    sendMessage,
    clearMessages
  };
}

export default useAgent;
```

### 4. Agent Chat Component

Create `src/components/AgentChat.tsx`:

```tsx
/**
 * Agent Chat Component for Power Pages
 */

import React, { useState, useRef, useEffect } from 'react';
import { useAgent } from '../hooks/useAgent';

interface AgentChatProps {
  endpoint: string;
  projectId?: string;
  title?: string;
  position?: 'bottom-right' | 'bottom-left' | 'inline';
}

export const AgentChat: React.FC<AgentChatProps> = ({
  endpoint,
  projectId,
  title = 'AI Assistant',
  position = 'bottom-right'
}) => {
  const [isOpen, setIsOpen] = useState(position === 'inline');
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const agent = useAgent({
    directLineEndpoint: endpoint,
    projectId,
    autoConnect: position === 'inline'
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [agent.messages]);

  const handleToggle = async () => {
    const newState = !isOpen;
    setIsOpen(newState);
    if (newState && !agent.isConnected) {
      await agent.connect();
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const text = input;
    setInput('');

    if (!agent.isConnected) {
      await agent.connect();
    }
    await agent.sendMessage(text);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (position === 'inline') {
    return (
      <div className="agent-chat-inline">
        <div className="agent-chat-header">
          <span>{title}</span>
          <span className={`status-dot ${agent.isConnected ? 'connected' : ''}`} />
        </div>
        <div className="agent-chat-messages">
          {agent.messages.map(msg => (
            <div key={msg.id} className={`message ${msg.role}`}>
              <div className="bubble">{msg.text}</div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <div className="agent-chat-input">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
          />
          <button onClick={handleSend}>Send</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`agent-chat-widget ${position}`}>
      <button className="agent-chat-toggle" onClick={handleToggle}>
        <span className="icon">💬</span>
        <span className="label">{title}</span>
        {agent.isConnected && <span className="status-dot connected" />}
      </button>

      {isOpen && (
        <div className="agent-chat-panel">
          <div className="agent-chat-header">
            <span>{title}</span>
            <button onClick={handleToggle}>✕</button>
          </div>
          <div className="agent-chat-messages">
            {agent.messages.length === 0 ? (
              <div className="welcome">
                <p>Hi! I'm your AI assistant.</p>
                <p className="sub">How can I help you today?</p>
              </div>
            ) : (
              agent.messages.map(msg => (
                <div key={msg.id} className={`message ${msg.role}`}>
                  <div className="bubble">{msg.text}</div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>
          <div className="agent-chat-input">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type a message..."
            />
            <button onClick={handleSend}>➤</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentChat;
```

### 5. Power Pages Configuration

Create `power.config.json`:

```json
{
  "schema": "1.0",
  "deployment": {
    "type": "power-pages",
    "webSiteId": "${WEBSITE_ID}",
    "portalPath": "./portal"
  },
  "agents": {
    "orchestrator": {
      "name": "Orchestrator Agent",
      "configName": "Agent - Orchestrator Direct Line",
      "targetAgent": 100000100
    },
    "configuration": {
      "name": "Configuration Agent",
      "configName": "Agent - Configuration Direct Line",
      "targetAgent": 100000200
    },
    "planning": {
      "name": "Planning Agent",
      "configName": "Agent - Planning Direct Line",
      "targetAgent": 100000300
    }
  },
  "tables": {
    "prefix": "cr_",
    "entities": [
      "project",
      "task",
      "agentconversation",
      "configuration"
    ]
  },
  "build": {
    "outDir": "dist",
    "assetsDir": "assets"
  }
}
```

### 6. Dataverse Table Definitions

Create `dataverse/tables.json`:

```json
{
  "tables": [
    {
      "schemaName": "cr_project",
      "displayName": "Project",
      "pluralName": "Projects",
      "description": "Project management",
      "attributes": [
        { "schemaName": "cr_name", "type": "string", "maxLength": 200, "required": true },
        { "schemaName": "cr_description", "type": "memo" },
        { "schemaName": "cr_start", "type": "datetime" },
        { "schemaName": "cr_end", "type": "datetime" },
        { "schemaName": "cr_status", "type": "picklist", "options": [
          { "value": 100000100, "label": "Active" },
          { "value": 100000200, "label": "Completed" },
          { "value": 100000300, "label": "On Hold" }
        ]}
      ]
    },
    {
      "schemaName": "cr_task",
      "displayName": "Task",
      "pluralName": "Tasks",
      "description": "Task management",
      "attributes": [
        { "schemaName": "cr_name", "type": "string", "maxLength": 200, "required": true },
        { "schemaName": "cr_description", "type": "memo" },
        { "schemaName": "cr_start", "type": "datetime" },
        { "schemaName": "cr_end", "type": "datetime" },
        { "schemaName": "cr_taskstatus", "type": "picklist", "options": [
          { "value": 100000100, "label": "New" },
          { "value": 100000200, "label": "Submitted" },
          { "value": 100000300, "label": "Scheduled" },
          { "value": 100000400, "label": "In Progress" },
          { "value": 100000500, "label": "Wait For Review" },
          { "value": 100000600, "label": "Pending" },
          { "value": 100000700, "label": "Completed" },
          { "value": 100000800, "label": "Completed Warning" },
          { "value": 100000900, "label": "Failed" }
        ]},
        { "schemaName": "cr_project", "type": "lookup", "target": "cr_project" }
      ]
    },
    {
      "schemaName": "cr_agentconversation",
      "displayName": "Agent Conversation",
      "pluralName": "Agent Conversations",
      "description": "Tracks agent interactions",
      "attributes": [
        { "schemaName": "cr_name", "type": "string", "maxLength": 200, "required": true },
        { "schemaName": "cr_context", "type": "memo" },
        { "schemaName": "cr_input", "type": "memo" },
        { "schemaName": "cr_output", "type": "memo" },
        { "schemaName": "cr_conversationstatus", "type": "picklist", "options": [
          { "value": 100000100, "label": "New" },
          { "value": 100000200, "label": "In Progress" },
          { "value": 100000300, "label": "Wait For Review" },
          { "value": 100000400, "label": "Hand Over" },
          { "value": 100000500, "label": "Pending" },
          { "value": 100000600, "label": "Closed" }
        ]},
        { "schemaName": "cr_targetagent", "type": "picklist", "options": [
          { "value": 100000100, "label": "Orchestrator" },
          { "value": 100000200, "label": "Configuration" },
          { "value": 100000300, "label": "Planning" },
          { "value": 100000400, "label": "Execution" },
          { "value": 100000500, "label": "Custom" }
        ]},
        { "schemaName": "cr_project", "type": "lookup", "target": "cr_project" }
      ]
    },
    {
      "schemaName": "cr_configuration",
      "displayName": "Configuration",
      "pluralName": "Configurations",
      "description": "Agent and app configurations",
      "attributes": [
        { "schemaName": "cr_name", "type": "string", "maxLength": 200, "required": true },
        { "schemaName": "cr_value", "type": "memo" },
        { "schemaName": "cr_project", "type": "lookup", "target": "cr_project" }
      ]
    }
  ]
}
```

---

## Conversion Steps

### Step 1: Analyze Project

```bash
# The skill will analyze:
- package.json (dependencies, scripts)
- src/ structure
- API calls and data fetching
- Authentication setup
- Build configuration
```

### Step 2: Install Dependencies

```bash
npm install @azure/msal-browser @azure/msal-react
```

### Step 3: Update Build Configuration

For Vite (`vite.config.ts`):

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './', // Relative paths for Power Pages
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        manualChunks: undefined // Single bundle for Power Pages
      }
    }
  }
});
```

### Step 4: Add Power Pages Authentication

Create `src/config/powerPagesAuth.ts`:

```typescript
/**
 * Power Pages Authentication Helper
 */

export interface PowerPagesUser {
  id: string;
  name: string;
  email: string;
  roles: string[];
}

export async function getPowerPagesUser(): Promise<PowerPagesUser | null> {
  try {
    // @ts-expect-error Power Pages global
    const user = window.shell?.getTokenClaims?.();
    if (user) {
      return {
        id: user.sub || user.oid,
        name: user.name || 'User',
        email: user.email || user.preferred_username,
        roles: user.roles || []
      };
    }
  } catch {
    console.warn('Not in Power Pages environment');
  }
  return null;
}

export async function getAccessToken(): Promise<string> {
  // @ts-expect-error Power Pages global
  return window.shell?.getAccessToken?.() || '';
}

export function isPowerPagesEnvironment(): boolean {
  // @ts-expect-error Power Pages global
  return typeof window.shell !== 'undefined';
}
```

### Step 5: Deploy

```bash
# Build the app
npm run build

# Download portal (first time)
pac paportal download --path ./portal --webSiteId <WEBSITE_ID>

# Copy dist to portal web files
cp -r dist/* portal/web-files/

# Upload to Power Pages
pac paportal upload --path ./portal
```

---

## Usage Examples

### Basic Agent Integration

```tsx
import { AgentChat } from './components/AgentChat';

function App() {
  return (
    <div>
      <h1>My App</h1>

      {/* Floating chat widget */}
      <AgentChat
        endpoint="https://your-bot.botframework.com/api/token"
        title="AI Assistant"
      />
    </div>
  );
}
```

### With Project Context

```tsx
import { useAgent } from './hooks/useAgent';
import { createDataverseService } from './services/dataverseApi';

function ProjectDashboard({ projectId }: { projectId: string }) {
  const agent = useAgent({
    directLineEndpoint: config.endpoint,
    projectId,
    autoConnect: true
  });

  const dataverse = createDataverseService();

  const processTask = async (taskId: string) => {
    // Create conversation record
    await dataverse.create('cr_agentconversations', {
      cr_name: `Process Task ${taskId}`,
      cr_context: JSON.stringify({ taskId }),
      cr_targetagent: 100000100, // Orchestrator
      'cr_project@odata.bind': `/cr_projects(${projectId})`
    });

    // Send to agent
    await agent.sendMessage(`Process task ${taskId}`);
  };

  return (
    <div>
      {/* Your UI */}
    </div>
  );
}
```

---

## Checklist

After running this skill, verify:

- [ ] `src/services/agentOrchestration.ts` created
- [ ] `src/services/dataverseApi.ts` created
- [ ] `src/hooks/useAgent.ts` created
- [ ] `src/components/AgentChat.tsx` created
- [ ] `power.config.json` created
- [ ] `dataverse/tables.json` created
- [ ] Build configuration updated for Power Pages
- [ ] Authentication helper added
- [ ] PAC CLI deployment scripts ready

---

## Related Skills

- `/pp-scaffold` - Create new Power Pages React app
- `/pp-connect` - Connect Dataverse tables
- `/pp-deploy` - Deploy to Power Pages
- `/pp-validate` - Validate Power Pages compatibility
