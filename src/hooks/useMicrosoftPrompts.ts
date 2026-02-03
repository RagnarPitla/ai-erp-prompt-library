/**
 * Microsoft Prompts Hook
 * Provides access to read-only Microsoft prompts
 */

import { useState, useEffect, useCallback } from 'react';
import { MicrosoftPrompt } from '../types/settings';
import { useSettingsContext } from '../context/SettingsContext';
import {
  microsoftPrompts,
  getMicrosoftPromptsByRole,
  getMicrosoftPromptsByProcess,
  getMicrosoftPromptsByCategory,
  getMicrosoftPromptById,
  searchMicrosoftPrompts,
} from '../data/microsoftPrompts';

interface UseMicrosoftPromptsOptions {
  autoFetch?: boolean;
  roleId?: string;
  processId?: string;
  category?: string;
}

interface UseMicrosoftPromptsReturn {
  prompts: MicrosoftPrompt[];
  loading: boolean;
  error: string | null;
  getById: (id: string) => MicrosoftPrompt | undefined;
  getByRole: (roleId: string) => MicrosoftPrompt[];
  getByProcess: (processId: string) => MicrosoftPrompt[];
  getByCategory: (category: string) => MicrosoftPrompt[];
  search: (searchText: string) => MicrosoftPrompt[];
  refetch: () => Promise<void>;
}

export function useMicrosoftPrompts(options: UseMicrosoftPromptsOptions = {}): UseMicrosoftPromptsReturn {
  const { autoFetch = true, roleId, processId, category } = options;
  const { isDemoMode } = useSettingsContext();

  const [prompts, setPrompts] = useState<MicrosoftPrompt[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPrompts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // For demo mode, use static data with filtering
      if (isDemoMode) {
        let data = microsoftPrompts.filter((p) => p.isActive);

        if (roleId) {
          data = data.filter((p) => p.roleId === roleId);
        }
        if (processId) {
          data = data.filter((p) => p.processId === processId);
        }
        if (category) {
          data = data.filter((p) => p.category === category);
        }

        setPrompts(data.sort((a, b) => a.sortOrder - b.sortOrder));
      } else {
        // TODO: Implement Dataverse API call for Microsoft prompts
        // For now, fall back to demo data
        let data = microsoftPrompts.filter((p) => p.isActive);

        if (roleId) {
          data = data.filter((p) => p.roleId === roleId);
        }
        if (processId) {
          data = data.filter((p) => p.processId === processId);
        }
        if (category) {
          data = data.filter((p) => p.category === category);
        }

        setPrompts(data.sort((a, b) => a.sortOrder - b.sortOrder));
      }
    } catch (err) {
      console.error('Failed to fetch Microsoft prompts:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch prompts');
      setPrompts([]);
    } finally {
      setLoading(false);
    }
  }, [isDemoMode, roleId, processId, category]);

  useEffect(() => {
    if (autoFetch) {
      fetchPrompts();
    }
  }, [autoFetch, fetchPrompts]);

  const getById = useCallback((id: string): MicrosoftPrompt | undefined => {
    return prompts.find((p) => p.id === id) || getMicrosoftPromptById(id);
  }, [prompts]);

  const getByRole = useCallback((roleId: string): MicrosoftPrompt[] => {
    return getMicrosoftPromptsByRole(roleId);
  }, []);

  const getByProcess = useCallback((processId: string): MicrosoftPrompt[] => {
    return getMicrosoftPromptsByProcess(processId);
  }, []);

  const getByCategory = useCallback((category: string): MicrosoftPrompt[] => {
    return getMicrosoftPromptsByCategory(category);
  }, []);

  const search = useCallback((searchText: string): MicrosoftPrompt[] => {
    return searchMicrosoftPrompts(searchText);
  }, []);

  return {
    prompts,
    loading,
    error,
    getById,
    getByRole,
    getByProcess,
    getByCategory,
    search,
    refetch: fetchPrompts,
  };
}
