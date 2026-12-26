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
  keptClassesV1,
  keptRosterV1,
  keptSheetV1,
  keptSheetsV1,
  readClassesV1,
  readRosterV1,
  readSheetsV1,
  readStampsV1,
  readYearRostersV1,
  serialOfV1,
  sheetsAgeV1,
  trustedV1,
  type StampsV1,
  type StudentEntryV1,
} from './student-records-read-v1';

type ChoiceV1 = number | 'all';
type ClassesV1 = ReturnType<typeof keptClassesV1> | null;
/** The class last chosen in each year, kept with the person's profile (session-view-v1): the area
 * opens on it, its reading asked for together with the classes'. */
const classKeyV1 = (year: number) => `records-class:${year}`;
const choiceOfV1 = (value: unknown): ChoiceV1 | null =>
  value === 'all' || (typeof value === 'number' && Number.isSafeInteger(value) && value > 0)
    ? value
    : null;
const idsOfV1 = (key: string) => (key ? key.split(',').map(Number) : []);

/** One of the two readings of a class: how many go together, how a good answer is known, what the
 * memory keeps of it, how it is asked for and, for the rosters, how the year's come in one reading
 * (the classes it brought). */
type ReadingV1 = {
  readonly together: number;
  readonly done: string;
  readonly kept: (year: number, classId: number) => { readonly stamp: string } | undefined;
  readonly read: (year: number, classId: number) => Promise<{ readonly state: string }>;
  readonly readYear?: (year: number) => Promise<ReadonlySet<number>>;
};
const ROSTERS_V1: ReadingV1 = {
  together: ROSTERS_TOGETHER_V1,
  done: 'roster',
  kept: keptRosterV1,
  read: readRosterV1,
  readYear: readYearRostersV1,
};
const SHEETS_V1: ReadingV1 = {
  together: SHEETS_TOGETHER_V1,
  done: 'ready',
  kept: keptSheetsV1,
  read: readSheetsV1,
};
/** How a reading ended; a request that failed counts as unavailable. */
const stateOfV1 = (reading: Promise<{ readonly state: string }>) =>
  reading.then(
    (response) => response.state,
    () => 'unavailable',
  );
const lackingV1 = (year: number | null, classIds: readonly number[], kind: ReadingV1) =>
  year === null ? [] : classIds.filter((id) => !kind.kept(year, id));

/** More than one class to read: the year's in one reading, so that the list comes whole, drawn once,
 * and the database answers once. Gives the classes still to be read by themselves. */
async function readYearFirstV1(
  year: number,
  classIds: readonly number[],
  kind: ReadingV1,
): Promise<readonly number[]> {
  if (classIds.length < 2 || !kind.readYear) return classIds;
  const brought = await kind.readYear(year).catch(() => new Set<number>());
  return classIds.filter((id) => !brought.has(id));
}

/** Draws again when what the page's memory keeps of the Ficha changes. */
function useRecordsMemoryV1() {
  const { classes, rosters, sheets } = RECORDS_MEMORY_V1;
  useSyncExternalStore(classes.subscribe, classes.version);
  useSyncExternalStore(rosters.subscribe, rosters.version);
  return useSyncExternalStore(sheets.subscribe, sheets.version);
}

/** The classes of the year: the ones in memory at once, read again at each opening and request. */
function useClassesV1(year: number | null, attempt: number) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (year === null) return;
    let stopped = false;
    setFailed(false);
    readClassesV1(year).then(
      (read) => stopped || setFailed(read === null),
      () => stopped || setFailed(true),
    );
    return () => {
      stopped = true;
    };
  }, [year, attempt]);
  const classes: ClassesV1 = (year === null ? undefined : keptClassesV1(year)) ?? null;
  return { classes, failed };
}

/** The class chosen: the one kept from before as it is until the classes are in, then one of them
 * (the first when none was chosen, or the one kept is no more). */
function useChoiceV1(year: number | null, classes: ClassesV1) {
  const [selected, setSelected] = useState<ChoiceV1 | null>(() =>
    year === null ? null : readSessionViewV1(classKeyV1(year), choiceOfV1),
  );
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
  return { chosen, select };
}

/** Reads what the memory does not have of the classes given, a few at a time; gives the failure of
 * the reading, its own (asking for other sheets does not take the rosters' away). A class kept
 * meanwhile (a reading on its way when this one began) is not read again in its turn. */
function useMissingReadsV1(
  year: number | null,
  classIds: readonly number[],
  attempt: number,
  kind: ReadingV1,
) {
  const [failure, setFailure] = useState<StudentRecordsFailureV1 | null>(null);
  useEffect(() => {
    if (year === null) return;
    let stopped = false;
    setFailure(null);
    void readYearFirstV1(year, lackingV1(year, classIds, kind), kind).then((rest) =>
      readTogetherV1(
        rest,
        kind.together,
        async (id) => {
          if (kind.kept(year, id)) return;
          const state = await stateOfV1(kind.read(year, id));
          if (!stopped && state !== kind.done) setFailure(state as StudentRecordsFailureV1);
        },
        () => stopped,
      ),
    );
    return () => {
      stopped = true;
    };
  }, [year, classIds, attempt, kind]);
  return failure;
}

/** Reads each class given; whether every reading ended as it should. */
async function readAllV1(year: number, classIds: readonly number[], kind: ReadingV1) {
  let complete = true;
  await readTogetherV1(await readYearFirstV1(year, classIds, kind), kind.together, async (id) => {
    if ((await stateOfV1(kind.read(year, id))) !== kind.done) complete = false;
  });
  return complete;
}
/** Whether a stamp tells something ("0" is a database that keeps no counts). */
const toldV1 = (stamp: string | undefined): stamp is string => stamp !== undefined && stamp !== '0';
/** How long the class on top stays as read when only the rest changed. */
const ATTENDANCE_KEPT_MS_V1 = 5 * 60_000;
/**
 * Whether the sheets kept of a class are read again at a check. From before a change this browser
 * made, always; with other marks in the Banco, every class drawn. When only the rest changed (the
 * attendance, which the diary collectors write all through a school day), the class on top alone,
 * once its reading is ATTENDANCE_KEPT_MS_V1 old; when nothing tells whether anything did, the class
 * on top as the person comes back. The others stay as they are on screen and are read again when
 * they come on top or go to paper, which checks by itself.
 */
function sheetsStaleV1(
  year: number,
  classId: number,
  top: boolean,
  stamps: StampsV1 | null,
  returning: boolean,
) {
  const kept = keptSheetsV1(year, classId);
  if (kept === undefined) return false;
  if (!trustedV1(kept)) return true;
  if (!toldV1(stamps?.stamp)) return top && returning;
  if (kept.stamp === stamps.stamp) return false;
  if (kept.grades !== stamps.grades) return true;
  return top && sheetsAgeV1(kept) >= ATTENDANCE_KEPT_MS_V1;
}
/**
 * What the memory keeps of the classes given is checked, and read again only if the data changed
 * (another stamp, or a change this browser made since): the sheets one at a time, the first given
 * (the class on top) first. A stamp that cannot be read tells nothing: the rosters and the class
 * on top are read again only when the person comes back (`returning`), not at each class chosen.
 * Says whether every reading came; nothing when there was nothing to read.
 */
async function readStaleV1(
  year: number,
  rosterIds: readonly number[],
  sheetIds: readonly number[],
  returning: boolean,
) {
  const keptRosters = rosterIds.filter((id) => keptRosterV1(year, id));
  const keptSheets = sheetIds.filter((id) => keptSheetsV1(year, id));
  if (!keptRosters.length && !keptSheets.length) return undefined;
  const stamps = await readStampsV1(year);
  const sheets = keptSheets.filter((id) =>
    sheetsStaleV1(year, id, id === sheetIds[0], stamps, returning),
  );
  const rosters = keptRosters.filter((id) => {
    const kept = keptRosterV1(year, id);
    // A class whose sheets are read again: its roster comes with them.
    if (kept === undefined || sheets.includes(id)) return false;
    // From before a change this browser made: read again whatever the stamp says.
    if (!trustedV1(kept)) return true;
    return toldV1(stamps?.grades) ? kept.stamp !== stamps.grades : returning;
  });
  if (!rosters.length && !sheets.length) return undefined;
  const read = await Promise.all([
    readAllV1(year, sheets, { ...SHEETS_V1, together: 1 }),
    readAllV1(year, rosters, ROSTERS_V1),
  ]);
  return read.every(Boolean);
}

/** The other classes' rosters, read while `on` (a search, from its first click); how many could not
 * be read. */
function useOtherRostersV1(on: boolean, year: number | null, others: readonly number[]) {
  const [missed, setMissed] = useState(0);
  useEffect(() => {
    if (!on || year === null) return;
    let stopped = false;
    setMissed(0);
    void readYearFirstV1(year, lackingV1(year, others, ROSTERS_V1), ROSTERS_V1).then((rest) =>
      readTogetherV1(
        rest,
        ROSTERS_TOGETHER_V1,
        async (id) => {
          // Brought meanwhile by its class's sheets: not read again in its turn.
          if (keptRosterV1(year, id)) return;
          const state = await stateOfV1(readRosterV1(year, id));
          if (!stopped && state !== 'roster') setMissed((count) => count + 1);
        },
        () => stopped,
      ),
    );
    return () => {
      stopped = true;
    };
  }, [on, others, year]);
  return missed;
}

/** The students of the classes given, in their order, from the rosters kept. The readings kept go
 * by their numbers: the same readings give the same list, whatever else arrived in memory. */
function useEntriesV1(year: number | null, classIds: readonly number[], on = true) {
  const key =
    on && year !== null ? classIds.map((id) => serialOfV1(keptRosterV1(year, id))).join(',') : '';
  return useMemo<readonly StudentEntryV1[]>(() => {
    if (!key || year === null) return [];
    return classIds.flatMap((id) => {
      const roster = keptRosterV1(year, id);
      return roster ? entriesOfV1(roster) : [];
    });
  }, [year, classIds, key]);
}
/** A student's sheet in memory. Made again at each state of the memory, so that what draws with
 * it draws again once sheets arrive. */
const sheetOfAtV1 = (_memory: number) => (entry: StudentEntryV1) => keptSheetV1(entry);

function failureOfV1(
  refused: boolean,
  classes: ClassesV1,
  classesFailed: boolean,
  read: StudentRecordsFailureV1 | null,
): StudentRecordsFailureV1 | null {
  // The server refused the last reading: nothing is kept and nothing comes until asked again.
  if (refused) return 'not-authorized';
  // Until the classes are in, a failure may be of a class kept from before that is no more.
  if (!classes) return classesFailed ? 'unavailable' : null;
  return read;
}

/**
 * The students of the class chosen, or of every class of the year: first who they are and their
 * situations (the roster, a light reading), then the sheets of the classes the page asks for with
 * `need` (the student on screen, the report cards listed). What was read before is on screen at
 * once and checked against the stamp. With `seeking` (the search clicked) or `everywhere` (a name
 * typed) the other classes' rosters are read once the class on screen is listed, and with
 * `everywhere` their students come in `others`.
 */
export function useStudentRecordsV1(active: boolean, everywhere = false, seeking = false) {
  const year = useGradebookYear()?.year ?? null;
  const sheetsVersion = useRecordsMemoryV1();
  const [attempt, setAttempt] = useState(0);
  const { classes, failed: classesFailed } = useClassesV1(year, attempt);
  const { chosen, select } = useChoiceV1(year, classes);
  // The classes the page needs the sheets of (their ids, with commas), the one of the student on
  // top first.
  const [needed, setNeeded] = useState('');

  const wanted = useMemo(() => {
    if (chosen === null) return [];
    return chosen === 'all' ? (classes ?? []).map((item) => item.id) : [chosen];
  }, [classes, chosen]);
  const others = useMemo(
    () => (classes ?? []).filter((item) => !wanted.includes(item.id)).map((item) => item.id),
    [classes, wanted],
  );
  // The first class has its sheets read with the rosters, before any student is on top.
  const sheetsKey = [...new Set([...idsOfV1(needed), ...wanted.slice(0, 1)])].join(',');
  const sheetIds = useMemo(() => idsOfV1(sheetsKey), [sheetsKey]);
  // The rosters on screen: the classes chosen and, in a search, the others.
  const listed = useMemo(
    () => (everywhere ? [...wanted, ...others] : wanted),
    [everywhere, wanted, others],
  );

  const rosterFailure = useMissingReadsV1(year, wanted, attempt, ROSTERS_V1);
  const sheetFailure = useMissingReadsV1(year, sheetIds, attempt, SHEETS_V1);
  const refused = useSyncExternalStore(RECORDS_ACCESS_V1.subscribe, RECORDS_ACCESS_V1.refused);
  const failure = failureOfV1(refused, classes, classesFailed, rosterFailure ?? sheetFailure);
  const unread = lackingV1(year, wanted, ROSTERS_V1).length;
  // On their way from the click on, unless a failure keeps them from coming.
  const pending = unread > 0 && failure === null;
  const reading = lackingV1(year, sheetIds, SHEETS_V1).length > 0 && failure === null;

  // What changed is read again with what was read before still on screen, and nothing saying so.
  const verify = useCallback(
    async (returning = false) =>
      year === null ? undefined : readStaleV1(year, listed, sheetIds, returning),
    [year, listed, sheetIds],
  );
  // What comes from memory when the screen changes is checked a moment later (classes arriving
  // one after the other ask once); what is read from now on is current already.
  useEffect(() => {
    if (year === null) return;
    const fromMemory =
      listed.some((id) => keptRosterV1(year, id)) || sheetIds.some((id) => keptSheetsV1(year, id));
    if (!fromMemory) return;
    const timer = window.setTimeout(() => void verify(), 150);
    return () => window.clearTimeout(timer);
  }, [verify, year, listed, sheetIds]);
  // And when the person comes back to the window; what is being read on screen goes first.
  useLiveRefreshV1(() => verify(true), { active, canRefresh: () => !pending && !reading });

  // The other classes' rosters, for a search, once the class on screen is listed (its sheets do not
  // hold them: the list found is what the person waits for); kept, they give the next class chosen
  // its list at once.
  const missed = useOtherRostersV1(active && (everywhere || seeking) && !pending, year, others);
  const entries = useEntriesV1(year, wanted);
  const elsewhere = useEntriesV1(year, others, everywhere);
  const sheetOf = useMemo(() => sheetOfAtV1(sheetsVersion), [sheetsVersion]);
  const othersUnread = Math.max(lackingV1(year, others, ROSTERS_V1).length - missed, 0);
  return {
    year,
    classes,
    selected: chosen,
    select,
    need: setNeeded,
    /** The students of the classes on screen, as their rosters are read. */
    entries,
    /** The other classes' students, for a search. */
    others: elsewhere,
    /** A student's sheet, once its class's sheets are read. */
    sheetOf,
    /** Other classes still being read for a search, and those that could not be read. */
    searching: everywhere ? othersUnread : 0,
    missed: everywhere ? missed : 0,
    /** Some class on screen still to come. */
    pending,
    /** Sheets the page asked for still to come. */
    reading,
    failure,
    retry: () => setAttempt((count) => count + 1),
  };
}
