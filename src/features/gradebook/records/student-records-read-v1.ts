import { reportCardSealsResultV1 } from '../../../../shared/student-portal-contracts/report-card-seals-v1';
import {
  studentIncidentsResponseSchemaV1,
  studentRecordsResponseMatchesV1,
  studentRecordsResponseSchemaV1,
  studentRecordsRosterResponseSchemaV1,
  studentRecordsRostersResponseSchemaV1,
  studentRecordsStampResponseSchemaV1,
  type StudentIncidentV1,
  type StudentRecordV1,
  type StudentRecordsFailureV1,
  type StudentRecordsReadyV1,
  type StudentRecordsResponseV1,
  type StudentRecordsRosterResponseV1,
  type StudentRecordsRostersResponseV1,
  type StudentRecordsRosterV1,
} from '../../../../shared/gradebook-contracts/records/student-records-v1';
import { healthDeadlineV1 } from '../../../../shared/health-io-v1';
import {
  createKeptReadsV1,
  readingTurnV1,
  readTogetherV1,
} from '../../../shared/live-data/kept-reads-v1';
import { subscribeLiveChangesV1 } from '../../../shared/live-data/live-refresh-v1';
import { withPerformanceReadDeadlineV1 } from '../performance/performance-read-deadline-v1';
import { requestRelationalPerformanceV2 } from '../performance/relational-performance-client-v2';

/*
 * What the Ficha, the Boletim and the year's summary read, and what of it stays in the page's
 * memory: the classes of a year, each class's roster (who its students are and their situations,
 * a light reading) and each class's sheets (the heavy one). A class read before is on screen at
 * once; the stamp tells whether the database has changed since, and only then is it read again.
 * Personal data: memory only, gone with the page and as soon as the server refuses a reading.
 */

/* The stamp reaches a write only seconds after it. What this browser itself changed in the Banco
   (an import, a Conselho decision, the Cadastros, a setting; this tab or another) is known at once:
   the changes are counted, and a reading asked for before the last one is no longer taken as
   current, whatever the stamp says. It stays on screen and is read again at the next check. */
let changesV1 = 0;
subscribeLiveChangesV1((domain) => {
  if (domain === 'gradebook') changesV1 += 1;
});
/** How many changes this browser made to the Banco since the page opened. */
export const recordsChangesV1 = () => changesV1;
const READ_AT_V1 = new WeakMap<object, number>();
/** Whether a reading kept was asked for after the last change this browser made. */
export const trustedV1 = (reading: object | undefined) =>
  reading !== undefined && READ_AT_V1.get(reading) === changesV1;

const ROUTE_V1 = '/api/gradebook/student-records';
export type RecordsClassV1 = { readonly id: number; readonly label: string };
/** A student of a list: the class, who it is and the year's situation. */
export type StudentEntryV1 = {
  readonly year: number;
  readonly classGroup: StudentRecordsReadyV1['classGroup'];
  readonly student: Pick<StudentRecordV1, 'id' | 'name' | 'situation'>;
};
/** A student's sheet: the student and the class it is of. */
export type StudentSheetV1 = StudentEntryV1 & {
  readonly regime: StudentRecordsReadyV1['regime'];
  readonly schoolDays: StudentRecordsReadyV1['schoolDays'];
  readonly student: StudentRecordV1;
};
/** Sheets read at the same time in the whole page, whoever asks: the database slows down with more
 * (measured on 13/12/2026: the school in 14 s two at a time, 52 s three at a time). */
export const SHEETS_TOGETHER_V1 = 2;
/** Rosters read at the same time (a fraction of the sheets). */
export const ROSTERS_TOGETHER_V1 = 5;

const UNAVAILABLE_V1 = { contractVersion: 1, state: 'unavailable' } as const;
const REFUSED_V1 = { contractVersion: 1, state: 'not-authorized' } as const;

let refusedNowV1 = false;
const accessListenersV1 = new Set<() => void>();
/** Whether the server's last answer refused the reading (the session ended or lost the area), for
 * a screen to say so (useSyncExternalStore). */
export const RECORDS_ACCESS_V1 = {
  subscribe(listener: () => void): () => void {
    accessListenersV1.add(listener);
    return () => {
      accessListenersV1.delete(listener);
    };
  },
  refused: (): boolean => refusedNowV1,
} as const;

const refusedV1 = (response: Response) => response.status === 401 || response.status === 403;
async function postV1(body: unknown, signal?: AbortSignal): Promise<Response> {
  const response = await fetch(ROUTE_V1, {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    signal,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  });
  const refused = refusedV1(response);
  // Whoever may no longer read keeps nothing read before.
  if (refused) forgetStudentRecordsV1();
  if (refused !== refusedNowV1 && (refused || response.ok)) {
    refusedNowV1 = refused;
    for (const listener of accessListenersV1) listener();
  }
  return response;
}

/** A class's sheets, read from the server (kept by `readSheetsV1`, not here). */
export async function requestStudentRecordsV1(
  year: number,
  classId: number,
  signal?: AbortSignal,
): Promise<StudentRecordsResponseV1> {
  const request = {
    contractVersion: 1 as const,
    year,
    classId,
    grades: true as const,
    councilTotals: true as const,
  };
  const response = await postV1(request, signal);
  if (refusedV1(response)) return REFUSED_V1;
  const parsed = studentRecordsResponseSchemaV1.safeParse(await response.json().catch(() => null));
  return parsed.success && studentRecordsResponseMatchesV1(request, parsed.data)
    ? parsed.data
    : UNAVAILABLE_V1;
}

/** The disciplinary records of a class by student (who has none is not in it), and who of the class
 * has records that cannot be known, for the Conselho's phones; null when they could not be read.
 * Kept nowhere here. */
export async function requestStudentIncidentsV1(
  year: number,
  classId: number,
  signal?: AbortSignal,
): Promise<{
  readonly byStudent: ReadonlyMap<number, readonly StudentIncidentV1[]>;
  readonly unknown: ReadonlySet<number>;
} | null> {
  const response = await postV1(
    { contractVersion: 1, year, classId, operation: 'incidents', unlinked: true },
    signal,
  );
  const parsed = studentIncidentsResponseSchemaV1.safeParse(
    await response.json().catch(() => null),
  );
  if (!parsed.success || parsed.data.state !== 'incidents') return null;
  if (parsed.data.year !== year || parsed.data.classId !== classId) return null;
  return {
    byStudent: new Map(parsed.data.students.map((student) => [student.id, student.incidents])),
    unknown: new Set(parsed.data.unlinked),
  };
}

async function requestRosterV1(
  year: number,
  classId: number,
): Promise<StudentRecordsRosterResponseV1> {
  const response = await postV1({ contractVersion: 1, year, classId, operation: 'roster' });
  if (refusedV1(response)) return REFUSED_V1;
  const parsed = studentRecordsRosterResponseSchemaV1.safeParse(
    await response.json().catch(() => null),
  );
  const read = parsed.success ? parsed.data : UNAVAILABLE_V1;
  return read.state !== 'roster' || (read.year === year && read.classGroup.id === classId)
    ? read
    : UNAVAILABLE_V1;
}

async function requestRostersV1(year: number): Promise<StudentRecordsRostersResponseV1> {
  const response = await postV1({ contractVersion: 1, year, operation: 'rosters' });
  if (refusedV1(response)) return REFUSED_V1;
  const parsed = studentRecordsRostersResponseSchemaV1.safeParse(
    await response.json().catch(() => null),
  );
  const read = parsed.success ? parsed.data : UNAVAILABLE_V1;
  return read.state !== 'rosters' || read.year === year ? read : UNAVAILABLE_V1;
}

/** The two stamps: the sheets' (`stamp`, every table they read) and the gradebook's alone
 * (`grades`, what the rosters and the Desempenho read, without the attendance). */
export type StampsV1 = { readonly stamp: string; readonly grades: string };
type StampKindV1 = keyof StampsV1;
const STAMPS_V1 = new Map<number, Promise<StampsV1 | null>>();
const KNOWN_STAMPS_V1 = new Map<number, StampsV1>();
const TOLD_NOTHING_V1: StampsV1 = { stamp: '0', grades: '0' };
/** The last stamp read for the year: a reading asked for from now on is at least as new as it.
 * Null while none was read; "0" when the last answer told nothing (no counts, or it failed). */
export const knownStampV1 = (year: number, kind: StampKindV1 = 'stamp') =>
  KNOWN_STAMPS_V1.get(year)?.[kind] ?? null;
/** The stamp answers in a tenth of a second; past this it tells nothing, so that what waits for it
 * (a reading to be kept, a check, a print) goes on without it. */
const STAMP_DEADLINE_MS_V1 = 3_000;
/** The stamps of the data the Ficha reads, now; null when they could not be read. Whoever asks
 * while they are on their way gets the same answer. */
export function readStampsV1(year: number): Promise<StampsV1 | null> {
  const asked = STAMPS_V1.get(year);
  if (asked) return asked;
  const reading = healthDeadlineV1(
    (signal) => postV1({ contractVersion: 1, year, operation: 'stamp' }, signal),
    STAMP_DEADLINE_MS_V1,
  )
    .then(async (response) => {
      const parsed = studentRecordsStampResponseSchemaV1.safeParse(await response.json());
      const stamps =
        parsed.success && parsed.data.state === 'stamp'
          ? { stamp: parsed.data.stamp, grades: parsed.data.grades }
          : null;
      KNOWN_STAMPS_V1.set(year, stamps ?? TOLD_NOTHING_V1);
      return stamps;
    })
    .catch(() => {
      KNOWN_STAMPS_V1.set(year, TOLD_NOTHING_V1);
      return null;
    })
    .finally(() => STAMPS_V1.delete(year));
  STAMPS_V1.set(year, reading);
  return reading;
}
/** The sheets' stamp, now; null when it could not be read. */
export const readStampV1 = (year: number) =>
  readStampsV1(year).then((stamps) => stamps?.stamp ?? null);
/** The gradebook's stamp, now (the rosters' and the Desempenho's); null when it could not be read. */
export const readGradesStampV1 = (year: number) =>
  readStampsV1(year).then((stamps) => stamps?.grades ?? null);
/** Whether a reading with this stamp is what the database has now. "0" is a database that keeps no
 * counts: as unknown as a stamp that could not be read. */
export const freshV1 = (stamp: string, now: string | null) =>
  now !== null && now !== '0' && stamp === now;
/** Whether a reading kept is still current: asked for after the last change this browser made, and
 * with the stamp of now. */
export const currentV1 = (kept: { readonly stamp: string } | undefined, now: string | null) =>
  kept !== undefined && trustedV1(kept) && freshV1(kept.stamp, now);
/** The older of two stamps (digits, the shorter the smaller). */
export const olderV1 = (left: string | null, right: string) =>
  left !== null && (left.length < right.length || (left.length === right.length && left <= right))
    ? left
    : right;

async function requestClassesV1(year: number): Promise<readonly RecordsClassV1[] | null> {
  const classes: RecordsClassV1[] = [];
  for (let offset: number | null = 0; offset !== null;) {
    const page = await requestRelationalPerformanceV2({
      transportVersion: 2,
      operation: 'classes',
      year,
      offset,
      limit: 100,
    });
    if (page.state !== 'ready' || page.operation !== 'classes') return null;
    classes.push(...page.classes);
    offset = page.nextOffset;
  }
  return classes;
}

const CLASSES_V1 = createKeptReadsV1<readonly RecordsClassV1[] | null, readonly RecordsClassV1[]>(
  (read) => read,
);
const ROSTERS_V1 = createKeptReadsV1<StudentRecordsRosterResponseV1, StudentRecordsRosterV1>(
  (read) => (read.state === 'roster' ? read : null),
);
type YearRostersV1 = Extract<StudentRecordsRostersResponseV1, { state: 'rosters' }>;
/** The rosters of a whole year as last read together; each one is kept with its class's. */
const YEAR_ROSTERS_V1 = createKeptReadsV1<StudentRecordsRostersResponseV1, YearRostersV1>((read) =>
  read.state === 'rosters' ? read : null,
);
const SHEETS_V1 = createKeptReadsV1<StudentRecordsResponseV1, StudentRecordsReadyV1>((read) =>
  read.state === 'ready' ? read : null,
);
const keyV1 = (year: number, classId: number) => `${year}:${classId}`;
/** One of the report cards' readings of the Portal for these students, 200 at a time: what a
 * Portal that does not answer leaves out stays out. */
export async function readForCardsV1<T>(
  path: string,
  ids: readonly number[],
  take: (body: unknown) => readonly (readonly [number, T])[],
  signal?: AbortSignal,
) {
  const read = new Map<number, T>();
  for (let start = 0; start < ids.length; start += 200) {
    const body = await withPerformanceReadDeadlineV1(async (readSignal) => {
      const response = await fetch(path, {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        signal: readSignal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ contractVersion: 1, studentIds: ids.slice(start, start + 200) }),
      });
      return response.json().catch(() => null) as Promise<unknown>;
    }, signal);
    for (const [id, value] of take(body)) read.set(id, value);
  }
  return read;
}

/**
 * The selos brilhantes of the students on the report cards, as the Portal counts them (the Painel
 * do Aluno's count), kept a minute while the Centro stays open; a student the Portal has no count
 * for shows none. Each student's count is asked once while on its way, however many lists want it.
 */
const SEALS_FRESH_MS_V1 = 60_000;
const SEALS_V1 = {
  read: new Map<number, { readonly at: number; readonly seals: number | null }>(),
  asked: new Map<number, Promise<void>>(),
  known: new Map<number, number>() as ReadonlyMap<number, number>,
  listeners: new Set<() => void>(),
};
export function subscribeSealsV1(listener: () => void) {
  SEALS_V1.listeners.add(listener);
  return () => {
    SEALS_V1.listeners.delete(listener);
  };
}
export const knownSealsV1 = () => SEALS_V1.known;
function noticeSealsV1() {
  SEALS_V1.known = new Map(
    [...SEALS_V1.read].flatMap(([id, kept]) => (kept.seals === null ? [] : [[id, kept.seals]])),
  );
  for (const listener of SEALS_V1.listeners) listener();
}
/** The counts of these students, read for those not known this last minute; done once every one of
 * them is known (or its reading failed). */
export function askSealsV1(ids: readonly number[]): Promise<void> {
  const now = Date.now();
  const missing = ids.filter(
    (id) =>
      !SEALS_V1.asked.has(id) &&
      now - (SEALS_V1.read.get(id)?.at ?? -Infinity) >= SEALS_FRESH_MS_V1,
  );
  // Each reading keeps its own answer as it comes; one that fails keeps nothing, so the next list or
  // print asks for it again.
  for (let start = 0; start < missing.length; start += 200) {
    const part = missing.slice(start, start + 200);
    const reading = readForCardsV1('/api/gradebook/report-card-seals', part, (body) =>
      reportCardSealsResultV1
        .parse(body)
        .seals.map((item): [number, number] => [item.studentId, item.seals]),
    )
      .then(
        (read) => {
          const at = Date.now();
          for (const id of part) SEALS_V1.read.set(id, { at, seals: read.get(id) ?? null });
        },
        () => undefined,
      )
      .finally(() => {
        for (const id of part) SEALS_V1.asked.delete(id);
        noticeSealsV1();
      });
    for (const id of part) SEALS_V1.asked.set(id, reading);
  }
  const waiting = ids.flatMap((id) => {
    const asked = SEALS_V1.asked.get(id);
    return asked ? [asked] : [];
  });
  return Promise.all(waiting).then(() => undefined);
}

/** Nothing of the Ficha kept any more: the server refused a reading (the access was lost). */
export function forgetStudentRecordsV1() {
  for (const store of [CLASSES_V1, ROSTERS_V1, YEAR_ROSTERS_V1, SHEETS_V1]) store.forget();
  KNOWN_STAMPS_V1.clear();
  SEALS_V1.read.clear();
  noticeSealsV1();
}
/** For a screen to draw again when what is kept changes (useSyncExternalStore). */
export const RECORDS_MEMORY_V1 = {
  classes: CLASSES_V1,
  rosters: ROSTERS_V1,
  sheets: SHEETS_V1,
} as const;

export const keptClassesV1 = (year: number) => CLASSES_V1.get(String(year));
/** The classes of the year, read again; the same list as before stays the same object. */
export const readClassesV1 = (year: number) =>
  CLASSES_V1.read(String(year), async () => {
    const read = await requestClassesV1(year);
    const kept = keptClassesV1(year);
    return read && kept && JSON.stringify(read) === JSON.stringify(kept) ? kept : read;
  });

export const keptRosterV1 = (year: number, classId: number) => ROSTERS_V1.get(keyV1(year, classId));
/** A reading marked with the changes known when it was asked for. */
async function markedV1<T extends object>(read: () => Promise<T>): Promise<T> {
  const asked = changesV1;
  const response = await read();
  READ_AT_V1.set(response, asked);
  return response;
}
export const readRosterV1 = (year: number, classId: number, again = false) =>
  ROSTERS_V1.read(
    keyV1(year, classId),
    () => markedV1(() => requestRosterV1(year, classId)),
    again,
  );

/** Every class's roster of the year, in one reading; the classes it brought. One it did not bring (or
 * all of them, when it failed) is read by itself. */
export async function readYearRostersV1(year: number): Promise<ReadonlySet<number>> {
  const key = String(year);
  const read = await YEAR_ROSTERS_V1.read(key, () => markedV1(() => requestRostersV1(year)));
  // Not kept: the access was lost meanwhile.
  if (read.state !== 'rosters' || YEAR_ROSTERS_V1.get(key) !== read) return new Set();
  const asked = READ_AT_V1.get(read);
  for (const item of read.classes) {
    const roster: StudentRecordsRosterV1 = {
      contractVersion: 1,
      state: 'roster',
      year,
      stamp: read.stamp,
      ...item,
    };
    if (asked !== undefined) READ_AT_V1.set(roster, asked);
    ROSTERS_V1.set(keyV1(year, item.classGroup.id), roster, readingTurnV1(read));
  }
  return new Set(read.classes.map((item) => item.classGroup.id));
}

let sheetsOnTheirWayV1 = 0;
const sheetsWaitingV1: (() => void)[] = [];
/** A reading of sheets in its turn: it waits while SHEETS_TOGETHER_V1 others are on their way. Each
 * has the deadline of the performance reads, so that one that never answers gives its turn back. */
async function inTurnV1<T>(read: () => Promise<T>): Promise<T> {
  if (sheetsOnTheirWayV1 < SHEETS_TOGETHER_V1) sheetsOnTheirWayV1 += 1;
  else await new Promise<void>((resolve) => sheetsWaitingV1.push(resolve));
  try {
    return await read();
  } finally {
    // The turn goes to whoever waits, or is given back.
    const next = sheetsWaitingV1.shift();
    if (next) next();
    else sheetsOnTheirWayV1 -= 1;
  }
}

export const keptSheetsV1 = (year: number, classId: number) => SHEETS_V1.get(keyV1(year, classId));
/** Whether a roster kept gives its place to the one sheets just read carry: it is from before a
 * change this browser made, of no stamp known ("0") or of an older one. */
const supersededV1 = (roster: StudentRecordsRosterV1, stamp: string) =>
  !trustedV1(roster) ||
  roster.stamp === '0' ||
  (roster.stamp !== stamp && olderV1(roster.stamp, stamp) === roster.stamp);
/** When each reading of sheets was asked for. */
const ASKED_AT_V1 = new WeakMap<object, number>();
/** How long ago the sheets kept were asked for. */
export const sheetsAgeV1 = (sheets: object) => Date.now() - (ASKED_AT_V1.get(sheets) ?? 0);

/** A class's sheets. Once kept, they give the class's roster too, unless one as new is kept. */
export async function readSheetsV1(year: number, classId: number, again = false) {
  const key = keyV1(year, classId);
  const read = await SHEETS_V1.read(
    key,
    async () => {
      const asked = Date.now();
      const response = await markedV1(() =>
        inTurnV1(() =>
          withPerformanceReadDeadlineV1((signal) => requestStudentRecordsV1(year, classId, signal)),
        ),
      );
      ASKED_AT_V1.set(response, asked);
      return response;
    },
    again,
  );
  const roster = ROSTERS_V1.get(key);
  if (
    read.state === 'ready' &&
    SHEETS_V1.get(key) === read &&
    (!roster || supersededV1(roster, read.grades ?? '0'))
  ) {
    const carried: StudentRecordsRosterV1 = {
      contractVersion: 1,
      state: 'roster',
      year: read.year,
      stamp: read.grades ?? '0',
      classGroup: read.classGroup,
      students: read.students.map(({ id, name, situation }) => ({ id, name, situation })),
    };
    // As current as the sheets it came with.
    const asked = READ_AT_V1.get(read);
    if (asked !== undefined) READ_AT_V1.set(carried, asked);
    ROSTERS_V1.set(key, carried, readingTurnV1(read));
  }
  return read;
}

/** A number of its own for each reading kept: the same number, the same reading. */
const SERIALS_V1 = new WeakMap<object, number>();
let lastSerialV1 = 0;
export function serialOfV1(reading: object | undefined): number {
  if (!reading) return 0;
  let serial = SERIALS_V1.get(reading);
  if (!serial) {
    lastSerialV1 += 1;
    serial = lastSerialV1;
    SERIALS_V1.set(reading, serial);
  }
  return serial;
}

/** The entries of a roster, made once for each reading: another class arriving leaves them the
 * same objects, so their rows are not drawn again. */
const ENTRIES_V1 = new WeakMap<StudentRecordsRosterV1, readonly StudentEntryV1[]>();
export function entriesOfV1(roster: StudentRecordsRosterV1): readonly StudentEntryV1[] {
  let entries = ENTRIES_V1.get(roster);
  if (!entries) {
    entries = roster.students.map((student) => ({
      year: roster.year,
      classGroup: roster.classGroup,
      student,
    }));
    ENTRIES_V1.set(roster, entries);
  }
  return entries;
}
const SHEETS_OF_V1 = new WeakMap<StudentRecordsReadyV1, ReadonlyMap<number, StudentSheetV1>>();
/** A student's sheet in the class's reading kept, made once for each reading. */
export function keptSheetV1(entry: StudentEntryV1): StudentSheetV1 | undefined {
  const read = keptSheetsV1(entry.year, entry.classGroup.id);
  if (!read) return undefined;
  let sheets = SHEETS_OF_V1.get(read);
  if (!sheets) {
    sheets = new Map(
      read.students.map((student) => [
        student.id,
        {
          year: read.year,
          classGroup: read.classGroup,
          regime: read.regime,
          schoolDays: read.schoolDays,
          student,
        },
      ]),
    );
    SHEETS_OF_V1.set(read, sheets);
  }
  return sheets.get(entry.student.id);
}

/**
 * The sheets of the students going to paper, as the database has them now: a class kept that is
 * still current (the stamp of now, no change by this browser since) is not read again, the others
 * are. A student no longer in its class has no sheet;
 * a class that could not be read gives the failure instead.
 */
export async function sheetsForPrintV1(
  entries: readonly StudentEntryV1[],
): Promise<readonly StudentSheetV1[] | StudentRecordsFailureV1> {
  const year = entries[0]?.year;
  if (year === undefined) return [];
  const stamp = await readStampV1(year);
  const stale = (classId: number) => {
    const kept = keptSheetsV1(year, classId);
    return kept !== undefined && !currentV1(kept, stamp);
  };
  const classIds = [...new Set(entries.map((entry) => entry.classGroup.id))].filter(
    (classId) => !keptSheetsV1(year, classId) || stale(classId),
  );
  const failures: StudentRecordsFailureV1[] = [];
  await readTogetherV1(
    classIds,
    SHEETS_TOGETHER_V1,
    async (classId) => {
      // What changed is read from now; what was never read may be on its way already, unless it
      // has been since before a change this browser made: then it is read from now too.
      const ask = (again: boolean) =>
        readSheetsV1(year, classId, again).catch(() => UNAVAILABLE_V1);
      let read = await ask(stale(classId));
      if (read.state === 'ready' && !trustedV1(read)) read = await ask(true);
      if (read.state !== 'ready') failures.push(read.state);
    },
    () => failures.length > 0,
  );
  return failures[0] ?? entries.flatMap((entry) => keptSheetV1(entry) ?? []);
}
