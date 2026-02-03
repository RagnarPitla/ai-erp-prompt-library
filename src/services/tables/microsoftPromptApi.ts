/**
 * Microsoft Prompt Table API Service
 * Read-only API for Microsoft-provided prompts
 */

import { TABLE_NAMES, FIELD_NAMES } from './tableConfig';

const F = FIELD_NAMES.MICROSOFT_PROMPT;

export interface MicrosoftPromptRecord {
  [F.id]: string;
  [F.name]?: string;
  [F.title]?: string;
  [F.promptText]?: string;
  [F.category]?: string;
  [F.processId]?: string;
  [F.tags]?: string;
  [F.isActive]?: boolean;
  [F.sortOrder]?: number;
  [F.version]?: string;
  [F.source]?: string;
  createdon?: string;
  modifiedon?: string;
}

const getHeaders = async (): Promise<HeadersInit> => {
  return {
    Accept: 'application/json',
    'OData-MaxVersion': '4.0',
    'OData-Version': '4.0',
    'Content-Type': 'application/json',
  };
};

export const microsoftPromptApi = {
  async getAll(options?: {
    select?: string[];
    filter?: string;
    orderBy?: string;
    top?: number;
  }): Promise<MicrosoftPromptRecord[]> {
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
    const response = await fetch(`/_api/${TABLE_NAMES.MICROSOFT_PROMPT}${queryString}`, {
      headers: await getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch Microsoft prompts: ${response.status}`);
    }

    const result = await response.json();
    return result.value || [];
  },

  async getById(id: string, select?: string[]): Promise<MicrosoftPromptRecord | null> {
    const selectQuery = select?.length ? `?$select=${select.join(',')}` : '';
    const response = await fetch(`/_api/${TABLE_NAMES.MICROSOFT_PROMPT}(${id})${selectQuery}`, {
      headers: await getHeaders(),
    });

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`Failed to fetch Microsoft prompt: ${response.status}`);
    }

    return await response.json();
  },

  async getByProcess(processId: string): Promise<MicrosoftPromptRecord[]> {
    return this.getAll({
      filter: `${F.processId} eq ${processId}`,
      orderBy: `${F.sortOrder} asc`,
    });
  },

  async getByCategory(category: string): Promise<MicrosoftPromptRecord[]> {
    return this.getAll({
      filter: `${F.category} eq '${category}'`,
      orderBy: `${F.sortOrder} asc`,
    });
  },

  async getActive(): Promise<MicrosoftPromptRecord[]> {
    return this.getAll({
      filter: `${F.isActive} eq true`,
      orderBy: `${F.sortOrder} asc`,
    });
  },

  async search(searchText: string): Promise<MicrosoftPromptRecord[]> {
    const filter = `contains(${F.name},'${searchText}') or contains(${F.title},'${searchText}') or contains(${F.promptText},'${searchText}')`;
    return this.getAll({
      filter,
      orderBy: `${F.sortOrder} asc`,
    });
  },
};
