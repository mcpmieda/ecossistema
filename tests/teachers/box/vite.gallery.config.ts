import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { boxPageV1 } from '../../../build/box-page-v1';

/** The screens of the proof over the real component and the real box, in a folder of its own: never published. */
export default defineConfig({
  root: import.meta.dirname,
  publicDir: path.resolve(import.meta.dirname, '../../../public'),
  plugins: [react(), boxPageV1()],
  build: {
    outDir: path.resolve(import.meta.dirname, '../../../node_modules/.cache/box-gallery'),
    emptyOutDir: true,
    target: ['es2022', 'safari15'],
    rolldownOptions: { input: path.resolve(import.meta.dirname, 'gallery.html') },
  },
});
