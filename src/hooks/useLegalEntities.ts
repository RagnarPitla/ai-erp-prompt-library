/**
 * Legal Entities Hook
 * Fetches legal entities from MCP or returns demo data based on settings
 */

import { useState, useEffect, useCallback } from 'react';
import { LegalEntity } from '../types/settings';
import { useSettingsContext } from '../context/SettingsContext';
import { mcpService } from '../services/mcpService';
import { demoEntities, getDefaultDemoEntity } from '../data/demoEntities';

interface UseLegalEntitiesOptions {
  autoFetch?: boolean;
}

interface UseLegalEntitiesReturn {
  entities: LegalEntity[];
  loading: boolean;
  error: string | null;
  isUsingDemo: boolean;
  selectedEntity: LegalEntity | null;
  setSelectedEntity: (entity: LegalEntity) => void;
  refetch: () => Promise<void>;
  getEntityByCode: (code: string) => LegalEntity | undefined;
}

export function useLegalEntities(options: UseLegalEntitiesOptions = {}): UseLegalEntitiesReturn {
  const { autoFetch = true } = options;
  const { settings, isDemoMode } = useSettingsContext();

  const [entities, setEntities] = useState<LegalEntity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUsingDemo, setIsUsingDemo] = useState(true);
  const [selectedEntity, setSelectedEntityState] = useState<LegalEntity | null>(null);

  const fetchEntities = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // If demo mode is enabled, use demo data
      if (isDemoMode) {
        setEntities(demoEntities);
        setIsUsingDemo(true);
        return;
      }

      // Try to fetch from MCP
      if (settings.mcpEndpoint) {
        mcpService.setEndpoint(settings.mcpEndpoint);
        const mcpEntities = await mcpService.getLegalEntities();

        // Check if we got real data or fallback demo data
        const hasRealData = mcpEntities.some((e) => e.source === 'mcp');
        setEntities(mcpEntities);
        setIsUsingDemo(!hasRealData);
      } else {
        // No MCP endpoint configured, use demo data
        setEntities(demoEntities);
        setIsUsingDemo(true);
      }
    } catch (err) {
      console.error('Failed to fetch legal entities:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch entities');
      // Fallback to demo data on error
      setEntities(demoEntities);
      setIsUsingDemo(true);
    } finally {
      setLoading(false);
    }
  }, [isDemoMode, settings.mcpEndpoint]);

  // Initial fetch
  useEffect(() => {
    if (autoFetch) {
      fetchEntities();
    }
  }, [autoFetch, fetchEntities]);

  // Set default selected entity based on settings
  useEffect(() => {
    if (entities.length > 0 && !selectedEntity) {
      const defaultEntity = entities.find((e) => e.code === settings.defaultEntity) || entities[0];
      setSelectedEntityState(defaultEntity);
    }
  }, [entities, selectedEntity, settings.defaultEntity]);

  const setSelectedEntity = useCallback((entity: LegalEntity) => {
    setSelectedEntityState(entity);
  }, []);

  const getEntityByCode = useCallback(
    (code: string): LegalEntity | undefined => {
      return entities.find((e) => e.code.toUpperCase() === code.toUpperCase());
    },
    [entities]
  );

  return {
    entities,
    loading,
    error,
    isUsingDemo,
    selectedEntity,
    setSelectedEntity,
    refetch: fetchEntities,
    getEntityByCode,
  };
}

/**
 * Simple hook to get just the selected entity
 */
export function useSelectedEntity(): {
  entity: LegalEntity;
  setEntity: (entity: LegalEntity) => void;
} {
  const { selectedEntity, setSelectedEntity } = useLegalEntities();

  return {
    entity: selectedEntity || getDefaultDemoEntity(),
    setEntity: setSelectedEntity,
  };
}
