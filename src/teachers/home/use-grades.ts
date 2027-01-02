import { useEffect, useMemo, useRef, useState } from 'react';
import type { TermIdV1 } from '../../../shared/teachers/panel-v1';
import type {
  ClassRecoveriesV1,
  RecoveryMarkV1,
  TeachersAbsencesV1,
  TeachersPortalV1,
} from '../../../shared/teachers/portal-v1';
import {
  classOf,
  classTerm,
  isSameSchool,
  markOf,
  openSchool,
  personName,
  SCHOOL,
  type Grades,
  type Mark,
  type Part,
  type Student,
} from '../school';
import { readAbsences, readHistory, readRecoveries, REFUSALS, saveChange } from '../server';
import { withMark, written } from './assistant';
import { answersOf, NOTHING_TYPED } from './answered';
import { newsOf } from './changes';
import { deviceOwner, deviceStore } from './device';
import {
  createKeeper,
  keyOf,
  recoveryName,
  recoveryPart,
  recoveryTerm,
  type Place,
  type Value,
} from './keeper';
import type { Back, Done, Entry, Notebook } from './notebook';
import { together } from './measures';
import { nameIn } from './standing';

/** One grade typed, or all of a request: they go back together. */
type Change = { group: string; part: string; values: ReadonlyMap<string, Mark> };
/** From one digit to the next of the same grade. */
const DIGITS_MS = 3000;
type Parts = Readonly<Record<string, readonly Part[]>>;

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
const withRecovery = (
  students: ClassRecoveriesV1,
  { part, student, to }: Pick<Place, 'part' | 'student'> & { to: Value },
): ClassRecoveriesV1 =>
  students.map((item) =>
    item.id !== student
      ? item
      : {
          ...item,
          terms: item.terms.map((term, index) =>
            index + 1 === recoveryTerm(part) ? { ...term, recovery: to as RecoveryMarkV1 } : term,
          ),
        },
  );
/** How many grades of a class did not get there, and why: in the school's words, because there is no internet (`away`),
 * which sends them by itself once it is back, or because somebody else `changed` them meanwhile. */
export type Unsent = { group: string; many: number; why: string };
export type ManyMarks = {
  entry: Entry;
  sent: Promise<readonly Unsent[]>;
  /** Sends again only what the school did not take. What somebody else changed is for the teacher to decide, on the page. */
  again: () => Promise<readonly Unsent[]>;
};
/** Tells the teacher something: what went wrong or, as news, what somebody else did. */
export type Tell = (line: string, isNews?: boolean) => void;

/** What the teacher is told as they leave with a grade that the school does not have. */
export const UNSENT = {
  kept: 'Sem conexão: há nota que ainda não foi gravada. Ela fica guardada neste aparelho e vai quando você entrar de novo aqui. Para sair assim mesmo, toque outra vez.',
  lost: 'Sem conexão: há nota que ainda não foi gravada, e este navegador não consegue guardá-la. Espere a conexão voltar antes de sair.',
};

/** The grades and the activities as they are on the page, each change on its way to the school as it
 * is made, and what it replaced, so the teacher can go back. */
export function useGrades(onTell: Tell, notebook: Pick<Notebook, 'add'>) {
  const [state, setState] = useState(() => ({
    grades: everyone(),
    parts: each(({ parts }) => parts) as Parts,
    /** The final recoveries of each class that was opened; null when they could not be read. */
    recoveries: {} as Readonly<Record<string, ClassRecoveriesV1 | null>>,
  }));
  /** Out of the page's own state: it changes three times with each grade, and the page is not drawn again for it. */
  const [answers] = useState(() => answersOf(NOTHING_TYPED));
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
  /** Each grade on the page as it was typed or as the school has it, in its own place. */
  const become = (list: readonly (Place & { to: Value })[]) => {
    let { grades, recoveries } = latest.current;
    for (const { group, part, student, to } of list) {
      const recovered = recoveries[group];
      if (recoveryTerm(part) === null && grades[group])
        grades = applied(grades, { group, part, values: new Map([[student, to as Mark]]) });
      else if (recovered)
        recoveries = { ...recoveries, [group]: withRecovery(recovered, { part, student, to }) };
    }
    show({ grades, recoveries });
  };
  /** What the page has in a place; nothing when the student or the class is not here any more. */
  const valueAt = ({ group, part, student }: Place): Value | undefined => {
    const term = recoveryTerm(part);
    const { grades, recoveries } = latest.current;
    if (term !== null)
      return recoveries[group]?.find(({ id }) => id === student)?.terms[term - 1]!.recovery;
    const found = grades[group]?.find(({ id }) => id === student);
    return found && markOf(found, part);
  };
  /** With what the page has as the school was just read, and what waits seen over it. */
  const catchUp = (isRead: (place: Place) => boolean = () => true) => {
    for (const item of keeper.stuck()) {
      const now = isRead(item) ? valueAt(item) : undefined;
      if (now !== undefined) keeper.found(item, now);
    }
    become(keeper.pending());
  };
  const showRecoveries = (group: string, found: ClassRecoveriesV1 | null) => {
    const students =
      found?.map((student) => ({ ...student, name: personName(student.name) })) ?? null;
    show({ recoveries: { ...latest.current.recoveries, [group]: students } });
    catchUp((place) => place.group === group && recoveryTerm(place.part) !== null);
  };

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
      store: deviceStore(),
      owner: deviceOwner(),
      onState: answers.post,
      onNow: (place, now) => become([{ ...place, to: now }]),
      termOf: ({ group, part }) => latest.current.parts[group]?.find(({ id }) => id === part)?.term,
      onRecoveries: showRecoveries,
    }),
  );
  /** The page opens again by the teacher's own hand: what waits comes back with it. */
  const isComingIn = useRef(false);
  /** The grades that the teacher, leaving, was told are only on this device. */
  const toldOf = useRef('');
  useEffect(() => {
    keeper.restore();
    catchUp();
    const back = () => void keeper.flush();
    const hidden = () => document.visibilityState === 'hidden' && void keeper.flush(true);
    const leaving = (event: BeforeUnloadEvent) => {
      if (!keeper.isSafe() && !isComingIn.current) event.preventDefault();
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

  /** What the school had where the teacher chose theirs over it: going back is to that one, and not to what the page
   * showed before. */
  const over = useRef(new Map<string, Mark>());
  /** Of a grade that did not go in, which one stays. */
  const decide = (place: Place, isMine: boolean) => {
    const held = keeper.stuck().find((item) => keyOf(item) === keyOf(place));
    if (held && isMine && recoveryTerm(held.part) === null)
      over.current.set(keyOf(held), held.now as Mark);
    keeper.decide(place, isMine);
  };
  /** Changes the grades of an assessment, and gives what they were. */
  const change = ({ group, part, values }: Change): Change | null => {
    const old = new Map<string, Mark>();
    for (const student of latest.current.grades[group]!) {
      const from = markOf(student, part);
      const to = values.get(student.id);
      if (to === undefined) continue;
      const place = { group, part, student: student.id };
      if (to !== from) {
        old.set(student.id, from);
        over.current.delete(keyOf(place));
      }
      // Typed as the school has it, where the teacher was asked which one stays: it is that one.
      else keeper.decide(place, false);
    }
    if (!old.size) return null;
    show({ grades: applied(latest.current.grades, { group, part, values }) });
    for (const [student, from] of old)
      keeper.put({ group, part, student, from, to: values.get(student)! });
    return { group, part, values: old };
  };
  /** Reads what the school has now into the page. With another day, class or trimester the page
   * itself opens again. */
  const renew = (portal: TeachersPortalV1): boolean => {
    if (!keeper.isSafe()) return false;
    if (!isSameSchool(portal)) {
      location.reload();
      return false;
    }
    const { grades: before } = latest.current;
    openSchool(portal);
    const grades = withAbsences(everyone(), absences.current);
    show({
      grades,
      parts: each(({ parts }) => parts),
      recoveries: {},
    });
    catchUp();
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
  const partName = ({ group, part }: Pick<Change, 'group' | 'part'>) =>
    latest.current.parts[group]?.find(({ id }) => id === part)?.name;
  /** Of what was changed, `old` being what there was: what nobody else typed over since. */
  const leftOf = ({ group, part, values: old }: Change, now: ReadonlyMap<string, Mark>) =>
    new Map(
      [...old].flatMap(([student, was]) => {
        const place = { group, part, student };
        if (valueAt(place) !== now.get(student)) return [];
        const held = over.current.get(keyOf(place));
        return [[student, held === undefined ? was : held] as const];
      }),
    );
  /** As it was put in, to be done again. */
  const asPut = (values: ReadonlyMap<string, Mark>, now: ReadonlyMap<string, Mark>) =>
    new Map([...values.keys()].map((id) => [id, now.get(id)!]));
  /** What was changed, to go back on. What somebody else typed over since stays. */
  const doneOf = (was: Change, now: ReadonlyMap<string, Mark>): Done => {
    const { group, part, values: old } = was;
    const students = latest.current.grades[group]!;
    const { label } = classOf(group);
    const name = partName(was) ?? 'avaliação';
    const [only, ...others] = students.filter(({ id }) => old.has(id));
    const many = `${old.size} notas de ${name}, do ${label}`;
    const what = others.length
      ? `as ${many}`
      : `a nota de ${nameIn(only!, students)} em ${name}, do ${label}`;
    const back = (): Back => {
      if (!partName(was)) return { line: `Não desfiz: ${name} não está mais no ${label}.` };
      const values = leftOf(was, now);
      const again = () => {
        setMarks(group, part, asPut(values, now));
      };
      if (!values.size)
        return { line: `Não mexi: ${what}, ${others.length ? 'mudaram' : 'mudou'} depois.` };
      change({ group, part, values });
      if (values.size < old.size)
        return { line: `Desfiz ${values.size} das ${many}. As outras mudaram depois.`, again };
      if (others.length) return { line: `Desfiz: ${what}, voltaram ao que eram.`, again };
      const first = values.get(only!.id)!;
      const went = first === null ? 'saiu' : `voltou a ${written(first)}`;
      return { line: `Desfiz: ${what}, ${went}.`, again };
    };
    return { what, group, part, back, isOver: () => !leftOf(was, now).size };
  };
  const isOf = ({ group, part, values }: Change, place: Place) =>
    place.group === group && place.part === part && values.has(place.student);
  /** The same of several classes, which go back together. */
  const doneOfMany = (list: readonly (Change & { old: Change })[]): Done => {
    const total = list.reduce((sum, { old }) => sum + old.values.size, 0);
    const name = partName(list[0]!) ?? 'avaliação';
    const labels = list.map(({ group }) => `do ${classOf(group).label}`);
    const where = `de ${name}, ${together.format(labels)}`;
    const many = `${total} notas ${where}`;
    const isOne = total === 1;
    const what = isOne ? `a nota ${where}` : `as ${many}`;
    const back = (): Back => {
      const left = list
        .map(({ old, ...now }) => ({ ...now, old: { ...old, values: leftOf(old, now.values) } }))
        .filter(({ old }) => old.values.size && partName(old));
      for (const { old } of left) change(old);
      const went = left.reduce((sum, { old }) => sum + old.values.size, 0);
      const again = () => {
        setManyMarks(left.map((one) => ({ ...one, values: asPut(one.old.values, one.values) })));
      };
      if (!went) return { line: `Não mexi: ${what}, ${isOne ? 'mudou' : 'mudaram'} depois.` };
      if (went < total)
        return { line: `Desfiz ${went} das ${many}. As outras mudaram depois.`, again };
      return {
        line: `Desfiz: ${what}, ${isOne ? 'voltou ao que era' : 'voltaram ao que eram'}.`,
        again,
      };
    };
    // What the school did not take is off the page, and is still to be told and decided.
    const isStuck = () =>
      keeper
        .stuck()
        .some((item) =>
          list.some((one) => isOf(one, item) && one.values.get(item.student) === item.to),
        );
    const isOver = () => list.every(({ old, values }) => !leftOf(old, values).size) && !isStuck();
    return { what, back, isOver };
  };
  /** The grade that is being typed. */
  const typing = useRef<{ entry: Entry; old: Change; at: number } | null>(null);
  /** Whether any of them was another before. */
  const setMarks = (
    group: string,
    part: string,
    values: ReadonlyMap<string, Mark>,
    isTyped = false,
  ): boolean => {
    const old = change({ group, part, values });
    if (!old) return false;
    const { current: last } = typing;
    const at = performance.now();
    // The digits of one grade are one change. What the robot puts in goes back to what was there, also typed.
    const isSame =
      isTyped &&
      last !== null &&
      at - last.at < DIGITS_MS &&
      last.old.group === group &&
      last.old.part === part &&
      last.old.values.has([...values.keys()][0]!);
    const from = isSame ? last.old : old;
    const entry = notebook.add(doneOf(from, values), isSame ? last.entry : undefined);
    typing.current = isTyped ? { entry, old: from, at } : null;
    return true;
  };
  /** What of these grades the school does not have, a class at a time, and why. */
  const unsentOf = (list: readonly Change[]): Unsent[] =>
    list.flatMap((one) => {
      const whys = [
        ...keeper.stuck().map((item) => {
          const { why } = item;
          return [item, typeof why === 'string' ? REFUSALS[why] : 'changed'] as const;
        }),
        ...keeper.pending().map((item) => [item, 'away'] as const),
      ].flatMap(([item, why]) => (isOf(one, item) ? [why] : []));
      return [...new Set(whys)].map((why) => ({
        group: one.group,
        many: whys.filter((other) => other === why).length,
        why,
      }));
    });
  /** One grade in several classes at once: one thing done, with what came of each once it was sent. Nothing when all of
   * them had it already. */
  const setManyMarks = (list: readonly Change[]): ManyMarks | null => {
    const changed = list.flatMap((one) => {
      const old = change(one);
      return old ? [{ ...one, old }] : [];
    });
    if (!changed.length) return null;
    typing.current = null;
    const entry = notebook.add(doneOfMany(changed));
    const send = async () => {
      await keeper.finish();
      return unsentOf(changed);
    };
    const again = () => {
      const refused = keeper.stuck().filter(({ why }) => typeof why === 'string');
      for (const item of refused) if (changed.some((one) => isOf(one, item))) decide(item, true);
      return send();
    };
    return { entry, sent: send(), again };
  };
  const setRecovery = (group: string, student: string, term: TermIdV1, to: RecoveryMarkV1) => {
    const place = { group, part: recoveryPart(term), student };
    const from = valueAt(place);
    if (from === undefined) return;
    if (from === to) return keeper.decide(place, false);
    become([{ ...place, to }]);
    keeper.put({ ...place, from, to });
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
    /** Whether what was typed is saved, and what the school said of each grade. */
    answers,
    decide,
    /** Sends what waits before the teacher signs out; whether they may go. What could not be sent stays
     * on this device and, told so, they go if they ask again: of these same grades. */
    finish: async () => {
      if (await keeper.finish()) return true;
      const left = keeper.pending().map(({ at, ...typed }) => `${keyOf(typed)} ${at}`);
      if (keeper.isKept() && left.join() === toldOf.current) {
        isComingIn.current = true;
        return true;
      }
      toldOf.current = left.join();
      tell.current(keeper.isKept() ? UNSENT.kept : UNSENT.lost);
      return false;
    },
    /** What was changed in a class, with what waited already there. */
    askHistory: async (group: string) => {
      await keeper.finish();
      const found = await readHistory(group);
      const read = found?.map((change) => {
        if (!('name' in change)) return change;
        const named = { ...change, name: personName(change.name) };
        return named.kind === 'mark' && named.part === null
          ? { ...named, partName: recoveryName(named.term!) }
          : named;
      });
      return read ?? null;
    },
    valueAt,
    /** One grade as it was before, on its way as if it was typed; what went wrong, if it did. */
    goBack: async ({ group, part, student }: Place, to: Value): Promise<string | null> => {
      const term = recoveryTerm(part);
      if (term === null) setMarks(group, part, new Map([[student, to as Mark]]));
      else setRecovery(group, student, term, to as RecoveryMarkV1);
      const isGone = await keeper.finish();
      const key = keyOf({ group, part, student });
      if (keeper.stuck().some((item) => keyOf(item) === key))
        return 'Esta nota acabou de mudar. Feche o histórico para dizer qual fica.';
      return isGone ? null : 'Sem conexão: ela volta assim que a internet voltar.';
    },
    recoveries: state.recoveries,
    askRecoveries: async (group: string) => showRecoveries(group, await readRecoveries(group)),
    /** As if they had not been asked for: the page asks. */
    forgetRecoveries: (group: string) => {
      const { [group]: _, ...recoveries } = latest.current.recoveries;
      show({ recoveries });
    },
    setRecovery,
    comeIn: () => {
      isComingIn.current = true;
      location.reload();
    },
    setMarks,
    setManyMarks,
    /** What has a grade in some of the classes, as the school answered it. */
    setParts: (parts: Parts) => {
      for (const [group, list] of Object.entries(parts)) classOf(group).parts = list;
      show({ parts: { ...latest.current.parts, ...parts } });
    },
  };
}
