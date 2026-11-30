// @vitest-environment node
import { beforeAll, describe, expect, it } from 'vitest';
import { createGradebookCanonicalImportRequestV9 } from '../../../src/features/gradebook/import/canonical-import-v9';
import { importWorkbookBatch } from '../../../src/features/gradebook/import/import-batch';
import { WorkbookTooLargeError } from '../../../server/gradebook/onedrive-sync/graph-drive-v1';
import { MAX_INFLATED_BYTES_V1 } from '../../../server/gradebook/onedrive-sync/links/zip-package-v1';
import { prepareTeacherWorkbookV1 } from '../../../server/gradebook/onedrive-sync/teacher-workbook-preparation-v1';
import {
  loadRealSheetJsV1,
  writeRealWorkbookV1,
  type RealSheetJsV1,
} from '../fixtures/sheetjs-real-v1';
import { WORKBOOK_READER_EQUIVALENCE_CASES_V1 } from '../fixtures/workbook-reader-equivalence-v1';

let xlsx: RealSheetJsV1;
beforeAll(async () => {
  xlsx = await loadRealSheetJsV1();
});
const caseBytes = (id: string) =>
  writeRealWorkbookV1(
    xlsx,
    WORKBOOK_READER_EQUIVALENCE_CASES_V1.find((item) => item.id === id)!.workbook,
    'xlsb',
  );

describe('server-side teacher workbook preparation', () => {
  it('builds the same import request as the browser path, without writing', async () => {
    const bytes = caseBytes('teacher');
    const prepared = await prepareTeacherWorkbookV1({
      bytes,
      fileName: 'SINTETICO.xlsb',
      lastModified: 0,
      xlsx,
    });
    expect(prepared.outcome).toBe('ready');
    const browser = await importWorkbookBatch(
      [new File([bytes], 'SINTETICO.xlsb', { lastModified: 0 })],
      xlsx,
      () => {},
      {
        captureValues: true,
        yieldBeforeRecognition: async () => {},
      },
    );
    const expected = createGradebookCanonicalImportRequestV9(browser.successes[0]!);
    if (prepared.outcome !== 'ready') throw new Error('unexpected');
    const withoutTime = (value: unknown) =>
      JSON.stringify(value, (key, item) => (key === 'readAt' ? undefined : item));
    expect(withoutTime(prepared.request)).toBe(withoutTime(expected));
    expect(prepared.summary.diagnostics).toBe(prepared.audit.diagnostics.length);
  });

  it('never prepares an invalid grade for writing', async () => {
    const prepared = await prepareTeacherWorkbookV1({
      bytes: caseBytes('negative-grade'),
      fileName: 'SINTETICO.xlsb',
      lastModified: 0,
      xlsx,
    });
    // Before BN-DEC-045 the whole file is blocked; with it, only that grade and its AM are held.
    if (prepared.outcome !== 'ready') {
      expect(prepared.outcome).toBe('blocked');
      return;
    }
    expect(JSON.stringify(prepared.request)).not.toContain('-1000');
    expect(JSON.stringify(prepared.request)).toContain('["u"]');
  });

  it('reports a file it cannot read', async () => {
    const prepared = await prepareTeacherWorkbookV1({
      bytes: new Uint8Array([1, 2, 3]).buffer,
      fileName: 'SINTETICO.xlsb',
      lastModified: 0,
      xlsx,
    });
    expect(prepared.outcome).toBe('unreadable');
  });

  it('refuses a workbook that declares more than a read can hold, before SheetJS inflates it', async () => {
    const bytes = new Uint8Array(caseBytes('teacher'));
    const view = new DataView(bytes.buffer);
    // The first part's size in the central directory (its offset is in the end record).
    view.setUint32(view.getUint32(bytes.length - 6, true) + 24, MAX_INFLATED_BYTES_V1 + 1, true);
    await expect(
      prepareTeacherWorkbookV1({
        bytes: bytes.buffer,
        fileName: 'SINTETICO.xlsb',
        lastModified: 0,
        xlsx,
      }),
    ).rejects.toThrow(WorkbookTooLargeError);
  });
});
