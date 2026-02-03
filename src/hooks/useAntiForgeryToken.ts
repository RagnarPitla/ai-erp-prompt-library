/**
 * Anti-Forgery Token Hook for Power Pages
 * Required for POST/PUT/DELETE requests to Dataverse Web API
 */

import { useState, useEffect } from 'react';

export const useAntiForgeryToken = (): string => {
  const [token, setToken] = useState<string>('');

  useEffect(() => {
    const fetchToken = async () => {
      try {
        const response = await fetch('/_layout/tokenhtml');
        const html = await response.text();
        const match = html.match(/value="([^"]+)"/);
        if (match && match[1]) {
          setToken(match[1]);
        }
      } catch (error) {
        console.error('Failed to fetch anti-forgery token:', error);
      }
    };

    fetchToken();
  }, []);

  return token;
};

/**
 * Get anti-forgery token synchronously (if already fetched)
 * Use this in API service classes
 */
export const getAntiForgeryToken = async (): Promise<string> => {
  try {
    const response = await fetch('/_layout/tokenhtml');
    const html = await response.text();
    const match = html.match(/value="([^"]+)"/);
    return match?.[1] ?? '';
  } catch {
    return '';
  }
};
