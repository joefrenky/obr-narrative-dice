/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Build and test settings for the project.
export default defineConfig({
  plugins: [react()],
  // Owlbear Rodeo loads the extension from another address, so it must be allowed to.
  server: { cors: true },
  // 3D model and lighting files are served as plain files and imported as URLs.
  assetsInclude: ['**/*.glb', '**/*.hdr'],
  build: {
    rollupOptions: {
      // The dice popover, the background page that keeps the roll log, the log popover, the
      // story point pill with its settings window, and the "clear the log?" dialog.
      input: {
        main: 'index.html',
        background: 'background.html',
        log: 'log.html',
        pool: 'pool.html',
        poolSettings: 'pool-settings.html',
        clearConfirm: 'clear-confirm.html',
      },
    },
  },
  test: {
    // Tests are plain TypeScript files that sit next to the code they check.
    include: ['src/**/*.test.ts'],
    environment: 'node',
    // The tests run in about a second, so the on-disk module cache is not worth its upkeep.
    fsModuleCache: false,
  },
});
