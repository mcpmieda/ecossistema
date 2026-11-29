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

type Files = Record<string, string | Uint8Array>;

function bundle(files: Files) {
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

it('rejects any unreviewed emitted asset: JS import, new URL or CSS url()', async () => {
  const emitted: Files[] = [
    { 'entry.js': "import img from './x.png'; export default img;", 'x.png': unreviewed },
    { 'entry.js': "import img from './x.jfif'; export default img;", 'x.jfif': unreviewed },
    {
      'entry.js': "export default new URL('./x.webp', import.meta.url).href;",
      'x.webp': unreviewed,
    },
    { 'entry.js': "export default new URL('./photo', import.meta.url).href;", photo: unreviewed },
    {
      'entry.js': "import './style.css';",
      'style.css': '.x { background: url(./x.ico); }',
      'x.ico': unreviewed,
    },
  ];
  for (const files of emitted)
    await expect(bundle(files)).rejects.toThrow('Unreviewed asset in public demo');
});

it('rejects images inlined by ?inline or ?raw', async () => {
  const imported: Files[] = [
    { 'entry.js': "import img from './x.png?inline'; export default img;", 'x.png': unreviewed },
    { 'entry.js': "import svg from './x.svg?raw'; export default svg;", 'x.svg': '<svg/>' },
  ];
  for (const files of imported)
    await expect(bundle(files)).rejects.toThrow('Inline or raw import in public demo');
  const inlinedByUrl: Files[] = [
    {
      'entry.js': "import './style.css';",
      'style.css': '.x { background: url(./x.png?inline); }',
      'x.png': unreviewed,
    },
    {
      'entry.js': "export default new URL('./x.png?inline', import.meta.url).href;",
      'x.png': unreviewed,
    },
  ];
  for (const files of inlinedByUrl)
    await expect(bundle(files)).rejects.toThrow('Inline image data in public demo');
});

it('accepts a reviewed synthetic image', async () => {
  await expect(
    bundle({
      'entry.js': "import img from './boy.webp'; export default img;",
      'boy.webp': readFileSync('src/student-portal/assets/demo-student-boy.webp'),
    }),
  ).resolves.toBeDefined();
});
