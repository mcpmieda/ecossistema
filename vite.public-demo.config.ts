import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { browserBoundaryV1 } from './build/browser-boundary-v1.ts';
import { publicDemoBoundaryV1 } from './build/public-demo-boundary-v1.ts';
import { PUBLIC_DEMO_SECURITY_HEADERS_V1 } from './shared/public-demo-control-v1.ts';

export default defineConfig({
  root: path.resolve(import.meta.dirname, 'src/public-portal-demo'),
  publicDir: false,
  envDir: false,
  plugins: [react(), tailwindcss(), browserBoundaryV1('student'), publicDemoBoundaryV1()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  server: { host: '127.0.0.1', port: 4186, strictPort: true },
  preview: {
    host: '127.0.0.1',
    port: 4186,
    strictPort: true,
    headers: PUBLIC_DEMO_SECURITY_HEADERS_V1,
  },
  build: {
    outDir: path.resolve(import.meta.dirname, 'node_modules/.cache/public-portal-demo'),
    emptyOutDir: true,
    sourcemap: false,
    assetsInlineLimit: 0,
    target: 'es2022',
  },
});
