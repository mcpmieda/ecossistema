import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  studentRecordsResponseMatchesV1,
  studentRecordsResponseSchemaV1,
  studentRecordsSituationsResponseSchemaV1,
  studentRecordsStampResponseSchemaV1,
  type StudentRecordV1,
  type StudentRecordsFailureV1,
  type StudentRecordsReadyV1,
  type StudentRecordsResponseV1,
  type StudentRecordsSituationsResponseV1,
} from '../../../../shared/gradebook-contracts/records/student-records-v1';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import { requestRelationalPerformanceV2 } from '../performance/relational-performance-client-v2';

type ClassV1 = { readonly id: number; readonly label: string };
/** A student's sheet: the student and the class it is of. */
export type StudentSheetV1 = {
  readonly year: number;
  readonly classGroup: StudentRecordsReadyV1['classGroup'];
  readonly regime: StudentRecordsReadyV1['regime'];
  readonly schoolDays: StudentRecordsReadyV1['schoolDays'];
  readonly student: StudentRecordV1;
};
/** Classes read at the same time when every class is asked for. */
const TOGETHER_V1 = 3;

export async function requestStudentRecordsV1(
  year: number,
  classId: number,
  signal: AbortSignal,
): Promise<StudentRecordsResponseV1> {
  const request = { contractVersion: 1 as const, year, classId };
  const response = await fetch('/api/gradebook/student-records', {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    signal,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(request),
  });
  if (response.status === 401 || response.status === 403)
    return { contractVersion: 1, state: 'not-authorized' };
  const parsed = studentRecordsResponseSchemaV1.safeParse(await response.json().catch(() => null));
  return parsed.success && studentRecordsResponseMatchesV1(request, parsed.data)
    ? parsed.data
    : { contractVersion: 1, state: 'unavailable' };
}

/** Only the situation of each student of a class (the year's summary), as the Ficha gives it. */
export async function requestClassSituationsV1(
  year: number,
  classId: number,
): Promise<StudentRecordsSituationsResponseV1> {
  const response = await fetch('/api/gradebook/student-records', {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ contractVersion: 1, year, classId, operation: 'situations' }),
  });
  const parsed = studentRecordsSituationsResponseSchemaV1.safeParse(
    await response.json().catch(() => null),
  );
  return parsed.success ? parsed.data : { contractVersion: 1, state: 'unavailable' };
}

/** The stamp of the data the Ficha reads; null when it could not be read. */
export async function requestStampV1(year: number): Promise<string | null> {
  try {
    const response = await fetch('/api/gradebook/student-records', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ contractVersion: 1, year, operation: 'stamp' }),
    });
    const parsed = studentRecordsStampResponseSchemaV1.safeParse(await response.json());
    return parsed.success && parsed.data.state === 'stamp' ? parsed.data.stamp : null;
  } catch {
    return null;
  }
}
/** The older of two stamps (digits, the shorter the smaller). */
export const olderV1 = (left: string | null, right: string) =>
  left !== null && (left.length < right.length || (left.length === right.length && left <= right))
    ? left
    : right;

async function requestClassesV1(year: number, signal: AbortSignal): Promise<ClassV1[] | null> {
  const classes: ClassV1[] = [];
  for (let offset: number | null = 0; offset !== null;) {
    const page = await requestRelationalPerformanceV2(
      { transportVersion: 2, operation: 'classes', year, offset, limit: 100 },
      signal,
    );
    if (page.state !== 'ready' || page.operation !== 'classes') return null;
    classes.push(...page.classes);
    offset = page.nextOffset;
  }
  return classes;
}

/** The sheets of a class read, made once for each reading: a class arriving later leaves the
 * others' sheets the same objects, so their rows and sheet are not drawn again. */
const SHEETS_V1 = new WeakMap<StudentRecordsReadyV1, StudentSheetV1[]>();
function sheetsOfV1(item: StudentRecordsReadyV1): StudentSheetV1[] {
  let sheets = SHEETS_V1.get(item);
  if (!sheets) {
    sheets = item.students.map((student) => ({
      year: item.year,
      classGroup: item.classGroup,
      regime: item.regime,
      schoolDays: item.schoolDays,
      student,
    }));
    SHEETS_V1.set(item, sheets);
  }
  return sheets;
}
/** Classes a search reads at the same time, after the class on screen: two, so that with the
 * server's three readings for each the database never has more than a few connections open. */
const SEARCHING_TOGETHER_V1 = 2;

/** The sheets of the class chosen, or of every class of the year, as they are read. With
 * `everywhere` (a search), the other classes are read too, apart, and come in `others`. */
export function useStudentRecordsV1(active: boolean, everywhere = false) {
  const year = useGradebookYear()?.year ?? null;
  const [classes, setClasses] = useState<readonly ClassV1[] | null>(null);
  const [selected, setSelected] = useState<number | 'all' | null>(null);
  const [read, setRead] = useState<ReadonlyMap<number, StudentRecordsReadyV1>>(new Map());
  const [waiting, setWaiting] = useState(0);
  // The data read again when the person comes back, once it is known to have changed.
  const [refreshing, setRefreshing] = useState(false);
  const [failure, setFailure] = useState<StudentRecordsFailureV1 | null>(null);
  const reading = useRef<AbortController | null>(null);
  // What was read, for the search's reading to skip it without starting again at every class read.
  const readRef = useRef(read);
  useEffect(() => {
    readRef.current = read;
  }, [read]);
  const [attempt, setAttempt] = useState(0);
  // The stamp of the oldest reading on screen: the data has not changed while a new one matches it.
  const seen = useRef<string | null>(null);
  // The class of the student on screen: read first when the classes are read again.
  const first = useRef<number | null>(null);

  useEffect(() => {
    if (year === null) return;
    const controller = new AbortController();
    setFailure(null);
    requestClassesV1(year, controller.signal).then(
      (value) => {
        if (controller.signal.aborted) return;
        setClasses(value ?? []);
        // The area opens on a class, with its sheets already on screen.
        setSelected((current) => current ?? value?.[0]?.id ?? null);
        if (value === null) setFailure('unavailable');
      },
      () => {
        if (!controller.signal.aborted) setFailure('unavailable');
      },
    );
    return () => controller.abort();
  }, [year, attempt]);

  const wanted = useMemo(() => {
    if (selected === null) return [];
    return selected === 'all' ? (classes ?? []).map((item) => item.id) : [selected];
  }, [classes, selected]);

  /** Reads the classes on screen; a single class is always read again, the whole year only the
   * classes not read yet. */
  const load = useCallback(
    (again: boolean) => {
      reading.current?.abort();
      if (year === null || !wanted.length) return;
      const controller = new AbortController();
      reading.current = controller;
      const queue = wanted.filter((id) => again || wanted.length === 1 || !read.has(id));
      setWaiting(queue.length);
      setFailure(null);
      const next = async (): Promise<void> => {
        const classId = queue.shift();
        if (classId === undefined) return;
        const response = await requestStudentRecordsV1(year, classId, controller.signal).catch(
          () => ({ contractVersion: 1, state: 'unavailable' }) as const,
        );
        if (controller.signal.aborted) return;
        if (response.state === 'ready') {
          seen.current = olderV1(seen.current, response.stamp);
          setRead((current) => new Map(current).set(classId, response));
        } else setFailure(response.state);
        setWaiting((count) => count - 1);
        return next();
      };
      for (let index = 0; index < TOGETHER_V1; index++) void next();
    },
    // What was read is looked at when a read starts; it does not start one.
    [year, wanted],
  );
  useEffect(() => {
    load(false);
    return () => reading.current?.abort();
  }, [load]);
  /** When the person comes back: the classes on screen are read again only if the data changed
   * (or the stamp could not be read), the student's class first and then one at a time, with
   * nothing on screen saying so. The data stays as it was meanwhile. */
  const refresh = useCallback(async () => {
    if (year === null || !wanted.length) return;
    const stamp = await requestStampV1(year);
    // "0" is a database that keeps no counts: as unknown as a stamp that could not be read.
    if (stamp !== null && stamp !== '0' && stamp === seen.current) return;
    const controller = new AbortController();
    reading.current = controller;
    const order = [...wanted].sort((left, right) =>
      left === first.current ? -1 : Number(right === first.current),
    );
    let complete = true;
    setRefreshing(true);
    try {
      for (const classId of order) {
        const response = await requestStudentRecordsV1(year, classId, controller.signal).catch(
          () => null,
        );
        if (controller.signal.aborted) return;
        if (response?.state === 'ready')
          setRead((current) => new Map(current).set(classId, response));
        else complete = false;
      }
    } finally {
      setRefreshing(false);
    }
    // Only a reading of every class takes the new stamp: otherwise the next one reads again.
    if (complete && stamp !== null) seen.current = stamp;
    return complete;
  }, [year, wanted]);
  useLiveRefreshV1(refresh, {
    active,
    // A class being read on screen goes first.
    canRefresh: () => waiting === 0,
  });

  // A search reads the classes not read yet, once the class on screen is read and while the area
  // is open, without stopping that class; what it read stays for the next search.
  const [searching, setSearching] = useState(0);
  const [missed, setMissed] = useState(0);
  const others = useMemo(
    () =>
      everywhere && year !== null
        ? (classes ?? []).filter((item) => !wanted.includes(item.id)).map((item) => item.id)
        : [],
    [everywhere, year, classes, wanted],
  );
  const reads = active && waiting === 0;
  useEffect(() => {
    if (!reads || !others.length || year === null) return;
    const controller = new AbortController();
    const queue = others.filter((id) => !readRef.current.has(id));
    setSearching(queue.length);
    setMissed(0);
    const next = async (): Promise<void> => {
      const classId = queue.shift();
      if (classId === undefined) return;
      const response = await requestStudentRecordsV1(year, classId, controller.signal).catch(
        () => ({ contractVersion: 1, state: 'unavailable' }) as const,
      );
      if (controller.signal.aborted) return;
      if (response.state === 'ready') setRead((current) => new Map(current).set(classId, response));
      else setMissed((count) => count + 1);
      setSearching((count) => count - 1);
      return next();
    };
    for (let index = 0; index < SEARCHING_TOGETHER_V1; index++) void next();
    return () => {
      controller.abort();
      setSearching(0);
    };
  }, [reads, others, year]);

  const sheets = useMemo<StudentSheetV1[]>(
    () => wanted.flatMap((id) => (read.has(id) ? sheetsOfV1(read.get(id)!) : [])),
    [read, wanted],
  );
  const elsewhere = useMemo<StudentSheetV1[]>(
    () => others.flatMap((id) => (read.has(id) ? sheetsOfV1(read.get(id)!) : [])),
    [read, others],
  );
  // A class chosen is on its way from the click on, before its reading has started.
  const unread = wanted.some((id) => !read.has(id));
  return {
    year,
    classes,
    selected,
    select: setSelected,
    /** The class of the student on screen, read first when the classes are read again. */
    prefer: useCallback((classId: number | null) => {
      first.current = classId;
    }, []),
    sheets,
    /** The other classes' sheets read for a search. */
    others: elsewhere,
    /** Other classes still being read for a search, and those that could not be read. */
    searching,
    missed,
    /** Classes still being read, of `total`. */
    waiting,
    /** Some class on screen still to come: being read, or chosen and not read yet (and no failure
     * that would keep it from coming). */
    pending: waiting > 0 || (unread && failure === null),
    /** The classes on screen read again after the data changed, with what was read still shown. */
    refreshing,
    total: wanted.length,
    failure,
    // Without classes it was their reading that failed: that is what is read again.
    retry: () => (classes?.length ? load(true) : setAttempt((count) => count + 1)),
  };
}
