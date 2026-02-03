# Dataverse Table: aierp_configurations

## Purpose
Stores application configuration settings including agent connections, user preferences, and integration endpoints.

## Table Schema

| Column Name | Display Name | Type | Description | Required |
|-------------|--------------|------|-------------|----------|
| `aierp_configurationid` | Configuration ID | GUID (PK) | Primary key | Yes |
| `aierp_name` | Name | String(100) | Configuration name (unique per user/org) | Yes |
| `aierp_userid` | User ID | Lookup (systemuser) | User who owns this config (null = org-wide) | No |
| `aierp_configtype` | Config Type | Choice | Type of configuration | Yes |
| `aierp_agentname` | Agent Name | String(200) | Friendly name for the agent connection | No |
| `aierp_tokenendpoint` | Token Endpoint | String(2000) | Direct Line token endpoint URL | No |
| `aierp_mcpendpoint` | MCP Endpoint | String(500) | MCP server URL for F&O integration | No |
| `aierp_defaultentity` | Default Entity | String(10) | Default legal entity code (e.g., USMF) | No |
| `aierp_theme` | Theme | Choice | UI theme preference | No |
| `aierp_chatmode` | Chat Mode | Choice | Chat display mode | No |
| `aierp_enabledemodata` | Enable Demo Data | Boolean | Use demo data instead of live data | No |
| `aierp_isactive` | Is Active | Boolean | Whether this config is active | Yes |
| `aierp_createdon` | Created On | DateTime | Auto-populated creation timestamp | Auto |
| `aierp_modifiedon` | Modified On | DateTime | Auto-populated modification timestamp | Auto |

## Choice Columns

### aierp_configtype
| Value | Label |
|-------|-------|
| 1 | Agent Connection |
| 2 | User Preferences |
| 3 | Data Source |
| 4 | Integration |

### aierp_theme
| Value | Label |
|-------|-------|
| 1 | Light |
| 2 | Dark |
| 3 | System |

### aierp_chatmode
| Value | Label |
|-------|-------|
| 1 | Embedded |
| 2 | Full Page |

## Sample Data

```json
{
  "aierp_name": "Default Agent Configuration",
  "aierp_configtype": 1,
  "aierp_agentname": "ERP Prompt Library Agent",
  "aierp_tokenendpoint": "https://...environment.api.powerplatform.com/powervirtualagents/botsbyschema/.../directline/token",
  "aierp_defaultentity": "USMF",
  "aierp_theme": 1,
  "aierp_chatmode": 1,
  "aierp_enabledemodata": true,
  "aierp_isactive": true
}
```

## Relationships

| Related Table | Relationship Type | Description |
|---------------|-------------------|-------------|
| systemuser | N:1 | User who owns the configuration |

## Security

- **Organization-owned** configurations: `aierp_userid` is null
- **User-owned** configurations: `aierp_userid` points to specific user
- Users can read org-wide configs and their own configs
- Only admins can modify org-wide configs

## API Integration

### TypeScript Interface

```typescript
interface AierpConfiguration {
  aierp_configurationid?: string;
  aierp_name: string;
  aierp_userid?: string;
  aierp_configtype: 1 | 2 | 3 | 4;
  aierp_agentname?: string;
  aierp_tokenendpoint?: string;
  aierp_mcpendpoint?: string;
  aierp_defaultentity?: string;
  aierp_theme?: 1 | 2 | 3;
  aierp_chatmode?: 1 | 2;
  aierp_enabledemodata?: boolean;
  aierp_isactive: boolean;
  createdon?: string;
  modifiedon?: string;
}
```

### Service Methods

```typescript
// Get active configuration for current user
async function getActiveConfiguration(): Promise<AierpConfiguration | null>

// Save configuration
async function saveConfiguration(config: AierpConfiguration): Promise<AierpConfiguration>

// Get org-wide default configuration
async function getOrgDefaultConfiguration(): Promise<AierpConfiguration | null>
```

## Power Platform Notes

### Create Table in Power Apps

1. Go to [make.powerapps.com](https://make.powerapps.com)
2. Select your environment
3. Navigate to **Tables** > **New table**
4. Enter:
   - Display name: `Configuration`
   - Plural name: `Configurations`
   - Schema name: `aierp_configuration`
5. Add columns as specified above
6. Save and publish

### Solution Export

Include this table in your solution:
- `aierp_configurations` (table)
- All choice columns
- Required security roles
