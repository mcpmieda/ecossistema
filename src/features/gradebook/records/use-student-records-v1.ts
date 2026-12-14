import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import type { StudentRecordsFailureV1 } from '../../../../shared/gradebook-contracts/records/student-records-v1';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { readTogetherV1 } from '../../../shared/live-data/kept-reads-v1';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import { readSessionViewV1, writeSessionViewV1 } from '../../../shared/ui/session-view-v1';
import {
  RECORDS_ACCESS_V1,
  RECORDS_MEMORY_V1,
  ROSTERS_TOGETHER_V1,
  SHEETS_TOGETHER_V1,
  entriesOfV1,
  freshV1,
  keptClassesV1,
  keptRosterV1,
  keptSheetV1,
  keptSheetsV1,
  readClassesV1,
  readRosterV1,
  readSheetsV1,
  readStampV1,
  serialOfV1,
  type StudentEntryV1,
} from './student-records-read-v1';

type ChoiceV1 = number | 'all';
/** The class last chosen in each year, kept with the person's profile (session-view-v1): the area
 * opens on it, its reading asked for together with the classes'. */
const classKeyV1 = (year: number) => `records-class:${year}`;
const choiceOfV1 = (value: unknown): ChoiceV1 | null =>
  value === 'all' || (typeof value === 'number' && Number.isSafeInteger(value) && value > 0)
    ? value
    : null;
const UNAVAILABLE_V1 = { state: 'unavailable' } as const;
const idsOfV1 = (key: string) => (key ? key.split(',').map(Number) : []);

/** Draws again when what the page's memory keeps of the Ficha changes. */
function useRecordsMemoryV1() {
  const { classes, rosters, sheets } = RECORDS_MEMORY_V1;
  useSyncExternalStore(classes.subscribe, classes.version);
  useSyncExternalStore(rosters.subscribe, rosters.version);
  return useSyncExternalStore(sheets.subscribe, sheets.version);
}

/**
 * The students of the class chosen, or of every class of the year: first who they are and their
 * situations (the roster, a light reading), then the sheets of the classes the page asks for with
 * `need` (the student on screen, the report cards listed). What was read before is on screen at
 * once and checked against the stamp; the other classes' rosters are read quietly once the class
 * on screen is in, for a search and for the next class chosen. With `everywhere` (a search) the
 * other classes' students come in `others`.
 */
export function useStudentRecordsV1(active: boolean, everywhere = false) {
  const year = useGradebookYear()?.year ?? null;
  const sheetsVersion = useRecordsMemoryV1();
  const [selected, setSelected] = useState<ChoiceV1 | null>(() =>
    year === null ? null : readSessionViewV1(classKeyV1(year), choiceOfV1),
  );
  // The classes the page needs the sheets of, the one of the student on top first.
  const [needed, setNeeded] = useState('');
  const [attempt, setAttempt] = useState(0);
  // Each reading has its own failure: asking for other sheets does not take the roster's away.
  const [rosterFailure, setRosterFailure] = useState<StudentRecordsFailureV1 | null>(null);
  const [sheetFailure, setSheetFailure] = useState<StudentRecordsFailureV1 | null>(null);
  const [classesFailed, setClassesFailed] = useState(false);
  // The server refused the last reading: nothing is kept and nothing more comes until asked again.
  const refused = useSyncExternalStore(RECORDS_ACCESS_V1.subscribe, RECORDS_ACCESS_V1.refused);
  // Readings of what changed on their way, with what was read before still on screen.
  const [refreshing, setRefreshing] = useState(0);
  const [missed, setMissed] = useState(0);

  const classes = (year === null ? undefined : keptClassesV1(year)) ?? null;
  useEffect(() => {
    if (year === null) return;
    let stopped = false;
    setClassesFailed(false);
    readClassesV1(year).then(
      (read) => stopped || setClassesFailed(read === null),
      () => stopped || setClassesFailed(true),
    );
    return () => {
      stopped = true;
    };
  }, [year, attempt]);

  // Until the classes are in, the class kept from before is taken as it is; then one of them.
  const chosen = useMemo<ChoiceV1 | null>(() => {
    if (selected === 'all' || !classes) return selected;
    return classes.some((item) => item.id === selected) ? selected : (classes[0]?.id ?? null);
  }, [classes, selected]);
  // A class kept from before that the year no longer has gives its place to the one opened.
  useEffect(() => {
    if (year !== null && typeof selected === 'number' && chosen !== null && chosen !== selected)
      writeSessionViewV1(classKeyV1(year), chosen);
  }, [year, selected, chosen]);
  const select = useCallback(
    (choice: ChoiceV1) => {
      setSelected(choice);
      if (year !== null) writeSessionViewV1(classKeyV1(year), choice);
    },
    [year],
  );

  const wanted = useMemo(() => {
    if (chosen === null) return [];
    return chosen === 'all' ? (classes ?? []).map((item) => item.id) : [chosen];
  }, [classes, chosen]);
  const others = useMemo(
    () => (classes ?? []).filter((item) => !wanted.includes(item.id)).map((item) => item.id),
    [classes, wanted],
  );
  // A class chosen alone has its sheets read with its roster, before any student is on top.
  const sheetsKey = [...new Set([...idsOfV1(needed), ...(wanted.length === 1 ? wanted : [])])].join(
    ',',
  );
  const sheetIds = useMemo(() => idsOfV1(sheetsKey), [sheetsKey]);

  // What is not in memory yet is read: the rosters a few at a time, the sheets two at a time.
  useEffect(() => {
    if (year === null) return;
    let stopped = false;
    setRosterFailure(null);
    void readTogetherV1(
      wanted.filter((id) => !keptRosterV1(year, id)),
      ROSTERS_TOGETHER_V1,
      async (id) => {
        const response = await readRosterV1(year, id).catch(() => UNAVAILABLE_V1);
        if (!stopped && response.state !== 'roster') setRosterFailure(response.state);
      },
      () => stopped,
    );
    return () => {
      stopped = true;
    };
  }, [year, wanted, attempt]);
  useEffect(() => {
    if (year === null) return;
    let stopped = false;
    setSheetFailure(null);
    void readTogetherV1(
      sheetIds.filter((id) => !keptSheetsV1(year, id)),
      SHEETS_TOGETHER_V1,
      async (id) => {
        const response = await readSheetsV1(year, id).catch(() => UNAVAILABLE_V1);
        if (!stopped && response.state !== 'ready') setSheetFailure(response.state);
      },
      () => stopped,
    );
    return () => {
      stopped = true;
    };
  }, [year, sheetIds, attempt]);

  /** What is on screen from memory is checked against the stamp of now, and read again only if
   * the data changed: the sheets one at a time, the one on top first, with nothing on screen
   * saying so. The data stays as it was meanwhile. A stamp that cannot be read tells nothing: it
   * is all read again only when the person comes back (`returning`), not at each class chosen. */
  const verify = useCallback(
    async (returning = false) => {
      if (year === null) return;
      const rosterIds = (everywhere ? [...wanted, ...others] : wanted).filter((id) =>
        keptRosterV1(year, id),
      );
      const keptSheetIds = sheetIds.filter((id) => keptSheetsV1(year, id));
      if (!rosterIds.length && !keptSheetIds.length) return;
      const stamp = await readStampV1(year);
      if (!returning && (stamp === null || stamp === '0')) return;
      const stale = (kept: { readonly stamp: string } | undefined) =>
        kept !== undefined && !freshV1(kept.stamp, stamp);
      const staleRosters = rosterIds.filter((id) => stale(keptRosterV1(year, id)));
      const staleSheets = keptSheetIds.filter((id) => stale(keptSheetsV1(year, id)));
      if (!staleRosters.length && !staleSheets.length) return;
      let complete = true;
      const read = async (reading: Promise<{ readonly state: string }>, done: string) => {
        const response = await reading.catch(() => UNAVAILABLE_V1);
        if (response.state !== done) complete = false;
      };
      setRefreshing((count) => count + 1);
      try {
        await Promise.all([
          readTogetherV1(staleSheets, 1, (id) => read(readSheetsV1(year, id), 'ready')),
          readTogetherV1(staleRosters, ROSTERS_TOGETHER_V1, (id) =>
            read(readRosterV1(year, id), 'roster'),
          ),
        ]);
      } finally {
        setRefreshing((count) => count - 1);
      }
      return complete;
    },
    [year, wanted, others, everywhere, sheetIds],
  );
  // What comes from memory when the screen changes is checked a moment later (classes arriving
  // one after the other ask once); what is read from now on is current already.
  useEffect(() => {
    if (year === null) return;
    const fromMemory =
      (everywhere ? [...wanted, ...others] : wanted).some((id) => keptRosterV1(year, id)) ||
      sheetIds.some((id) => keptSheetsV1(year, id));
    if (!fromMemory) return;
    const timer = window.setTimeout(() => void verify(), 150);
    return () => window.clearTimeout(timer);
  }, [verify, year, wanted, others, everywhere, sheetIds]);

  const unread = year !== null && wanted.some((id) => !keptRosterV1(year, id));
  const sheetsUnread = year !== null && sheetIds.some((id) => !keptSheetsV1(year, id));
  // Until the classes are in, a failure may be of a class kept from before that is no more.
  const readFailure = classes ? (rosterFailure ?? sheetFailure) : null;
  const failure = refused
    ? ('not-authorized' as const)
    : classesFailed && !classes
      ? ('unavailable' as const)
      : readFailure;
  // On their way from the click on, unless a failure keeps them from coming.
  const pending = unread && failure === null;
  const reading = sheetsUnread && failure === null;
  useLiveRefreshV1(() => verify(true), {
    active,
    // What is being read on screen goes first.
    canRefresh: () => !pending && !reading,
  });

  // The other classes' rosters, read once what is on screen is in and while the area is open:
  // a search finds its students at once, and the next class chosen has its list.
  const settled = active && !pending && !reading;
  useEffect(() => {
    if (!settled || year === null) return;
    let stopped = false;
    setMissed(0);
    void readTogetherV1(
      others.filter((id) => !keptRosterV1(year, id)),
      ROSTERS_TOGETHER_V1,
      async (id) => {
        const response = await readRosterV1(year, id).catch(() => UNAVAILABLE_V1);
        if (!stopped && response.state !== 'roster') setMissed((count) => count + 1);
      },
      () => stopped,
    );
    return () => {
      stopped = true;
    };
  }, [settled, others, year]);

  const rosterOf = (id: number) => (year === null ? undefined : keptRosterV1(year, id));
  // The readings kept, by their numbers: the same readings give the same lists, whatever else
  // arrived in memory meanwhile.
  const entriesKey = wanted.map((id) => serialOfV1(rosterOf(id))).join(',');
  const othersKey = everywhere ? others.map((id) => serialOfV1(rosterOf(id))).join(',') : '';
  const entries = useMemo(
    () => (entriesKey ? entriesOfClassesV1(year, wanted) : []),
    [year, wanted, entriesKey],
  );
  const elsewhere = useMemo(
    () => (othersKey ? entriesOfClassesV1(year, others) : []),
    [year, others, othersKey],
  );
  // Another answer once sheets arrive in memory.
  const sheetOf = useMemo(() => {
    void sheetsVersion;
    return (entry: StudentEntryV1) => keptSheetV1(entry);
  }, [sheetsVersion]);
  const unreadCount = year === null ? 0 : wanted.filter((id) => !keptRosterV1(year, id)).length;
  const othersUnread =
    year === null ? 0 : others.filter((id) => !keptRosterV1(year, id)).length - missed;
  return {
    year,
    classes,
    selected: chosen,
    select,
    /** The classes the page needs the sheets of, the one of the student on top first. */
    need: useCallback((classIds: readonly number[]) => setNeeded(classIds.join(',')), []),
    /** The students of the classes on screen, as their rosters are read. */
    entries,
    /** The other classes' students, for a search. */
    others: elsewhere,
    /** A student's sheet, once its class's sheets are read. */
    sheetOf,
    /** Other classes still being read for a search, and those that could not be read. */
    searching: everywhere ? Math.max(othersUnread, 0) : 0,
    missed: everywhere ? missed : 0,
    /** Some class on screen still to come. */
    pending,
    /** Sheets the page asked for still to come. */
    reading,
    /** The share of the classes on screen read so far; null with one class or all read. */
    share: wanted.length > 1 && unreadCount > 0 ? 1 - unreadCount / wanted.length : null,
    /** What is on screen read again after the data changed, with what was read still shown. */
    refreshing: refreshing > 0,
    failure,
    retry: () => setAttempt((count) => count + 1),
  };
}

/** The students of the classes given, in their order, from the rosters kept. */
function entriesOfClassesV1(
  year: number | null,
  classIds: readonly number[],
): readonly StudentEntryV1[] {
  if (year === null) return [];
  return classIds.flatMap((id) => {
    const roster = keptRosterV1(year, id);
    return roster ? entriesOfV1(roster) : [];
  });
}
