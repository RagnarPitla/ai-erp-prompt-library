# pp-agent-convert Skill Handler

<command-name>pp-agent-convert</command-name>

## Skill Execution Instructions

When this skill is invoked, follow these steps:

---

### STEP 1: Project Analysis

First, analyze the existing project structure:

```
ACTIONS:
1. Read package.json to identify:
   - Framework (react, vue, angular, vanilla)
   - Build tool (vite, webpack, create-react-app)
   - Existing dependencies

2. Scan src/ directory for:
   - Component structure
   - Existing services/API calls
   - State management (redux, zustand, context)
   - Authentication setup

3. Check for existing Power Platform integration:
   - Dataverse connections
   - MSAL authentication
   - Power Pages config files
```

---

### STEP 2: Agent Selection

Ask the user which agents they want to integrate:

```
QUESTION: Which agents do you want to integrate?

OPTIONS:
1. Orchestrator Agent (Required for multi-agent) - Central coordinator that routes to sub-agents
2. Configuration Agent - Handles settings and configuration tasks
3. Planning Agent - Creates schedules and manages task dependencies
4. Execution Agent - Runs automated tasks and processes
5. Custom Agent - Define your own agent with custom purpose

ALSO ASK: What Dataverse tables do you need?
- Project Management (Project, Milestone, Task)
- Agent Conversations (AgentConversation, AgentSkill)
- Business Process Catalog (BusinessProcess, Process, Scenario)
- Configuration (Configuration, Feedback)
- Custom Tables (specify names)
```

---

### STEP 3: Generate Files

Based on selections, generate:

#### Required Files (Always Create):

1. **`src/services/agentOrchestration.ts`**
   - Direct Line connection management
   - Message sending/receiving
   - Status enums matching Dataverse option sets

2. **`src/services/dataverseApi.ts`**
   - CRUD operations for Dataverse
   - Power Pages authentication integration
   - OData query support

3. **`src/hooks/useAgent.ts`**
   - React hook for agent connection
   - Message state management
   - Auto-reconnection logic

4. **`src/components/AgentChat.tsx`**
   - Chat widget component
   - Floating and inline modes
   - Message history display

5. **`power.config.json`**
   - Deployment configuration
   - Agent endpoint mappings
   - Table prefix settings

6. **`dataverse/tables.json`**
   - Table schema definitions
   - Attribute configurations
   - Relationship mappings

#### Conditional Files (Based on Selections):

- If **Orchestrator** selected:
  - Add multi-agent routing logic
  - Add conversation context management

- If **Planning Agent** selected:
  - Add task scheduling service
  - Add dependency management

- If **Configuration Agent** selected:
  - Add settings management service
  - Add validation helpers

- If **Custom tables** specified:
  - Generate table definitions
  - Generate TypeScript interfaces
  - Generate API services

---

### STEP 4: Update Existing Files

Modify existing project files:

1. **`vite.config.ts`** (or webpack.config.js):
   ```typescript
   // Add Power Pages compatible settings
   base: './',
   build: {
     assetsDir: 'assets',
     rollupOptions: {
       output: { manualChunks: undefined }
     }
   }
   ```

2. **`package.json`**:
   ```json
   {
     "scripts": {
       "pp:download": "pac paportal download --path ./portal",
       "pp:upload": "pac paportal upload --path ./portal",
       "pp:deploy": "npm run build && npm run pp:upload"
     }
   }
   ```

3. **`src/hooks/index.ts`** (if exists):
   - Export new hooks

4. **`src/App.tsx`** or main component:
   - Optionally add AgentChat component

---

### STEP 5: Provide Deployment Instructions

Output instructions for the user:

```markdown
## Next Steps

### 1. Configure Copilot Studio

Create your agents in Copilot Studio:
- Go to https://copilotstudio.microsoft.com
- Create bot(s) matching your selections
- Enable Direct Line channel
- Copy the token endpoint URL

### 2. Create Dataverse Tables

Option A: Import solution
- Export tables.json as Power Platform solution
- Import to your environment

Option B: Manual creation
- Use the table definitions in dataverse/tables.json
- Create tables in make.powerapps.com

### 3. Configure Agent Endpoint

Create a Configuration record in Dataverse:
- Name: "Agent - Orchestrator Direct Line"
- Value: [Your token endpoint URL]
- Project: [Link to project if applicable]

### 4. Set Up Power Pages Site

If you don't have a Power Pages site:
```bash
# Create new site in Power Pages portal
# Then download:
pac paportal download --path ./portal --webSiteId <WEBSITE_ID>
```

### 5. Deploy

```bash
# Build and deploy
npm run build
npm run pp:deploy
```

### 6. Configure Table Permissions

In Power Pages admin:
- Enable Web API for your tables
- Set table permissions for authenticated users
- Add site settings for API access
```

---

### STEP 6: Summary Output

Provide a summary of what was created:

```markdown
## Conversion Complete!

### Files Created:
- ✅ src/services/agentOrchestration.ts
- ✅ src/services/dataverseApi.ts
- ✅ src/hooks/useAgent.ts
- ✅ src/components/AgentChat.tsx
- ✅ power.config.json
- ✅ dataverse/tables.json

### Files Modified:
- ✅ vite.config.ts
- ✅ package.json
- ✅ src/hooks/index.ts

### Agents Configured:
- [List selected agents]

### Tables Defined:
- [List tables]

### Next: Run `npm run pp:deploy` after configuring your endpoints.
```

---

## Error Handling

If issues are encountered:

1. **No package.json found**:
   - Offer to create a new project instead
   - Suggest using `/pp-scaffold` skill

2. **Unsupported framework**:
   - Provide vanilla JS alternatives
   - Warn about manual integration needed

3. **Existing conflicting files**:
   - Ask user for permission to overwrite
   - Create backup of existing files

4. **Missing dependencies**:
   - Add required packages to package.json
   - Provide install command

---

## Related Skills

After conversion, user may want to:
- `/pp-connect` - Add more Dataverse table connections
- `/pp-validate` - Validate the converted app
- `/pp-deploy` - Deploy to Power Pages
