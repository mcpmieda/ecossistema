import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { version as pdfjs } from 'pdfjs-dist/package.json';
import { defineConfig } from 'vite';
import { boxPageV1 } from './build/box-page-v1';
import { browserBoundaryV1 } from './build/browser-boundary-v1';
import { openAgainV1 } from './build/open-again-v1';

export default defineConfig({
  plugins: [react(), tailwindcss(), browserBoundaryV1('admin'), openAgainV1(), boxPageV1()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    sourcemap: false,
    // safari15: React Aria's classes come with `static {}` blocks, which an iPhone before iOS 16.4
    // cannot read (the Conselho's phone page stayed on the crest); nothing else changes.
    target: ['es2022', 'safari15'],
    // React and zod in pieces of their own (issue #1450, 15): their names change only with the package
    // lock, so a deploy of the Centro does not make them download again. The UI libraries keep the
    // default split: grouped, they would load whole on the first page (measured +80 KB gzip).
    rolldownOptions: {
      // The Conselho ao vivo's phone page is a page of its own: a teacher's phone loads none of
      // the Centro.
      input: {
        index: path.resolve(import.meta.dirname, 'index.html'),
        conselho: path.resolve(import.meta.dirname, 'conselho.html'),
        // So is the teachers' portal, with its own sign-in.
        professores: path.resolve(import.meta.dirname, 'professores.html'),
      },
      output: {
        // The PDF library asks by name for what opens the pictures of an office scanner; of another version of it,
        // they are at another address.
        assetFileNames: ({ names: [name = ''] }) =>
          name.endsWith('_nowasm_fallback.js')
            ? `assets/pdfjs-${pdfjs}/[name][extname]`
            : 'assets/[name]-[hash][extname]',
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[/\\](react|react-dom|scheduler)[/\\]/u },
            { name: 'zod', test: /node_modules[/\\]zod[/\\]/u },
          ],
        },
      },
    },
  },
});
