/**
 * Business Processes Hook
 * Provides access to business processes (demo or Dataverse based on settings)
 */

import { useState, useEffect, useCallback } from 'react';
import { BusinessProcess } from '../types/settings';
import { useSettingsContext } from '../context/SettingsContext';
import { businessProcesses, getProcessById, getActiveProcesses } from '../data/processes';

interface UseProcessesOptions {
  autoFetch?: boolean;
  activeOnly?: boolean;
}

interface UseProcessesReturn {
  processes: BusinessProcess[];
  loading: boolean;
  error: string | null;
  getById: (id: string) => BusinessProcess | undefined;
  refetch: () => Promise<void>;
}

export function useProcesses(options: UseProcessesOptions = {}): UseProcessesReturn {
  const { autoFetch = true, activeOnly = true } = options;
  const { isDemoMode } = useSettingsContext();

  const [processes, setProcesses] = useState<BusinessProcess[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProcesses = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // For now, always use demo data for processes
      // In production, this would call Dataverse API when not in demo mode
      if (isDemoMode) {
        const data = activeOnly ? getActiveProcesses() : businessProcesses;
        setProcesses(data);
      } else {
        // TODO: Implement Dataverse API call for processes
        // For now, fall back to demo data
        const data = activeOnly ? getActiveProcesses() : businessProcesses;
        setProcesses(data);
      }
    } catch (err) {
      console.error('Failed to fetch processes:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch processes');
      // Fallback to demo data
      setProcesses(activeOnly ? getActiveProcesses() : businessProcesses);
    } finally {
      setLoading(false);
    }
  }, [isDemoMode, activeOnly]);

  useEffect(() => {
    if (autoFetch) {
      fetchProcesses();
    }
  }, [autoFetch, fetchProcesses]);

  const getById = useCallback((id: string): BusinessProcess | undefined => {
    return processes.find((p) => p.id === id) || getProcessById(id);
  }, [processes]);

  return {
    processes,
    loading,
    error,
    getById,
    refetch: fetchProcesses,
  };
}
