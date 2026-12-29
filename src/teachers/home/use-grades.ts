import { useEffect, useRef, useState } from 'react';
import type { MarkConflictV1 } from '../../../shared/teachers/portal-v1';
import { classOf, markOf, SCHOOL, type Grades, type Mark, type Part } from '../school';
import { REFUSALS, saveChange } from '../server';
import { withMark, written } from './assistant';
import { createKeeper, type KeeperState, type Typed } from './keeper';
import { firstName } from './standing';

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

/** The grades and the activities as they are on the page, each change on its way to the school as it
 * is made, and what it replaced, so the teacher can go back. */
export function useGrades(onProblem: (line: string) => void) {
  const [state, setState] = useState(() => ({
    grades: each(({ students }) => students) as Grades,
    parts: each(({ parts }) => parts) as Parts,
    changes: [] as Change[],
  }));
  const [saving, setSaving] = useState<KeeperState>({ kind: 'saved', waiting: 0 });
  /** What is on the page now, for what answers between two drawings of it. */
  const latest = useRef(state);
  const problem = useRef(onProblem);
  useEffect(() => {
    problem.current = onProblem;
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

  const [keeper] = useState(() =>
    createKeeper({
      save: saveChange,
      store: sessionStorage,
      onState: setSaving,
      onConflict: (group, { part, student, now, by }: MarkConflictV1) => {
        become([{ group, part, student, to: now }]);
        const who = latest.current.grades[group]!.find(({ id }) => id === student);
        problem.current(
          `${by ?? 'Outra pessoa'} mudou a nota de ${who ? firstName(who) : 'um aluno'} no ${classOf(group).label}: agora é ${written(now)}.`,
        );
      },
      onRefused: (typed, reason) => {
        become(typed.map((item) => ({ ...item, to: item.from })));
        problem.current(REFUSALS[reason]);
      },
    }),
  );
  useEffect(() => {
    become(keeper.restore());
    const back = () => void keeper.flush();
    const hidden = () => document.visibilityState === 'hidden' && void keeper.flush(true);
    const leaving = (event: BeforeUnloadEvent) => {
      if (!keeper.isEmpty()) event.preventDefault();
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
  return {
    grades: state.grades,
    parts: state.parts,
    saving,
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
    /** The activities of a class, as the school answered them. */
    setParts: (group: string, parts: readonly Part[]) => {
      classOf(group).parts = parts;
      show({ parts: { ...latest.current.parts, [group]: parts } });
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
