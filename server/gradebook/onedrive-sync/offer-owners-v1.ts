import {
  readAgainKeepingMemoryV1,
  rereadFileV1,
  type ReadResultV1,
  type SyncFileV1,
} from './sync-rules-v1';

/*
 * The owner workbook of each class/subject (BN-DEC-072). Two workbooks of one folder and year with
 * the same class and subject would write the same grades in the Banco, the last one read winning.
 * Here the first workbook to launch a class/subject owns it; another one of the same folder and
 * year has that part held (not written, a finding in the Auditoria) for as long as the owner is in
 * the folder. A workbook from before the rule counts from the day it was created in OneDrive, so on
 * the first day the original wins over a copy whatever order they are read in. Pure functions: the
 * coordinator stores the files and applies what these return.
 */

/** A class/subject of a workbook, as the Banco tells them apart. */
export function offerOwnerKeyV1(classCode: string, subject: string): string {
  return `${classCode.trim().toUpperCase()}|${subject.trim().toUpperCase()}`;
}

/** "6A|MATEMÁTICA" as "6A · MATEMÁTICA", for the Histórico. */
export function offerLabelV1(key: string): string {
  const [classCode = '', subject = ''] = key.split('|');
  return subject ? `${classCode} · ${subject}` : classCode;
}

/** The folder and year a file is read for; a file without them takes part in no owner rule. */
function scopeOfV1(file: SyncFileV1): string | null {
  return file.sourceId !== undefined && file.year !== undefined
    ? `${file.sourceId}|${file.year}`
    : null;
}

/**
 * Since when this file would own what it launches now: the day it was created, for a file from
 * before the rule (D3); this moment for any other (D1, the first to launch).
 */
export function claimSinceV1(file: SyncFileV1, now: number): number {
  if (file.owns === undefined) {
    const created = Date.parse(file.createdAt ?? '');
    if (Number.isFinite(created)) return created;
  }
  return now;
}

/** Whether an owner since `since` (file `id`) comes before one since `other` (file `otherId`). */
const beforeV1 = (since: number, id: string, other: number, otherId: string) =>
  since < other || (since === other && id < otherId);

/** The other live files of the same folder and year. */
function rivalsOfV1(file: SyncFileV1, files: readonly SyncFileV1[]): SyncFileV1[] {
  const scope = scopeOfV1(file);
  if (scope === null) return [];
  return files.filter(
    (other) => other.id !== file.id && !other.removed && scopeOfV1(other) === scope,
  );
}

/** The owner that comes first of a key among `rivals`, if any owns it. */
function firstOwnerV1(rivals: readonly SyncFileV1[], key: string) {
  let first: { file: SyncFileV1; since: number } | null = null;
  for (const rival of rivals) {
    const since = rival.owns?.[key];
    if (since === undefined) continue;
    if (!first || beforeV1(since, rival.id, first.since, first.file.id))
      first = { file: rival, since };
  }
  return first;
}

export type OfferOwnersV1 = {
  /** Owned by another file that comes first: not written; key → that file's name. */
  readonly held: Readonly<Record<string, string>>;
  /** Owned by another file this one comes before: written even if unchanged, it takes them. */
  readonly take: readonly string[];
};

/** What a read of `file` must hold and take, from what the files of its folder and year own. */
export function offerOwnersOfV1(
  file: SyncFileV1,
  files: readonly SyncFileV1[],
  now: number,
): OfferOwnersV1 {
  const rivals = rivalsOfV1(file, files);
  const keys = new Set(rivals.flatMap((rival) => Object.keys(rival.owns ?? {})));
  const held: Record<string, string> = {};
  const take: string[] = [];
  for (const key of keys) {
    const owner = firstOwnerV1(rivals, key)!;
    const mine = file.owns?.[key] ?? claimSinceV1(file, now);
    if (beforeV1(owner.since, owner.file.id, mine, file.id)) held[key] = owner.file.name;
    else take.push(key);
  }
  return { held, take };
}

export type OfferEventV1 = { readonly kind: string; readonly detail: Record<string, unknown> };
export type OfferSettlementV1 = {
  readonly file: SyncFileV1;
  /** Other files changed by it: classes taken from them, or read again. */
  readonly others: readonly SyncFileV1[];
  readonly events: readonly OfferEventV1[];
};
const LISTED_IN_EVENT_V1 = 5;
export const OFFER_OWNED_ELSEWHERE_CODE_V1 = 'OFFER-OWNED-ELSEWHERE';

/** What one read settles, key by key (see settleOffersV1). */
type SettlingV1 = {
  readonly fileId: string;
  readonly rivals: readonly SyncFileV1[];
  readonly since: number;
  readonly heldNow: ReadonlySet<string>;
  readonly taken: ReadonlySet<string>;
  readonly owns: Record<string, number>;
  readonly held: Record<string, string>;
  /** Rival id → the keys it loses to this file. */
  readonly lost: Map<string, Set<string>>;
  /** Owners whose class this file wrote side by side with them: they write it again. */
  readonly rewriteOwners: Set<string>;
  rewriteSelf: boolean;
  claimNext: boolean;
};

function settleKeyV1(state: SettlingV1, key: string): void {
  const owner = firstOwnerV1(state.rivals, key);
  if (state.heldNow.has(key)) {
    if (owner) state.held[key] = owner.file.name;
    else state.claimNext = true; // its owner left meanwhile: taken at the next read
    return;
  }
  const mine = state.owns[key] ?? state.since;
  if (owner && !beforeV1(mine, state.fileId, owner.since, owner.file.id)) {
    // Written side by side with its owner: held from now on, and the owner writes it again.
    state.held[key] = owner.file.name;
    state.rewriteOwners.add(owner.file.id);
    return;
  }
  state.owns[key] = mine;
  for (const rival of state.rivals.filter((other) => other.owns?.[key] !== undefined)) {
    state.lost.set(rival.id, (state.lost.get(rival.id) ?? new Set()).add(key));
    // Not known as its at the start of this read: written again, after the rival's grades.
    if (!state.taken.has(key)) state.rewriteSelf = true;
  }
}

/** The Histórico of a settled read: what it took over (D5) and what it now holds (D7). */
function offerEventsV1(
  file: SyncFileV1,
  owns: Readonly<Record<string, number>>,
  held: Readonly<Record<string, string>>,
): OfferEventV1[] {
  const before = file.held ?? {};
  const events: OfferEventV1[] = [];
  const takenOver = Object.keys(before).filter((key) => owns[key] !== undefined);
  if (takenOver.length)
    events.push({
      kind: 'offers-taken',
      detail: {
        file: file.name,
        offers: takenOver.slice(0, LISTED_IN_EVENT_V1).map(offerLabelV1),
        count: takenOver.length,
        from: [...new Set(takenOver.map((key) => before[key]))],
      },
    });
  const heldKeys = Object.keys(held);
  if (heldKeys.some((key) => before[key] === undefined))
    events.push({
      kind: 'offers-held',
      detail: {
        file: file.name,
        count: heldKeys.length,
        owners: [...new Set(Object.values(held))],
      },
    });
  return events;
}

/**
 * After a read that went through (applied or nothing new): the classes/subjects it launched become
 * its own unless another file comes first (a read side by side with it); what it held is noted
 * with its owner. A file that loses a class to this one is read again (it shows the class held), and
 * so is the owner of a class this one wrote by mistake (its grades go back). An owner keeps what it
 * owns even when its workbook no longer has it (D4).
 */
export function settleOffersV1(
  file: SyncFileV1,
  files: readonly SyncFileV1[],
  read: Pick<ReadResultV1, 'offerKeys' | 'heldOffers' | 'takenOffers'>,
  now: number,
): OfferSettlementV1 {
  const state: SettlingV1 = {
    fileId: file.id,
    rivals: rivalsOfV1(file, files),
    since: claimSinceV1(file, now),
    heldNow: new Set(read.heldOffers ?? []),
    taken: new Set(read.takenOffers ?? []),
    owns: { ...file.owns },
    held: {},
    lost: new Map(),
    rewriteOwners: new Set(),
    rewriteSelf: false,
    claimNext: false,
  };
  for (const key of new Set(read.offerKeys ?? [])) settleKeyV1(state, key);
  const others = state.rivals
    .filter((rival) => state.lost.has(rival.id) || state.rewriteOwners.has(rival.id))
    .map((rival) => {
      const keys = state.lost.get(rival.id);
      const remaining = Object.fromEntries(
        Object.entries(rival.owns ?? {}).filter(([key]) => !keys?.has(key)),
      );
      return rereadFileV1({ ...rival, owns: remaining }, now);
    });
  const holds = Object.keys(state.held).length > 0;
  let settled: SyncFileV1 = {
    ...file,
    owns: state.owns,
    held: state.held,
    ...(holds && file.lastCode === null ? { lastCode: OFFER_OWNED_ELSEWHERE_CODE_V1 } : {}),
  };
  if (state.rewriteSelf) settled = rereadFileV1(settled, now);
  else if (state.claimNext) settled = readAgainKeepingMemoryV1(settled, now);
  return { file: settled, others, events: offerEventsV1(file, state.owns, state.held) };
}

/**
 * A file leaves its folder (removed, or seen through another folder or year): it owns nothing any
 * more, and the files of its folder and year that held its classes are read again and take them.
 */
export function releaseOffersV1(
  file: SyncFileV1,
  files: readonly SyncFileV1[],
  now: number,
): { readonly file: SyncFileV1; readonly others: readonly SyncFileV1[] } {
  const owned = new Set(Object.keys(file.owns ?? {}));
  const others = owned.size
    ? rivalsOfV1(file, files)
        .filter((other) => Object.keys(other.held ?? {}).some((key) => owned.has(key)))
        .map((other) => readAgainKeepingMemoryV1(other, now))
    : [];
  return { file: { ...file, owns: {}, held: {} }, others };
}
