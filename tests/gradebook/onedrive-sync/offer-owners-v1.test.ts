// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  OFFER_OWNED_ELSEWHERE_CODE_V1,
  claimSinceV1,
  offerOwnerKeyV1,
  offerOwnersOfV1,
  releaseOffersV1,
  settleOffersV1,
} from '../../../server/gradebook/onedrive-sync/offer-owners-v1';
import {
  newSyncFileV1,
  type SyncFileV1,
} from '../../../server/gradebook/onedrive-sync/sync-rules-v1';

// Cenário (BN-DEC-072): duas planilhas da mesma pasta e do mesmo ano com a mesma turma e
// disciplina. A primeira a lançar é a dona; a outra fica com essa parte retida enquanto a dona
// estiver na pasta. Antes da regra, vale a criada primeiro no OneDrive.

const MAT = offerOwnerKeyV1(' 6a ', 'Matemática ');
const POR = offerOwnerKeyV1('6A', 'PORTUGUÊS');
const NOW = Date.parse('2026-12-14T12:00:00.000Z');

/** A file of folder F, year 2026; `owns` undefined means a record from before the rule. */
function file(id: string, extra: Partial<SyncFileV1> = {}): SyncFileV1 {
  return {
    ...newSyncFileV1({
      id,
      name: `${id}.xlsb`,
      size: 10,
      modifiedAt: '2026-11-01T10:00:00.000Z',
      hash: `h-${id}`,
      deleted: false,
    }),
    sourceId: 'F',
    year: 2026,
    lastReadAt: NOW - 1000,
    lastOutcome: 'applied',
    ...extra,
  };
}
const read = (offerKeys: string[], heldOffers: string[] = [], takenOffers: string[] = []) => ({
  offerKeys,
  heldOffers,
  takenOffers,
});

describe('offerOwnerKeyV1', () => {
  it('tells classes/subjects apart as the Banco does, whatever the spaces and case', () => {
    expect(MAT).toBe('6A|MATEMÁTICA');
  });
});

describe('the first workbook to launch a class/subject owns it', () => {
  it('claims what it launched, and a copy read after it has that part held', () => {
    const original = file('original');
    const first = settleOffersV1(original, [original], read([MAT, POR]), NOW);
    expect(first.file.owns).toEqual({ [MAT]: NOW, [POR]: NOW });
    expect(first.events).toEqual([]);

    const copy = file('copia');
    const files = [first.file, copy];
    // The copy's read: Matemática and Português of the original are held, nothing to take.
    expect(offerOwnersOfV1(copy, files, NOW + 1)).toEqual({
      held: { [MAT]: 'original.xlsb', [POR]: 'original.xlsb' },
      take: [],
    });
    const settled = settleOffersV1(copy, files, read([MAT], [MAT]), NOW + 1);
    expect(settled.file.held).toEqual({ [MAT]: 'original.xlsb' });
    expect(settled.file.owns).toEqual({});
    expect(settled.file.lastCode).toBe(OFFER_OWNED_ELSEWHERE_CODE_V1);
    expect(settled.others).toEqual([]);
    expect(settled.events).toEqual([
      { kind: 'offers-held', detail: { file: 'copia.xlsb', count: 1, owners: ['original.xlsb'] } },
    ]);
    // Read again with the same hold: the Histórico is not repeated.
    expect(
      settleOffersV1(settled.file, [first.file, settled.file], read([MAT], [MAT]), NOW + 2).events,
    ).toEqual([]);
  });

  it('keeps a class for its owner even when its workbook no longer has it (D4)', () => {
    const owner = file('dona', { owns: { [MAT]: NOW - 10 } });
    const settled = settleOffersV1(owner, [owner], read([POR]), NOW);
    expect(settled.file.owns).toEqual({ [MAT]: NOW - 10, [POR]: NOW });
    const other = file('outra');
    expect(offerOwnersOfV1(other, [settled.file, other], NOW).held[MAT]).toBe('dona.xlsb');
  });

  it('takes no part across folders or years', () => {
    const owner = file('dona', { owns: { [MAT]: NOW - 10 } });
    const elsewhere = file('outra', { sourceId: 'G' });
    const otherYear = file('antiga', { year: 2025 });
    expect(offerOwnersOfV1(elsewhere, [owner, elsewhere], NOW)).toEqual({ held: {}, take: [] });
    expect(offerOwnersOfV1(otherYear, [owner, otherYear], NOW)).toEqual({ held: {}, take: [] });
  });
});

describe('before the rule: the workbook created first wins (D3), in any order', () => {
  const created = (id: string, at: string) =>
    file(id, { owns: undefined, createdAt: at, name: `${id}.xlsb` });
  const original = created('original', '2026-02-01T00:00:00.000Z');
  const copy = created('copia', '2026-09-01T00:00:00.000Z');

  it('counts a workbook from before the rule from the day it was created', () => {
    expect(claimSinceV1(original, NOW)).toBe(Date.parse('2026-02-01T00:00:00.000Z'));
    expect(claimSinceV1(file('nova'), NOW)).toBe(NOW);
  });

  it('gives the class back to the original when the copy was read first', () => {
    // The copy, read first, takes Matemática for itself.
    const copyFirst = settleOffersV1(copy, [copy, original], read([MAT]), NOW);
    expect(copyFirst.file.owns).toEqual({ [MAT]: Date.parse('2026-09-01T00:00:00.000Z') });
    const files = [copyFirst.file, original];
    // The original, read next, comes first: it takes the class (written even unchanged).
    expect(offerOwnersOfV1(original, files, NOW + 1)).toEqual({ held: {}, take: [MAT] });
    const back = settleOffersV1(original, files, read([MAT], [], [MAT]), NOW + 1);
    expect(back.file.owns).toEqual({ [MAT]: Date.parse('2026-02-01T00:00:00.000Z') });
    // The copy loses it and is read again, so it shows the class held.
    expect(back.others).toHaveLength(1);
    expect(back.others[0]).toMatchObject({ id: 'copia', owns: {}, state: 'pending', memory: null });
    // Taken knowingly: the original is not read again for it.
    expect(back.file.state).not.toBe('pending');
  });

  it('writes the original again when both were read side by side', () => {
    const copyFirst = settleOffersV1(copy, [copy, original], read([MAT]), NOW);
    // The original was read at the same time, before the copy owned anything: not a take.
    const back = settleOffersV1(original, [copyFirst.file, original], read([MAT]), NOW + 1);
    expect(back.file.owns).toEqual({ [MAT]: Date.parse('2026-02-01T00:00:00.000Z') });
    expect(back.file).toMatchObject({ state: 'pending', memory: null });
  });
});

describe('a read that wrote what another file owns, side by side with it', () => {
  it('holds it from then on and has the owner write its grades again', () => {
    const owner = file('dona', { owns: { [MAT]: NOW - 10 } });
    const late = file('outra');
    const settled = settleOffersV1(late, [owner, late], read([MAT]), NOW);
    expect(settled.file.held).toEqual({ [MAT]: 'dona.xlsb' });
    expect(settled.file.owns).toEqual({});
    expect(settled.others).toEqual([
      expect.objectContaining({ id: 'dona', state: 'pending', memory: null }),
    ]);
  });
});

describe('the owner leaves the folder', () => {
  it('owns nothing more, and the file that held its class is read again and takes it (D5)', () => {
    const owner = file('dona', { owns: { [MAT]: NOW - 10 } });
    const copy = file('copia', {
      held: { [MAT]: 'dona.xlsb' },
      memory: { audit: 'a', offers: { x: 'y' } },
    });
    const released = releaseOffersV1(owner, [owner, copy], NOW);
    expect(released.file).toMatchObject({ owns: {}, held: {} });
    // Read again with what it wrote kept: only the held class goes in now.
    expect(released.others).toEqual([
      expect.objectContaining({
        id: 'copia',
        state: 'pending',
        memory: { audit: 'a', offers: { x: 'y' } },
      }),
    ]);

    const taking = released.others[0]!;
    const without = [{ ...owner, removed: true, owns: {} }, taking];
    expect(offerOwnersOfV1(taking, without, NOW + 1)).toEqual({ held: {}, take: [] });
    const settled = settleOffersV1(taking, without, read([MAT]), NOW + 1);
    expect(settled.file.owns).toEqual({ [MAT]: NOW + 1 });
    expect(settled.file.held).toEqual({});
    expect(settled.events).toEqual([
      {
        kind: 'offers-taken',
        detail: { file: 'copia.xlsb', offers: ['6A · MATEMÁTICA'], count: 1, from: ['dona.xlsb'] },
      },
    ]);
  });

  it('reads nothing again when it owned nothing', () => {
    const copy = file('copia', { held: { [MAT]: 'outra.xlsb' } });
    expect(releaseOffersV1(file('vazia'), [copy], NOW).others).toEqual([]);
  });

  it('lets a read that held a class of an owner gone meanwhile take it at the next read', () => {
    const copy = file('copia');
    const settled = settleOffersV1(copy, [copy], read([MAT], [MAT]), NOW);
    expect(settled.file.held).toEqual({});
    expect(settled.file.state).toBe('pending');
  });
});
