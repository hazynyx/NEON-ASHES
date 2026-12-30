import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 3000,
    open: false
  },
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'vendor-three';
          if (id.includes('/src/missions/data/')) return 'missions-data';
          if (id.includes('/src/ui/DebugMenu')) return 'debug-menu';
          if (id.includes('/src/ui/HUD')) return 'ui-hud';
          if (id.includes('/src/world/')) return 'world';
        }
      }
    }
  }
});
