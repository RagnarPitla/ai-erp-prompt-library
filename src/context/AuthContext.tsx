/**
 * Auth Context - Power Pages & Power Apps Compatible
 *
 * This context provides authentication that works in:
 * - Power Pages (production): Uses built-in Power Pages authentication
 * - Power Apps Code Apps (production): Uses Power Apps connector-based auth
 * - Local development: Uses MSAL for Azure AD authentication
 *
 * The context automatically detects the environment and uses the appropriate auth method.
 */

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { isPowerPagesEnvironment, usePowerPagesUser } from "../hooks/usePowerPagesUser";
import { isPowerAppsEnvironment, usePowerAppsUser } from "../hooks/usePowerAppsUser";

// MSAL types (only used in development)
type MsalInstance = {
  initialize: () => Promise<void>;
  handleRedirectPromise: () => Promise<MsalResponse | null>;
  getAllAccounts: () => MsalAccount[];
  acquireTokenSilent: (request: { scopes: string[]; account: MsalAccount }) => Promise<{ accessToken: string }>;
  acquireTokenPopup: (request: { scopes: string[]; account: MsalAccount }) => Promise<{ accessToken: string }>;
  loginPopup: (request: { scopes: string[]; prompt: string }) => Promise<MsalResponse>;
  logoutPopup: (request: { account: MsalAccount | null; postLogoutRedirectUri: string }) => Promise<void>;
};

type MsalAccount = {
  username: string;
  name?: string;
  localAccountId?: string;
};

type MsalResponse = {
  account: MsalAccount;
  accessToken: string;
};

// MSAL instance (lazy loaded)
let msalInstance: MsalInstance | null = null;
let msalInitPromise: Promise<void> | null = null;

// Initialize MSAL only in development mode
const initMsal = async (): Promise<MsalInstance | null> => {
  if (isPowerPagesEnvironment()) {
    return null;
  }

  if (msalInstance) {
    return msalInstance;
  }

  if (msalInitPromise) {
    await msalInitPromise;
    return msalInstance;
  }

  msalInitPromise = (async () => {
    try {
      const { PublicClientApplication } = await import("@azure/msal-browser");
      const { msalConfig } = await import("../config/authConfig");
      msalInstance = new PublicClientApplication(msalConfig) as unknown as MsalInstance;
      await msalInstance.initialize();
    } catch (error) {
      console.log("MSAL not available - running in Power Pages mode");
      msalInstance = null;
    }
  })();

  await msalInitPromise;
  return msalInstance;
};

// Unified User interface
export interface User {
  userName: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  id: string;
  roles?: string[];
}

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: User | null;
  accessToken: string | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  getAccessToken: (scopes?: string[]) => Promise<string | null>;
  getCopilotStudioToken: () => Promise<string | null>;
  error: string | null;
  isPowerPages: boolean;
  isPowerApps: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPowerPages, setIsPowerPages] = useState(false);
  const [isPowerApps, setIsPowerApps] = useState(false);
  const [msal, setMsal] = useState<MsalInstance | null>(null);

  // Get Power Pages user info
  const ppUser = usePowerPagesUser();

  // Get Power Apps user info
  const paUser = usePowerAppsUser();

  // Convert MSAL account to unified User
  const msalAccountToUser = (account: MsalAccount): User => ({
    userName: account.username,
    firstName: account.name?.split(' ')[0] ?? '',
    lastName: account.name?.split(' ').slice(1).join(' ') ?? '',
    fullName: account.name ?? account.username,
    email: account.username,
    id: account.localAccountId ?? account.username,
  });

  // Initialize auth on mount
  useEffect(() => {
    const initializeAuth = async () => {
      // Check if running in Power Pages
      if (isPowerPagesEnvironment()) {
        setIsPowerPages(true);
        setIsPowerApps(false);
        setIsAuthenticated(ppUser.isAuthenticated);
        if (ppUser.isAuthenticated) {
          setUser({
            userName: ppUser.userName,
            firstName: ppUser.firstName,
            lastName: ppUser.lastName,
            fullName: ppUser.fullName,
            email: ppUser.email,
            id: ppUser.contactId,
            roles: ppUser.roles,
          });
        }
        setIsLoading(false);
        return;
      }

      // Check if running in Power Apps Code App
      if (isPowerAppsEnvironment()) {
        setIsPowerApps(true);
        setIsPowerPages(false);
        // In Power Apps, user is authenticated via the platform
        setIsAuthenticated(true);
        setUser({
          userName: paUser.userName || 'Power Apps User',
          firstName: '',
          lastName: '',
          fullName: paUser.fullName || paUser.userName || 'Power Apps User',
          email: paUser.email || '',
          id: paUser.userId || '',
        });
        setIsLoading(false);
        return;
      }

      // Initialize MSAL for local development
      const msalInst = await initMsal();
      setMsal(msalInst);

      if (!msalInst) {
        // No MSAL available - allow anonymous access in dev
        setIsLoading(false);
        return;
      }

      try {
        const response = await msalInst.handleRedirectPromise();

        if (response) {
          setUser(msalAccountToUser(response.account));
          setAccessToken(response.accessToken);
          setIsAuthenticated(true);
        } else {
          const accounts = msalInst.getAllAccounts();
          if (accounts.length > 0) {
            setUser(msalAccountToUser(accounts[0]));
            setIsAuthenticated(true);

            // Try to silently acquire a token
            try {
              const { graphScopes } = await import("../config/authConfig");
              const silentResult = await msalInst.acquireTokenSilent({
                scopes: graphScopes.scopes,
                account: accounts[0],
              });
              setAccessToken(silentResult.accessToken);
            } catch {
              console.log("Silent token acquisition failed, user may need to re-authenticate");
            }
          }
        }
      } catch (err) {
        console.error("Auth initialization error:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Authentication initialization failed"
        );
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, [ppUser.isAuthenticated, ppUser.userName, ppUser.firstName, ppUser.lastName, ppUser.fullName, ppUser.email, ppUser.contactId, ppUser.roles, paUser.userName, paUser.fullName, paUser.email, paUser.userId]);

  // Login function
  const login = useCallback(async () => {
    // Power Pages login - redirect to sign-in page
    if (isPowerPages) {
      window.location.href = '/signin';
      return;
    }

    // Power Apps - already authenticated via platform
    if (isPowerApps) {
      console.log('Power Apps: User is already authenticated via platform');
      return;
    }

    // MSAL login for development
    if (!msal) {
      setError("Authentication not available");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { graphScopes } = await import("../config/authConfig");
      const response = await msal.loginPopup({
        scopes: graphScopes.scopes,
        prompt: "select_account",
      });

      setUser(msalAccountToUser(response.account));
      setAccessToken(response.accessToken);
      setIsAuthenticated(true);
    } catch (err) {
      console.error("Login error:", err);
      setError(err instanceof Error ? err.message : "Login failed");
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [isPowerPages, isPowerApps, msal]);

  // Logout function
  const logout = useCallback(async () => {
    // Power Pages logout
    if (isPowerPages) {
      window.location.href = '/signout';
      return;
    }

    // Power Apps - logout not typically needed, but can redirect
    if (isPowerApps) {
      console.log('Power Apps: Logout handled by platform');
      return;
    }

    // MSAL logout for development
    if (!msal) return;

    try {
      const accounts = msal.getAllAccounts();
      await msal.logoutPopup({
        account: accounts[0] ?? null,
        postLogoutRedirectUri: window.location.origin,
      });
      setUser(null);
      setAccessToken(null);
      setIsAuthenticated(false);
    } catch (err) {
      console.error("Logout error:", err);
      setError(err instanceof Error ? err.message : "Logout failed");
    }
  }, [isPowerPages, isPowerApps, msal]);

  // Get access token for specific scopes
  const getAccessToken = useCallback(
    async (scopes?: string[]): Promise<string | null> => {
      // In Power Pages, tokens are handled automatically
      if (isPowerPages) {
        return null; // API calls use cookies in Power Pages
      }

      // In Power Apps, connectors handle auth automatically
      if (isPowerApps) {
        return null; // Use connectors for data access
      }

      if (!msal || !user) {
        return null;
      }

      try {
        const { graphScopes } = await import("../config/authConfig");
        const accounts = msal.getAllAccounts();
        if (accounts.length === 0) return null;

        const response = await msal.acquireTokenSilent({
          scopes: scopes ?? graphScopes.scopes,
          account: accounts[0],
        });
        return response.accessToken;
      } catch {
        // Need interactive login
        try {
          const { graphScopes } = await import("../config/authConfig");
          const accounts = msal.getAllAccounts();
          if (accounts.length === 0) return null;

          const response = await msal.acquireTokenPopup({
            scopes: scopes ?? graphScopes.scopes,
            account: accounts[0],
          });
          return response.accessToken;
        } catch (popupError) {
          console.error("Token acquisition via popup failed:", popupError);
          return null;
        }
      }
    },
    [isPowerPages, isPowerApps, msal, user]
  );

  // Get token specifically for Copilot Studio API
  const getCopilotStudioToken = useCallback(async (): Promise<string | null> => {
    if (isPowerPages) {
      return null; // Use Dataverse Web API in Power Pages
    }

    if (isPowerApps) {
      return null; // Use connectors in Power Apps
    }

    try {
      const { copilotStudioScopes } = await import("../config/authConfig");
      return getAccessToken(copilotStudioScopes.scopes);
    } catch {
      return null;
    }
  }, [isPowerPages, isPowerApps, getAccessToken]);

  const value: AuthContextType = {
    isAuthenticated,
    isLoading,
    user,
    accessToken,
    login,
    logout,
    getAccessToken,
    getCopilotStudioToken,
    error,
    isPowerPages,
    isPowerApps,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to use auth context
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

// Helper to check if auth is configured
export function isAuthConfigured(): boolean {
  // Always configured in Power Pages
  if (isPowerPagesEnvironment()) {
    return true;
  }
  // Always configured in Power Apps
  if (isPowerAppsEnvironment()) {
    return true;
  }
  // In development, allow running without auth
  return true;
}
