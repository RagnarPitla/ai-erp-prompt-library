---
name: pp-agent-convert
description: Power Pages Agent Conversion. Use when user says "pp-agent-convert", "/pp-agent-convert", "convert to power pages", "add agent to app", "power pages agent", or wants to convert a web application to Power Pages with Copilot Studio agent integration. Analyzes existing projects, adds Direct Line integration, Dataverse API services, and agent chat components.
allowed-tools: Read, Write, Glob, Grep, Bash, Edit, AskUserQuestion
---

# Power Pages Agent Conversion

Convert any web application to a Power Pages app with full Copilot Studio agent integration.

## Trigger Phrases
- "pp-agent-convert", "/pp-agent-convert"
- "convert to power pages"
- "add agent to app"
- "power pages agent"
- "convert webapp to power pages"
- "add copilot to app"

## Arguments
| Argument | Type | Required | Description |
|----------|------|----------|-------------|
| `--agents <list>` | string | No | Comma-separated agents: `orchestrator,planning,configuration,execution,custom` |
| `--tables <list>` | string | No | Comma-separated table sets: `project,conversation,bpc,config` |
| `--prefix <prefix>` | string | No | Dataverse table prefix (default: `cr_`) |
| `--path <directory>` | string | No | Project directory (default: current directory) |

---

## Workflow

### Step 1: Analyze Existing Project

```
CHECK FOR:
1. package.json - Identify framework (React, Vue, Angular, vanilla)
2. Build tool (Vite, Webpack, Create React App)
3. Existing src/ structure
4. Authentication setup
5. Existing API/data services
```

### Step 2: Ask User About Agent Selection

Use AskUserQuestion to let user choose:

```
AGENTS TO INTEGRATE:

1. Orchestrator Agent (Recommended for multi-agent)
   - Central coordinator
   - Routes to sub-agents
   - Required for multi-agent setup

2. Configuration Agent
   - Handles settings
   - Validates configurations

3. Planning Agent
   - Creates task schedules
   - Manages dependencies

4. Execution Agent
   - Runs automated tasks
   - Processes data

5. Custom Agent
   - User-defined purpose
```

```
DATAVERSE TABLES:

1. Project Management
   - cr_project, cr_milestone, cr_task

2. Agent Conversations
   - cr_agentconversation, cr_agentskill

3. Business Process Catalog
   - cr_businessprocess, cr_process, cr_scenario

4. Configuration
   - cr_configuration, cr_feedback

5. Custom (specify names)
```

---

## Generated Files

### Always Generated:

| File | Purpose |
|------|---------|
| `src/services/agentOrchestration.ts` | Direct Line API integration |
| `src/services/dataverseApi.ts` | Dataverse CRUD operations |
| `src/hooks/useAgent.ts` | React hook for agent connection |
| `src/components/AgentChat.tsx` | Chat widget component |
| `power.config.json` | Deployment configuration |
| `dataverse/tables.json` | Table schema definitions |

### Modifications:

| File | Changes |
|------|---------|
| `vite.config.ts` | Add Power Pages build settings |
| `package.json` | Add deployment scripts |
| `src/hooks/index.ts` | Export new hooks |

---

## Code Templates

### agentOrchestration.ts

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

export interface AgentConfig {
  name: string;
  directLineEndpoint: string;
  projectId?: string;
}

export interface DirectLineActivity {
  type: 'message' | 'event';
  text?: string;
  value?: Record<string, unknown>;
  attachments?: Array<{ contentType: string; content: unknown }>;
}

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

      if (!tokenResponse.ok) throw new Error(`Token fetch failed: ${tokenResponse.status}`);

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

      if (!convResponse.ok) throw new Error(`Conversation start failed: ${convResponse.status}`);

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
    if (this.state.pollInterval) clearInterval(this.state.pollInterval);
    this.state = {
      endpoint: null, conversationId: null, token: null,
      watermark: null, isConnected: false, isConnecting: false, pollInterval: null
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
          body: JSON.stringify({ type: 'message', from: { id: 'user' }, text, value })
        }
      );
      return response.ok;
    } catch { return false; }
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
      } catch (error) { console.error('Polling error:', error); }
    }, 1000);
  }

  get isConnected(): boolean { return this.state.isConnected; }
}
```

### dataverseApi.ts

```typescript
/**
 * Dataverse API Service for Power Pages
 */

export class DataverseService {
  private baseUrl: string;
  private getToken: () => Promise<string>;

  constructor(baseUrl: string, getToken: () => Promise<string>) {
    this.baseUrl = baseUrl;
    this.getToken = getToken;
  }

  private async request<T>(method: string, endpoint: string, body?: unknown): Promise<T> {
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

    if (!response.ok) throw new Error(`Dataverse error: ${response.status}`);
    if (method === 'DELETE' || response.status === 204) return undefined as T;
    return response.json();
  }

  async list<T>(entitySet: string, query?: string): Promise<T[]> {
    const result = await this.request<{ value: T[] }>('GET', `${entitySet}${query || ''}`);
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

export function createDataverseService(): DataverseService {
  return new DataverseService(
    window.location.origin,
    async () => {
      // @ts-expect-error Power Pages global
      return window.shell?.getAccessToken?.() || '';
    }
  );
}
```

### useAgent.ts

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

    if (options.autoConnect) agentRef.current.connect();
    return () => agentRef.current?.disconnect();
  }, [options.directLineEndpoint, options.projectId, options.autoConnect]);

  const connect = useCallback(async () => agentRef.current?.connect() ?? false, []);
  const disconnect = useCallback(() => agentRef.current?.disconnect(), []);

  const sendMessage = useCallback(async (text: string) => {
    setMessages(prev => [...prev, {
      id: `msg-${++msgIdRef.current}`,
      role: 'user',
      text,
      timestamp: new Date()
    }]);
    return agentRef.current?.sendMessage(text) ?? false;
  }, []);

  const clearMessages = useCallback(() => setMessages([]), []);

  return { isConnected, isConnecting, error, messages, connect, disconnect, sendMessage, clearMessages };
}

export default useAgent;
```

### AgentChat.tsx

```tsx
/**
 * Agent Chat Widget Component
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
  const agent = useAgent({ directLineEndpoint: endpoint, projectId, autoConnect: position === 'inline' });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [agent.messages]);

  const handleToggle = async () => {
    const newState = !isOpen;
    setIsOpen(newState);
    if (newState && !agent.isConnected) await agent.connect();
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const text = input;
    setInput('');
    if (!agent.isConnected) await agent.connect();
    await agent.sendMessage(text);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className={`agent-chat-widget ${position}`}>
      <button className="agent-chat-toggle" onClick={handleToggle}>
        <span>💬</span>
        <span>{title}</span>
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
                <p>Hi! How can I help you?</p>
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

---

## Execution Steps

1. **Read package.json** to identify framework
2. **Scan src/** for existing structure
3. **Ask user** about agent selection using AskUserQuestion
4. **Generate files** based on selections
5. **Update vite.config.ts** for Power Pages build
6. **Update package.json** with deployment scripts
7. **Provide deployment instructions**

---

## Deployment Instructions (Output to User)

```markdown
## Next Steps

### 1. Configure Copilot Studio
- Create agents at https://copilotstudio.microsoft.com
- Enable Direct Line channel
- Copy token endpoint URL

### 2. Create Configuration Record
In Dataverse, create a record in your Configuration table:
- Name: "Agent - Orchestrator Direct Line"
- Value: [Your token endpoint URL]

### 3. Deploy to Power Pages
```bash
npm run build
pac paportal upload --path ./portal
```

### 4. Configure Table Permissions
In Power Pages admin, enable Web API for your tables.
```

---

## Example Usage After Conversion

```tsx
import { AgentChat } from './components/AgentChat';

function App() {
  return (
    <div>
      <h1>My Application</h1>
      <AgentChat
        endpoint="https://your-bot.botframework.com/api/token"
        projectId="project-guid"
        title="AI Assistant"
      />
    </div>
  );
}
```
