/**
 * Legal Entity Table API Service
 * API for F&O legal entities (cached from MCP)
 */

import { getAntiForgeryToken } from '../../hooks/useAntiForgeryToken';
import { TABLE_NAMES, FIELD_NAMES } from './tableConfig';

const F = FIELD_NAMES.LEGAL_ENTITY;

export interface LegalEntityRecord {
  [F.id]: string;
  [F.code]?: string;
  [F.name]?: string;
  [F.source]?: number; // Choice: 1 = MCP, 2 = Demo, 3 = Manual
  [F.lastSynced]?: string;
  [F.isActive]?: boolean;
  createdon?: string;
  modifiedon?: string;
}

export enum LegalEntitySource {
  MCP = 1,
  Demo = 2,
  Manual = 3,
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

export const legalEntityApi = {
  async getAll(options?: {
    select?: string[];
    filter?: string;
    orderBy?: string;
    top?: number;
  }): Promise<LegalEntityRecord[]> {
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
    const response = await fetch(`/_api/${TABLE_NAMES.LEGAL_ENTITY}${queryString}`, {
      headers: await getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch legal entities: ${response.status}`);
    }

    const result = await response.json();
    return result.value || [];
  },

  async getById(id: string, select?: string[]): Promise<LegalEntityRecord | null> {
    const selectQuery = select?.length ? `?$select=${select.join(',')}` : '';
    const response = await fetch(`/_api/${TABLE_NAMES.LEGAL_ENTITY}(${id})${selectQuery}`, {
      headers: await getHeaders(),
    });

    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`Failed to fetch legal entity: ${response.status}`);
    }

    return await response.json();
  },

  async getByCode(code: string): Promise<LegalEntityRecord | null> {
    const result = await this.getAll({
      filter: `${F.code} eq '${code}'`,
    });
    return result.length > 0 ? result[0] : null;
  },

  async getActive(): Promise<LegalEntityRecord[]> {
    return this.getAll({
      filter: `${F.isActive} eq true`,
      orderBy: `${F.code} asc`,
    });
  },

  async getBySource(source: LegalEntitySource): Promise<LegalEntityRecord[]> {
    return this.getAll({
      filter: `${F.source} eq ${source}`,
      orderBy: `${F.code} asc`,
    });
  },

  async upsert(entity: Partial<LegalEntityRecord>): Promise<LegalEntityRecord> {
    const code = entity[F.code];
    if (!code) {
      throw new Error('Legal entity code is required');
    }

    const existing = await this.getByCode(code);

    if (existing) {
      await this.update(existing[F.id], entity);
      return { ...existing, ...entity } as LegalEntityRecord;
    } else {
      return this.create(entity);
    }
  },

  async create(entity: Partial<LegalEntityRecord>): Promise<LegalEntityRecord> {
    const response = await fetch(`/_api/${TABLE_NAMES.LEGAL_ENTITY}`, {
      method: 'POST',
      headers: await getHeaders(true),
      body: JSON.stringify(entity),
    });

    if (!response.ok) {
      throw new Error(`Failed to create legal entity: ${response.status}`);
    }

    return await response.json();
  },

  async update(id: string, entity: Partial<LegalEntityRecord>): Promise<void> {
    const response = await fetch(`/_api/${TABLE_NAMES.LEGAL_ENTITY}(${id})`, {
      method: 'PATCH',
      headers: await getHeaders(true),
      body: JSON.stringify(entity),
    });

    if (!response.ok) {
      throw new Error(`Failed to update legal entity: ${response.status}`);
    }
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`/_api/${TABLE_NAMES.LEGAL_ENTITY}(${id})`, {
      method: 'DELETE',
      headers: await getHeaders(true),
    });

    if (!response.ok) {
      throw new Error(`Failed to delete legal entity: ${response.status}`);
    }
  },

  async syncFromMCP(mcpEntities: Array<{ code: string; name: string }>): Promise<void> {
    const now = new Date().toISOString();

    for (const entity of mcpEntities) {
      await this.upsert({
        [F.code]: entity.code,
        [F.name]: entity.name,
        [F.source]: LegalEntitySource.MCP,
        [F.lastSynced]: now,
        [F.isActive]: true,
      } as Partial<LegalEntityRecord>);
    }
  },
};
