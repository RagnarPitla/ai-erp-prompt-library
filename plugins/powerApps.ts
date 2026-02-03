/**
 * Power Apps Vite Plugin
 *
 * This plugin adds support for Power Apps Code App development:
 * - Generates power-app-metadata.json during build
 * - Handles local play mode URL generation
 * - Configures CORS and iframe embedding support
 */

import type { Plugin, ResolvedConfig } from 'vite';
import * as fs from 'fs';
import * as path from 'path';

interface PowerAppsPluginOptions {
  /** Enable verbose logging */
  debug?: boolean;
}

interface PowerConfig {
  appDisplayName?: string;
  displayName?: string;
  name?: string;
  version?: string;
}

export function powerAppsPlugin(options: PowerAppsPluginOptions = {}): Plugin {
  let config: ResolvedConfig;
  let powerConfig: PowerConfig = {};

  const log = (message: string) => {
    if (options.debug) {
      console.log(`[Power Apps] ${message}`);
    }
  };

  return {
    name: 'vite-plugin-power-apps',

    configResolved(resolvedConfig) {
      config = resolvedConfig;

      // Read power.config.json if it exists
      const powerConfigPath = path.resolve(config.root, 'power.config.json');
      if (fs.existsSync(powerConfigPath)) {
        try {
          const content = fs.readFileSync(powerConfigPath, 'utf-8');
          powerConfig = JSON.parse(content);
          log(`Loaded power.config.json: ${powerConfig.appDisplayName || powerConfig.displayName || powerConfig.name}`);
        } catch (e) {
          console.warn('[Power Apps] Failed to parse power.config.json');
        }
      }
    },

    configureServer(server) {
      // Add middleware for local play mode
      server.middlewares.use((req, res, next) => {
        // Set CORS headers for Power Apps iframe embedding
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

        // Handle preflight requests
        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.end();
          return;
        }

        next();
      });

      // Print local play URL when server starts
      server.httpServer?.once('listening', () => {
        const address = server.httpServer?.address();
        if (address && typeof address !== 'string') {
          const protocol = server.config.server.https ? 'https' : 'http';
          const host = address.address === '::' ? 'localhost' : address.address;
          const localUrl = `${protocol}://${host}:${address.port}/`;

          console.log('\n');
          console.log('  \x1b[36m➜\x1b[0m  \x1b[1mPower Apps Local Play:\x1b[0m');
          console.log(`     Open the Local Play URL in Power Apps maker portal`);
          console.log(`     Local URL: \x1b[32m${localUrl}\x1b[0m`);
          console.log('\n');
        }
      });
    },

    writeBundle() {
      // Generate power-app-metadata.json in the dist folder
      const displayName = powerConfig.appDisplayName || powerConfig.displayName || 'Power App';
      const metadata = {
        schemaVersion: '1.0',
        name: powerConfig.name || displayName.toLowerCase().replace(/\s+/g, '-'),
        displayName: displayName,
        version: powerConfig.version || '1.0.0',
        entryPoint: 'index.html',
        supportedClients: ['web'],
        createdAt: new Date().toISOString(),
      };

      const outDir = config.build.outDir || 'dist';
      const metadataPath = path.resolve(config.root, outDir, 'power-app-metadata.json');

      fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
      log(`Generated power-app-metadata.json`);
    },

    transformIndexHtml(html) {
      // Add Power Apps SDK initialization script
      const sdkScript = `
    <script>
      // Power Apps SDK initialization
      window.__POWER_APPS_CONTEXT__ = window.__POWER_APPS_CONTEXT__ || {};

      // Check if running in Power Apps iframe
      window.__IS_POWER_APPS__ = window.parent !== window &&
        (window.location.ancestorOrigins?.[0]?.includes('powerapps.com') ||
         window.location.ancestorOrigins?.[0]?.includes('dynamics.com'));
    </script>`;

      // Insert before closing head tag
      return html.replace('</head>', `${sdkScript}\n  </head>`);
    },
  };
}

export default powerAppsPlugin;
