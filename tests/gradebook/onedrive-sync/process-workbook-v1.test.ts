// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { isGradebookImportDiagnosticsAuditRequestV1 } from '../../../shared/gradebook-contracts/imports/import-diagnostics-v1';
import type { GradebookImportPersistenceResponseV9 } from '../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';
import { InvalidImportDiagnosticsSnapshotV1 } from '../../../server/gradebook/application/import/import-diagnostics-snapshot-v1';
import type { GradebookPostgresDatabaseV1 } from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import { WorkbookTooLargeError } from '../../../server/gradebook/onedrive-sync/graph-drive-v1';
import {
  processWorkbookV1,
  type ProcessWorkbookPortsV1,
} from '../../../server/gradebook/onedrive-sync/process-workbook-v1';
import { writePreparedWorkbookV1 } from '../../../server/gradebook/onedrive-sync/write-prepared-v1';
import { MAX_INFLATED_BYTES_V1 } from '../../../server/gradebook/onedrive-sync/links/zip-package-v1';
import { offerOwnerKeyV1 } from '../../../server/gradebook/onedrive-sync/offer-owners-v1';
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
const input = {
  driveId: 'd',
  itemId: 'i',
  name: 'SINTETICO.xlsb',
  hash: 'h1',
  modifiedAt: '2026-11-13T10:00:00.000Z',
  maxBytes: 8 << 20,
  expectedYear: null as number | null,
};
const bytesOf = (id: string) =>
  writeRealWorkbookV1(
    xlsx,
    WORKBOOK_READER_EQUIVALENCE_CASES_V1.find((item) => item.id === id)!.workbook,
    'xlsb',
  );

function portsV1(options: {
  bytes?: ArrayBuffer;
  download?: () => Promise<ArrayBuffer>;
  persistState?: GradebookImportPersistenceResponseV9['state'];
  persistThrows?: boolean;
  openFails?: boolean;
  relation?: ReadonlyMap<string, string>;
}) {
  const calls: string[] = [];
  const audits: Array<{
    academicYear: number | null;
    diagnostics: ReadonlyArray<{ code: string }>;
  }> = [];
  const persisted: unknown[] = [];
  const database = {
    close: vi.fn(async () => undefined),
  } as unknown as GradebookPostgresDatabaseV1;
  const ports: ProcessWorkbookPortsV1 = {
    env: { TENANT_ID: 't', GRAPH_CLIENT_ID: 'c' },
    xlsx,
    openDatabase: async () => {
      if (options.openFails) throw new Error('down');
      calls.push('open');
      return database;
    },
    notifyPortal: async () => {
      calls.push('portal');
    },
    now: () => 0,
    download: options.download ?? (async () => options.bytes!),
    services: {
      recordAudit: async (_database, audit) => {
        calls.push('audit');
        audits.push(audit);
      },
      persist: async (_database, request) => {
        calls.push('persist');
        persisted.push(request);
        if (options.persistThrows) throw new Error('write failed');
        return {
          transportVersion: 9,
          state: options.persistState ?? 'applied',
        } as GradebookImportPersistenceResponseV9;
      },
      relationNames: async () => options.relation ?? new Map(),
    },
  };
  return { ports, calls, database, audits, persisted };
}

describe('one sync read', () => {
  it('records the Auditoria, then writes the grades, then nudges the Portal', async () => {
    const { ports, calls, database } = portsV1({ bytes: bytesOf('teacher') });
    const result = await processWorkbookV1(input, ports);
    expect(result).toMatchObject({ outcome: 'applied', readHash: 'h1' });
    expect(calls).toEqual(['open', 'audit', 'persist', 'portal']);
    expect(database.close).toHaveBeenCalledOnce();
  });

  it('reports no-changes without nudging the Portal', async () => {
    const { ports, calls } = portsV1({ bytes: bytesOf('teacher'), persistState: 'no-changes' });
    expect((await processWorkbookV1(input, ports)).outcome).toBe('no-changes');
    expect(calls).not.toContain('portal');
  });

  it('an invalid grade is never written', async () => {
    const written: string[] = [];
    const { ports, calls } = portsV1({ bytes: bytesOf('negative-grade') });
    const services = ports.services!;
    const result = await processWorkbookV1(input, {
      ...ports,
      services: {
        ...services,
        persist: async (database, request) => {
          written.push(JSON.stringify(request));
          return services.persist(database, request);
        },
      },
    });
    // BN-DEC-045: only that grade and its AM are held; the rest of the file is written.
    expect(result.outcome).not.toBe('blocked');
    expect(calls).toContain('persist');
    expect(written[0]).not.toContain('-1000');
    expect(written[0]).toContain('["u"]');
  });

  it('maps service refusals and failures', async () => {
    expect(
      (
        await processWorkbookV1(
          input,
          portsV1({ bytes: bytesOf('teacher'), persistState: 'conflict' }).ports,
        )
      ).outcome,
    ).toBe('rejected');
    expect(
      (
        await processWorkbookV1(
          input,
          portsV1({ bytes: bytesOf('teacher'), persistState: 'unavailable' }).ports,
        )
      ).outcome,
    ).toBe('failed');
    expect(
      (
        await processWorkbookV1(
          input,
          portsV1({ bytes: bytesOf('teacher'), persistThrows: true }).ports,
        )
      ).outcome,
    ).toBe('failed');
    expect(
      (
        await processWorkbookV1(
          input,
          portsV1({ bytes: bytesOf('teacher'), openFails: true }).ports,
        )
      ).outcome,
    ).toBe('failed');
  });

  it('rule 3: a workbook of another year writes nothing and is reported under the folder year', async () => {
    const probe = portsV1({ bytes: bytesOf('teacher') });
    await processWorkbookV1(input, probe.ports);
    const year = probe.audits[0]!.academicYear!;
    const wrong = portsV1({ bytes: bytesOf('teacher') });
    expect(
      await processWorkbookV1({ ...input, expectedYear: year + 1 }, wrong.ports),
    ).toMatchObject({ outcome: 'blocked', code: 'WRONG-YEAR' });
    expect(wrong.calls).not.toContain('persist');
    expect(wrong.audits[0]!.academicYear).toBe(year + 1);
    expect(wrong.audits[0]!.diagnostics.map((item) => item.code)).toContain('wrong-year');
    expect(
      (
        await processWorkbookV1(
          { ...input, expectedYear: year },
          portsV1({ bytes: bytesOf('teacher') }).ports,
        )
      ).outcome,
    ).toBe('applied');
  });

  it('rule 14: a student whose name differs from the Relação is held; a matching one is written', async () => {
    const prepared = await prepareTeacherWorkbookV1({
      bytes: bytesOf('teacher'),
      fileName: 'SINTETICO.xlsb',
      lastModified: 0,
      xlsx,
    });
    if (prepared.outcome !== 'ready') throw new Error('unexpected');
    const [key, name] = [...prepared.studentNames.entries()][0]!;
    const numero = Number(key.split('|')[1]);
    const studentRow = (request: unknown) =>
      (
        request as {
          ofertas: Array<{ trimestres: Array<{ alunos: Array<[number, unknown[], unknown]> }> }>;
        }
      ).ofertas[0]!.trimestres[0]!.alunos.find(([number]) => number === numero)!;

    const other = portsV1({
      bytes: bytesOf('teacher'),
      relation: new Map([[key, 'PESSOA SINTÉTICA DIFERENTE']]),
    });
    await processWorkbookV1(input, other.ports);
    expect(studentRow(other.persisted[0])[2]).toEqual(['u']);
    expect(studentRow(other.persisted[0])[1].every((cell) => Array.isArray(cell))).toBe(true);
    expect(other.audits[0]!.diagnostics.map((item) => item.code)).toContain(
      'student-name-mismatch',
    );

    const same = portsV1({ bytes: bytesOf('teacher'), relation: new Map([[key, name]]) });
    await processWorkbookV1(input, same.ports);
    expect(same.audits[0]!.diagnostics.map((item) => item.code)).not.toContain(
      'student-name-mismatch',
    );
  });

  it('a class label longer than the Auditoria keeps is cut there: the Auditoria is still written (audit BUG-061)', async () => {
    const workbook = structuredClone(
      WORKBOOK_READER_EQUIVALENCE_CASES_V1.find((item) => item.id === 'teacher')!.workbook,
    );
    // K3: the class the grades are written to (read directly by the recognizer).
    const classCell = 'K3';
    for (const name of workbook.SheetNames) {
      const sheet = workbook.Sheets[name] as Record<string, { v?: unknown }>;
      if (sheet[classCell]?.v === '6A') sheet[classCell] = { v: 'TURMA SINTÉTICA SEM CÓDIGO XY' };
    }
    const { ports, audits, persisted } = portsV1({
      bytes: writeRealWorkbookV1(xlsx, workbook, 'xlsb'),
      relation: new Map([['7B|1', 'PESSOA SINTÉTICA']]),
    });
    // Like the real snapshot: an item outside the Auditoria contract refuses the whole snapshot.
    const strict: ProcessWorkbookPortsV1 = {
      ...ports,
      services: {
        ...ports.services!,
        recordAudit: async (database, audit) => {
          if (!isGradebookImportDiagnosticsAuditRequestV1(audit))
            throw new InvalidImportDiagnosticsSnapshotV1();
          await ports.services!.recordAudit(database, audit);
        },
      },
    };
    const result = await processWorkbookV1(input, strict);
    expect(result.code).not.toBe('AUDIT-INVALID');
    const missing = audits[0]!.diagnostics.find((item) => item.code === 'student-not-in-relation');
    expect((missing as { classCode?: string } | undefined)?.classCode).toHaveLength(24);
    // The class is not in the Relação: the database refuses it, as in the manual import.
    expect(persisted).toHaveLength(1);
  });

  it('separates a download failure, a file too large and an unreadable file', async () => {
    const failing = portsV1({
      download: async () => {
        throw new Error('graph');
      },
    });
    expect(await processWorkbookV1(input, failing.ports)).toMatchObject({
      outcome: 'failed',
      readHash: null,
    });
    const large = portsV1({
      download: async () => {
        throw new WorkbookTooLargeError(9 << 20);
      },
    });
    expect((await processWorkbookV1(input, large.ports)).outcome).toBe('too-large');
    // A part declared larger than a read can hold is refused before SheetJS inflates it.
    const bomb = new Uint8Array(bytesOf(WORKBOOK_READER_EQUIVALENCE_CASES_V1[0]!.id));
    const view = new DataView(bomb.buffer);
    // The first part's size in the central directory (its offset is in the end record).
    view.setUint32(view.getUint32(bomb.length - 6, true) + 24, MAX_INFLATED_BYTES_V1 + 1, true);
    const inflating = portsV1({ bytes: bomb.buffer });
    expect(await processWorkbookV1(input, inflating.ports)).toMatchObject({
      outcome: 'too-large',
      code: 'FILE-TOO-LARGE',
    });
    const junk = portsV1({ bytes: new Uint8Array([1, 2, 3]).buffer });
    expect((await processWorkbookV1(input, junk.ports)).outcome).toBe('unreadable');
    // The connection is opened early (alongside the download), but nothing is written.
    expect(junk.calls).toEqual(['open']);
    expect(junk.database.close).toHaveBeenCalledOnce();
  });
});

describe('writes taking turns', () => {
  it('the Auditoria and the grades are written inside the write turn of the file', async () => {
    const { ports, calls } = portsV1({ bytes: bytesOf('teacher') });
    const result = await processWorkbookV1(input, {
      ...ports,
      writeTurn: async (work) => {
        calls.push('turn');
        const value = await work();
        calls.push('end');
        return value;
      },
    });
    expect(result.outcome).toBe('applied');
    expect(calls).toEqual(['open', 'turn', 'audit', 'end', 'turn', 'persist', 'end', 'portal']);
  });

  it('a write that met another read holding the year lock is tried again', async () => {
    const { ports, calls } = portsV1({ bytes: bytesOf('teacher') });
    let busy = 2;
    const services = ports.services!;
    const result = await processWorkbookV1(input, {
      ...ports,
      sleep: async () => undefined,
      services: {
        ...services,
        persist: async (database, request) => {
          if (busy-- > 0) throw Object.assign(new Error('lock'), { code: '55P03' });
          return services.persist(database, request);
        },
      },
    });
    expect(result.outcome).toBe('applied');
    expect(calls.filter((call) => call === 'persist')).toHaveLength(1);
  });

  it('any other database error is not retried', async () => {
    const { ports } = portsV1({ bytes: bytesOf('teacher') });
    let attempts = 0;
    const result = await processWorkbookV1(input, {
      ...ports,
      sleep: async () => undefined,
      services: {
        ...ports.services!,
        persist: async () => {
          attempts += 1;
          throw Object.assign(new Error('x'), { code: '23505' });
        },
      },
    });
    expect(result.outcome).toBe('failed');
    expect(attempts).toBe(1);
  });
});

describe('memory of the last write (speed)', () => {
  it('a save with nothing new touches neither the Auditoria nor the grades', async () => {
    const first = portsV1({ bytes: bytesOf('teacher') });
    const written = await processWorkbookV1(input, first.ports);
    expect(written.memory?.audit).toMatch(/^[0-9a-f]{32}$/u);
    const again = portsV1({ bytes: bytesOf('teacher') });
    const result = await processWorkbookV1({ ...input, memory: written.memory }, again.ports);
    expect(result.outcome).toBe('no-changes');
    expect(again.calls).toEqual(['open']);
  });

  it('only the classes/subjects that changed are sent', async () => {
    const first = portsV1({ bytes: bytesOf('teacher') });
    const written = await processWorkbookV1(input, first.ports);
    const offers = (
      first.persisted[0] as { ofertas: Array<{ turmaCodigo: string; disciplina: string }> }
    ).ofertas;
    const [kept] = offers;
    const stale = {
      ...written.memory!,
      offers: { ...written.memory!.offers, [`${kept!.turmaCodigo}|${kept!.disciplina}`]: 'old' },
    };
    const next = portsV1({ bytes: bytesOf('teacher') });
    await processWorkbookV1({ ...input, memory: stale }, next.ports);
    expect(next.calls).toEqual(['open', 'persist', 'portal']);
    expect((next.persisted[0] as { ofertas: unknown[] }).ofertas).toHaveLength(1);
  });

  it('a failed write keeps the old memory, so the next read writes again', async () => {
    const failing = portsV1({ bytes: bytesOf('teacher'), persistThrows: true });
    const result = await processWorkbookV1(input, failing.ports);
    expect(result.outcome).toBe('failed');
    expect(result.memory).toBeUndefined();
  });
});

describe('the Relação is asked for while the workbook downloads', () => {
  it('with the official query (no services given), it starts before the download ends', async () => {
    const query = vi.fn(async () => [{ codigo: '6A', numero: 1, nome: 'Aluno Sintético' }]);
    const database = {
      query,
      close: vi.fn(async () => undefined),
    } as unknown as GradebookPostgresDatabaseV1;
    const { ports } = portsV1({});
    let queriedDuringDownload = false;
    const result = await processWorkbookV1(
      { ...input, expectedYear: 2026 },
      {
        ...ports,
        services: undefined,
        openDatabase: async () => database,
        download: async () => {
          await new Promise((resolve) => setTimeout(resolve, 5));
          queriedDuringDownload = query.mock.calls.length > 0;
          throw new Error('stop after the download');
        },
      },
    );
    expect(result.code).toBe('GRAPH-DOWNLOAD');
    expect(queriedDuringDownload).toBe(true);
    expect((query.mock.calls[0] as unknown as [string, unknown[]])[1]).toEqual([2026]);
    expect(database.close).toHaveBeenCalledOnce();
  });

  it('a folder without a year does not ask for it early', async () => {
    const query = vi.fn(async () => []);
    const database = {
      query,
      close: vi.fn(async () => undefined),
    } as unknown as GradebookPostgresDatabaseV1;
    const { ports } = portsV1({});
    await processWorkbookV1(input, {
      ...ports,
      services: undefined,
      openDatabase: async () => database,
      download: async () => {
        throw new Error('stop');
      },
    });
    expect(query).not.toHaveBeenCalled();
  });

  it('a Relação found in a folder source is not written (issue #1450, 9)', async () => {
    const { ports, persisted } = portsV1({ bytes: bytesOf('relation') });
    const result = await processWorkbookV1(
      { ...input, expectedYear: 2026, sourceKind: 'folder' },
      ports,
    );
    expect(result).toMatchObject({
      outcome: 'ignored',
      code: 'RELATION-OUTSIDE-SOURCE',
      workbook: 'relacao',
    });
    expect(persisted).toHaveLength(0);
  });

  it('the same Relação as a source of its own is written', async () => {
    const { ports, persisted } = portsV1({ bytes: bytesOf('relation') });
    const result = await processWorkbookV1(
      { ...input, expectedYear: 2026, sourceKind: 'file' },
      ports,
    );
    expect(result.outcome).not.toBe('ignored');
    expect(persisted).toHaveLength(1);
  });
});

describe('the owner workbook of a class/subject (BN-DEC-072)', () => {
  type Offer = { turmaCodigo: string; disciplina: string };
  const keyOf = (offer: Offer) => offerOwnerKeyV1(offer.turmaCodigo, offer.disciplina);
  /** The workbook's classes/subjects (one in this workbook), as a first read sends them. */
  async function offersOf(): Promise<Offer[]> {
    const first = portsV1({ bytes: bytesOf('teacher') });
    await processWorkbookV1(input, first.ports);
    return (first.persisted[0] as { ofertas: Offer[] }).ofertas;
  }

  it('leaves out what another workbook owns: not written, not remembered, a finding in the Auditoria', async () => {
    const ready = await prepareTeacherWorkbookV1({
      bytes: bytesOf('teacher'),
      fileName: 'SINTETICO.xlsb',
      lastModified: 0,
      xlsx,
    });
    if (ready.outcome !== 'ready' || ready.request.operation !== 'persist-notas')
      throw new Error('unexpected');
    // The same workbook with a second subject: one held by its owner, the other written.
    const [first] = ready.request.ofertas;
    const second = { ...first!, disciplina: `${first!.disciplina} II` };
    const request = { ...ready.request, ofertas: [first!, second] };
    const read = portsV1({});
    const result = await writePreparedWorkbookV1(
      {
        name: 'SINTETICO.xlsb',
        origin: 'onedrive:i',
        modifiedAt: input.modifiedAt,
        expectedYear: null,
        memory: null,
        offerOwners: { held: { [keyOf(first!)]: 'ORIGINAL.xlsb' }, take: [] },
      },
      { outcome: 'ready', request, audit: ready.audit, studentNames: [...ready.studentNames] },
      {
        database: read.database,
        services: read.ports.services,
        notifyPortal: async () => undefined,
        now: () => 0,
      },
    );
    expect(result.outcome).toBe('applied');
    expect((read.persisted[0] as { ofertas: Offer[] }).ofertas.map(keyOf)).toEqual([keyOf(second)]);
    expect(Object.keys(result.memory!.offers)).not.toContain(
      `${first!.turmaCodigo}|${first!.disciplina}`,
    );
    expect(result.offerKeys).toEqual([keyOf(first!), keyOf(second)]);
    expect(result.heldOffers).toEqual([keyOf(first!)]);
    const finding = read.audits[0]!.diagnostics.find(
      (item) => item.code === 'offer-owned-elsewhere',
    ) as { classCode?: string; subject?: string; foundValue?: string } | undefined;
    expect(finding).toMatchObject({
      classCode: first!.turmaCodigo,
      subject: first!.disciplina,
      foundValue: 'ORIGINAL.xlsb',
    });
    expect(isGradebookImportDiagnosticsAuditRequestV1(read.audits[0])).toBe(true);
  });

  it('writes a class it takes from another workbook even when unchanged', async () => {
    const offers = await offersOf();
    const first = portsV1({ bytes: bytesOf('teacher') });
    const written = await processWorkbookV1(input, first.ports);
    const [taken] = offers;
    const again = portsV1({ bytes: bytesOf('teacher') });
    const result = await processWorkbookV1(
      {
        ...input,
        memory: written.memory,
        offerOwners: { held: {}, take: [keyOf(taken!)] },
      },
      again.ports,
    );
    expect(result.outcome).toBe('applied');
    expect((again.persisted[0] as { ofertas: Offer[] }).ofertas.map(keyOf)).toEqual([
      keyOf(taken!),
    ]);
    expect(result.takenOffers).toEqual([keyOf(taken!)]);
  });

  it('a workbook held whole writes nothing, and reports every class held', async () => {
    const offers = await offersOf();
    const held = Object.fromEntries(offers.map((offer) => [keyOf(offer), 'ORIGINAL.xlsb']));
    const read = portsV1({ bytes: bytesOf('teacher') });
    const result = await processWorkbookV1(
      { ...input, offerOwners: { held, take: [] } },
      read.ports,
    );
    expect(result.outcome).toBe('no-changes');
    expect(read.calls).not.toContain('persist');
    expect(result.heldOffers).toEqual([...new Set(offers.map(keyOf))]);
  });

  it('a file out of its folder has only its findings cleared: nothing downloaded or written', async () => {
    const download = vi.fn(async () => bytesOf('teacher'));
    const cleared: string[] = [];
    const { ports, calls, database } = portsV1({ download });
    const result = await processWorkbookV1(
      { ...input, clearAudit: true },
      {
        ...ports,
        services: {
          ...ports.services!,
          clearAudit: async (_database, origin) => {
            cleared.push(origin);
          },
        },
      },
    );
    expect(result).toMatchObject({ outcome: 'no-changes', code: 'AUDIT-CLEARED', cleared: true });
    expect(cleared).toEqual(['onedrive:i']);
    expect(download).not.toHaveBeenCalled();
    expect(calls).toEqual(['open']);
    expect(database.close).toHaveBeenCalledOnce();
  });

  it('a clear that fails is tried again later', async () => {
    const { ports } = portsV1({});
    const result = await processWorkbookV1(
      { ...input, clearAudit: true },
      {
        ...ports,
        services: {
          ...ports.services!,
          clearAudit: async () => {
            throw new Error('down');
          },
        },
      },
    );
    expect(result).toMatchObject({ outcome: 'failed', code: 'DATABASE-WRITE' });
    expect(result.cleared).toBeUndefined();
  });
});
