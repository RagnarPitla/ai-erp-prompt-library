/**
 * Customer Prompts Hook
 * Provides full CRUD access to customer-created prompts
 * Uses localStorage in demo mode, Dataverse in production
 */

import { useState, useEffect, useCallback } from 'react';
import { CustomerPrompt } from '../types/settings';
import { useSettingsContext } from '../context/SettingsContext';

const CUSTOMER_PROMPTS_STORAGE_KEY = 'aierp_customer_prompts';

interface UseCustomerPromptsOptions {
  autoFetch?: boolean;
  roleId?: string;
  processId?: string;
  category?: string;
}

interface UseCustomerPromptsReturn {
  prompts: CustomerPrompt[];
  loading: boolean;
  error: string | null;
  getById: (id: string) => CustomerPrompt | undefined;
  create: (prompt: Omit<CustomerPrompt, 'id' | 'createdOn' | 'modifiedOn' | 'source'>) => Promise<CustomerPrompt>;
  update: (id: string, updates: Partial<CustomerPrompt>) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  search: (searchText: string) => CustomerPrompt[];
  refetch: () => Promise<void>;
  customizeFromMicrosoft: (msPromptId: string, msPrompt: { title: string; promptText: string; category: string; roleId?: string; processId?: string }) => Promise<CustomerPrompt>;
}

/**
 * Load customer prompts from localStorage
 */
function loadFromStorage(): CustomerPrompt[] {
  try {
    const stored = localStorage.getItem(CUSTOMER_PROMPTS_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as CustomerPrompt[];
    }
  } catch (error) {
    console.warn('Failed to load customer prompts from storage:', error);
  }
  return [];
}

/**
 * Save customer prompts to localStorage
 */
function saveToStorage(prompts: CustomerPrompt[]): void {
  try {
    localStorage.setItem(CUSTOMER_PROMPTS_STORAGE_KEY, JSON.stringify(prompts));
  } catch (error) {
    console.warn('Failed to save customer prompts to storage:', error);
  }
}

/**
 * Generate a unique ID
 */
function generateId(): string {
  return `cust-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function useCustomerPrompts(options: UseCustomerPromptsOptions = {}): UseCustomerPromptsReturn {
  const { autoFetch = true, roleId, processId, category } = options;
  const { isDemoMode } = useSettingsContext();

  const [allPrompts, setAllPrompts] = useState<CustomerPrompt[]>([]);
  const [prompts, setPrompts] = useState<CustomerPrompt[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Apply filters to all prompts
  const applyFilters = useCallback((data: CustomerPrompt[]): CustomerPrompt[] => {
    let filtered = data.filter((p) => p.isActive);

    if (roleId) {
      filtered = filtered.filter((p) => p.roleId === roleId);
    }
    if (processId) {
      filtered = filtered.filter((p) => p.processId === processId);
    }
    if (category) {
      filtered = filtered.filter((p) => p.category === category);
    }

    return filtered.sort((a, b) => a.sortOrder - b.sortOrder);
  }, [roleId, processId, category]);

  const fetchPrompts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      if (isDemoMode) {
        // Load from localStorage in demo mode
        const data = loadFromStorage();
        setAllPrompts(data);
        setPrompts(applyFilters(data));
      } else {
        // TODO: Implement Dataverse API call for customer prompts
        // For now, fall back to localStorage
        const data = loadFromStorage();
        setAllPrompts(data);
        setPrompts(applyFilters(data));
      }
    } catch (err) {
      console.error('Failed to fetch customer prompts:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch prompts');
      setAllPrompts([]);
      setPrompts([]);
    } finally {
      setLoading(false);
    }
  }, [isDemoMode, applyFilters]);

  useEffect(() => {
    if (autoFetch) {
      fetchPrompts();
    }
  }, [autoFetch, fetchPrompts]);

  // Re-apply filters when allPrompts changes
  useEffect(() => {
    setPrompts(applyFilters(allPrompts));
  }, [allPrompts, applyFilters]);

  const getById = useCallback((id: string): CustomerPrompt | undefined => {
    return allPrompts.find((p) => p.id === id);
  }, [allPrompts]);

  const create = useCallback(async (
    prompt: Omit<CustomerPrompt, 'id' | 'createdOn' | 'modifiedOn' | 'source'>
  ): Promise<CustomerPrompt> => {
    const now = new Date().toISOString();
    const newPrompt: CustomerPrompt = {
      ...prompt,
      id: generateId(),
      createdOn: now,
      modifiedOn: now,
      source: 'customer',
    };

    if (isDemoMode) {
      const updated = [...allPrompts, newPrompt];
      saveToStorage(updated);
      setAllPrompts(updated);
    } else {
      // TODO: Implement Dataverse API create
      // For now, save to localStorage
      const updated = [...allPrompts, newPrompt];
      saveToStorage(updated);
      setAllPrompts(updated);
    }

    return newPrompt;
  }, [isDemoMode, allPrompts]);

  const update = useCallback(async (id: string, updates: Partial<CustomerPrompt>): Promise<boolean> => {
    try {
      const index = allPrompts.findIndex((p) => p.id === id);
      if (index === -1) {
        return false;
      }

      const updatedPrompt: CustomerPrompt = {
        ...allPrompts[index],
        ...updates,
        modifiedOn: new Date().toISOString(),
      };

      const updated = [...allPrompts];
      updated[index] = updatedPrompt;

      if (isDemoMode) {
        saveToStorage(updated);
        setAllPrompts(updated);
      } else {
        // TODO: Implement Dataverse API update
        saveToStorage(updated);
        setAllPrompts(updated);
      }

      return true;
    } catch (err) {
      console.error('Failed to update customer prompt:', err);
      return false;
    }
  }, [isDemoMode, allPrompts]);

  const remove = useCallback(async (id: string): Promise<boolean> => {
    try {
      const updated = allPrompts.filter((p) => p.id !== id);

      if (isDemoMode) {
        saveToStorage(updated);
        setAllPrompts(updated);
      } else {
        // TODO: Implement Dataverse API delete
        saveToStorage(updated);
        setAllPrompts(updated);
      }

      return true;
    } catch (err) {
      console.error('Failed to delete customer prompt:', err);
      return false;
    }
  }, [isDemoMode, allPrompts]);

  const search = useCallback((searchText: string): CustomerPrompt[] => {
    const lowerSearch = searchText.toLowerCase();
    return allPrompts.filter(
      (p) =>
        p.isActive &&
        (p.title.toLowerCase().includes(lowerSearch) ||
          p.promptText.toLowerCase().includes(lowerSearch) ||
          p.category.toLowerCase().includes(lowerSearch) ||
          p.tags?.toLowerCase().includes(lowerSearch))
    );
  }, [allPrompts]);

  /**
   * Create a customer prompt based on a Microsoft prompt
   */
  const customizeFromMicrosoft = useCallback(async (
    msPromptId: string,
    msPrompt: { title: string; promptText: string; category: string; roleId?: string; processId?: string }
  ): Promise<CustomerPrompt> => {
    return create({
      name: `custom-${msPrompt.title.toLowerCase().replace(/\s+/g, '-')}`,
      title: `${msPrompt.title} (Customized)`,
      promptText: msPrompt.promptText,
      category: msPrompt.category,
      roleId: msPrompt.roleId,
      processId: msPrompt.processId,
      basedOnMsPromptId: msPromptId,
      isShared: false,
      tags: 'customized',
      isActive: true,
      sortOrder: 999,
    });
  }, [create]);

  return {
    prompts,
    loading,
    error,
    getById,
    create,
    update,
    remove,
    search,
    refetch: fetchPrompts,
    customizeFromMicrosoft,
  };
}
