// node build.mjs [--ler] : the portal's own TypeScript, made into what the page loads (pagina/robo/). three stays
// outside, as the portal keeps it. --ler leaves it readable.
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { gzipSync } from 'node:zlib';
const readable = process.argv.includes('--ler'), out = 'pagina/robo', logo = fs.readFileSync('pagina-fonte/escudo-256.webp').toString('base64');
const { metafile } = await build({
  metafile: true,
  entryPoints: { corpo: 'pagina-fonte/corpo.ts', estudio: 'pagina-fonte/estudio.ts', chat: 'pagina-fonte/chat.ts', 'robot.worker': 'para-o-portal/src/teachers/home/robot/robot.worker.ts' },
  outdir: out, bundle: true, splitting: true, format: 'esm', target: 'es2022', minify: !readable, charset: 'utf8', logLevel: 'error',
  chunkNames: 'parte-[hash]', assetNames: '[name]', loader: { '.webp': 'file', '.woff2': 'file' },
  plugins: [{ name: 'pagina', setup(b) {
    b.onResolve({ filter: /^three$/ }, () => ({ path: '../lib/three.module.min.js', external: true }));
    b.onResolve({ filter: /^three\/examples/ }, ({ path: p }) => ({ path: path.resolve(p.includes('/utils/') ? 'node_modules/' + p : 'pagina-fonte/' + path.basename(p)) }));
    b.onResolve({ filter: /woff2\?url$/ }, () => ({ path: path.resolve('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2') }));
    // A picture is beside the script that names it, and not beside the page: its address is made from the script's.
    b.onResolve({ filter: /\.webp$/, namespace: 'file' }, ({ path: p, importer }) => ({ path: path.resolve(path.dirname(importer), p), namespace: 'beside' }));
    b.onResolve({ filter: /\.webp$/, namespace: 'beside' }, ({ path: p }) => ({ path: p }));
    b.onLoad({ filter: /.*/, namespace: 'beside' }, ({ path: p }) => ({ contents: `import name from ${JSON.stringify(p)}; export default new URL(name, import.meta.url).href;`, resolveDir: path.dirname(p) }));
    // The worker is a file beside the others, and the emblem goes inside: nothing here is fetched.
    b.onLoad({ filter: /robot[\\/]awake\.ts$/ }, ({ path: p }) => ({ loader: 'ts', contents: fs.readFileSync(p, 'utf8').replace('./robot.worker.ts', './robot.worker.js') }));
    b.onLoad({ filter: /robot[\\/]body\.ts$/ }, ({ path: p }) => { const s = fs.readFileSync(p, 'utf8'), t = s.replace(/void fetch\(SCHOOL_LOGO_SRC_V1\)\s*\.then\(\(answer\) => answer\.blob\(\)\)/, `void Promise.resolve(new Blob([Uint8Array.from(atob('${logo}'), (letter) => letter.charCodeAt(0))], { type: 'image/webp' }))`); if (s === t) throw new Error('logo'); return { loader: 'ts', contents: t }; });
  } }],
});
const made = Object.keys(metafile.outputs).map((f) => path.relative(out, f)).sort(); fs.writeFileSync('feitos.json', JSON.stringify(made));
for (const f of made) { const p = path.join(out, f); const d = fs.readFileSync(p); console.log(f.padEnd(34), (d.length / 1024).toFixed(1).padStart(7), 'KB', /\.(js|css)$/.test(f) ? (gzipSync(d).length / 1024).toFixed(1) + ' KB gz' : ''); }
