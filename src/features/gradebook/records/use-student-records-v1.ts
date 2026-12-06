import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  studentRecordsResponseMatchesV1,
  studentRecordsResponseSchemaV1,
  type StudentRecordV1,
  type StudentRecordsFailureV1,
  type StudentRecordsReadyV1,
  type StudentRecordsResponseV1,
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

async function requestStudentRecordsV1(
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

/** The sheets of the class chosen, or of every class of the year, as they are read. */
export function useStudentRecordsV1(active: boolean) {
  const year = useGradebookYear()?.year ?? null;
  const [classes, setClasses] = useState<readonly ClassV1[] | null>(null);
  const [selected, setSelected] = useState<number | 'all' | null>(null);
  const [read, setRead] = useState<ReadonlyMap<number, StudentRecordsReadyV1>>(new Map());
  const [waiting, setWaiting] = useState(0);
  const [failure, setFailure] = useState<StudentRecordsFailureV1 | null>(null);
  const reading = useRef<AbortController | null>(null);
  const [attempt, setAttempt] = useState(0);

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
        if (response.state === 'ready')
          setRead((current) => new Map(current).set(classId, response));
        else setFailure(response.state);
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
  useLiveRefreshV1(() => load(true), { domains: ['gradebook'], active });

  const sheets = useMemo<StudentSheetV1[]>(
    () =>
      wanted.flatMap((id) => {
        const item = read.get(id);
        return item
          ? item.students.map((student) => ({
              year: item.year,
              classGroup: item.classGroup,
              regime: item.regime,
              schoolDays: item.schoolDays,
              student,
            }))
          : [];
      }),
    [read, wanted],
  );
  return {
    year,
    classes,
    selected,
    select: setSelected,
    sheets,
    /** Classes still being read, of `total`. */
    waiting,
    total: wanted.length,
    failure,
    // Without classes it was their reading that failed: that is what is read again.
    retry: () => (classes?.length ? load(true) : setAttempt((count) => count + 1)),
  };
}
