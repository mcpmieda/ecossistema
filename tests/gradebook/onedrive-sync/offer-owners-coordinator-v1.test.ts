// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { offerOwnerKeyV1 } from '../../../server/gradebook/onedrive-sync/offer-owners-v1';
import type { ProcessWorkbookInputV1 } from '../../../server/gradebook/onedrive-sync/process-workbook-v1';
import {
  newSyncFileV1,
  type ReadResultV1,
  type SyncFileV1,
} from '../../../server/gradebook/onedrive-sync/sync-rules-v1';

// Cenário de ponta a ponta no coordenador (BN-DEC-072): a cópia de uma planilha na mesma pasta
// tem a turma retida e o aviso; apagada a original, a cópia assume e a original tem os achados da
// Auditoria limpos. O armazenamento é um SQLite de mentira que guarda de verdade.

vi.mock('cloudflare:workers', () => {
  class Base {
    constructor(
      protected ctx: unknown,
      protected env: unknown,
    ) {}
  }
  return { WorkerEntrypoint: Base, DurableObject: Base };
});
const { NotasSyncCoordinatorV1 } =
  await import('../../../server/gradebook/onedrive-sync/sync-coordinator-v1');

const MAT = offerOwnerKeyV1('6A', 'MATEMÁTICA');
const NOW = Date.parse('2026-12-14T12:00:00.000Z');

/** The coordinator's tables, kept in memory: files, meta and the Histórico. */
function memoryStorageV1() {
  const files = new Map<string, string>();
  const meta = new Map<string, string>();
  const events: Array<{ kind: string; detail: Record<string, unknown> }> = [];
  const rows = (list: unknown[]) => ({ toArray: () => list });
  const exec = (query: string, ...args: unknown[]) => {
    const sql = query.replace(/\s+/gu, ' ').trim();
    const [first, second] = args as [string, string];
    if (sql.startsWith('CREATE')) return rows([]);
    if (sql === 'SELECT data FROM files')
      return rows([...files.values()].map((data) => ({ data })));
    if (sql === 'SELECT data FROM files WHERE id = ?') {
      const data = files.get(first);
      return rows(data ? [{ data }] : []);
    }
    if (sql.startsWith('INSERT INTO files')) return rows([files.set(first, second)]);
    if (sql.startsWith('SELECT value FROM meta')) {
      const value = meta.get(first);
      return rows(value ? [{ value }] : []);
    }
    if (sql.startsWith('INSERT INTO meta')) return rows([meta.set(first, second)]);
    if (sql.startsWith('INSERT INTO events')) {
      events.push({ kind: args[1] as string, detail: JSON.parse(args[3] as string) });
      return rows([]);
    }
    if (
      sql.startsWith('DELETE FROM events') ||
      sql.startsWith('SELECT data FROM links') ||
      sql.startsWith('SELECT at, kind, actor, detail FROM events')
    )
      return rows([]);
    throw new Error(`query not expected here: ${sql}`);
  };
  const file = (id: string) => JSON.parse(files.get(id)!) as SyncFileV1;
  return { exec, files, meta, events, file };
}

function harnessV1() {
  const storage = memoryStorageV1();
  const asked: ProcessWorkbookInputV1[] = [];
  let answer: (input: ProcessWorkbookInputV1) => Partial<ReadResultV1> = () => ({});
  const env = {
    SELF: {
      fetch: vi.fn(async (_url: string, init: RequestInit) => {
        const input = JSON.parse(String(init.body)) as ProcessWorkbookInputV1;
        asked.push(input);
        return Response.json({
          outcome: 'no-changes',
          code: null,
          readHash: input.hash,
          readMs: 1,
          savedToWrittenMs: null,
          ...answer(input),
        } satisfies ReadResultV1);
      }),
    },
  };
  const coordinator = new NotasSyncCoordinatorV1(
    { storage: { sql: { exec: storage.exec } } } as unknown as DurableObjectState,
    env as unknown as ConstructorParameters<typeof NotasSyncCoordinatorV1>[1],
  ) as unknown as Record<string, (...args: unknown[]) => unknown> & {
    inflight: Set<Promise<void>>;
  };
  storage.meta.set('driveId', JSON.stringify('d'));
  storage.meta.set('settings', JSON.stringify({ enabled: true, paused: false }));
  storage.meta.set(
    'sources',
    JSON.stringify({
      F: { itemId: 'F', kind: 'folder', path: '/Notas', year: 2026, setBy: 'x', setAt: 0 },
    }),
  );
  const save = (file: SyncFileV1) => storage.files.set(file.id, JSON.stringify(file));
  const run = async (now: number) => {
    coordinator.startReads!(now);
    await Promise.all([...coordinator.inflight]);
  };
  return {
    storage,
    asked,
    save,
    run,
    coordinator,
    answer: (next: typeof answer) => {
      answer = next;
    },
  };
}

function workbook(id: string, extra: Partial<SyncFileV1> = {}): SyncFileV1 {
  return {
    ...newSyncFileV1({
      id,
      name: `${id}.xlsb`,
      size: 10,
      modifiedAt: '2026-12-01T10:00:00.000Z',
      hash: `h-${id}`,
      deleted: false,
    }),
    sourceId: 'F',
    year: 2026,
    workbook: 'notas',
    ...extra,
  };
}

describe('a copy in the same folder, then the original deleted', () => {
  it('holds the copy, warns, and hands the class over when the original leaves', async () => {
    const harness = harnessV1();
    harness.save(workbook('original', { owns: { [MAT]: NOW - 60_000 }, lastReadAt: NOW - 60_000 }));
    harness.save(workbook('copia', { state: 'pending', dueAt: NOW }));
    harness.answer((input) =>
      input.itemId === 'copia' ? { offerKeys: [MAT], heldOffers: [MAT], takenOffers: [] } : {},
    );
    await harness.run(NOW);
    // The copy's read was told what the original owns.
    expect(harness.asked.map((input) => [input.itemId, input.offerOwners])).toEqual([
      ['copia', { held: { [MAT]: 'original.xlsb' }, take: [] }],
    ]);
    expect(harness.storage.file('copia')).toMatchObject({
      held: { [MAT]: 'original.xlsb' },
      lastCode: 'OFFER-OWNED-ELSEWHERE',
      state: 'idle',
    });
    expect(harness.storage.events).toContainEqual({
      kind: 'offers-held',
      detail: { file: 'copia.xlsb', count: 1, owners: ['original.xlsb'] },
    });
    const status = harness.coordinator.status!() as {
      files: Array<{ id: string; heldOffers?: number }>;
    };
    expect(status.files.find((file) => file.id === 'copia')?.heldOffers).toBe(1);

    // The original is no longer listed in its folder: it owns nothing, its findings are to clear,
    // and the copy is read again to take the class.
    const original = harness.storage.file('original');
    harness.coordinator.reconcileFile!(original, false, NOW + 1000, false);
    expect(harness.storage.file('original')).toMatchObject({
      removed: true,
      owns: {},
      auditClear: true,
    });
    expect(harness.storage.file('copia')).toMatchObject({ state: 'pending' });

    harness.asked.length = 0;
    harness.answer((input) =>
      input.clearAudit
        ? { code: 'AUDIT-CLEARED', readHash: null, cleared: true }
        : { offerKeys: [MAT], heldOffers: [], takenOffers: [] },
    );
    await harness.run(NOW + 2000);
    const byId = Object.fromEntries(harness.asked.map((input) => [input.itemId, input]));
    expect(byId.original).toMatchObject({ clearAudit: true });
    expect(byId.original?.offerOwners).toBeUndefined();
    expect(byId.copia).toMatchObject({ offerOwners: { held: {}, take: [] } });
    expect(harness.storage.file('original')).toMatchObject({ auditClear: false, removed: true });
    // The copy owns it from the moment it took it (the coordinator's clock).
    expect(harness.storage.file('copia')).toMatchObject({
      owns: { [MAT]: expect.any(Number) },
      held: {},
    });
    expect(harness.storage.events).toContainEqual({
      kind: 'offers-taken',
      detail: {
        file: 'copia.xlsb',
        offers: ['6A · MATEMÁTICA'],
        count: 1,
        from: ['original.xlsb'],
      },
    });
  });

  it('reads every workbook once after the rule came, keeping what was written', () => {
    const harness = harnessV1();
    const memory = { audit: 'a', offers: { x: 'y' } };
    harness.save(workbook('lida', { owns: undefined, lastReadAt: NOW - 1, memory }));
    harness.save(workbook('nunca-lida', { owns: undefined }));
    harness.save(workbook('relacao', { workbook: 'relacao', lastReadAt: NOW - 1 }));
    harness.coordinator.seedOfferOwners!(NOW);
    expect(harness.storage.file('lida')).toMatchObject({ state: 'pending', memory });
    expect(harness.storage.file('nunca-lida').state).toBe('idle');
    expect(harness.storage.file('relacao').state).toBe('idle');
    expect(harness.storage.events).toContainEqual({
      kind: 'offer-owners-seeded',
      detail: { files: 1 },
    });
    // Once only.
    harness.save(workbook('lida', { owns: undefined, lastReadAt: NOW - 1, memory }));
    harness.coordinator.seedOfferOwners!(NOW + 1);
    expect(harness.storage.file('lida').state).toBe('idle');
  });
});
