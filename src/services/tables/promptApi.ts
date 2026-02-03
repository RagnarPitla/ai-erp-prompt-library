/**
 * aierp_prompt Table API Service
 * Auto-generated for Power Pages Dataverse Web API
 */

import { getAntiForgeryToken } from '../../hooks/useAntiForgeryToken';

// TypeScript interface for the prompt table
// Update these fields based on your actual Dataverse table schema
export interface Prompt {
  aierp_promptid: string;
  aierp_name?: string;
  aierp_title?: string;
  aierp_description?: string;
  aierp_prompttext?: string;
  aierp_category?: string;
  aierp_roleid?: string; // Lookup to aierp_role
  aierp_tags?: string;
  aierp_isactive?: boolean;
  aierp_sortorder?: number;
  createdon?: string;
  modifiedon?: string;
  // Add more fields as needed based on your table schema
}

const TABLE_NAME = 'aierp_prompts'; // Plural form for OData endpoint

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

export const promptApi = {
  /**
   * Get all prompts
   */
  async getAll(options?: {
    select?: string[];
    filter?: string;
    orderBy?: string;
    top?: number;
  }): Promise<Prompt[]> {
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
      throw new Error(`Failed to fetch prompts: ${response.status}`);
    }

    const result = await response.json();
    return result.value || [];
  },

  /**
   * Get prompt by ID
   */
  async getById(id: string, select?: string[]): Promise<Prompt | null> {
    const selectQuery = select?.length ? `?$select=${select.join(',')}` : '';
    const response = await fetch(`/_api/${TABLE_NAME}(${id})${selectQuery}`, {
      headers: await getHeaders(),
    });

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`Failed to fetch prompt: ${response.status}`);
    }

    return await response.json();
  },

  /**
   * Get prompts by role
   */
  async getByRole(roleId: string): Promise<Prompt[]> {
    return this.getAll({
      filter: `_aierp_roleid_value eq ${roleId}`,
      orderBy: 'aierp_sortorder asc',
    });
  },

  /**
   * Get prompts by category
   */
  async getByCategory(category: string): Promise<Prompt[]> {
    return this.getAll({
      filter: `aierp_category eq '${category}'`,
      orderBy: 'aierp_sortorder asc',
    });
  },

  /**
   * Get active prompts only
   */
  async getActive(): Promise<Prompt[]> {
    return this.getAll({
      filter: 'aierp_isactive eq true',
      orderBy: 'aierp_sortorder asc',
    });
  },

  /**
   * Create a new prompt
   */
  async create(prompt: Partial<Prompt>): Promise<Prompt> {
    const response = await fetch(`/_api/${TABLE_NAME}`, {
      method: 'POST',
      headers: await getHeaders(true),
      body: JSON.stringify(prompt),
    });

    if (!response.ok) {
      throw new Error(`Failed to create prompt: ${response.status}`);
    }

    return await response.json();
  },

  /**
   * Update an existing prompt
   */
  async update(id: string, prompt: Partial<Prompt>): Promise<void> {
    const response = await fetch(`/_api/${TABLE_NAME}(${id})`, {
      method: 'PATCH',
      headers: await getHeaders(true),
      body: JSON.stringify(prompt),
    });

    if (!response.ok) {
      throw new Error(`Failed to update prompt: ${response.status}`);
    }
  },

  /**
   * Delete a prompt
   */
  async delete(id: string): Promise<void> {
    const response = await fetch(`/_api/${TABLE_NAME}(${id})`, {
      method: 'DELETE',
      headers: await getHeaders(true),
    });

    if (!response.ok) {
      throw new Error(`Failed to delete prompt: ${response.status}`);
    }
  },

  /**
   * Search prompts by text
   */
  async search(searchText: string): Promise<Prompt[]> {
    return this.getAll({
      filter: `contains(aierp_name,'${searchText}') or contains(aierp_description,'${searchText}') or contains(aierp_prompttext,'${searchText}')`,
    });
  },
};
