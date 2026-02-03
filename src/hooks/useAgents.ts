/**
 * useAgents Hook
 * React hook for managing agents from Dataverse
 */

import { useState, useEffect, useCallback } from 'react';
import { agentApi, Agent } from '../services/tables/agentApi';

interface UseAgentsOptions {
  autoFetch?: boolean;
  roleId?: string;
  publishedOnly?: boolean;
}

interface UseAgentsReturn {
  agents: Agent[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  getById: (id: string) => Promise<Agent | null>;
  create: (agent: Partial<Agent>) => Promise<Agent | null>;
  update: (id: string, agent: Partial<Agent>) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
}

export function useAgents(options: UseAgentsOptions = {}): UseAgentsReturn {
  const { autoFetch = true, roleId, publishedOnly = false } = options;

  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let result: Agent[];

      if (roleId) {
        result = await agentApi.getByRole(roleId);
      } else if (publishedOnly) {
        result = await agentApi.getPublished();
      } else {
        result = await agentApi.getAll({ orderBy: 'aierp_sortorder asc' });
      }

      setAgents(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch agents';
      setError(message);
      console.error('useAgents fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [roleId, publishedOnly]);

  useEffect(() => {
    if (autoFetch) {
      refetch();
    }
  }, [autoFetch, refetch]);

  const getById = useCallback(async (id: string): Promise<Agent | null> => {
    try {
      return await agentApi.getById(id);
    } catch (err) {
      console.error('useAgents getById error:', err);
      return null;
    }
  }, []);

  const create = useCallback(async (agent: Partial<Agent>): Promise<Agent | null> => {
    try {
      const result = await agentApi.create(agent);
      await refetch();
      return result;
    } catch (err) {
      console.error('useAgents create error:', err);
      return null;
    }
  }, [refetch]);

  const update = useCallback(async (id: string, agent: Partial<Agent>): Promise<boolean> => {
    try {
      await agentApi.update(id, agent);
      await refetch();
      return true;
    } catch (err) {
      console.error('useAgents update error:', err);
      return false;
    }
  }, [refetch]);

  const remove = useCallback(async (id: string): Promise<boolean> => {
    try {
      await agentApi.delete(id);
      await refetch();
      return true;
    } catch (err) {
      console.error('useAgents remove error:', err);
      return false;
    }
  }, [refetch]);

  return {
    agents,
    loading,
    error,
    refetch,
    getById,
    create,
    update,
    remove,
  };
}
