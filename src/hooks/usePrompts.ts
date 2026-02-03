/**
 * usePrompts Hook
 * React hook for managing prompts from Dataverse
 */

import { useState, useEffect, useCallback } from 'react';
import { promptApi, Prompt } from '../services/tables/promptApi';

interface UsePromptsOptions {
  autoFetch?: boolean;
  roleId?: string;
  category?: string;
  activeOnly?: boolean;
}

interface UsePromptsReturn {
  prompts: Prompt[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  getById: (id: string) => Promise<Prompt | null>;
  create: (prompt: Partial<Prompt>) => Promise<Prompt | null>;
  update: (id: string, prompt: Partial<Prompt>) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  search: (text: string) => Promise<Prompt[]>;
}

export function usePrompts(options: UsePromptsOptions = {}): UsePromptsReturn {
  const { autoFetch = true, roleId, category, activeOnly = false } = options;

  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let result: Prompt[];

      if (roleId) {
        result = await promptApi.getByRole(roleId);
      } else if (category) {
        result = await promptApi.getByCategory(category);
      } else if (activeOnly) {
        result = await promptApi.getActive();
      } else {
        result = await promptApi.getAll({ orderBy: 'aierp_sortorder asc' });
      }

      setPrompts(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch prompts';
      setError(message);
      console.error('usePrompts fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [roleId, category, activeOnly]);

  useEffect(() => {
    if (autoFetch) {
      refetch();
    }
  }, [autoFetch, refetch]);

  const getById = useCallback(async (id: string): Promise<Prompt | null> => {
    try {
      return await promptApi.getById(id);
    } catch (err) {
      console.error('usePrompts getById error:', err);
      return null;
    }
  }, []);

  const create = useCallback(async (prompt: Partial<Prompt>): Promise<Prompt | null> => {
    try {
      const result = await promptApi.create(prompt);
      await refetch();
      return result;
    } catch (err) {
      console.error('usePrompts create error:', err);
      return null;
    }
  }, [refetch]);

  const update = useCallback(async (id: string, prompt: Partial<Prompt>): Promise<boolean> => {
    try {
      await promptApi.update(id, prompt);
      await refetch();
      return true;
    } catch (err) {
      console.error('usePrompts update error:', err);
      return false;
    }
  }, [refetch]);

  const remove = useCallback(async (id: string): Promise<boolean> => {
    try {
      await promptApi.delete(id);
      await refetch();
      return true;
    } catch (err) {
      console.error('usePrompts remove error:', err);
      return false;
    }
  }, [refetch]);

  const search = useCallback(async (text: string): Promise<Prompt[]> => {
    try {
      return await promptApi.search(text);
    } catch (err) {
      console.error('usePrompts search error:', err);
      return [];
    }
  }, []);

  return {
    prompts,
    loading,
    error,
    refetch,
    getById,
    create,
    update,
    remove,
    search,
  };
}
