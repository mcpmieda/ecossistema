import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  MarkConflictV1,
  TeachersAbsencesV1,
  TeachersPortalV1,
} from '../../../shared/teachers/portal-v1';
import {
  classOf,
  classTerm,
  isSameSchool,
  markOf,
  openSchool,
  SCHOOL,
  type Grades,
  type Mark,
  type Part,
  type Student,
} from '../school';
import { readAbsences, REFUSALS, saveChange } from '../server';
import { withMark } from './assistant';
import { conflictLine, newsOf } from './changes';
import { createKeeper, type KeeperState, type Typed } from './keeper';

/** One grade typed, or all of a request: they go back together. */
type Change = { group: string; part: string; values: ReadonlyMap<string, Mark> };
type Parts = Readonly<Record<string, readonly Part[]>>;
/** How many changes the teacher can go back on. */
const CHANGES = 30;

const applied = (grades: Grades, { group, part, values }: Change): Grades => ({
  ...grades,
  [group]: grades[group]!.map((student) =>
    values.has(student.id) ? withMark(student, part, values.get(student.id)!) : student,
  ),
});
const each = <Value>(value: (group: (typeof SCHOOL.classes)[number]) => Value) =>
  Object.fromEntries(SCHOOL.classes.map((group) => [group.id, value(group)] as const));
/** Who is in the class and who left it, whose grades are typed the same way. */
const everyone = () => each(({ students, gone }) => [...students, ...gone]) as Grades;
const only = (grades: Grades, isWanted: (student: Student) => boolean): Grades =>
  Object.fromEntries(
    Object.entries(grades).map(([group, students]) => [group, students.filter(isWanted)] as const),
  );
const withAbsences = (grades: Grades, absences: TeachersAbsencesV1): Grades =>
  Object.fromEntries(
    Object.entries(grades).map(([group, students]) => {
      const counts = absences[group];
      if (!counts) return [group, students] as const;
      return [
        group,
        students.map((student) => ({ ...student, absences: counts[student.id] ?? null })),
      ] as const;
    }),
  );
const isGone = ({ move }: Student) => move?.way === 'to';
/** Tells the teacher something: what went wrong or, as news, what somebody else did. */
export type Tell = (line: string, isNews?: boolean) => void;

/** The grades and the activities as they are on the page, each change on its way to the school as it
 * is made, and what it replaced, so the teacher can go back. */
export function useGrades(onTell: Tell) {
  const [state, setState] = useState(() => ({
    grades: everyone(),
    parts: each(({ parts }) => parts) as Parts,
    changes: [] as Change[],
  }));
  const [saving, setSaving] = useState<KeeperState>({ kind: 'saved', waiting: 0 });
  /** What is on the page now, for what answers between two drawings of it. */
  const latest = useRef(state);
  const tell = useRef(onTell);
  useEffect(() => {
    tell.current = onTell;
  });
  const show = (next: Partial<typeof state>) => {
    latest.current = { ...latest.current, ...next };
    setState(latest.current);
  };
  const become = (list: readonly Pick<Typed, 'group' | 'part' | 'student' | 'to'>[]) =>
    show({
      grades: list
        .filter(({ group }) => latest.current.grades[group])
        .reduce(
          (grades, { group, part, student, to }) =>
            applied(grades, { group, part, values: new Map([[student, to]]) }),
          latest.current.grades,
        ),
    });

  /** The absences come after the page is open, and again with the school as it is then. */
  const absences = useRef<TeachersAbsencesV1>({});
  const askAbsences = async () => {
    absences.current = await readAbsences();
    show({ grades: withAbsences(latest.current.grades, absences.current) });
  };
  useEffect(() => void askAbsences(), []);

  const [keeper] = useState(() =>
    createKeeper({
      save: saveChange,
      store: sessionStorage,
      onState: setSaving,
      onConflict: (group, conflict: MarkConflictV1) => {
        const { part: id, student: who, now } = conflict;
        become([{ group, part: id, student: who, to: now }]);
        const student = latest.current.grades[group]!.find((item) => item.id === who);
        const part = latest.current.parts[group]!.find((item) => item.id === id);
        if (student && part)
          tell.current(conflictLine(conflict, { student, part, label: classOf(group).label }));
      },
      onRefused: (typed, reason) => {
        become(typed.map((item) => ({ ...item, to: item.from })));
        tell.current(
          reason === 'over-maximum'
            ? 'O valor dessa avaliação mudou. Atualize a página.'
            : REFUSALS[reason],
        );
      },
    }),
  );
  /** The page opens again by the teacher's own hand: what waits comes back with it. */
  const isComingIn = useRef(false);
  useEffect(() => {
    become(keeper.restore());
    const back = () => void keeper.flush();
    const hidden = () => document.visibilityState === 'hidden' && void keeper.flush(true);
    const leaving = (event: BeforeUnloadEvent) => {
      if (!keeper.isEmpty() && !isComingIn.current) event.preventDefault();
    };
    addEventListener('online', back);
    addEventListener('beforeunload', leaving);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      keeper.stop();
      removeEventListener('online', back);
      removeEventListener('beforeunload', leaving);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [keeper]);

  /** Changes the grades of an assessment, and gives what they were. */
  const change = ({ group, part, values }: Change): Change | null => {
    const old = new Map(
      latest.current.grades[group]!.filter(
        (student) => values.has(student.id) && values.get(student.id) !== markOf(student, part),
      ).map((student) => [student.id, markOf(student, part)] as const),
    );
    if (!old.size) return null;
    show({ grades: applied(latest.current.grades, { group, part, values }) });
    for (const [student, from] of old)
      keeper.put({ group, part, student, from, to: values.get(student)! });
    return { group, part, values: old };
  };
  /** Reads what the school has now into the page. With another day, class or trimester the page
   * itself opens again. */
  const renew = (portal: TeachersPortalV1): boolean => {
    if (!keeper.isEmpty()) return false;
    if (!isSameSchool(portal)) {
      location.reload();
      return false;
    }
    const before = latest.current.grades;
    openSchool(portal);
    show({
      grades: withAbsences(everyone(), absences.current),
      parts: each(({ parts }) => parts),
    });
    void askAbsences();
    const news = SCHOOL.classes.flatMap(({ id, parts, students }) =>
      students.flatMap((student) => {
        const old = before[id]!.find((item) => item.id === student.id);
        return SCHOOL.terms.flatMap((term) => newsOf(old, student, classTerm(term, parts)) ?? []);
      }),
    );
    if (news.length) tell.current(news.join(' '), true);
    return true;
  };
  /** No grade is left to type for whoever left the class: they are gone for good from the list. */
  const settle = async (group: string, student: string) => {
    const answer = await saveChange({ operation: 'settle', id: group, student }).catch(() => null);
    if (answer?.state !== 'saved')
      return tell.current(
        answer?.reason ? REFUSALS[answer.reason] : 'Sem internet: tente de novo daqui a pouco.',
      );
    const { grades } = latest.current;
    show({ grades: { ...grades, [group]: grades[group]!.filter(({ id }) => id !== student) } });
  };
  const grades = useMemo(() => only(state.grades, (student) => !isGone(student)), [state.grades]);
  const gone = useMemo(() => only(state.grades, isGone), [state.grades]);
  return {
    grades,
    /** Who left each class, while a grade from it may still come. */
    gone,
    settle,
    renew,
    parts: state.parts,
    saving,
    comeIn: () => {
      isComingIn.current = true;
      location.reload();
    },
    setMarks: (group: string, part: string, values: ReadonlyMap<string, Mark>) => {
      const old = change({ group, part, values });
      if (!old) return;
      const { changes } = latest.current;
      const last = changes.at(-1);
      // The digits of one grade are one change.
      const same =
        last?.group === group &&
        last.part === part &&
        last.values.size === 1 &&
        old.values.size === 1 &&
        last.values.has([...old.values.keys()][0]!);
      if (!same) show({ changes: [...changes.slice(1 - CHANGES), old] });
    },
    /** What has a grade in some of the classes, as the school answered it. */
    setParts: (parts: Parts) => {
      for (const [group, list] of Object.entries(parts)) classOf(group).parts = list;
      show({ parts: { ...latest.current.parts, ...parts } });
    },
    undo: state.changes.length
      ? () => {
          const last = latest.current.changes.at(-1);
          if (!last) return;
          change(last);
          show({ changes: latest.current.changes.slice(0, -1) });
        }
      : undefined,
    forget: () => show({ changes: [] }),
  };
}
