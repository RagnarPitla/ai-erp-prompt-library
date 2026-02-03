// Azure AD / Microsoft Entra ID Authentication Configuration
// Update these values with your Azure AD App Registration details

import { Configuration, LogLevel } from "@azure/msal-browser";

// Your Azure AD App Registration details
// To set up:
// 1. Go to Azure Portal → Microsoft Entra ID → App registrations → New registration
// 2. Name: "Copilot Prompt Library" (or your preferred name)
// 3. Supported account types: "Accounts in this organizational directory only" (for single tenant)
//    or "Accounts in any organizational directory" (for multi-tenant)
// 4. Redirect URI: Select "Single-page application (SPA)" and add: http://localhost:5173
// 5. After registration, copy the Application (client) ID and Directory (tenant) ID

export const msalConfig: Configuration = {
  auth: {
    // Replace with your Azure AD App Registration Client ID
    clientId: import.meta.env.VITE_AZURE_CLIENT_ID || "YOUR_CLIENT_ID_HERE",

    // Replace with your Azure AD Tenant ID
    // Use "common" for multi-tenant, or your specific tenant ID for single tenant
    authority: `https://login.microsoftonline.com/${
      import.meta.env.VITE_AZURE_TENANT_ID || "common"
    }`,

    // Must match the redirect URI configured in Azure AD App Registration
    redirectUri: import.meta.env.VITE_REDIRECT_URI || window.location.origin,

    // Where to redirect after logout
    postLogoutRedirectUri: window.location.origin,

    // Set to true for single-tenant apps
    navigateToLoginRequestUrl: true,
  },
  cache: {
    // This configures where your cache will be stored
    cacheLocation: "localStorage",

    // Set to true if you have issues on IE11 or Edge (Legacy)
    storeAuthStateInCookie: false,
  },
  system: {
    loggerOptions: {
      loggerCallback: (level, message, containsPii) => {
        if (containsPii) {
          return;
        }
        switch (level) {
          case LogLevel.Error:
            console.error(message);
            return;
          case LogLevel.Info:
            console.info(message);
            return;
          case LogLevel.Verbose:
            console.debug(message);
            return;
          case LogLevel.Warning:
            console.warn(message);
            return;
        }
      },
      logLevel: LogLevel.Warning,
    },
  },
};

// Scopes for Copilot Studio / Power Platform API access
// The Copilot Studio authenticated endpoint requires specific scopes
export const loginRequest = {
  // Default scopes for Microsoft Graph (if needed)
  scopes: ["User.Read"],
};

// Scopes specifically for Copilot Studio / Power Platform API
export const copilotStudioScopes = {
  // The scope for accessing Copilot Studio APIs
  // This is the default scope for Power Platform / Dataverse
  scopes: ["https://api.powerplatform.com/.default"],
};

// Alternative scopes that might be needed depending on your setup
export const dataverseScopes = {
  // Dynamics 365 / Dataverse API access
  scopes: [
    `https://${
      import.meta.env.VITE_DATAVERSE_ORG || "org"
    }.crm.dynamics.com/.default`,
  ],
};

// Graph API scopes (if you need user profile info)
export const graphScopes = {
  scopes: ["User.Read", "profile", "openid", "email"],
};
