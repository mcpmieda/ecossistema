import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { admPreviewGradebookV1 } from './build/adm-preview-gradebook-v1';
import { boxPageV1 } from './build/box-page-v1';
import { browserBoundaryV1 } from './build/browser-boundary-v1';

/** The preview opens on the Centro and a teacher's phone side by side (lado-a-lado.html), and its own
 * page takes the place of the teachers' portal. */
function previewPages(): Plugin {
  return {
    name: 'preview-pages',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const Location =
          request.url === '/'
            ? '/lado-a-lado.html'
            : request.url?.replace(/^\/professores(?=\?|$)/u, '/professores-preview.html');
        if (!Location || Location === request.url) return next();
        response.writeHead(302, { Location }).end();
      });
    },
  };
}

export default defineConfig({
  plugins: [
    previewPages(),
    admPreviewGradebookV1(),
    react(),
    tailwindcss(),
    browserBoundaryV1('admin'),
    boxPageV1(),
  ],
  // Only this folder, never the other copies of the repository inside it (.claude/worktrees).
  server: {
    host: '127.0.0.1',
    port: 4175,
    strictPort: true,
    watch: { ignored: ['**/.claude/**'] },
    // With `--host` a phone on the same network opens it (docs/teachers/README.md): what is only of this
    // computer never goes with it. The first four are Vite's own.
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.claude/**', '**/.gallery/**'],
    },
  },
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  optimizeDeps: { entries: '*.html' },
});
