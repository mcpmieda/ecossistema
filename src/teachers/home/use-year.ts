import { useCallback, useEffect, useState } from 'react';
import type { ClassAbsencesV1, TeachersFinalsV1 } from '../../../shared/teachers/portal-v1';
import type { ClassYear, Grades } from '../school';
import { readFinals, readYearAbsences } from '../server';
import { isEnding } from './measures';

/** What only the whole year has of each class, read once the teacher asks for it: how it ended, by the grades as
 * they are, and the absences in the class in sight. */
export function useYear(isSeen: boolean, group: string, grades: Grades) {
  const [ends, setEnds] = useState<TeachersFinalsV1 | null>();
  const [absences, setAbsences] = useState<Readonly<Record<string, ClassAbsencesV1 | null>>>({});
  useEffect(() => {
    if (!isSeen || !isEnding()) return;
    let isHere = true;
    void readFinals().then((read) => isHere && setEnds(read));
    return () => {
      isHere = false;
    };
  }, [isSeen, grades]);
  useEffect(() => {
    if (!isSeen || absences[group]) return;
    void readYearAbsences(group).then((read) => setAbsences((now) => ({ ...now, [group]: read })));
  }, [isSeen, group]);
  return useCallback(
    (id: string): Omit<ClassYear, 'terms'> => ({
      ends: ends && (ends[id] ?? {}),
      absences: absences[id],
    }),
    [ends, absences],
  );
}
