/**
 * aierp_agent Table API Service
 * Stores agent configurations that connect to Copilot Studio
 */

import { getAntiForgeryToken } from '../../hooks/useAntiForgeryToken';

// TypeScript interface for the agent table
export interface Agent {
  aierp_agentid: string;
  aierp_name?: string;
  aierp_displayname?: string;
  aierp_description?: string;
  aierp_botid?: string;              // Copilot Studio Bot ID
  aierp_tokenendpoint?: string;      // Direct Line token endpoint
  aierp_botframeworkurl?: string;    // Bot Framework URL
  aierp_systemprompt?: string;       // System prompt for the agent
  aierp_roleid?: string;             // Associated role
  aierp_category?: string;
  aierp_icon?: string;
  aierp_color?: string;
  aierp_isactive?: boolean;
  aierp_ispublished?: boolean;       // Published to Copilot Studio
  aierp_sortorder?: number;
  aierp_settings?: string;           // JSON settings
  createdon?: string;
  modifiedon?: string;
}

const TABLE_NAME = 'aierp_agents';

const getHeaders = async (isWrite = false): Promise<HeadersInit> => {
  const headers: HeadersInit = {
    'Accept': 'application/json',
    'OData-MaxVersion': '4.0',
    'OData-Version': '4.0',
    'Content-Type': 'application/json',
  };

  if (isWrite) {
    const token = await getAntiForgeryToken();
    if (token) {
      headers['__RequestVerificationToken'] = token;
    }
  }

  return headers;
};

export const agentApi = {
  /**
   * Get all agents
   */
  async getAll(options?: {
    select?: string[];
    filter?: string;
    orderBy?: string;
    top?: number;
  }): Promise<Agent[]> {
    const params: string[] = [];

    if (options?.select?.length) {
      params.push(`$select=${options.select.join(',')}`);
    }
    if (options?.filter) {
      params.push(`$filter=${options.filter}`);
    }
    if (options?.orderBy) {
      params.push(`$orderby=${options.orderBy}`);
    }
    if (options?.top) {
      params.push(`$top=${options.top}`);
    }

    const queryString = params.length ? `?${params.join('&')}` : '';
    const response = await fetch(`/_api/${TABLE_NAME}${queryString}`, {
      headers: await getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch agents: ${response.status}`);
    }

    const result = await response.json();
    return result.value || [];
  },

  /**
   * Get agent by ID
   */
  async getById(id: string, select?: string[]): Promise<Agent | null> {
    const selectQuery = select?.length ? `?$select=${select.join(',')}` : '';
    const response = await fetch(`/_api/${TABLE_NAME}(${id})${selectQuery}`, {
      headers: await getHeaders(),
    });

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`Failed to fetch agent: ${response.status}`);
    }

    return await response.json();
  },

  /**
   * Get agents by role
   */
  async getByRole(roleId: string): Promise<Agent[]> {
    return this.getAll({
      filter: `_aierp_roleid_value eq ${roleId}`,
      orderBy: 'aierp_sortorder asc',
    });
  },

  /**
   * Get active and published agents
   */
  async getPublished(): Promise<Agent[]> {
    return this.getAll({
      filter: 'aierp_isactive eq true and aierp_ispublished eq true',
      orderBy: 'aierp_sortorder asc',
    });
  },

  /**
   * Create a new agent
   */
  async create(agent: Partial<Agent>): Promise<Agent> {
    const response = await fetch(`/_api/${TABLE_NAME}`, {
      method: 'POST',
      headers: await getHeaders(true),
      body: JSON.stringify(agent),
    });

    if (!response.ok) {
      throw new Error(`Failed to create agent: ${response.status}`);
    }

    return await response.json();
  },

  /**
   * Update an existing agent
   */
  async update(id: string, agent: Partial<Agent>): Promise<void> {
    const response = await fetch(`/_api/${TABLE_NAME}(${id})`, {
      method: 'PATCH',
      headers: await getHeaders(true),
      body: JSON.stringify(agent),
    });

    if (!response.ok) {
      throw new Error(`Failed to update agent: ${response.status}`);
    }
  },

  /**
   * Delete an agent
   */
  async delete(id: string): Promise<void> {
    const response = await fetch(`/_api/${TABLE_NAME}(${id})`, {
      method: 'DELETE',
      headers: await getHeaders(true),
    });

    if (!response.ok) {
      throw new Error(`Failed to delete agent: ${response.status}`);
    }
  },
};
