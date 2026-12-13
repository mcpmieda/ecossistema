import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import {
  olderV1,
  requestStampV1,
  requestStudentRecordsV1,
} from '../records/use-student-records-v1';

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
      { label: 'Situação especial', matches: isV1('APROVADO'), always: false },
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
    groups,
  };
}

/** The situations of each class read, kept while the page is open: a class asked for again shows
 * what it had at once while it is read again. */
const READ_V1 = new Map<string, readonly string[]>();
/** Classes read at the same time, as the Boletim e ficha reads every class. */
const TOGETHER_V1 = 3;

type ReadingV1 = {
  readonly scope: string;
  readonly read: ReadonlyMap<number, readonly string[]>;
  readonly waiting: number;
  readonly failed: number;
};

const situationsOfV1 = (students: readonly { readonly situation: string }[]) =>
  students.map((student) => student.situation);
/** The year, the classes and whether only a reading from now counts, from a scope's key. */
function scopePartsV1(scope: string) {
  const [yearText = '', idsText = '', freshText = ''] = scope.split('|');
  return {
    year: yearText ? Number(yearText) : null,
    ids: idsText ? idsText.split(',').map(Number) : [],
    fresh: freshText !== '',
  };
}
/** Before the first reading of a scope starts: all its classes are on their way, if it is read. */
const waitingBeforeV1 = (active: boolean, year: number | null, classIds: readonly number[]) =>
  active && year !== null ? classIds.length : 0;

/**
 * The situations of every student of the classes given, as they are read (three classes at a time).
 * What another scope showed stays on screen until something of the new one arrives; a class read
 * before shows its last reading at once, unless `fresh` asks for nothing older than now (the end
 * of a Conselho). When the data changes the classes are read again, with nothing on screen saying
 * so.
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
  // The stamp of the oldest reading on screen: the data has not changed while a new one matches it.
  const seen = useRef<string | null>(null);
  // The scope on screen, for a silent reading to drop what arrives after another was chosen.
  const scopeRef = useRef(scope);
  useEffect(() => {
    scopeRef.current = scope;
  }, [scope]);

  // The classes of the scope, the same list while the scope is the same whatever array came.
  const ids = useMemo(() => scopePartsV1(scope).ids, [scope]);

  useEffect(() => {
    const { year: readYear, ids: classes, fresh: onlyNow } = scopePartsV1(scope);
    if (!active || readYear === null || !classes.length) return;
    const controller = new AbortController();
    const seeded = new Map<number, readonly string[]>();
    if (!onlyNow)
      for (const id of classes) {
        const kept = READ_V1.get(`${readYear}:${id}`);
        if (kept) seeded.set(id, kept);
      }
    setReading({ scope, read: seeded, waiting: classes.length, failed: 0 });
    seen.current = null;
    const queue = [...classes];
    const next = async (): Promise<void> => {
      const classId = queue.shift();
      if (classId === undefined) return;
      const response = await requestStudentRecordsV1(readYear, classId, controller.signal).catch(
        () => null,
      );
      if (controller.signal.aborted) return;
      if (response?.state === 'ready') {
        const situations = situationsOfV1(response.students);
        READ_V1.set(`${readYear}:${classId}`, situations);
        seen.current = olderV1(seen.current, response.stamp);
        setReading((current) =>
          current.scope === scope
            ? {
                ...current,
                read: new Map(current.read).set(classId, situations),
                waiting: current.waiting - 1,
              }
            : current,
        );
      } else
        setReading((current) =>
          current.scope === scope
            ? { ...current, waiting: current.waiting - 1, failed: current.failed + 1 }
            : current,
        );
      return next();
    };
    for (let index = 0; index < TOGETHER_V1; index++) void next();
    return () => controller.abort();
  }, [scope, active, attempt]);

  // The data changed (or the person came back): every class read again, one at a time, the
  // numbers changing in place.
  const refresh = useCallback(async () => {
    const at = scopeRef.current;
    const { year: readYear, ids: classes } = scopePartsV1(at);
    if (readYear === null || !classes.length) return true;
    // Read again only what changed: the same stamp as the readings on screen reads nothing.
    const stamp = await requestStampV1(readYear);
    if (stamp !== null && stamp !== '0' && stamp === seen.current) return true;
    let complete = true;
    for (const classId of classes) {
      const response = await requestStudentRecordsV1(
        readYear,
        classId,
        new AbortController().signal,
      ).catch(() => null);
      if (scopeRef.current !== at) return true;
      if (response?.state !== 'ready') {
        complete = false;
        continue;
      }
      const situations = situationsOfV1(response.students);
      READ_V1.set(`${readYear}:${classId}`, situations);
      setReading((current) =>
        current.scope === at
          ? { ...current, read: new Map(current.read).set(classId, situations) }
          : current,
      );
    }
    if (complete && stamp !== null && scopeRef.current === at) seen.current = stamp;
    return complete;
  }, []);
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
    waiting: current ? current.waiting : waitingBeforeV1(active, year, ids),
    /** Classes that could not be read. */
    failed: current ? current.failed : 0,
    retry: () => setAttempt((count) => count + 1),
  };
}
