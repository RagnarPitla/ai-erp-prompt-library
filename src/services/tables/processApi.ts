/**
 * Process Table API Service
 * API for business processes (O2C, P2P, R2R, etc.)
 */

import { TABLE_NAMES, FIELD_NAMES } from './tableConfig';

const F = FIELD_NAMES.PROCESS;

export interface ProcessRecord {
  [F.id]: string;
  [F.name]?: string;
  [F.displayName]?: string;
  [F.description]?: string;
  [F.icon]?: string;
  [F.color]?: string;
  [F.isActive]?: boolean;
  [F.sortOrder]?: number;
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

export const processApi = {
  async getAll(options?: {
    select?: string[];
    filter?: string;
    orderBy?: string;
    top?: number;
  }): Promise<ProcessRecord[]> {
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
    const response = await fetch(`/_api/${TABLE_NAMES.PROCESS}${queryString}`, {
      headers: await getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch processes: ${response.status}`);
    }

    const result = await response.json();
    return result.value || [];
  },

  async getById(id: string, select?: string[]): Promise<ProcessRecord | null> {
    const selectQuery = select?.length ? `?$select=${select.join(',')}` : '';
    const response = await fetch(`/_api/${TABLE_NAMES.PROCESS}(${id})${selectQuery}`, {
      headers: await getHeaders(),
    });

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`Failed to fetch process: ${response.status}`);
    }

    return await response.json();
  },

  async getByName(name: string): Promise<ProcessRecord | null> {
    const result = await this.getAll({
      filter: `${F.name} eq '${name}'`,
    });
    return result.length > 0 ? result[0] : null;
  },

  async getActive(): Promise<ProcessRecord[]> {
    return this.getAll({
      filter: `${F.isActive} eq true`,
      orderBy: `${F.sortOrder} asc`,
    });
  },
};
