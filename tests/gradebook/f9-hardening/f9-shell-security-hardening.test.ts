import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();

function source(path: string): string {
  return readFileSync(join(root, path), 'utf8');
}

function sourceFiles(path: string): string[] {
  const absolute = join(root, path);
  return readdirSync(absolute).flatMap((entry) => {
    const child = join(absolute, entry);
    if (statSync(child).isDirectory()) return sourceFiles(join(path, entry));
    return /\.(?:ts|tsx)$/u.test(entry) ? [join(path, entry)] : [];
  });
}

const surfaceRoots = [
  'src/features/gradebook/operational-workspace',
  'src/features/gradebook/audit-workspace',
  'src/features/gradebook/performance',
  'src/features/gradebook/council',
] as const;

const academicFrontendFiles = surfaceRoots.flatMap(sourceFiles);
const academicFrontend = academicFrontendFiles.map(source).join('\n');
// Academic consumers outside the surface roots: year, shell, settings, Painel accounts and Auditoria.
const importDiagnosticsClient = 'src/features/gradebook/import/import-diagnostics-client-v1.ts';
const otherAcademicFrontend = [
  'src/platform/gradebook-year-provider.tsx',
  'src/platform/gradebook-workspace-shell.tsx',
  'src/platform/gradebook-council-surface.tsx',
  'src/platform/pages.tsx',
  'src/features/student-portal-admin/accounts/accounts-client-v2.ts',
  importDiagnosticsClient,
]
  .map(source)
  .join('\n');

describe('F9 — privacidade, auth e transporte', () => {
  it('proíbe storage acadêmico persistente e service worker/cache nos consumidores acadêmicos', () => {
    expect(`${academicFrontend}\n${otherAcademicFrontend}`).not.toMatch(
      /localStorage|sessionStorage|indexedDB|IDBDatabase|CacheStorage|caches\.open|navigator\.serviceWorker|serviceWorker\.register/u,
    );
  });
});
