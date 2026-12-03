// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const skipped = new Set(['node_modules', '.git', '.claude', 'dist', 'build']);

function markdownFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (skipped.has(entry.name)) return [];
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return markdownFiles(path);
    return entry.name.endsWith('.md') ? [path] : [];
  });
}

describe('repository documentation', () => {
  it('keeps every relative Markdown link resolvable', () => {
    const prose = (path: string) =>
      readFileSync(path, 'utf8')
        .replace(/^(`{3,})[^\n]*\n[\s\S]*?^\1`*\s*$/gmu, '')
        .replace(/`[^`\n]*`/gu, '');
    const broken = markdownFiles(root).flatMap((path) =>
      [...prose(path).matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/gu)]
        .map((match) => match[1]!)
        .filter((target) => !/^(?:[a-z]+:|\/\/)/u.test(target))
        .filter((target) => !existsSync(resolve(dirname(path), decodeURI(target))))
        .map((target) => `${relative(root, path)} → ${target}`),
    );
    expect(broken).toEqual([]);
  });
});
