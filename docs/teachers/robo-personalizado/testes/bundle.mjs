// Bundles the package for the headless renders, with the portal's version of three.
import { build } from 'esbuild';
export const bundle = (entry, out) => build({ entryPoints: [entry], outfile: out, bundle: true, format: 'esm', platform: 'node', logLevel: 'error', external: ['gl', '@napi-rs/canvas'],
  loader: { '.webp': 'text', '.css': 'empty' },
  plugins: [{ name: 'stubs', setup(b) {
    b.onResolve({ filter: /school-logo-v1$/ }, () => ({ path: 'logo', namespace: 'stub' }));
    b.onResolve({ filter: /woff2\?url$/ }, () => ({ path: 'font', namespace: 'stub' }));
    b.onLoad({ filter: /.*/, namespace: 'stub' }, ({ path }) => ({ contents: path === 'logo' ? 'export const SCHOOL_LOGO_SRC_V1="data:,"' : 'export default ""' }));
  } }] });
