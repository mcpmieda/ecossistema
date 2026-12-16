import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import { AWAITING_COUNCIL_V2 } from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import type { StudentRecordsRosterV1 } from '../../../../shared/gradebook-contracts/records/student-records-v1';
import { readTogetherV1 } from '../../../shared/live-data/kept-reads-v1';
import {
  ROSTERS_TOGETHER_V1,
  keptRosterV1,
  olderV1,
  readGradesStampV1,
  readRosterV1,
  recordsChangesV1,
  trustedV1,
} from '../records/student-records-read-v1';

/*
 * How the year ended, counted: every student of the classes asked for, by the situation the Ficha
 * and the Boletim give them (the Conselho's decision, else the year's result, else the
 * enrolment), read the same way they read it. Used by the year's summary in the Desempenho (a
 * class or the whole school) and at the end of the Conselho.
 */

export type YearGroupIdV1 = 'approved' | 'failed' | 'open' | 'other';
type YearItemV1 = {
  readonly label: string;
  readonly matches: (situation: string) => boolean;
  /** Shown with none too; the others only once some student has them. */
  readonly always: boolean;
};
type YearGroupV1 = {
  readonly id: YearGroupIdV1;
  readonly title: string;
  readonly items: readonly YearItemV1[];
};

const isV1 =
  (...names: readonly string[]) =>
  (situation: string) =>
    names.includes(situation);

/** The groups and their situations, in the order they are read. */
const YEAR_GROUPS_V1: readonly YearGroupV1[] = [
  {
    id: 'approved',
    title: 'Aprovados',
    items: [
      { label: 'Direto', matches: isV1('APROVADO DIRETO'), always: true },
      { label: 'Pela recuperação', matches: isV1('APROVADO PELA RECUPERAÇÃO'), always: true },
      { label: 'Pelo Conselho', matches: isV1('APROVADO PELO CONSELHO'), always: true },
      // A special student passes without the grades deciding it ('APROVADO' alone, status 1).
      { label: 'Aluno especial', matches: isV1('APROVADO'), always: false },
    ],
  },
  {
    id: 'failed',
    title: 'Reprovados',
    items: [
      { label: 'Após a recuperação', matches: isV1('REPROVADO APÓS RECUPERAÇÃO'), always: true },
      { label: 'Pelo Conselho', matches: isV1('REPROVADO PELO CONSELHO'), always: true },
      {
        label: 'Pelo Conselho anterior',
        matches: isV1('REPROVADO PELO CONSELHO ANTERIOR'),
        always: false,
      },
      { label: 'Pelo regimento', matches: isV1('REPROVADO PELO REGIMENTO'), always: true },
      { label: 'Por falta', matches: isV1('REPROVADO POR FALTA'), always: true },
      {
        label: 'Por não comparecimento',
        matches: isV1('REPROVADO POR NÃO COMPARECIMENTO'),
        always: false,
      },
    ],
  },
  {
    id: 'open',
    title: 'Em aberto',
    items: [
      { label: 'Em recuperação', matches: isV1('EM RECUPERAÇÃO'), always: true },
      { label: 'Aguardando Conselho', matches: isV1(AWAITING_COUNCIL_V2), always: true },
      { label: 'Em curso', matches: isV1('EM CURSO'), always: true },
    ],
  },
  {
    id: 'other',
    title: 'Outras situações',
    items: [
      { label: 'Transferidos', matches: isV1('TRANSFERIDO'), always: true },
      { label: 'Desistentes', matches: isV1('DESISTENTE'), always: true },
      { label: 'Assistidos', matches: isV1('ASSISTIDO'), always: false },
      {
        label: 'Remanejados',
        matches: (situation) => situation.startsWith('ESTAVA NO'),
        always: false,
      },
      { label: 'Falecidos', matches: isV1('FALECIDO'), always: false },
      // Whatever none of the above names: still counted, never lost.
      { label: 'Outras', matches: () => true, always: false },
    ],
  },
];

export type YearCountsV1 = {
  readonly total: number;
  readonly approved: number;
  readonly failed: number;
  /** The approval's base: the students whose year ends approved or failed, the open ones
   * included; those who left, the assisted and the like are out of it. */
  readonly counted: number;
  readonly groups: readonly {
    readonly id: YearGroupIdV1;
    readonly title: string;
    readonly total: number;
    readonly items: readonly { readonly label: string; readonly count: number }[];
  }[];
};

/** Each student in the first situation of the list that names theirs. */
export function countYearV1(situations: readonly string[]): YearCountsV1 {
  const counts = YEAR_GROUPS_V1.map((group) => group.items.map(() => 0));
  for (const situation of situations) {
    for (const [groupIndex, group] of YEAR_GROUPS_V1.entries()) {
      const itemIndex = group.items.findIndex((item) => item.matches(situation));
      if (itemIndex >= 0) {
        counts[groupIndex]![itemIndex]! += 1;
        break;
      }
    }
  }
  const groups = YEAR_GROUPS_V1.map((group, groupIndex) => {
    const items = group.items
      .map((item, itemIndex) => ({ item, count: counts[groupIndex]![itemIndex]! }))
      .filter(({ item, count }) => item.always || count > 0)
      .map(({ item, count }) => ({ label: item.label, count }));
    return {
      id: group.id,
      title: group.title,
      total: counts[groupIndex]!.reduce((sum, count) => sum + count, 0),
      items,
    };
  });
  const totalOf = (id: YearGroupIdV1) => groups.find((group) => group.id === id)?.total ?? 0;
  return {
    total: situations.length,
    approved: totalOf('approved'),
    failed: totalOf('failed'),
    counted: situations.length - totalOf('other'),
    groups,
  };
}

type KeptV1 = { readonly stamp: string; readonly situations: readonly string[] };
/** The situations of a roster, made once for each reading: the same reading, the same list. */
const SITUATIONS_V1 = new WeakMap<StudentRecordsRosterV1, KeptV1>();
function keptOfV1(roster: StudentRecordsRosterV1 | undefined): KeptV1 | undefined {
  if (!roster) return undefined;
  let kept = SITUATIONS_V1.get(roster);
  if (!kept) {
    kept = { stamp: roster.stamp, situations: roster.students.map((item) => item.situation) };
    SITUATIONS_V1.set(roster, kept);
  }
  return kept;
}
/** What the page's memory keeps of a class (the rosters the Ficha and the Boletim list too): a
 * class asked for again shows what it had at once, checked against the stamp. */
const keptV1 = (year: number, classId: number) => keptOfV1(keptRosterV1(year, classId));
/** Whether what is kept of a class was read after the last change this browser made to the Banco;
 * what was not stays on screen and is read again at the next check. */
const trustedClassV1 = (year: number, classId: number) => trustedV1(keptRosterV1(year, classId));
/** The count of changes no reading matches: the next check reads every class again. */
const UNTRUSTED_V1 = -1;

/** One class's situations; `again` asks for a reading of its own, from now. */
const readClassV1 = (year: number, classId: number, again = false): Promise<KeptV1 | null> =>
  readRosterV1(year, classId, again).then(
    (read) => (read.state === 'roster' ? (keptOfV1(read) ?? null) : null),
    () => null,
  );

/**
 * The classes not read yet, read quietly a few at a time (the whole school while one class's year
 * is open), so that asking for them shows their numbers at once. Returns what stops it.
 */
export function prefetchYearSituationsV1(year: number, classIds: readonly number[]): () => void {
  let stopped = false;
  void readTogetherV1(
    classIds.filter((id) => !trustedClassV1(year, id)),
    ROSTERS_TOGETHER_V1,
    (classId) => readClassV1(year, classId),
    () => stopped,
  );
  return () => {
    stopped = true;
  };
}

type ReadingV1 = {
  readonly scope: string;
  readonly read: ReadonlyMap<number, readonly string[]>;
  readonly waiting: number;
  readonly failed: number;
};

/** The year, the classes and whether only a reading from now counts, from a scope's key. */
function scopePartsV1(scope: string) {
  const [yearText = '', idsText = '', freshText = ''] = scope.split('|');
  return {
    year: yearText ? Number(yearText) : null,
    ids: idsText ? idsText.split(',').map(Number) : [],
    fresh: freshText !== '',
  };
}
/** Before the first reading of a scope starts: its classes not read before are on their way. */
const waitingBeforeV1 = (
  active: boolean,
  year: number | null,
  classIds: readonly number[],
  fresh: boolean,
) => (active && year !== null ? classIds.filter((id) => fresh || !keptV1(year, id)).length : 0);

/**
 * The situations of every student of the classes given, as they are read (a few classes at a time).
 * What another scope showed stays on screen until something of the new one arrives; a class read
 * before shows its last reading at once, and only the others are on their way, unless `fresh` asks
 * for nothing older than now (the end of a Conselho). When the data changes the classes are read
 * again, with nothing on screen saying so; what was shown from before is checked at once.
 */
export function useYearSituationsV1(
  year: number | null,
  classIds: readonly number[],
  { active, fresh = false }: { readonly active: boolean; readonly fresh?: boolean },
) {
  const scope = `${year ?? ''}|${classIds.join(',')}|${fresh ? 'fresh' : ''}`;
  const [reading, setReading] = useState<ReadingV1>({
    scope: '',
    read: new Map(),
    waiting: 0,
    failed: 0,
  });
  const [attempt, setAttempt] = useState(0);
  // The stamp of the oldest reading on screen: the data has not changed while a new one matches it
  // and this browser changed nothing since the readings (`seenChanges`).
  const seen = useRef<string | null>(null);
  const seenChanges = useRef(recordsChangesV1());
  // The scope on screen, for a silent reading to drop what arrives after another was chosen.
  const scopeRef = useRef(scope);
  useEffect(() => {
    scopeRef.current = scope;
  }, [scope]);

  // The classes of the scope, the same list while the scope is the same whatever array came.
  const ids = useMemo(() => scopePartsV1(scope).ids, [scope]);

  // The data changed (or the person came back): every class read again, one at a time, the
  // numbers changing in place.
  const refresh = useCallback(async () => {
    const at = scopeRef.current;
    const { year: readYear, ids: classes } = scopePartsV1(at);
    if (readYear === null || !classes.length) return true;
    // Read again only what changed: the same stamp as the readings on screen reads nothing (the
    // gradebook's, the rosters': a day of diaries arriving changes nothing here).
    const changes = recordsChangesV1();
    const stamp = await readGradesStampV1(readYear);
    if (
      stamp !== null &&
      stamp !== '0' &&
      stamp === seen.current &&
      changes === seenChanges.current
    )
      return true;
    let complete = true;
    for (const classId of classes) {
      const kept = await readClassV1(readYear, classId, true);
      if (scopeRef.current !== at) return true;
      if (!kept) {
        complete = false;
        continue;
      }
      setReading((current) =>
        current.scope === at
          ? { ...current, read: new Map(current.read).set(classId, kept.situations) }
          : current,
      );
    }
    if (complete && stamp !== null && scopeRef.current === at) {
      seen.current = stamp;
      seenChanges.current = changes;
    }
    return complete;
  }, []);

  useEffect(() => {
    const { year: readYear, ids: classes, fresh: onlyNow } = scopePartsV1(scope);
    if (!active || readYear === null || !classes.length) return;
    let stopped = false;
    const seeded = new Map<number, readonly string[]>();
    let oldest: string | null = null;
    if (!onlyNow)
      for (const id of classes) {
        const kept = keptV1(readYear, id);
        if (!kept) continue;
        seeded.set(id, kept.situations);
        oldest = olderV1(oldest, kept.stamp);
      }
    const queue = classes.filter((id) => !seeded.has(id));
    setReading({ scope, read: seeded, waiting: queue.length, failed: 0 });
    seen.current = oldest;
    seenChanges.current = [...seeded.keys()].every((id) => trustedClassV1(readYear, id))
      ? recordsChangesV1()
      : UNTRUSTED_V1;
    const next = async (): Promise<void> => {
      const classId = queue.shift();
      if (classId === undefined) return;
      const kept = await readClassV1(readYear, classId, onlyNow);
      if (stopped) return;
      if (kept) seen.current = olderV1(seen.current, kept.stamp);
      // A reading on its way since before a change this browser made is not of now.
      if (kept && !trustedClassV1(readYear, classId)) seenChanges.current = UNTRUSTED_V1;
      setReading((current) =>
        current.scope === scope
          ? {
              ...current,
              read: kept ? new Map(current.read).set(classId, kept.situations) : current.read,
              waiting: current.waiting - 1,
              failed: current.failed + (kept ? 0 : 1),
            }
          : current,
      );
      return next();
    };
    const readers = Array.from({ length: Math.min(ROSTERS_TOGETHER_V1, queue.length) }, () =>
      next(),
    );
    // What was shown from before is checked once the rest is read: read again if the data changed.
    if (seeded.size)
      void Promise.all(readers).then(() => {
        if (!stopped) void refresh();
      });
    return () => {
      stopped = true;
    };
  }, [scope, active, attempt, refresh]);

  const current = reading.scope === scope ? reading : null;
  useLiveRefreshV1(refresh, {
    active,
    enabled: ids.length > 0,
    canRefresh: () => current !== null && current.waiting === 0,
  });

  const fromScope = useMemo(() => {
    if (!current || current.read.size === 0) return null;
    return ids.flatMap((id) => current.read.get(id) ?? []);
  }, [current, ids]);
  // The last complete reading, held on screen while another scope has nothing read yet; a scope
  // that ended with nothing read (it failed) shows none, never another scope's numbers.
  const [held, setHeld] = useState<readonly string[] | null>(null);
  const complete = current !== null && current.waiting === 0 && current.failed === 0;
  if (complete && fromScope && held !== fromScope) setHeld(fromScope);
  const settled = current !== null && current.waiting === 0;
  const situations = fromScope ?? (settled ? null : held);
  const counts = useMemo(() => (situations ? countYearV1(situations) : null), [situations]);
  return {
    /** Null until the first class of any scope is read. */
    counts,
    /** Classes of the scope read, and how many it has. */
    classesRead: current ? ids.filter((id) => current.read.has(id)).length : 0,
    classesTotal: ids.length,
    /** Classes still on their way (a first reading, not a silent one). */
    waiting: current ? current.waiting : waitingBeforeV1(active, year, ids, fresh),
    /** Classes that could not be read. */
    failed: current ? current.failed : 0,
    retry: () => setAttempt((count) => count + 1),
  };
}
