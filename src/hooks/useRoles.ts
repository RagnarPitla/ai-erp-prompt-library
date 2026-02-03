/**
 * useRoles Hook
 * React hook for managing roles from Dataverse
 */

import { useState, useEffect, useCallback } from 'react';
import { roleApi, Role } from '../services/tables/roleApi';

interface UseRolesOptions {
  autoFetch?: boolean;
  category?: string;
  activeOnly?: boolean;
}

interface UseRolesReturn {
  roles: Role[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  getById: (id: string) => Promise<Role | null>;
  create: (role: Partial<Role>) => Promise<Role | null>;
  update: (id: string, role: Partial<Role>) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  search: (text: string) => Promise<Role[]>;
}

export function useRoles(options: UseRolesOptions = {}): UseRolesReturn {
  const { autoFetch = true, category, activeOnly = false } = options;

  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let result: Role[];

      if (category) {
        result = await roleApi.getByCategory(category);
      } else if (activeOnly) {
        result = await roleApi.getActive();
      } else {
        result = await roleApi.getAll({ orderBy: 'aierp_sortorder asc' });
      }

      setRoles(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch roles';
      setError(message);
      console.error('useRoles fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [category, activeOnly]);

  useEffect(() => {
    if (autoFetch) {
      refetch();
    }
  }, [autoFetch, refetch]);

  const getById = useCallback(async (id: string): Promise<Role | null> => {
    try {
      return await roleApi.getById(id);
    } catch (err) {
      console.error('useRoles getById error:', err);
      return null;
    }
  }, []);

  const create = useCallback(async (role: Partial<Role>): Promise<Role | null> => {
    try {
      const result = await roleApi.create(role);
      await refetch();
      return result;
    } catch (err) {
      console.error('useRoles create error:', err);
      return null;
    }
  }, [refetch]);

  const update = useCallback(async (id: string, role: Partial<Role>): Promise<boolean> => {
    try {
      await roleApi.update(id, role);
      await refetch();
      return true;
    } catch (err) {
      console.error('useRoles update error:', err);
      return false;
    }
  }, [refetch]);

  const remove = useCallback(async (id: string): Promise<boolean> => {
    try {
      await roleApi.delete(id);
      await refetch();
      return true;
    } catch (err) {
      console.error('useRoles remove error:', err);
      return false;
    }
  }, [refetch]);

  const search = useCallback(async (text: string): Promise<Role[]> => {
    try {
      return await roleApi.search(text);
    } catch (err) {
      console.error('useRoles search error:', err);
      return [];
    }
  }, []);

  return {
    roles,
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
