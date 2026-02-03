# D365 Implementation Agent - Architecture Deep Dive

## Executive Summary

The D365 Implementation Agent is a sophisticated multi-agent orchestration system built on Microsoft Power Platform. It combines:
- **Model-Driven Power App** with custom web resources
- **Copilot Studio Bots** for intelligent task generation
- **Direct Line API** for real-time agent communication
- **Dataverse** for data persistence
- **MCP (Model Context Protocol)** for agent-to-data integration

---

## 1. Solution Architecture Overview

```
┌────────────────────────────────────────────────────────────────────┐
│                    Implementation Agent Dashboard                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌────────────┐│
│  │ Milestones  │  │ Deliverables│  │    Tasks    │  │Chat Widget ││
│  │   Gantt     │  │   Table     │  │   Gantt     │  │Direct Line ││
│  └─────────────┘  └─────────────┘  └─────────────┘  └────────────┘│
│                                                                     │
│  Technologies: HTML5, CSS3, JavaScript, Xrm.WebApi                 │
└─────────────────────────────────┬──────────────────────────────────┘
                                  │
                    ┌─────────────┴─────────────┐
                    │                           │
           ┌────────▼────────┐        ┌────────▼────────┐
           │    Dataverse    │        │ Copilot Studio  │
           │    (14 Tables)  │        │   (4 Agents)    │
           │                 │        │                 │
           │ • Project       │        │ • Orchestrator  │
           │ • Milestone     │        │ • Planning      │
           │ • Deliverable   │        │ • Configuration │
           │ • Task          │        │ • Execution     │
           │ • AgentConv     │        │                 │
           │ • Configuration │        │ Uses: GPT,      │
           │ • etc.          │        │ Dataverse MCP   │
           └─────────────────┘        └─────────────────┘
```

---

## 2. Data Model (Dataverse Tables)

### 2.1 Core Entities

| Table | Schema Name | Purpose | Key Relationships |
|-------|-------------|---------|-------------------|
| **Project** | ft_project | Root container | Parent of Milestones, Deliverables |
| **Milestone** | ft_milestone | Project phases | Linked to Project |
| **Deliverable** | ft_deliverable | BPC-aligned outputs | Linked to Project, references BPC |
| **Task** | ft_task | Atomic work units | Linked to Deliverable |
| **Validation Task** | ft_validationtask | QA tasks | Linked to Task or Deliverable |
| **Artifact** | ft_artifact | Output documents | Linked to Task |

### 2.2 Agent Interaction Entities

| Table | Schema Name | Purpose |
|-------|-------------|---------|
| **Agent Conversation** | ft_agentconversation | Tracks all agent interactions |
| **Agent Skill** | ft_agentskill | Defines agent capabilities |
| **Configuration** | ft_configuration | Stores Direct Line endpoints, settings |

### 2.3 Business Process Catalog Entities

| Table | Schema Name | Purpose |
|-------|-------------|---------|
| **Business Process** | ft_businessprocess | Top-level process (Record to Report) |
| **Process** | ft_process | Sub-process (General Ledger) |
| **Scenario** | ft_scenario | Use case within process |

### 2.4 Key Field Definitions

```typescript
// Task Status (ft_taskstatus)
enum TaskStatus {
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

// Conversation Status (ft_conversationstatus)
enum ConversationStatus {
  NEW = 100000100,
  IN_PROGRESS = 100000200,
  WAIT_FOR_REVIEW = 100000300,
  HAND_OVER = 100000400,
  PENDING = 100000500,
  CLOSED = 100000600
}

// Target Agent (ft_targetagent)
enum TargetAgent {
  ORCHESTRATOR = 100000100,
  CONFIGURATION = 100000200,
  PLANNING = 100000300
}
```

---

## 3. Agent Architecture

### 3.1 Orchestrator Agent (Primary)

The Orchestrator is the central coordinator that:
1. Receives user requests from the dashboard
2. Queries Dataverse for context using MCP
3. Routes work to specialized sub-agents
4. Updates conversation status

**Configuration (configuration.json):**
```json
{
  "$kind": "BotConfiguration",
  "settings": {
    "GenerativeActionsEnabled": true
  },
  "isAgentConnectable": true,
  "gPTSettings": {
    "$kind": "GPTSettings",
    "defaultSchemaName": "copilots_header_ft_orchestratoragent.gpt.default"
  },
  "aISettings": {
    "$kind": "AISettings",
    "useModelKnowledge": true,
    "isFileAnalysisEnabled": true,
    "isSemanticSearchEnabled": true,
    "optInUseLatestModels": false
  },
  "recognizer": {
    "$kind": "GenerativeAIRecognizer"
  }
}
```

### 3.2 MCP Integration

The Orchestrator uses Microsoft Dataverse MCP Server for data access:

```yaml
# botcomponents/...action.MicrosoftDataverse-MicrosoftDataverseMCPServer/data
kind: TaskDialog
modelDisplayName: Microsoft Dataverse MCP Server
modelDescription: Provides Remote MCP Server access to Dataverse
action:
  kind: InvokeExternalAgentTaskAction
  connectionReference: copilots_header_ft_orchestratoragent.shared_commondataserviceforapps.xxx
  connectionProperties:
    mode: Maker
  operationDetails:
    kind: ModelContextProtocolMetadata
    operationId: InvokeMCP
```

### 3.3 Sub-Agent Invocation

The Orchestrator invokes sub-agents via Connected Agent actions:
- `InvokeConnectedAgentTaskAction: ImplementationAgent-Planning`
- `InvokeConnectedAgentTaskAction: ImplementationAgent-Configuration`

---

## 4. Direct Line Integration

### 4.1 Connection Flow

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  Dashboard JS   │───▶│ Token Endpoint   │───▶│  Direct Line    │
│                 │    │ (ft_configuration)│    │  Bot Framework  │
└─────────────────┘    └──────────────────┘    └─────────────────┘
        │                                              │
        │         1. GET token                         │
        │◀─────────────────────────────────────────────│
        │                                              │
        │         2. POST /conversations               │
        │─────────────────────────────────────────────▶│
        │                                              │
        │         3. Poll GET /activities              │
        │◀────────────────────────────────────────────▶│
```

### 4.2 Key Code Pattern (from solution)

```javascript
// Configuration retrieval
async function getDirectLineEndpoint() {
    const configs = await Xrm.WebApi.retrieveMultipleRecords(
        'ft_configuration',
        `?$filter=ft_name eq 'Implementation Agent - Orchestrator Direct Line'
         and _ft_project_value eq ${state.selectedProjectId}
         &$select=ft_configurationid,ft_name,ft_value`
    );
    return configs.entities[0]?.ft_value;
}

// Initialize connection
async function initializeDirectLine() {
    // 1. Get token from endpoint
    const tokenResponse = await fetch(tokenEndpoint);
    const { token } = await tokenResponse.json();

    // 2. Start conversation
    const convResponse = await fetch(
        'https://directline.botframework.com/v3/directline/conversations',
        {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        }
    );
    const { conversationId } = await convResponse.json();

    // 3. Start polling for messages
    startMessagePolling();
}

// Send activity
async function sendDirectLineActivity(activity) {
    await fetch(
        `${DIRECT_LINE_BASE_URL}/conversations/${conversationId}/activities`,
        {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(activity)
        }
    );
}
```

---

## 5. Agent Conversation Pattern

### 5.1 Creating Agent Conversation Records

When a user triggers processing (e.g., "Process Deliverables"):

```javascript
const conversationData = {
    ft_name: `Process: ${deliverableName}`,
    ft_conversationstatus: 100000100, // NEW
    ft_context: JSON.stringify({
        type: 'Deliverable',
        name: deliverableName,
        id: deliverableId
    }),
    ft_targetagent: '100000100', // Orchestrator
    'ft_project@odata.bind': `/ft_projects(${projectId})`
};

const result = await Xrm.WebApi.createRecord('ft_agentconversation', conversationData);
```

### 5.2 Polling for Conversation Updates

```javascript
function startConversationPolling(deliverableId, conversationId) {
    const pollInterval = setInterval(async () => {
        const conv = await Xrm.WebApi.retrieveRecord(
            'ft_agentconversation',
            conversationId,
            '?$select=ft_conversationstatus'
        );

        if (conv.ft_conversationstatus === CONVERSATION_STATUS.CLOSED) {
            // Processing complete
            clearInterval(pollInterval);
            await refreshData();
        }
    }, 3000); // Poll every 3 seconds
}
```

---

## 6. Web Resource Structure

### 6.1 File Organization

```
WebResources/
├── ft_ImplementationAgentDashboard.html    # Main UI container
├── ft_ImplementationAgentDashboard.js      # Business logic (4340 lines)
├── ft_ImplementationAgentDashboard.css     # Styling (74KB)
├── ft_FeatureHierarchy.js                  # Feature tree data
├── ft_scriptsArtifactFormHandler.js        # Form handlers
└── ft_/icons/                              # SVG icons (24 files)
    ├── add.svg
    ├── tasks.svg
    ├── milestones.svg
    ├── deliverables.svg
    └── ...
```

### 6.2 State Management

```javascript
// Application state
let state = {
    projects: [],
    selectedProjectId: null,
    milestones: [],
    deliverables: [],
    tasks: [],
    validationTasks: [],
    currentPage: 1,
    pageSize: 5,
    validationTaskCounts: {},
    artifactCounts: {}
};

// Direct Line state
let directLineState = {
    endpoint: null,
    conversationId: null,
    token: null,
    watermark: null,
    isConnected: false,
    pollInterval: null,
    isFirstMessage: true
};

// Import modal state
let importState = {
    businessProcesses: [],
    processes: [],
    scenarios: [],
    selectedBPs: new Set(),
    selectedProcesses: new Set(),
    selectedScenarios: new Set()
};
```

---

## 7. Converting to Power Pages

### 7.1 Key Differences

| Aspect | Model-Driven App | Power Pages |
|--------|------------------|-------------|
| **Authentication** | Xrm context | OAuth/OIDC |
| **API Access** | Xrm.WebApi | Web API (/_api/) |
| **Hosting** | Dynamics 365 | Portal runtime |
| **Deployment** | Web Resources | Site Content/Web Files |

### 7.2 Power Pages Equivalent

For Power Pages, replace:

```javascript
// Model-Driven App
await Xrm.WebApi.retrieveMultipleRecords('ft_project', options);

// Power Pages
await fetch('/_api/ft_projects?' + options, {
    headers: { 'Authorization': 'Bearer ' + token }
});
```

### 7.3 Required Portal Configuration

1. **Site Settings** - Enable Web API for custom tables
2. **Table Permissions** - Grant read/write access
3. **Web API Configuration** - Enable endpoints for each table

---

## 8. Deployment with PAC CLI

### 8.1 Export Solution

```bash
# Export unmanaged solution
pac solution export --path ./D365ImplementationAgent.zip --name D365ImplementationAgent

# Extract for source control
pac solution unpack --zipfile ./D365ImplementationAgent.zip --folder ./solution
```

### 8.2 Import to Target Environment

```bash
# Import solution
pac solution import --path ./D365ImplementationAgent.zip

# Publish customizations
pac solution publish
```

### 8.3 Power Pages Deployment

```bash
# Download portal
pac paportal download --path ./portal --webSiteId {guid}

# Upload after changes
pac paportal upload --path ./portal
```

---

## 9. Key Integration Points Summary

1. **UI → Dataverse**: Direct Xrm.WebApi calls for CRUD operations
2. **UI → Agent**: Direct Line API for real-time chat
3. **Agent → Dataverse**: MCP Server for semantic data access
4. **Agent → Agent**: Connected Agent invocation for sub-tasks
5. **BPC → Deliverables**: JSON mapping stored in ft_businessprocesscatalog

---

## 10. Recommended Next Steps

1. **Create React Version** - Use the pp-scaffold skill to generate a modern React app
2. **Implement Agent Skills** - Build Claude Code skills for orchestration
3. **Configure Copilot Studio** - Set up the 4-agent architecture
4. **Test Direct Line** - Verify token endpoint and conversation flow
5. **Deploy to Power Pages** - Use PAC CLI for portal deployment
