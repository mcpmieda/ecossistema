import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { WORKBOOK_READ_OPTIONS } from '../../../src/features/gradebook/import/workbook-reader';

const root = process.cwd();

function source(path: string): string {
  return readFileSync(join(root, path), 'utf8');
}

describe('gradebook importer structure', () => {
  it('keeps SheetJS loading pinned by SRI and the lean workbook options', () => {
    const sheetJsLoader = source('src/features/gradebook/import/sheetjs-loader.ts');
    expect(sheetJsLoader).toContain("import sheetJsUrl from 'xlsx/dist/xlsx.full.min.js?url';");
    expect(sheetJsLoader).toContain('script.src = sheetJsUrl');
    expect(sheetJsLoader).toContain(
      'sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT',
    );
    expect(sheetJsLoader).toContain('script.integrity = SHEETJS_INTEGRITY');
    expect(sheetJsLoader).toContain("script.crossOrigin = 'anonymous'");
    expect(WORKBOOK_READ_OPTIONS).toEqual({
      type: 'array',
      cellFormula: true,
      cellText: true,
      cellDates: false,
      cellNF: false,
      cellStyles: false,
      cellHTML: false,
      sheetRows: 50,
    });
  });

  it('keeps workbook bytes local and sends only canonical values to persistence', () => {
    const workbookReader = ['import-batch.ts', 'workbook-reader.ts', 'file-manifest.ts']
      .map((path) => source(`src/features/gradebook/import/${path}`))
      .join('\n');
    const bridge = source('src/features/gradebook/import/import-persistence-client-v9.ts');
    const importer = [
      workbookReader,
      bridge,
      source('src/features/gradebook/import/use-import-batch.ts'),
      source('src/features/gradebook/import/import-panel.tsx'),
    ].join('\n');

    expect(workbookReader).not.toMatch(/\bfetch\s*\(/u);
    expect(bridge).toContain("fetch('/api/gradebook/import-persistence'");
    expect(bridge).not.toMatch(/arrayBuffer|workbook|worksheet/iu);
    expect(importer).not.toMatch(
      /localStorage|sessionStorage|indexedDB|CacheStorage|\.write\s*\(/u,
    );
    expect(workbookReader).toContain('file.arrayBuffer()');
  });
});
