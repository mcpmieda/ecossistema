import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { admPreviewGradebookV1 } from './build/adm-preview-gradebook-v1';
import { browserBoundaryV1 } from './build/browser-boundary-v1';

/** The preview opens on the Centro and a teacher's phone side by side (lado-a-lado.html). */
function sideBySideHome(): Plugin {
  return {
    name: 'side-by-side-home',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url !== '/') return next();
        response.writeHead(302, { Location: '/lado-a-lado.html' }).end();
      });
    },
  };
}

export default defineConfig({
  plugins: [
    sideBySideHome(),
    admPreviewGradebookV1(),
    react(),
    tailwindcss(),
    browserBoundaryV1('admin'),
  ],
  // Only this folder, never the other copies of the repository inside it (.claude/worktrees).
  server: {
    host: '127.0.0.1',
    port: 4175,
    strictPort: true,
    watch: { ignored: ['**/.claude/**'] },
  },
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  optimizeDeps: { entries: '*.html' },
});
