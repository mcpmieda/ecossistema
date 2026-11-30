// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const map = readFileSync(join(root, 'docs/gradebook/CONTRACT_VERSION_MAP.md'), 'utf8');

function fileNames(directory: string): string[] {
  return readdirSync(join(root, directory), { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? fileNames(join(directory, entry.name)) : [entry.name],
  );
}

const tree = new Set(['shared', 'server', 'src', 'functions', 'workers'].flatMap(fileNames));

describe('canonical Gradebook contract version map', () => {
  it('lists as present exactly the contract files that exist in the tree', () => {
    const rows = [...map.matchAll(/^\| ((?:`[^`|]+\.ts`(?: \/ )?)+) \| ([^|]+)\|/gmu)];
    expect(rows.length).toBeGreaterThan(10);
    for (const [, files, status] of rows) {
      const gone = /^\s*(?:REMOVIDO|RENOMEADO)/u.test(status!);
      for (const [, file] of files!.matchAll(/`([^`]+\.ts)`/gu)) {
        expect(tree.has(file!), `${file}: ${status!.trim()}`).toBe(!gone);
      }
    }
  });
});
