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
  it('pins the patched sharp only in the Miniflare dependency chain', () => {
    expect(manifest.overrides.miniflare).toEqual({ sharp: '0.35.5' });
    const entries = Object.entries(lock.packages).filter(([path]) =>
      /(?:^|\/)node_modules\/sharp$/u.test(path),
    );
    expect(entries.length).toBeGreaterThan(0);
    for (const [path, entry] of entries) {
      expect(entry.version, path).toBe('0.35.5');
      expect(entry.integrity, path).toMatch(/^sha512-/u);
      expect(entry.resolved, path).toMatch(/^https:\/\/registry\.npmjs\.org\//u);
    }
  });
});
