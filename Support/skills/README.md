# Power Platform Skills

This directory contains Claude Code skills for Power Platform development.

## Available Skills

### Power Pages Skills

| Skill | Command | Description |
|-------|---------|-------------|
| **pp-agent-convert** | `/pp-agent-convert` | Converts web apps to Power Pages with agent integration |
| **pp-scaffold** | `/pp-scaffold` | Creates new Power Pages React app |
| **pp-connect** | `/pp-connect` | Connects Dataverse tables |
| **pp-deploy** | `/pp-deploy` | Deploys to Power Pages |
| **pp-validate** | `/pp-validate` | Validates Power Pages compatibility |

### Power Apps Skills

| Skill | Command | Description |
|-------|---------|-------------|
| **pawc-scaffold** | `/pawc-scaffold` | Creates Power Apps Code Component |
| **pawc-connect** | `/pawc-connect` | Adds Power Platform connectors |
| **pawc-deploy** | `/pawc-deploy` | Deploys to Power Apps |
| **pawc-validate** | `/pawc-validate` | Validates compatibility |

---

## pp-agent-convert

The most comprehensive skill for converting existing web applications to Power Pages with full Copilot Studio agent integration.

### Usage

```
/pp-agent-convert
```

### What It Does

1. **Analyzes** your existing web application
2. **Asks** which agents you want to integrate:
   - Orchestrator (multi-agent coordinator)
   - Configuration Agent
   - Planning Agent
   - Execution Agent
   - Custom Agent
3. **Generates** all required files:
   - Agent orchestration service
   - Dataverse API service
   - React hooks
   - Chat widget component
   - Table definitions
4. **Updates** build configuration for Power Pages
5. **Provides** deployment instructions

### Generated Architecture

```
Your App
├── src/
│   ├── services/
│   │   ├── agentOrchestration.ts  ← Direct Line integration
│   │   └── dataverseApi.ts        ← Dataverse CRUD
│   ├── hooks/
│   │   └── useAgent.ts            ← React hook
│   └── components/
│       └── AgentChat.tsx          ← Chat widget
├── dataverse/
│   └── tables.json                ← Table schemas
└── power.config.json              ← Deployment config
```

### Agent Integration Flow

```
User Action → AgentChat Component → useAgent Hook
                                         ↓
                               AgentOrchestration Service
                                         ↓
                         Direct Line API (Bot Framework)
                                         ↓
                         Copilot Studio Agent (GPT + MCP)
                                         ↓
                              Dataverse (via MCP)
```

---

## File Structure

```
Support/skills/
├── README.md                      # This file
├── skills-registry.json           # Skill definitions
├── pp-agent-convert.md            # Full documentation
└── pp-agent-convert-handler.md    # Execution instructions
```

---

## How Skills Work

1. **Trigger**: User types `/pp-agent-convert` or related phrase
2. **Load**: Claude reads the skill documentation
3. **Execute**: Follows handler instructions step-by-step
4. **Generate**: Creates/modifies files as specified
5. **Summary**: Reports what was done

---

## Adding New Skills

1. Create `skill-name.md` with full documentation
2. Create `skill-name-handler.md` with execution steps
3. Add entry to `skills-registry.json`
4. Test with `/skill-name` command

### Skill Template

```markdown
# skill-name

## Skill Metadata
- **Name**: skill-name
- **Triggers**: "skill-name", "/skill-name", "alternative trigger"
- **Description**: What the skill does

## Overview
Detailed description of the skill...

## Workflow
Step-by-step execution instructions...

## Generated Files
What files are created...

## Usage Examples
How to use the skill...
```

---

## Related Documentation

- [D365-Implementation-Agent-Architecture.md](../../docs/D365-Implementation-Agent-Architecture.md) - Reference architecture
- [Microsoft Docs: Power Pages](https://learn.microsoft.com/en-us/power-pages/)
- [Microsoft Docs: Copilot Studio](https://learn.microsoft.com/en-us/microsoft-copilot-studio/)
- [Microsoft Docs: Direct Line API](https://learn.microsoft.com/en-us/azure/bot-service/rest-api/bot-framework-rest-direct-line-3-0-concepts)
