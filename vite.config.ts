/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Build and test settings for the project.
// Run `vite build --mode artifact` for the Claude artifact build. An artifact can only host a
// few file types, so there the model (.glb), lighting (.hdr) and sound (.mp3) files get a ".txt" ending. The
// page reads their contents directly, so the ending makes no difference to it.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // Owlbear Rodeo loads the extension from another address, so it must be allowed to.
  server: { cors: true },
  // 3D model and lighting files are served as plain files and imported as URLs.
  assetsInclude: ['**/*.glb', '**/*.hdr'],
  build: {
    rollupOptions: {
      // The dice popover, the background page that keeps the roll log, the log popover, and the
      // story point pill with its settings window.
      input: {
        main: 'index.html',
        background: 'background.html',
        log: 'log.html',
        pool: 'pool.html',
        poolSettings: 'pool-settings.html',
      },
      output: {
        assetFileNames: (assetInfo) => {
          const fileName = assetInfo.names[0] ?? '';
          const needsTextEnding = mode === 'artifact' && /\.(glb|hdr|mp3)$/.test(fileName);
          return needsTextEnding
            ? 'assets/[name]-[hash][extname].txt'
            : 'assets/[name]-[hash][extname]';
        },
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
}));
