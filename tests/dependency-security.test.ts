// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

interface PackageEntry {
  readonly version?: string;
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly devDependencies?: Readonly<Record<string, string>>;
  readonly integrity?: string;
  readonly resolved?: string;
}
interface Lockfile {
  readonly lockfileVersion: number;
  readonly packages: Readonly<Record<string, PackageEntry>>;
}
const manifest = JSON.parse(readFileSync('package.json', 'utf8')) as {
  readonly dependencies: Readonly<Record<string, string>>;
  readonly devDependencies: Readonly<Record<string, string>>;
  readonly overrides: Readonly<Record<string, unknown>>;
};
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8')) as Lockfile;

// Known advisory regression checks. These do not replace a fresh npm audit.
describe('security remediation #637', () => {
  const PINNED = { sharp: '0.35.5', ws: '8.23.4' };
  it('pins only the patched packages, and only in the Miniflare dependency chain', () => {
    expect(manifest.overrides).toEqual({ miniflare: PINNED });
  });
  it.each(Object.entries(PINNED))('has %s only in its patched version', (name, version) => {
    const entries = Object.entries(lock.packages).filter(([path]) =>
      `/${path}`.endsWith(`/node_modules/${name}`),
    );
    expect(entries.length).toBeGreaterThan(0);
    for (const [path, entry] of entries) {
      expect(entry.version, path).toBe(version);
      expect(entry.integrity, path).toMatch(/^sha512-/u);
      expect(entry.resolved, path).toMatch(/^https:\/\/registry\.npmjs\.org\//u);
    }
  });
});
