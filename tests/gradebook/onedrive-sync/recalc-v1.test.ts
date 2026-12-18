// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  readBiff12RecordsV1,
  writeBiff12RecordsV1,
} from '../../../server/gradebook/onedrive-sync/links/biff12-records-v1';
import {
  a1V1,
  readXlsbLinkCacheV1,
} from '../../../server/gradebook/onedrive-sync/links/external-link-cache-v1';
import {
  readDestinationLinksV1,
  refreshDestinationLinksV1,
} from '../../../server/gradebook/onedrive-sync/links/refresh-links-v1';
import {
  evaluateTokensV1,
  type EvalContextV1,
} from '../../../server/gradebook/onedrive-sync/links/recalc/evaluate-v1';
import {
  decodeFormulaV1,
  FIXED_ARGC_V1,
  UnsupportedFormulaError,
  type TokenV1,
} from '../../../server/gradebook/onedrive-sync/links/recalc/formula-tokens-v1';
import {
  functionByNameV1,
  functionNameV1,
} from '../../../server/gradebook/onedrive-sync/links/recalc/functions-v1';
import {
  ERR_V1,
  errorV1,
  type EvalValueV1,
  type RefV1,
  type ScalarV1,
} from '../../../server/gradebook/onedrive-sync/links/recalc/values-v1';
import {
  recalculateLinkedCellsV1,
  type LinkCachesV1,
  type RecalcReportV1,
} from '../../../server/gradebook/onedrive-sync/links/recalc/recalc-v1';
import { readLinkUseV1 } from '../../../server/gradebook/onedrive-sync/links/formula-references-v1';
import {
  expiredLinkResultV1,
  finishLinkRefreshV1,
  newLinkFileV1,
  recalculateOnThisTryV1,
  startLinkRefreshV1,
} from '../../../server/gradebook/onedrive-sync/links/link-rules-v1';
import {
  pendingForVersionV1,
  recalcSummaryV1,
} from '../../../server/gradebook/onedrive-sync/links/run-link-refresh-v1';
import { readSourceValuesV1 } from '../../../server/gradebook/onedrive-sync/links/source-values-v1';
import {
  readZipEntryV1,
  readZipPackageV1,
  rewriteZipPackageV1,
} from '../../../server/gradebook/onedrive-sync/links/zip-package-v1';
import {
  RECALC_DESTINO_V1,
  RECALC_EXPECTED_V1,
  RECALC_FUNCOES_V1,
  RECALC_ORIGEM_V1,
} from '../fixtures/recalc-excel-v1';
import { loadRealSheetJsV1 } from '../fixtures/sheetjs-real-v1';

/* ------------------------------------------------------------------ helpers */

const TURMA = 'xl/worksheets/sheet1.bin';
const ROW_HEADER = 0x00;
const FORMULA_NUMBER = 0x09;

async function refresh(bytes: Uint8Array, recalculate: boolean, verify = false) {
  const xlsx = await loadRealSheetJsV1();
  return refreshDestinationLinksV1({
    bytes,
    resolve: () => [{ kind: 'path', path: 'origem.xlsb' }],
    loadSource: async (_candidates, sheets) =>
      readSourceValuesV1(xlsx, RECALC_ORIGEM_V1.slice().buffer, sheets),
    recalculate,
    verify,
  });
}

/** Every cell value, as SheetJS reads it, by "Sheet!A1". */
async function valuesOf(bytes: Uint8Array): Promise<Map<string, unknown>> {
  const xlsx = await loadRealSheetJsV1();
  const workbook = xlsx.read(bytes.slice().buffer, { type: 'array' });
  const values = new Map<string, unknown>();
  for (const name of workbook.SheetNames) {
    const sheet = workbook.Sheets[name] as Record<string, { v?: unknown }>;
    for (const [ref, cell] of Object.entries(sheet))
      if (!ref.startsWith('!')) values.set(`${name}!${ref}`, cell.v);
  }
  return values;
}

/** Replaces the data of one formula record (found by row and column) in a sheet part. */
async function editFormulaCell(
  bytes: Uint8Array,
  part: string,
  row: number,
  col: number,
  edit: (data: Uint8Array, type: number) => Uint8Array,
): Promise<Uint8Array> {
  const pkg = readZipPackageV1(bytes);
  const records = readBiff12RecordsV1((await readZipEntryV1(pkg, part))!);
  let currentRow = -1;
  let found = false;
  const edited = records.map((record) => {
    const view = new DataView(record.data.buffer, record.data.byteOffset, record.data.byteLength);
    if (record.type === ROW_HEADER) currentRow = view.getUint32(0, true);
    else if (
      record.type >= 0x08 &&
      record.type <= 0x0b &&
      currentRow === row &&
      view.getUint32(0, true) === col
    ) {
      found = true;
      return { type: record.type, data: edit(record.data, record.type) };
    }
    return record;
  });
  expect(found).toBe(true);
  return rewriteZipPackageV1(pkg, new Map([[part, writeBiff12RecordsV1(edited)]]));
}

/** A numeric formula record (BrtFmlaNum) with another formula: cell, value and flags are kept. */
const numberFormula =
  (rgce: Uint8Array) =>
  (data: Uint8Array, type: number): Uint8Array => {
    expect(type).toBe(FORMULA_NUMBER);
    const head = 8 + 8 + 2;
    const out = new Uint8Array(head + 4 + rgce.length + 4);
    out.set(data.subarray(0, head));
    new DataView(out.buffer).setUint32(head, rgce.length, true);
    out.set(rgce, head + 4);
    return out;
  };

const utf16 = (text: string) =>
  Uint8Array.from(
    [...text].flatMap((char) => [char.charCodeAt(0) & 0xff, char.charCodeAt(0) >> 8]),
  );

/** A text formula record (BrtFmlaString) saved with another text and, if given, another formula. */
const savedText =
  (text: string, rgce?: Uint8Array) =>
  (data: Uint8Array): Uint8Array => {
    const end = 12 + new DataView(data.buffer, data.byteOffset).getUint32(8, true) * 2;
    const flags = data.subarray(end, end + 2);
    const formula = rgce
      ? Uint8Array.from([rgce.length, 0, 0, 0, ...rgce, 0, 0, 0, 0])
      : data.subarray(end + 2);
    return Uint8Array.from([
      ...data.subarray(0, 8),
      ...[text.length, 0, 0, 0],
      ...utf16(text),
      ...flags,
      ...formula,
    ]);
  };

/** BrtCalcProp: the engine that calculated last (0: none) and "recalculate everything on open". */
async function calcProp(bytes: Uint8Array) {
  const workbook = (await readZipEntryV1(readZipPackageV1(bytes), 'xl/workbook.bin'))!;
  const { data } = readBiff12RecordsV1(workbook).find((record) => record.type === 0x9d)!;
  const recalcId = new DataView(data.buffer, data.byteOffset).getUint32(0, true);
  return { recalcId, onOpen: (data[24]! & 1) === 1 };
}

/** The link copies as they are in the workbook (before = after: nothing changed). */
async function cachesOf(bytes: Uint8Array): Promise<LinkCachesV1> {
  const { links } = await readDestinationLinksV1(bytes);
  const pkg = readZipPackageV1(bytes);
  const caches = new Map<string, ReturnType<typeof readXlsbLinkCacheV1>>();
  for (const link of links)
    caches.set(link.part, readXlsbLinkCacheV1((await readZipEntryV1(pkg, link.part))!));
  return caches;
}

/** The workbook with the last sheet of one sheet list entry (BrtExternSheet) changed. */
async function withXtiLast(bytes: Uint8Array, index: number, last: number): Promise<Uint8Array> {
  const pkg = readZipPackageV1(bytes);
  const records = readBiff12RecordsV1((await readZipEntryV1(pkg, 'xl/workbook.bin'))!).map(
    (record) => {
      if (record.type !== 0x16a) return record;
      const data = record.data.slice();
      new DataView(data.buffer).setInt32(4 + index * 12 + 8, last, true);
      return { type: record.type, data };
    },
  );
  return rewriteZipPackageV1(pkg, new Map([['xl/workbook.bin', writeBiff12RecordsV1(records)]]));
}

const report = (overrides: Partial<RecalcReportV1>): RecalcReportV1 => ({
  dependent: 0,
  writtenCells: 0,
  skipped: 0,
  reasons: {},
  reasonSamples: {},
  mismatches: 0,
  mismatchSamples: [],
  blocked: null,
  leftAside: [],
  ...overrides,
});

/* ------------------------------------------------------------------ tests */

/** What the functions workbook has that the engine leaves aside (see the fixture). */
const EXPECTED_LEFT_ASIDE = {
  'function TEXT': 1,
  'function VALUE': 1,
  'function XLOOKUP': 1,
  'function MAXIFS': 1,
  'volatile function': 1,
};

describe('recalculation of what depends on the links (#1541)', () => {
  const textCells = new Set(['Turma!K1', 'Turma!L1']);

  it('gives what Excel gives after updating, except a TEXT formula and what reads it', async () => {
    const before = await valuesOf(RECALC_DESTINO_V1);
    const result = await refresh(RECALC_DESTINO_V1, true);
    expect(result.outcome).toBe('changed');
    expect(result.recalc).toMatchObject({
      blocked: null,
      mismatches: 0,
      skipped: 2,
      reasons: { 'function TEXT': 1, 'depends on a cell left as it is': 1 },
      reasonSamples: { 'function TEXT': ['Turma!K1'] },
    });
    expect(result.recalc!.writtenCells).toBeGreaterThan(30);
    const after = await valuesOf(result.bytes!);
    for (const { cell, value } of RECALC_EXPECTED_V1) {
      if (textCells.has(cell)) expect(after.get(cell), cell).toBe(before.get(cell));
      else expect(after.get(cell), cell).toBe(value);
    }
    // The spilled cells of the dynamic array follow too (Resumo!C1# = Turma!D1:D6*2).
    expect(after.get('Resumo!C4')).toBe(15);
    // The TEXT formula is left for Excel: it recalculates everything when the file is opened.
    expect(await calcProp(result.bytes!)).toEqual({ recalcId: 0, onOpen: true });
  });

  it('recalculated whole: Excel is not asked to recalculate when the file is opened', async () => {
    // Turma!K1, the TEXT formula, becomes ="9,5": nothing is left aside.
    const text = Uint8Array.from([0x17, 3, 0, ...utf16('9,5')]);
    const whole = await editFormulaCell(RECALC_DESTINO_V1, TURMA, 0, 10, savedText('9,5', text));
    const result = await refresh(whole, true);
    expect(result.recalc).toMatchObject({ blocked: null, skipped: 0, mismatches: 0 });
    expect(result.recalc!.writtenCells).toBeGreaterThan(30);
    expect(await calcProp(result.bytes!)).toEqual(await calcProp(whole));
    expect((await calcProp(whole)).onOpen).toBe(false);
    // The same update without the recalculation still leaves it to Excel.
    const linkOnly = await refresh(whole, false);
    expect(await calcProp(linkOnly.bytes!)).toEqual({ recalcId: 0, onOpen: true });
  });

  it('a name saved wrong by the phone is put right from the link copy in the file', async () => {
    const updated = (await refresh(RECALC_DESTINO_V1, true)).bytes!;
    // Turma!A2 only repeats the link (Bruno) and G2 is A2&" - "&D2; C1 is wrong on its own.
    const name = await editFormulaCell(updated, TURMA, 1, 0, savedText('Duda'));
    const readers = await editFormulaCell(name, TURMA, 1, 6, savedText('Duda - 8,5'));
    const wrong = await editFormulaCell(readers, TURMA, 0, 2, (data) => {
      const copy = data.slice();
      new DataView(copy.buffer).setFloat64(8, 99, true);
      return copy;
    });
    // The links did not change: only a check of the saved results sees it.
    expect((await refresh(wrong, true)).outcome).toBe('unchanged');
    const result = await refresh(wrong, true, true);
    expect(result).toMatchObject({ outcome: 'changed', changedCells: 0, pending: null });
    expect(result.recalc).toMatchObject({ writtenCells: 2, blocked: null });
    const after = await valuesOf(result.bytes!);
    const expected = await valuesOf(updated);
    for (const [cell, value] of expected) {
      if (cell !== 'Turma!C1') expect(after.get(cell), cell).toBe(value);
    }
    // A result that is not a repeated link is not trusted to the engine: it stays as saved.
    expect(after.get('Turma!C1')).toBe(99);
    expect(await calcProp(result.bytes!)).toEqual(await calcProp(wrong));
    expect((await refresh(result.bytes!, true, true)).outcome).toBe('unchanged');
  });

  it('a name saved wrong is put right even when a later formula repeats the same link saved right', async () => {
    const updated = (await refresh(RECALC_DESTINO_V1, true)).bytes!;
    // Turma!G2 repeats the same link as A2 (Bruno), saved right; A2, read first, was saved wrong.
    const records = readBiff12RecordsV1((await readZipEntryV1(readZipPackageV1(updated), TURMA))!);
    let row = -1;
    let link: Uint8Array | undefined;
    for (const record of records) {
      const view = new DataView(record.data.buffer, record.data.byteOffset, record.data.byteLength);
      if (record.type === ROW_HEADER) row = view.getUint32(0, true);
      else if (
        record.type >= 0x08 &&
        record.type <= 0x0b &&
        row === 1 &&
        view.getUint32(0, true) === 0
      ) {
        const end = 12 + view.getUint32(8, true) * 2;
        const size = view.getUint32(end + 2, true);
        link = record.data.slice(end + 6, end + 6 + size);
      }
    }
    const twice = await editFormulaCell(updated, TURMA, 1, 6, savedText('Bruno', link));
    const wrong = await editFormulaCell(twice, TURMA, 1, 0, savedText('Duda'));
    const result = await refresh(wrong, true, true);
    expect(result.outcome).toBe('changed');
    // The repeat saved right is no false note, nor left aside for a later update.
    expect(result.recalc).toMatchObject({ mismatches: 0, skipped: 0, leftAside: [] });
    const after = await valuesOf(result.bytes!);
    expect([after.get('Turma!A2'), after.get('Turma!G2')]).toEqual(['Bruno', 'Bruno']);
  });

  it('a try without recalculation (after one that did not finish): only the link copy changes', async () => {
    const before = await valuesOf(RECALC_DESTINO_V1);
    const result = await refresh(RECALC_DESTINO_V1, false);
    expect(result.outcome).toBe('changed');
    expect(result.recalc).toBeNull();
    const after = await valuesOf(result.bytes!);
    for (const { cell } of RECALC_EXPECTED_V1) expect(after.get(cell), cell).toBe(before.get(cell));
  });

  it('a saved result the engine cannot reproduce stays as it is, with what reads it', async () => {
    // Turma!C1 = MIN(10,SUM(B1,5)) saved as 99: Excel's value is no longer explained by the formula.
    const tampered = await editFormulaCell(RECALC_DESTINO_V1, TURMA, 0, 2, (data) => {
      const copy = data.slice();
      new DataView(copy.buffer).setFloat64(8, 99, true);
      return copy;
    });
    const before = await valuesOf(tampered);
    const result = await refresh(tampered, true);
    expect(result.recalc!.mismatches).toBe(1);
    expect(result.recalc!.mismatchSamples).toEqual(['Turma!C1: Excel 99, motor 9,5']);
    // Each formula left aside counts once, under its own reason.
    const { reasons, skipped } = result.recalc!;
    expect(reasons['did not match Excel with the old values']).toBe(1);
    expect(Object.values(reasons).reduce((sum, count) => sum + count, 0)).toBe(skipped);
    const after = await valuesOf(result.bytes!);
    const expected = new Map(RECALC_EXPECTED_V1.map(({ cell, value }) => [cell, value]));
    // C1 and everything that reads it keep the saved values…
    for (const cell of ['Turma!C1', 'Turma!D1', 'Turma!E1', 'Turma!F1', 'Turma!H1', 'Resumo!A1'])
      expect(after.get(cell), cell).toBe(before.get(cell));
    // …while the other rows are recalculated as Excel did.
    for (const cell of ['Turma!B1', 'Turma!C2', 'Turma!D2', 'Turma!E3', 'Resumo!A2'])
      expect(after.get(cell), cell).toBe(expected.get(cell));
    expect(recalcSummaryV1(result.recalc)!.note).toBe(
      '1 fórmula(s) não bateram com o Excel nos valores antigos (ex.: Turma!C1: Excel 99, motor 9,5)',
    );
  });

  it('the note fits the status contract, even with a long sample', () => {
    const long = `Turma!B2: Excel "${'x'.repeat(2000)}", motor "y"`;
    const summary = recalcSummaryV1({
      dependent: 1,
      writtenCells: 0,
      skipped: 0,
      reasons: {},
      reasonSamples: {},
      mismatches: 1,
      mismatchSamples: [long],
      blocked: null,
      leftAside: [],
    })!;
    expect(summary.note!.length).toBeLessThanOrEqual(500);
    expect(summary.note!.endsWith('…')).toBe(true);
  });

  it('one formula per function: the engine gives back each result Excel saved', async () => {
    const caches = await cachesOf(RECALC_FUNCOES_V1);
    const { report: proof } = await recalculateLinkedCellsV1({
      pkg: readZipPackageV1(RECALC_FUNCOES_V1),
      before: caches,
      after: caches,
      proveAll: true,
    });
    expect(proof).toMatchObject({ blocked: null, mismatches: 0, writtenCells: 0 });
    expect(proof.dependent).toBeGreaterThan(60);
    // Only what the engine does not calculate is left aside, each one named.
    expect(proof.reasons).toEqual(EXPECTED_LEFT_ASIDE);
  });

  it('a computed INDIRECT: left as it is in the chain, stops the whole workbook outside it', async () => {
    // Turma!J1 (a VLOOKUP) becomes INDIRECT(B1) or INDIRECT(A1): the cell read is only known
    // while calculating.
    const indirect = (col: number) => Uint8Array.from([0x24, 0, 0, 0, 0, col, 0, 0x42, 1, 148, 0]);
    expect(decodeFormulaV1(indirect(1))).toHaveLength(2);
    // B1 is fed by the changed link: J1 is in the chain and only J1 is left as it is.
    const inChain = await refresh(
      await editFormulaCell(RECALC_DESTINO_V1, TURMA, 0, 9, numberFormula(indirect(1))),
      true,
    );
    expect(inChain.recalc).toMatchObject({ blocked: null, mismatches: 0 });
    expect(inChain.recalc!.reasons['INDIRECT with a computed address']).toBe(1);
    expect(inChain.recalc!.writtenCells).toBeGreaterThan(30);

    // A1 reads a link cell that did not change: J1 is outside the chain and might still read a
    // changed cell, so nothing is recalculated (the link copy is still refreshed).
    const outside = await refresh(
      await editFormulaCell(RECALC_DESTINO_V1, TURMA, 0, 9, numberFormula(indirect(0))),
      true,
    );
    expect(outside.outcome).toBe('changed');
    expect(outside.recalc).toMatchObject({
      blocked: '1 formula(s) with INDIRECT/OFFSET whose address cannot be checked',
      writtenCells: 0,
    });
    expect(recalcSummaryV1(outside.recalc)!.note).toBe(
      'Nada recalculado: 1 fórmula(s) com INDIRETO/DESLOC sem endereço verificável',
    );
    const before = await valuesOf(RECALC_DESTINO_V1);
    const after = await valuesOf(outside.bytes!);
    for (const cell of ['Turma!B1', 'Turma!D1', 'Resumo!B1'])
      expect(after.get(cell), cell).toBe(before.get(cell));
  });

  it('a sheet range forged in the file only walks the sheets that exist', async () => {
    // Entry 0 points to the link's first sheet and entry 2 to this workbook's Turma; both now
    // claim to run up to sheet 2³¹−1.
    const forgedLink = await withXtiLast(RECALC_DESTINO_V1, 0, 0x7fffffff);
    const { links } = await readDestinationLinksV1(forgedLink);
    const sheets = new Map(links.map((link) => [link.part, link.cache.sheetNames]));
    expect(await readLinkUseV1(readZipPackageV1(forgedLink), 'xlsb', sheets)).toEqual(
      await readLinkUseV1(readZipPackageV1(RECALC_DESTINO_V1), 'xlsb', sheets),
    );

    // Turma and Resumo are the only sheets: what reads "several sheets" is left as it is.
    const forgedSelf = await refresh(await withXtiLast(RECALC_DESTINO_V1, 2, 0x7fffffff), true);
    expect(forgedSelf.outcome).toBe('changed');
    expect(forgedSelf.recalc).toMatchObject({ blocked: null, mismatches: 0 });
    expect(forgedSelf.recalc!.reasons['reference to several sheets']).toBe(4);
  });

  it('a formula the decoder cannot read stays as it is, and so does everything that reads it', async () => {
    // Turma!C1 becomes a formula with an array constant (PtgArray): what it reads is unknown.
    const broken = await editFormulaCell(
      RECALC_DESTINO_V1,
      TURMA,
      0,
      2,
      numberFormula(Uint8Array.of(0x40)),
    );
    const before = await valuesOf(broken);
    const result = await refresh(broken, true);
    expect(result.recalc).toMatchObject({ blocked: null, mismatches: 0 });
    expect(result.recalc!.reasons['token 0x40']).toBe(1);
    expect(result.recalc!.reasons['depends on a cell left as it is']).toBeGreaterThanOrEqual(1);
    const after = await valuesOf(result.bytes!);
    // D1 rounds C1 and H1 averages D1:D6: none of them follows a value the engine cannot know.
    for (const cell of ['Turma!C1', 'Turma!D1', 'Turma!H1'])
      expect(after.get(cell), cell).toBe(before.get(cell));
    // Every write leaves them aside again on its own: nothing for the pending list.
    expect(result.pending).toBeNull();
  });

  it('SUMPRODUCT reads its array-class areas whole outside an array formula', async () => {
    // Turma!J1 becomes SUMPRODUCT((D1:D6>=6)*1), the usual way to count passing grades. With the
    // old link values it counts 5, as saved; with the new ones, 4.
    const count = Uint8Array.from([
      0x65, 0, 0, 0, 0, 5, 0, 0, 0, 3, 0, 3, 0, 0x1e, 6, 0, 0x0c, 0x1e, 1, 0, 0x05, 0x42, 1, 0xe4,
      0,
    ]);
    const result = await refresh(
      await editFormulaCell(RECALC_DESTINO_V1, TURMA, 0, 9, numberFormula(count)),
      true,
    );
    expect(result.recalc).toMatchObject({ blocked: null, mismatches: 0 });
    expect((await valuesOf(result.bytes!)).get('Turma!J1')).toBe(4);
  });

  it('a formula left as it is by an earlier write stays as it is, with what reads it', async () => {
    const before = await valuesOf(RECALC_DESTINO_V1);
    const expected = new Map(RECALC_EXPECTED_V1.map(({ cell, value }) => [cell, value]));
    const result = await refreshWith(RECALC_DESTINO_V1, {
      recalculate: true,
      source: origemValues,
      pending: { overflow: false, cells: [], stale: ['TURMA\u00000\u00003'] },
    });
    expect(result.recalc).toMatchObject({ blocked: null, mismatches: 0 });
    expect(result.recalc!.reasons['left as it is in an earlier update']).toBe(1);
    const after = await valuesOf(result.bytes!);
    // D1 and H1 (the average of D1:D6) keep their saved values; the other rows follow the link.
    for (const cell of ['Turma!D1', 'Turma!H1'])
      expect(after.get(cell), cell).toBe(before.get(cell));
    for (const cell of ['Turma!D2', 'Turma!D3'])
      expect(after.get(cell), cell).toBe(expected.get(cell));
    expect(result.pending?.stale).toContain('TURMA\u00000\u00003');
  });

  it('a token the decoder does not know is refused, never guessed', () => {
    expect(() => decodeFormulaV1(Uint8Array.from([0xff]))).toThrow(UnsupportedFormulaError);
  });
});

describe('recalculation summary for the panel', () => {
  it('nothing asked: no summary', () => {
    expect(recalcSummaryV1(null)).toBeNull();
  });

  it('cells written and nothing left: no note', () => {
    expect(recalcSummaryV1(report({ writtenCells: 12, dependent: 40 }))).toEqual({
      cells: 12,
      skipped: 0,
      mismatches: 0,
      note: null,
    });
  });

  it('the main reason for what was left as it is, in Portuguese, with an example', () => {
    expect(
      recalcSummaryV1(
        report({
          writtenCells: 3,
          skipped: 4,
          reasons: { 'function TEXT': 3, 'depends on a cell left as it is': 1 },
          reasonSamples: { 'function TEXT': ['Turma!K1'] },
        }),
      )!.note,
    ).toBe(
      '4 fórmula(s) deixadas como estavam; principal motivo: função TEXT não calculada aqui (3, ex.: Turma!K1)',
    );
  });

  it('a calculation that failed, or a formula not read, in Portuguese', () => {
    expect(
      recalcSummaryV1(report({ skipped: 1, reasons: { 'token 0x40': 1 }, reasonSamples: {} }))!
        .note,
    ).toBe(
      '1 fórmula(s) deixadas como estavam; principal motivo: fórmula que o motor não lê (1, ex.: -)',
    );
    expect(
      recalcSummaryV1(
        report({
          skipped: 1,
          reasons: { 'calculation failed (RangeError)': 1 },
          reasonSamples: { 'calculation failed (RangeError)': ['Turma!B2'] },
        }),
      )!.note,
    ).toBe(
      '1 fórmula(s) deixadas como estavam; principal motivo: falha no cálculo (RangeError) (1, ex.: Turma!B2)',
    );
  });

  it('every function the decoder reads has a name for the panel', () => {
    for (const tab of FIXED_ARGC_V1.keys()) expect(functionNameV1(tab), String(tab)).not.toBeNull();
  });

  it('a workbook that is not .xlsb', () => {
    expect(recalcSummaryV1(report({ blocked: 'only .xlsb files are recalculated' }))!.note).toBe(
      'Nada recalculado: só arquivos .xlsb são recalculados',
    );
  });
});

describe('recalculation on each try', () => {
  it('always on; a try that did not finish is followed by one that only updates the link', () => {
    expect(recalculateOnThisTryV1({ lastCode: null })).toBe(true);
    // The Worker stopped the try (CPU or memory) or it never answered.
    expect(recalculateOnThisTryV1({ lastCode: 'LINKS-UNREACHABLE' })).toBe(false);
    expect(recalculateOnThisTryV1({ lastCode: 'LEASE-EXPIRED' })).toBe(false);
    // An open file is not a failure of the recalculation.
    expect(recalculateOnThisTryV1({ lastCode: 'FILE-OPEN' })).toBe(true);
  });
});

/* ------------------------------------------------------- link values pending for Excel */

type SourceV1 = Awaited<ReturnType<typeof readSourceValuesV1>>;

async function origemValues(sheets: readonly string[]): Promise<SourceV1> {
  return readSourceValuesV1(await loadRealSheetJsV1(), RECALC_ORIGEM_V1.slice().buffer, sheets);
}

/** A source made of a link copy: what the link held when Excel last calculated. */
function sourceFromCache(cache: ReturnType<typeof readXlsbLinkCacheV1>): SourceV1 {
  const key = (sheet: string, row: number, col: number) => `${sheet.toUpperCase()}|${row}|${col}`;
  const values = new Map(cache.cells.map((cell) => [key(cell.sheet, cell.row, cell.col), cell]));
  const has = (sheet: string) =>
    cache.sheetNames.some((name) => name.toUpperCase() === sheet.toUpperCase());
  return {
    valueAt: (sheet, row, col) =>
      has(sheet) ? (values.get(key(sheet, row, col))?.value ?? { kind: 'blank' }) : undefined,
    cellsIn: (sheet, area) =>
      cache.cells
        .filter(
          (cell) =>
            cell.sheet.toUpperCase() === sheet.toUpperCase() &&
            cell.row >= area.r1 &&
            cell.row <= area.r2 &&
            cell.col >= area.c1 &&
            cell.col <= area.c2,
        )
        .map(({ row, col }) => ({ row, col })),
  };
}

async function refreshWith(
  bytes: Uint8Array,
  options: {
    recalculate: boolean;
    source: (sheets: readonly string[]) => Promise<SourceV1> | SourceV1;
    pending?: Parameters<typeof refreshDestinationLinksV1>[0]['pending'];
  },
) {
  return refreshDestinationLinksV1({
    bytes,
    resolve: () => [{ kind: 'path', path: 'origem.xlsb' }],
    loadSource: async (_candidates, sheets) => options.source(sheets),
    recalculate: options.recalculate,
    pending: options.pending ?? null,
  });
}

describe('link values pending for Excel (a write that did not recalculate)', () => {
  it('a link changed and changed back: the proof uses what Excel calculated with, no warning', async () => {
    const [excelCopy] = [...(await cachesOf(RECALC_DESTINO_V1)).values()];
    // Recalculation off: only the link copy changes, the saved results stay Excel's.
    const first = await refreshWith(RECALC_DESTINO_V1, {
      recalculate: false,
      source: origemValues,
    });
    expect(first.outcome).toBe('changed');
    expect(first.pending?.cells.length).toBeGreaterThan(0);
    // Back to the values Excel calculated with, now recalculating.
    const back = await refreshWith(first.bytes!, {
      recalculate: true,
      source: () => sourceFromCache(excelCopy!),
      pending: first.pending,
    });
    expect(back.outcome).toBe('changed');
    expect(back.recalc).toMatchObject({ blocked: null, mismatches: 0, writtenCells: 0 });
    expect(recalcSummaryV1(back.recalc)!.note).toBeNull();
    expect(back.pending).toBeNull();
    expect(await valuesOf(back.bytes!)).toEqual(await valuesOf(RECALC_DESTINO_V1));
    // Without the pending values, the proof would refuse what depends on the change.
    const blind = await refreshWith(first.bytes!, {
      recalculate: true,
      source: () => sourceFromCache(excelCopy!),
    });
    expect(blind.recalc!.mismatches).toBeGreaterThan(0);
  });

  it('a write without recalculation and then one with it give what a single one gives', async () => {
    const changed = async (sheets: readonly string[]): Promise<SourceV1> => {
      const values = await origemValues(sheets);
      // One grade of the source changed again after the first write (Notas!B2).
      return {
        ...values,
        valueAt: (sheet, row, col) =>
          row === 1 && col === 1
            ? { kind: 'number', value: 7.25 }
            : values.valueAt(sheet, row, col),
      };
    };
    const direct = await refreshWith(RECALC_DESTINO_V1, { recalculate: true, source: changed });
    const first = await refreshWith(RECALC_DESTINO_V1, {
      recalculate: false,
      source: origemValues,
    });
    const second = await refreshWith(first.bytes!, {
      recalculate: true,
      source: changed,
      pending: first.pending,
    });
    expect(second.recalc).toMatchObject({ blocked: null, mismatches: 0 });
    expect(second.recalc!.writtenCells).toBeGreaterThan(0);
    // The TEXT formula and what reads it still follow older values: kept for the next writes.
    expect(second.pending).toEqual({
      overflow: false,
      cells: [],
      stale: ['TURMA\u00000\u000010', 'TURMA\u00000\u000011'],
    });
    expect(await valuesOf(second.bytes!)).toEqual(await valuesOf(direct.bytes!));
  });

  it('too many values pending: nothing recalculated until Excel saves the workbook', async () => {
    const result = await refreshWith(RECALC_DESTINO_V1, {
      recalculate: true,
      source: origemValues,
      pending: { overflow: true, cells: [] },
    });
    expect(result.recalc!.blocked).toBe('waiting for Excel to recalculate an earlier update');
    expect(result.pending).toEqual({ overflow: true, cells: [] });
    expect(recalcSummaryV1(result.recalc)!.note).toBe(
      'Nada recalculado: a planilha espera o Excel recalcular uma atualização anterior',
    );
  });

  it('pending values belong to the version written: a save by someone drops them', () => {
    const pending = { overflow: false, cells: [], hash: 'written' };
    expect(pendingForVersionV1(pending, 'written')).toEqual({ overflow: false, cells: [] });
    expect(pendingForVersionV1(pending, 'saved-in-excel')).toBeNull();
    expect(pendingForVersionV1({ ...pending, hash: null }, null)).toBeNull();
    expect(pendingForVersionV1(null, 'written')).toBeNull();
  });

  it('the coordinator keeps them with the version written, and keeps them when nothing is written', () => {
    const file = startLinkRefreshV1(
      newLinkFileV1({ id: 'f', name: 'f.xlsb', hash: 'h0', modifiedAt: null }, 't', 0),
      'lease',
      0,
    );
    const cells = [
      { part: 'p', sheet: 'Notas', row: 1, col: 1, value: { kind: 'blank' } as const },
    ];
    const written = finishLinkRefreshV1(
      file,
      'lease',
      {
        ...expiredLinkResultV1(),
        outcome: 'written',
        code: null,
        written: { hash: 'h1', modifiedAt: null },
        pending: { overflow: false, cells },
      },
      1,
    )!;
    expect(written.pendingLinks).toEqual({ overflow: false, cells, hash: 'h1' });
    const again = finishLinkRefreshV1(
      startLinkRefreshV1(written, 'lease2', 2),
      'lease2',
      { ...expiredLinkResultV1(), outcome: 'unchanged', code: null },
      3,
    )!;
    expect(again.pendingLinks).toEqual(written.pendingLinks);
  });
});

/* ------------------------------------------------------------------ engine functions */

describe('engine functions, as Excel gives them', () => {
  /** A context over cells of one sheet ("A1" → value), outside an array formula. */
  function contextOf(cells: Record<string, ScalarV1>): EvalContextV1 {
    const at = (row: number, col: number) => cells[a1V1(row, col)] ?? null;
    return {
      model: { sheets: [], sheetByName: new Map(), names: [], books: [], xti: [] },
      cellValue: (_sheet, row, col) => at(row, col),
      cellsIn: (_sheet, area) => {
        const out: { row: number; col: number; value: ScalarV1 }[] = [];
        for (let row = area.r1; row <= area.r2; row++)
          for (let col = area.c1; col <= area.c2; col++) {
            const value = at(row, col);
            if (value !== null) out.push({ row, col, value });
          }
        return out;
      },
      externalValue: () => undefined,
      externalCellsIn: () => undefined,
      externalName: () => null,
      externalSheet: () => null,
      sheet: 0,
      row: 20,
      col: 20,
      array: false,
    };
  }
  const ref = (r1: number, c1: number, r2 = r1, c2 = c1): RefV1 => ({
    kind: 'ref',
    book: 'self',
    sheet: 0,
    r1,
    r2,
    c1,
    c2,
  });
  const call = (name: string, args: EvalValueV1[], ctx = contextOf({})) =>
    functionByNameV1(name)!(args, ctx);
  const column = (...data: ScalarV1[]): EvalValueV1 => ({
    kind: 'array',
    rows: data.length,
    cols: 1,
    data,
  });
  const evaluate = (tokens: TokenV1[], ctx = contextOf({})) => evaluateTokensV1(tokens, ctx);

  it('INDEX of a one-row area takes a lone index as its column', () => {
    expect(call('INDEX', [ref(0, 1, 0, 4), 3])).toMatchObject({ r1: 0, r2: 0, c1: 3, c2: 3 });
    expect(call('INDEX', [ref(0, 1, 0, 4), 5])).toEqual(errorV1(ERR_V1.REF));
    expect(call('INDEX', [ref(0, 0, 9, 0), 2])).toMatchObject({ r1: 1, r2: 1, c1: 0, c2: 0 });
  });

  it('VLOOKUP gives the error of its 4th argument; 0^-1 is #DIV/0!, 0^0 #NUM!', () => {
    const ctx = contextOf({ A1: 1, A2: 5, A3: 10, B1: 'x', B2: 'y', B3: 'z' });
    expect(call('VLOOKUP', [7, ref(0, 0, 2, 1), 2, errorV1(ERR_V1.DIV0)], ctx)).toEqual(
      errorV1(ERR_V1.DIV0),
    );
    expect(call('VLOOKUP', [7, ref(0, 0, 2, 1), 2, true], ctx)).toBe('y');
    const power = (base: number, exponent: TokenV1[]): TokenV1[] => [
      { k: 'num', v: base },
      ...exponent,
      { k: 'bin', op: '^' },
    ];
    expect(
      evaluate(
        power(0, [
          { k: 'num', v: 1 },
          { k: 'unary', op: 'u-' },
        ]),
      ),
    ).toEqual(errorV1(ERR_V1.DIV0));
    expect(evaluate(power(0, [{ k: 'num', v: 0 }]))).toEqual(errorV1(ERR_V1.NUM));
  });

  it('text Excel may read as a number (date, time, 1E3) is left for Excel; other text is #VALUE!', () => {
    const plusZero = (text: string): TokenV1[] => [
      { k: 'str', v: text },
      { k: 'num', v: 0 },
      { k: 'bin', op: '+' },
    ];
    expect(() => evaluate(plusZero('1E3'))).toThrow(UnsupportedFormulaError);
    expect(() => evaluate(plusZero('10/03'))).toThrow(UnsupportedFormulaError);
    expect(evaluate(plusZero('abc'))).toEqual(errorV1(ERR_V1.VALUE));
    expect(evaluate(plusZero('7,5'))).toBe(7.5);
  });

  it('COUNTIF: a number and the same number as text are the same criteria', () => {
    expect(call('COUNTIF', [column(7, '8', 7), 7])).toBe(2);
    expect(call('COUNTIF', [column(7, '8', 7), '7'])).toBe(2);
    // The same number stored as text: no file saved by Excel shows it, so Excel calculates it.
    for (const criteria of [7, '7', '<>7'])
      expect(() => call('COUNTIF', [column(7, '7', 8), criteria])).toThrow(UnsupportedFormulaError);
  });

  it('wildcards (* ? ~) ignore case, and a long text with many * is matched at once', () => {
    const names = column('ANA MARIA', 'Ana', 'Bruno', '*', 'a*b');
    expect(call('COUNTIF', [names, 'Ana*'])).toBe(2);
    expect(call('COUNTIF', [names, 'a?a'])).toBe(1);
    expect(call('COUNTIF', [names, '~*'])).toBe(1);
    expect(call('MATCH', ['br*', names, 0])).toBe(3);
    const started = performance.now();
    expect(call('COUNTIF', [column('a'.repeat(30_000)), '*a*a*a*a*b'])).toBe(0);
    expect(performance.now() - started).toBeLessThan(100);
  });

  it('an array-class area or name is read whole by SUMPRODUCT outside an array formula', () => {
    const link = 'xl/externalLinks/externalLink1.bin';
    const base = contextOf({ A1: 10, A2: 1, A3: 10 });
    const ctx: EvalContextV1 = {
      ...base,
      model: {
        ...base.model,
        // Notas = $A$1:$A$3 (PtgArea); the linked workbook's name points to the same cells.
        names: [
          {
            name: 'Notas',
            sheet: null,
            hidden: false,
            rgce: Uint8Array.of(0x25, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0),
          },
        ],
        books: [{ kind: 'external', part: link }],
        xti: [{ book: 0, first: 0, last: 0 }],
      },
      externalName: () => ({ ...ref(0, 0, 2, 0), book: link, sheet: 'Notas' }),
      externalCellsIn: (_part, _sheet, area) => base.cellsIn(0, area),
    };
    // SUMPRODUCT((operand>5)*1)
    const count = (operand: TokenV1): TokenV1[] => [
      operand,
      { k: 'num', v: 5 },
      { k: 'bin', op: '>' },
      { k: 'num', v: 1 },
      { k: 'bin', op: '*' },
      { k: 'func', cls: 'V', tab: 228, argc: 1 },
    ];
    const operands = (cls: 'A' | 'V'): TokenV1[] => [
      { k: 'area', cls, r1: 0, r2: 2, c1: 0, c2: 0 },
      { k: 'name', cls, index: 1 },
      { k: 'nameX', cls, ixti: 0, index: 1 },
    ];
    for (const operand of operands('A')) expect(evaluate(count(operand), ctx), operand.k).toBe(2);
    // As a value (class V) each one is still one value: the implicit intersection.
    for (const operand of operands('V'))
      expect(evaluate(count(operand), ctx), operand.k).toEqual(errorV1(ERR_V1.VALUE));
  });
});
