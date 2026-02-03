# AI ERP Prompt Library

## Intelligent Prompt Management Powered by Copilot Studio Agents & Dataverse

---

### What Is It?

The **AI ERP Prompt Library** is a role-based prompt management application that helps Finance & Operations users discover, execute, and manage AI-powered prompts through an intelligent agent backend. Built on Power Pages with React, the app connects to **Copilot Studio agents** via MCP (Model Context Protocol) and stores all data in **Microsoft Dataverse**.

---

### The Problem

Enterprise users struggle with:
- **Prompt Discovery**: Not knowing which prompts exist for their specific role
- **Context Switching**: Manually providing business context (legal entity, company) to AI assistants
- **Consistency**: Different users crafting prompts differently, leading to inconsistent AI responses
- **Knowledge Silos**: Best practices for AI interactions locked in individual users' heads

---

### The Solution

A centralized prompt library organized by **business roles** (Accounts Payable, Accounts Receivable, Finance, Procurement, etc.) that:

| Capability | Description |
|------------|-------------|
| **Role-Based Organization** | 20+ predefined roles with categorized prompts (Analysis, Reports, Insights, Communication) |
| **Agent-Powered Execution** | Click any prompt to execute it through a Copilot Studio agent that understands your ERP context |
| **Entity-Aware Context** | Select your legal entity once; the agent automatically applies it to all prompts |
| **Extensible Library** | Both Microsoft-provided prompts AND customer-created custom prompts |

---

### Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                               │
│                    (Power Pages / React SPA)                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                  │
│  │  Role Grid  │  │ Prompt List │  │  Chat UI    │                  │
│  └─────────────┘  └─────────────┘  └─────────────┘                  │
└────────────────────────────┬────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     COPILOT STUDIO AGENT                             │
│              (Direct Line API / MCP Integration)                     │
│  • Receives prompts with business context                           │
│  • Queries Dataverse for entity-specific data                       │
│  • Returns intelligent, contextual responses                        │
└────────────────────────────┬────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      MICROSOFT DATAVERSE                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐               │
│  │ aierp_prompt │  │  aierp_role  │  │ aierp_agent  │               │
│  │   (Prompts)  │  │   (Roles)    │  │  (Agents)    │               │
│  └──────────────┘  └──────────────┘  └──────────────┘               │
└─────────────────────────────────────────────────────────────────────┘
```

---

### Key Features

**For End Users:**
- Browse prompts by role (AP Clerk, AR Analyst, Procurement Manager, etc.)
- Execute prompts with one click—no copy/paste needed
- Chat with an intelligent agent that knows your ERP context
- Save and reuse custom prompts

**For Administrators:**
- Manage the prompt library through an Admin Panel
- Configure Copilot Studio agent connections
- Import/Export prompts via CSV
- Control role-based access and permissions

**For IT/Platform Teams:**
- Deploys to Power Pages with built-in authentication
- All data stored in Dataverse (auditable, secure, compliant)
- MCP integration for dynamic F&O data (legal entities, business processes)
- Extensible architecture for additional connectors

---

### How It Works

1. **User selects their role** → Sees relevant prompts organized by category
2. **User picks a legal entity** → Context is passed to the agent automatically
3. **User clicks a prompt** → Prompt is sent to Copilot Studio agent via Direct Line
4. **Agent responds** → Intelligent, contextual answer displayed in chat UI
5. **User iterates** → Continue the conversation or try another prompt

---

### Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite |
| Hosting | Power Pages / Power Apps Code Apps |
| Backend Agent | Copilot Studio (Direct Line API) |
| Data Storage | Microsoft Dataverse |
| Integration | MCP (Model Context Protocol) for F&O data |
| Authentication | Azure AD / Power Pages built-in auth |

---

### Business Value

| Metric | Impact |
|--------|--------|
| **Time to First Answer** | Reduced from minutes to seconds |
| **Prompt Consistency** | Standardized prompts ensure consistent AI responses |
| **Onboarding** | New users productive immediately with curated prompts |
| **Knowledge Capture** | Best prompts shared across the organization |
| **Governance** | All interactions logged in Dataverse for compliance |

---

### Next Steps

1. **Deploy to Power Pages** environment
2. **Configure Copilot Studio agent** with Dataverse knowledge source
3. **Populate initial prompt library** by role
4. **Pilot with Finance team** for feedback
5. **Roll out to additional business units**

---

**Contact:** [Your Name] | **Repository:** AI ERP Prompt Library | **Status:** Active Development
