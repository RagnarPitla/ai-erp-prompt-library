/**
 * aierp_role Table API Service
 * Auto-generated for Power Pages Dataverse Web API
 */

import { getAntiForgeryToken } from '../../hooks/useAntiForgeryToken';

// TypeScript interface for the role table
// Update these fields based on your actual Dataverse table schema
export interface Role {
  aierp_roleid: string;
  aierp_name?: string;
  aierp_title?: string;
  aierp_description?: string;
  aierp_icon?: string;
  aierp_color?: string;
  aierp_category?: string;
  aierp_isactive?: boolean;
  aierp_sortorder?: number;
  createdon?: string;
  modifiedon?: string;
  // Add more fields as needed based on your table schema
}

const TABLE_NAME = 'aierp_roles'; // Plural form for OData endpoint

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

export const roleApi = {
  /**
   * Get all roles
   */
  async getAll(options?: {
    select?: string[];
    filter?: string;
    orderBy?: string;
    top?: number;
  }): Promise<Role[]> {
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
      throw new Error(`Failed to fetch roles: ${response.status}`);
    }

    const result = await response.json();
    return result.value || [];
  },

  /**
   * Get role by ID
   */
  async getById(id: string, select?: string[]): Promise<Role | null> {
    const selectQuery = select?.length ? `?$select=${select.join(',')}` : '';
    const response = await fetch(`/_api/${TABLE_NAME}(${id})${selectQuery}`, {
      headers: await getHeaders(),
    });

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`Failed to fetch role: ${response.status}`);
    }

    return await response.json();
  },

  /**
   * Get roles by category
   */
  async getByCategory(category: string): Promise<Role[]> {
    return this.getAll({
      filter: `aierp_category eq '${category}'`,
      orderBy: 'aierp_sortorder asc',
    });
  },

  /**
   * Get active roles only
   */
  async getActive(): Promise<Role[]> {
    return this.getAll({
      filter: 'aierp_isactive eq true',
      orderBy: 'aierp_sortorder asc',
    });
  },

  /**
   * Create a new role
   */
  async create(role: Partial<Role>): Promise<Role> {
    const response = await fetch(`/_api/${TABLE_NAME}`, {
      method: 'POST',
      headers: await getHeaders(true),
      body: JSON.stringify(role),
    });

    if (!response.ok) {
      throw new Error(`Failed to create role: ${response.status}`);
    }

    return await response.json();
  },

  /**
   * Update an existing role
   */
  async update(id: string, role: Partial<Role>): Promise<void> {
    const response = await fetch(`/_api/${TABLE_NAME}(${id})`, {
      method: 'PATCH',
      headers: await getHeaders(true),
      body: JSON.stringify(role),
    });

    if (!response.ok) {
      throw new Error(`Failed to update role: ${response.status}`);
    }
  },

  /**
   * Delete a role
   */
  async delete(id: string): Promise<void> {
    const response = await fetch(`/_api/${TABLE_NAME}(${id})`, {
      method: 'DELETE',
      headers: await getHeaders(true),
    });

    if (!response.ok) {
      throw new Error(`Failed to delete role: ${response.status}`);
    }
  },

  /**
   * Search roles by text
   */
  async search(searchText: string): Promise<Role[]> {
    return this.getAll({
      filter: `contains(aierp_name,'${searchText}') or contains(aierp_description,'${searchText}')`,
    });
  },
};
