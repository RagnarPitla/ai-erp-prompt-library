# Power Pages Conversion - TODO

## Completed

- [x] Fix `/pp-build` skill - added AskUserQuestion, Prerequisites, Error Handling sections
- [x] Rename `pp-react` skill to `pp-scaffold` for consistency
- [x] Fix hardcoded template path in pp-scaffold skill
- [x] Create `powerpages.config.json`
- [x] Create `.powerpages-site/` folder structure
  - [x] `website.yml`
  - [x] `site-settings/CodeSite-Enabled.sitesetting.yml`
  - [x] `site-settings/Authentication-*.sitesetting.yml`
  - [x] `web-roles/Authenticated-Users.webrole.yml`
  - [x] `web-roles/Anonymous-Users.webrole.yml`
- [x] Create Power Pages hooks
  - [x] `src/hooks/usePowerPagesUser.ts`
  - [x] `src/hooks/useAntiForgeryToken.ts`
  - [x] `src/hooks/useDataverse.ts`
  - [x] `src/hooks/index.ts`
- [x] Update `AuthContext.tsx` for dual-mode (Power Pages + MSAL dev)
- [x] Update `vite.config.ts` for relative paths
- [x] Fix TypeScript build errors
- [x] Verify `npm run build` succeeds

## Dataverse Integration - Completed

- [x] Environment: `https://jjunoenvfre.crm.dynamics.com`
- [x] Create `aierp_prompt` table API service (`src/services/tables/promptApi.ts`)
- [x] Create `aierp_role` table API service (`src/services/tables/roleApi.ts`)
- [x] Create React hooks (`usePrompts.ts`, `useRoles.ts`)
- [x] Create site settings for Web API
  - [x] `Webapi-aierp_prompt-enabled.sitesetting.yml`
  - [x] `Webapi-aierp_prompt-fields.sitesetting.yml`
  - [x] `Webapi-aierp_role-enabled.sitesetting.yml`
  - [x] `Webapi-aierp_role-fields.sitesetting.yml`
- [x] Create table permissions
  - [x] `aierp_prompt-permission.tablepermission.yml`
  - [x] `aierp_role-permission.tablepermission.yml`

## Agent Integration - Completed

- [x] Create `aierp_agent` table API service (`src/services/tables/agentApi.ts`)
- [x] Create `useAgents` hook (`src/hooks/useAgents.ts`)
- [x] Create Copilot Studio embed component (`src/components/CopilotChat.tsx`)
- [x] Create site settings for agent Web API
  - [x] `Webapi-aierp_agent-enabled.sitesetting.yml`
  - [x] `Webapi-aierp_agent-fields.sitesetting.yml`
- [x] Create agent table permission (`aierp_agent-permission.tablepermission.yml`)
- [x] Verify build succeeds

## Pending - Deployment

- [ ] Authenticate PAC CLI: `pac auth create --environment "https://jjunoenvfre.crm.dynamics.com"`
- [ ] Deploy to Power Pages: `pac pages upload-code-site --rootPath "."`
- [ ] Activate site in Power Pages Admin Center (if new)
- [ ] Configure Azure AD authentication in Power Pages
- [ ] Enable JavaScript in Power Platform Admin Center (if blocked)

## Pending - Dataverse Tables

Create these tables in Dataverse (if not already existing):
- [ ] `aierp_prompt` - Store prompt configurations
- [ ] `aierp_role` - Store role definitions
- [ ] `aierp_agent` - Store agent configurations

## Pending - Copilot Studio

- [ ] Create agents in Copilot Studio
- [ ] Get Bot IDs and token endpoints
- [ ] Update agent records in Dataverse with Copilot Studio details
- [ ] Test Direct Line connection

## Pending - Testing

- [ ] Test login/logout flow on Power Pages
- [ ] Test API calls (check F12 Network tab)
- [ ] Verify no 403 errors (permissions)
- [ ] Test client-side routing (refresh on sub-routes)
- [ ] Test mobile responsiveness
- [ ] Test agent chat functionality

## Notes

### Environment
- **Dataverse:** https://jjunoenvfre.crm.dynamics.com
- **Dev:** http://localhost:5173
- **Power Pages:** (to be configured after deploy)

### Tables
| Table | Logical Name | API Endpoint |
|-------|--------------|--------------|
| Prompts | `aierp_prompt` | `/_api/aierp_prompts` |
| Roles | `aierp_role` | `/_api/aierp_roles` |
| Agents | `aierp_agent` | `/_api/aierp_agents` |

### Key Files
| File | Purpose |
|------|---------|
| `powerpages.config.json` | PP build configuration |
| `.powerpages-site/` | Site settings & permissions |
| `src/services/tables/promptApi.ts` | Prompt CRUD operations |
| `src/services/tables/roleApi.ts` | Role CRUD operations |
| `src/services/tables/agentApi.ts` | Agent CRUD operations |
| `src/hooks/usePrompts.ts` | React hook for prompts |
| `src/hooks/useRoles.ts` | React hook for roles |
| `src/hooks/useAgents.ts` | React hook for agents |
| `src/components/CopilotChat.tsx` | Copilot Studio chat embed |

### Commands
```bash
# Build
npm run build

# Deploy
pac auth create --environment "https://jjunoenvfre.crm.dynamics.com"
pac pages upload-code-site --rootPath "."

# Check PAC auth
pac auth list
```

### Using CopilotChat Component
```tsx
import { CopilotChat } from './components/CopilotChat';

// With agent object from Dataverse
<CopilotChat agent={selectedAgent} />

// Or with direct props
<CopilotChat
  botId="your-bot-id"
  tokenEndpoint="https://your-endpoint/api/directline/token"
  height="500px"
/>
```
