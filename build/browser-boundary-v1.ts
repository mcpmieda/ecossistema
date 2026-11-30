import path from 'node:path';
import type { Plugin } from 'vite';

const REPOSITORY_ROOT_V1 = path.resolve(import.meta.dirname, '..').replaceAll('\\', '/');

/** Module id relative to the repository ("/server/x.ts"), so folders above the clone never match. */
export function repositoryModuleIdV1(id: string, root = REPOSITORY_ROOT_V1): string {
  const normalized = id.replaceAll('\\', '/');
  return normalized.startsWith(`${root}/`) ? normalized.slice(root.length) : normalized;
}

/** Fail the browser build on server imports, including indirect/dynamic dependencies. */
export function browserBoundaryV1(surface: 'student' | 'admin'): Plugin {
  return {
    name: `${surface}-browser-boundary`,
    moduleParsed(info) {
      const id = repositoryModuleIdV1(info.id);
      const server =
        /\/(?:server|functions|workers)\//u.test(id) || /\/node_modules\/postgres\//u.test(id);
      const administrative =
        /\/node_modules\/@azure\//u.test(id) ||
        /\/src\/(?:auth|features\/(?:gradebook|student-portal-admin))\//u.test(id);
      if (server || (surface === 'student' && administrative))
        this.error(`Forbidden server or restricted module in ${surface} browser bundle`);
    },
  };
}
