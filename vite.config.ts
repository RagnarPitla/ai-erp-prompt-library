import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { powerAppsPlugin } from './plugins/powerApps'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    powerAppsPlugin({ debug: true }),
  ],
  build: {
    // Output directory
    outDir: 'dist',
    // Use relative paths for assets (required for Power Apps)
    assetsDir: 'assets',
    // Generate source maps for debugging
    sourcemap: true,
    rollupOptions: {
      output: {
        // Use consistent file names for Power Pages deployment
        // Single bundle approach - simpler deployment, easier to update
        assetFileNames: 'assets/app[extname]',
        chunkFileNames: 'assets/app.js',
        entryFileNames: 'assets/app.js',
        // Create a single bundle (no code splitting) for simpler Power Pages deployment
        inlineDynamicImports: true,
      },
    },
  },
  // Base path - must be relative for Power Apps Code Apps
  base: './',
  // Server configuration for local development
  server: {
    port: 5173,
    strictPort: true,
    // Enable CORS for Power Apps iframe embedding
    cors: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
  },
})
