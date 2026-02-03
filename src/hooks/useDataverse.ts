/**
 * Dataverse API Hook for Power Pages
 * Provides CRUD operations for Dataverse tables via Web API
 */

import { useState, useCallback } from 'react';
import { getAntiForgeryToken } from './useAntiForgeryToken';

interface UseDataverseOptions {
  table: string;
  select?: string[];
  filter?: string;
  orderBy?: string;
  top?: number;
  autoFetch?: boolean;
}

interface UseDataverseReturn<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  getById: (id: string) => Promise<T | null>;
  create: (entity: Partial<T>) => Promise<T | null>;
  update: (id: string, entity: Partial<T>) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
}

const buildQueryString = (options: UseDataverseOptions): string => {
  const params: string[] = [];

  if (options.select?.length) {
    params.push(`$select=${options.select.join(',')}`);
  }
  if (options.filter) {
    params.push(`$filter=${options.filter}`);
  }
  if (options.orderBy) {
    params.push(`$orderby=${options.orderBy}`);
  }
  if (options.top) {
    params.push(`$top=${options.top}`);
  }

  return params.length ? `?${params.join('&')}` : '';
};

export function useDataverse<T extends { [key: string]: unknown }>(
  options: UseDataverseOptions
): UseDataverseReturn<T> {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const baseUrl = `/_api/${options.table}`;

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

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const queryString = buildQueryString(options);
      const response = await fetch(`${baseUrl}${queryString}`, {
        headers: await getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      setData(result.value || []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch data';
      setError(message);
      console.error('Dataverse fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [baseUrl, options]);

  const getById = useCallback(async (id: string): Promise<T | null> => {
    try {
      const selectQuery = options.select?.length
        ? `?$select=${options.select.join(',')}`
        : '';
      const response = await fetch(`${baseUrl}(${id})${selectQuery}`, {
        headers: await getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return await response.json();
    } catch (err) {
      console.error('Dataverse getById error:', err);
      return null;
    }
  }, [baseUrl, options.select]);

  const create = useCallback(async (entity: Partial<T>): Promise<T | null> => {
    try {
      const response = await fetch(baseUrl, {
        method: 'POST',
        headers: await getHeaders(true),
        body: JSON.stringify(entity),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json();
      await refetch(); // Refresh the list
      return result;
    } catch (err) {
      console.error('Dataverse create error:', err);
      return null;
    }
  }, [baseUrl, refetch]);

  const update = useCallback(async (id: string, entity: Partial<T>): Promise<boolean> => {
    try {
      const response = await fetch(`${baseUrl}(${id})`, {
        method: 'PATCH',
        headers: await getHeaders(true),
        body: JSON.stringify(entity),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      await refetch(); // Refresh the list
      return true;
    } catch (err) {
      console.error('Dataverse update error:', err);
      return false;
    }
  }, [baseUrl, refetch]);

  const remove = useCallback(async (id: string): Promise<boolean> => {
    try {
      const response = await fetch(`${baseUrl}(${id})`, {
        method: 'DELETE',
        headers: await getHeaders(true),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      await refetch(); // Refresh the list
      return true;
    } catch (err) {
      console.error('Dataverse delete error:', err);
      return false;
    }
  }, [baseUrl, refetch]);

  return {
    data,
    loading,
    error,
    refetch,
    getById,
    create,
    update,
    remove,
  };
}
