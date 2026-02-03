/**
 * Power Apps Code App User Hook
 * Provides access to the current authenticated user in Power Apps Code Apps
 */

// Check if running in Power Apps Code App environment
export const isPowerAppsEnvironment = (): boolean => {
  // Check for Power Apps iframe context
  const isInIframe = window.parent !== window;
  const ancestorOrigins = window.location.ancestorOrigins;

  if (isInIframe && ancestorOrigins?.length > 0) {
    const parentOrigin = ancestorOrigins[0];
    return (
      parentOrigin.includes('powerapps.com') ||
      parentOrigin.includes('dynamics.com') ||
      parentOrigin.includes('crm.dynamics.com')
    );
  }

  // Check for Power Apps context flag set by our plugin
  return window.__IS_POWER_APPS__ === true;
};

// Extend Window interface for Power Apps context
declare global {
  interface Window {
    __IS_POWER_APPS__?: boolean;
    __POWER_APPS_CONTEXT__?: {
      environmentId?: string;
      userId?: string;
      userName?: string;
    };
  }
}

export interface PowerAppsUser {
  isAuthenticated: boolean;
  userId: string;
  userName: string;
  email: string;
  fullName: string;
}

/**
 * Hook to get current user info in Power Apps Code App
 * In Power Apps, users are authenticated via the platform
 */
export const usePowerAppsUser = (): PowerAppsUser => {
  // Default user (will be populated by Power Apps context)
  const defaultUser: PowerAppsUser = {
    isAuthenticated: isPowerAppsEnvironment(),
    userId: window.__POWER_APPS_CONTEXT__?.userId ?? '',
    userName: window.__POWER_APPS_CONTEXT__?.userName ?? '',
    email: '',
    fullName: window.__POWER_APPS_CONTEXT__?.userName ?? '',
  };

  return defaultUser;
};
