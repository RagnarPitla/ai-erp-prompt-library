/**
 * Customer Prompt Table API Service
 * Full CRUD API for customer-created prompts
 */

import { getAntiForgeryToken } from '../../hooks/useAntiForgeryToken';
import { TABLE_NAMES, FIELD_NAMES } from './tableConfig';

const F = FIELD_NAMES.CUSTOMER_PROMPT;

export interface CustomerPromptRecord {
  [key: string]: string | boolean | number | undefined;
}

const getHeaders = async (isWrite = false): Promise<HeadersInit> => {
  const headers: HeadersInit = {
    Accept: 'application/json',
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

export const customerPromptApi = {
  async getAll(options?: {
    select?: string[];
    filter?: string;
    orderBy?: string;
    top?: number;
  }): Promise<CustomerPromptRecord[]> {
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
    const response = await fetch(`/_api/${TABLE_NAMES.CUSTOMER_PROMPT}${queryString}`, {
      headers: await getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch customer prompts: ${response.status}`);
    }

    const result = await response.json();
    return result.value || [];
  },

  async getById(id: string, select?: string[]): Promise<CustomerPromptRecord | null> {
    const selectQuery = select?.length ? `?$select=${select.join(',')}` : '';
    const response = await fetch(`/_api/${TABLE_NAMES.CUSTOMER_PROMPT}(${id})${selectQuery}`, {
      headers: await getHeaders(),
    });

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`Failed to fetch customer prompt: ${response.status}`);
    }

    return await response.json();
  },

  async getByProcess(processId: string): Promise<CustomerPromptRecord[]> {
    return this.getAll({
      filter: `${F.processId} eq ${processId}`,
      orderBy: `${F.sortOrder} asc`,
    });
  },

  async getByCategory(category: string): Promise<CustomerPromptRecord[]> {
    return this.getAll({
      filter: `${F.category} eq '${category}'`,
      orderBy: `${F.sortOrder} asc`,
    });
  },

  async getActive(): Promise<CustomerPromptRecord[]> {
    return this.getAll({
      filter: `${F.isActive} eq true`,
      orderBy: `${F.sortOrder} asc`,
    });
  },

  async getByBaseMsPrompt(msPromptId: string): Promise<CustomerPromptRecord[]> {
    return this.getAll({
      filter: `${F.basedOnMsPromptId} eq ${msPromptId}`,
    });
  },

  async getShared(): Promise<CustomerPromptRecord[]> {
    return this.getAll({
      filter: `${F.isShared} eq true and ${F.isActive} eq true`,
      orderBy: `${F.sortOrder} asc`,
    });
  },

  async create(prompt: Partial<CustomerPromptRecord>): Promise<CustomerPromptRecord> {
    const response = await fetch(`/_api/${TABLE_NAMES.CUSTOMER_PROMPT}`, {
      method: 'POST',
      headers: await getHeaders(true),
      body: JSON.stringify(prompt),
    });

    if (!response.ok) {
      throw new Error(`Failed to create customer prompt: ${response.status}`);
    }

    return await response.json();
  },

  async update(id: string, prompt: Partial<CustomerPromptRecord>): Promise<void> {
    const response = await fetch(`/_api/${TABLE_NAMES.CUSTOMER_PROMPT}(${id})`, {
      method: 'PATCH',
      headers: await getHeaders(true),
      body: JSON.stringify(prompt),
    });

    if (!response.ok) {
      throw new Error(`Failed to update customer prompt: ${response.status}`);
    }
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`/_api/${TABLE_NAMES.CUSTOMER_PROMPT}(${id})`, {
      method: 'DELETE',
      headers: await getHeaders(true),
    });

    if (!response.ok) {
      throw new Error(`Failed to delete customer prompt: ${response.status}`);
    }
  },

  async search(searchText: string): Promise<CustomerPromptRecord[]> {
    const filter = `contains(${F.name},'${searchText}') or contains(${F.title},'${searchText}') or contains(${F.promptText},'${searchText}')`;
    return this.getAll({
      filter,
      orderBy: `${F.sortOrder} asc`,
    });
  },
};
