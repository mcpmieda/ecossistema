// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { build } from 'vite';
import { afterEach, expect, it } from 'vitest';
import { publicDemoBoundaryV1 } from '../../build/public-demo-boundary-v1';

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function bundle(files: Record<string, string | Uint8Array>) {
  const root = mkdtempSync(path.join(tmpdir(), 'public-demo-boundary-'));
  roots.push(root);
  for (const [name, content] of Object.entries(files))
    writeFileSync(path.join(root, name), content);
  return build({
    root,
    configFile: false,
    envFile: false,
    publicDir: false,
    logLevel: 'silent',
    plugins: [publicDemoBoundaryV1()],
    build: {
      write: false,
      assetsInlineLimit: 0,
      rollupOptions: { input: path.join(root, 'entry.js') },
    },
  });
}

const unreviewed = new Uint8Array([1, 2, 3]);

it('rejects an unreviewed image imported from JS, new URL or CSS url()', async () => {
  await expect(
    bundle({ 'entry.js': "import img from './x.png'; export default img;", 'x.png': unreviewed }),
  ).rejects.toThrow('Unreviewed image in public demo');
  await expect(
    bundle({
      'entry.js': "export default new URL('./x.webp', import.meta.url).href;",
      'x.webp': unreviewed,
    }),
  ).rejects.toThrow('Unreviewed image in public demo');
  await expect(
    bundle({
      'entry.js': "import './style.css';",
      'style.css': '.x { background: url(./x.jpg); }',
      'x.jpg': unreviewed,
    }),
  ).rejects.toThrow('Unreviewed image in public demo');
});

it('accepts a reviewed synthetic image', async () => {
  await expect(
    bundle({
      'entry.js': "import img from './boy.webp'; export default img;",
      'boy.webp': readFileSync('src/student-portal/assets/demo-student-boy.webp'),
    }),
  ).resolves.toBeDefined();
});
