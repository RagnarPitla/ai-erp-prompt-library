/**
 * Power Pages User Hook
 * Provides access to the current authenticated user in Power Pages
 */

// Extend Window interface for Power Pages global
declare global {
  interface Window {
    Microsoft?: {
      Dynamic365?: {
        Portal?: {
          User?: {
            userName: string;
            firstName: string;
            lastName: string;
            fullName: string;
            email: string;
            contactId: string;
            userRoles: string[];
            isAuthenticated: boolean;
          };
        };
      };
    };
  }
}

export interface PowerPagesUser {
  isAuthenticated: boolean;
  userName: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  contactId: string;
  roles: string[];
  hasRole: (role: string) => boolean;
}

export const usePowerPagesUser = (): PowerPagesUser => {
  const user = window.Microsoft?.Dynamic365?.Portal?.User;

  const hasRole = (role: string): boolean => {
    return user?.userRoles?.includes(role) ?? false;
  };

  return {
    isAuthenticated: user?.isAuthenticated ?? false,
    userName: user?.userName ?? '',
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    fullName: user?.fullName ?? '',
    email: user?.email ?? '',
    contactId: user?.contactId ?? '',
    roles: user?.userRoles ?? [],
    hasRole,
  };
};

/**
 * Check if running in Power Pages environment
 */
export const isPowerPagesEnvironment = (): boolean => {
  return typeof window.Microsoft?.Dynamic365?.Portal?.User !== 'undefined';
};
