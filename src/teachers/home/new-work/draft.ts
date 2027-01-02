import type { ActionV1 } from '../../../../shared/teachers/assistant-v1';
import type { TeachersPortalChangeV1 } from '../../../../shared/teachers/portal-v1';
import {
  classOf,
  classTerm,
  DAY_NAMES,
  dateOf,
  firstWord,
  longDay,
  SCHOOL,
  takesGrades,
  whyOff,
  type ClassTerm,
  type SchoolClass,
  type Term,
} from '../../school';
import {
  hasRoom,
  LONGEST_NAME,
  POINTS,
  typedIn,
  weekendOf,
  type ClassHere,
  type Typed,
} from '../activity';
import { ALL, groupsCalled, Unanswered, type Known } from '../answers';
import { capital, nameOf, together } from '../measures';

/*
 * The new activity the robot has open in the middle of the page: what was said of it until now, whatever is
 * missing. It waits there for the teacher's yes, and what is asked next is first of it.
 */
export type Draft = Typed & {
  /** The trimester, and the classes it is for, by their ids. */
  term: Term['id'];
  classes: readonly string[];
  /** How many times the robot wrote in it: the boxes of the days begin again with what it wrote. */
  told: number;
  /** The last to write in it was the teacher, by hand: what is there does not have to be said back. */
  isTyped?: boolean;
  /** Something in it changed, and the same is still missing. */
  isAskedAgain?: boolean;
};
const termIn = (id: Term['id'], group: SchoolClass): ClassTerm =>
  classTerm(
    SCHOOL.terms.find((term) => term.id === id)!,
    group.parts,
  );
/** Where it may go: the teacher's classes of its subject that take grades in the trimester and, before there is
 * one, every class of theirs. */
export function placesOf({ term, classes }: Pick<Draft, 'term' | 'classes'>): ClassHere[] {
  const subjects = new Set(classes.map((id) => classOf(id).subject));
  return SCHOOL.classes
    .filter(({ subject }) => !subjects.size || subjects.has(subject))
    .map((group) => ({ group, students: group.students, term: termIn(term, group) }))
    .filter((place) => takesGrades(place.term, place.group));
}
/** Where it goes, the class with less left to give first: what fits there fits in all of them. */
export const chosenOf = (draft: Draft): ClassHere[] =>
  placesOf(draft)
    .filter(({ group }) => draft.classes.includes(group.id))
    .sort((one, other) => typedIn(draft, one.term).free - typedIn(draft, other.term).free);

/** The classes that were said. Of one with two subjects of theirs, and none said, it is the one it has already or nobody
 * here knows which; and all of them are the ones of the subject in sight. */
function classesIn(
  { classes }: ActionV1<'activity'>,
  known: Known,
  now: Draft | null,
): SchoolClass[] {
  const { inSight, group } = known;
  const subjects = new Set(now?.classes.map((id) => classOf(id).subject));
  if (classes.includes(ALL)) {
    const own = SCHOOL.classes.filter(({ subject }) => subject === group.subject);
    return inSight || own.length === SCHOOL.classes.length ? own : [];
  }
  return [
    ...new Set(
      classes.flatMap((name) => {
        const found = groupsCalled(name, known);
        const own = found.length > 1 ? found.filter(({ subject }) => subjects.has(subject)) : found;
        return own.length === 1 ? own : [];
      }),
    ),
  ];
}
/** The trimester it is for: the one that was said, the one in sight or, when that one takes no grades, the
 * one that does. */
function termFor(
  { when, classes }: ActionV1<'activity'>,
  said: readonly SchoolClass[],
  known: Known,
  now: Draft | null,
): Term['id'] {
  const shown = known.termOf(known.group.id);
  const isOpen = (term: Term) =>
    (said.length ? said : SCHOOL.classes).some((group) => takesGrades(term, group));
  const termOf = (id: string | undefined) => SCHOOL.terms.find((term) => String(term.id) === id);
  const asked = termOf(when) ?? termOf(now ? String(now.term) : undefined);
  const term = asked ?? (isOpen(shown) ? shown : SCHOOL.terms.find(isOpen)) ?? shown;
  const shut = classes.includes(ALL) ? undefined : said.find((group) => !takesGrades(term, group));
  if (shut || !isOpen(term)) {
    const where = shut ? ` do ${nameOf(shut)}` : '';
    throw new Unanswered(`O ${term.name}${where} não recebe atividade nova agora.`);
  }
  return term.id;
}
/** "{7A:4} e Golias", as Claude read it, with the name back: who it is of does not matter here. */
const withNames = (name: string, { grades }: Known) =>
  name.replace(
    /\{?\b(\w+):(\d+)\}?(?:\|\{?\w+:\d+\}?)*/gu,
    (ref, label: string, number: string) => {
      const group = SCHOOL.classes.find((one) => one.label === label);
      const who = group && grades[group.id]!.find((one) => one.number === Number(number));
      return who ? firstWord(who.name) : ref;
    },
  );
/** The teacher does not want the name there is, and did not say another one. */
export const NO_NAME = 'apagar';
/** As many names as are suggested at once. */
const MOST_IDEAS = 4;
/** Nothing said of it: each thing is put where it is said. */
export const NOTHING_SAID: Omit<ActionV1<'activity'>, 'do'> = {
  classes: [],
  when: '',
  name: '',
  ideas: [],
  max: 0,
  from: '',
  to: '',
};
/** The names Claude suggests, each as what is done once the teacher touches it. */
export const ideasOf = ({ ideas }: ActionV1<'activity'>, known: Known) =>
  ideas
    .map((idea) => capital(withNames(idea, known).trim().slice(0, LONGEST_NAME)))
    .filter(Boolean)
    .slice(0, MOST_IDEAS)
    .map((name) => ({ label: name, action: { do: 'activity' as const, ...NOTHING_SAID, name } }));
/** The days that were said or, without any of this year, the ones there are. */
function daysFor(
  { from, to }: ActionV1<'activity'>,
  now: Draft | null,
): Pick<Draft, 'from' | 'to'> {
  const said = [from, to].filter((day) => day.startsWith(`${SCHOOL.year}-`));
  const [first, last = first] = said;
  if (!first) return { from: now?.from ?? null, to: now?.to ?? null };
  return { from: first, to: last === first ? null : last! };
}
/** Where a new one goes when no class was said: to the one in sight, or to the only one there is. */
function usualIn({ inSight, group }: Known): readonly SchoolClass[] {
  if (inSight) return [group];
  return SCHOOL.classes.length === 1 ? SCHOOL.classes : [];
}
/** A new one with what was said, or the one that waits with what changes in it. */
export function drafted(action: ActionV1<'activity'>, known: Known, now: Draft | null): Draft {
  const said = classesIn(action, known, now);
  const term = termFor(action, said, known, now);
  const classes = (said.length ? said : usualIn(known))
    .filter((group) => takesGrades(termIn(term, group), group))
    .map(({ id }) => id);
  const { name: own, worth, told } = now ?? { name: '', worth: '', told: 0 };
  const name = action.name === NO_NAME ? '' : own;
  const given = action.name === NO_NAME ? '' : withNames(action.name, known).trim();
  const next = {
    term,
    classes: now && !said.length ? now.classes : classes,
    name: capital(given.slice(0, LONGEST_NAME)) || name,
    worth: action.max > 0 ? POINTS.format(action.max) : worth,
    ...daysFor(action, now),
    told: told + 1,
  };
  const isAskedAgain = now !== null && lacksIn(now).join() === lacksIn(next).join();
  return isAskedAgain ? { ...next, isAskedAgain } : next;
}

/** What is still to be said, in the order it is asked. */
const ASKED = {
  name: 'qual é o nome',
  worth: 'quanto vale',
  day: 'que dia é',
  classes: 'de qual turma é',
} as const;
export type Lack = keyof typeof ASKED;
export function lacksIn({ name, worth, from, to, classes }: Draft): Lack[] {
  const has = { name: name.trim(), worth, day: from ?? to, classes: classes.length };
  return (Object.keys(ASKED) as Lack[]).filter((one) => !has[one]);
}
const dayTold = (day: string) => {
  const date = dateOf(day);
  const letivo = SCHOOL.saturdays.has(day) ? ' letivo' : '';
  return `${DAY_NAMES[date.getDay()]!.replace('-feira', '')}${letivo}, ${longDay(date)}`;
};
/** What is in it, in words. */
export function toldOf({ name, worth, from, to, classes }: Draft): string[] {
  const [start, end] = [from ?? to, to ?? from];
  const days = start && end && start !== end ? `de ${dayTold(start)} a ${dayTold(end)}` : start;
  return [
    name.trim() && `“${name.trim()}”`,
    worth && `${worth} ${worth === '1' ? 'ponto' : 'pontos'}`,
    start && (start === end ? dayTold(start) : days),
    classes.length &&
      `para ${classes.length === 1 ? 'o ' : ''}${together.format(classes.map((id) => nameOf(classOf(id))))}`,
  ].filter((one): one is string => Boolean(one));
}
/** Why it cannot go as it is, where something in it is wrong; null when it is only not finished. */
function wrongIn(draft: Draft): string | null {
  const [tight] = chosenOf(draft);
  if (!tight) return null;
  const where = `O ${nameOf(tight.group)}`;
  const { max, over, free, period } = typedIn(draft, tight.term);
  if (!hasRoom(tight, null))
    return free > 0
      ? `${where} já tem dez atividades no ${tight.term.name}.`
      : `${where} não tem mais pontos para distribuir no ${tight.term.name}.`;
  if (max !== null && over)
    return `${where} só tem ${POINTS.format(free)} para distribuir. Quanto vale?`;
  return period.problem ?? null;
}
/** The days of it that are of a weekend, without lessons: they seldom are the right ones, and the teacher is asked. */
export const weekendsIn = ({ from, to }: Pick<Draft, 'from' | 'to'>) =>
  [...new Set([from, to])].flatMap((day) => {
    const name = day && weekendOf(day);
    return day && name ? [{ day, name }] : [];
  });
/** The ones of the week without lessons, with what the calendar says of them: the teacher is asked too. */
export const daysOffIn = ({ from, to }: Pick<Draft, 'from' | 'to'>) =>
  [...new Set([from, to])].flatMap((day) => {
    const why = day && !weekendOf(day) ? whyOff(day) : null;
    return day && why !== null ? [{ day, why }] : [];
  });
/** What the robot says while it waits: what is wrong, what is missing or whether it may go. */
export function lineOf(draft: Draft): string {
  const wrong = wrongIn(draft);
  if (wrong) return wrong;
  const lacks = lacksIn(draft).map((one) => ASKED[one]);
  const told = draft.isTyped ? '' : `${toldOf(draft).join(', ')}. `;
  // The same question once more, alone, would be as if nothing had been heard: what there is by now is told with it.
  if (lacks.length) return `${draft.isAskedAgain ? told : ''}${capital(together.format(lacks))}?`;
  const weekends = weekendsIn(draft).map(({ name }) => `num ${name}`);
  const { from, to } = draft;
  const isPeriod = from && to && from !== to;
  const onDay = (day: string) => (isPeriod ? `Dia ${longDay(dateOf(day))}` : 'Nesse dia');
  const doubts = [
    ...(weekends.length ? [`Cai ${together.format(weekends)}.`] : []),
    ...daysOffIn(draft).map(({ day, why }) => `${onDay(day)} não tem aula${why}.`),
  ];
  return told + (doubts.length ? `${doubts.join(' ')} Gravo assim mesmo?` : 'Posso gravar?');
}
/** Whether the school may take it as it is. */
export const isReady = (draft: Draft): boolean =>
  wrongIn(draft) === null &&
  lacksIn(draft).length === 0 &&
  typedIn(draft, chosenOf(draft)[0]!.term).isReady;
/** It is in the page, for whoever reads the next request, with how much is still left to give. */
export function cardTold(draft: Draft): string {
  const [tight] = chosenOf(draft);
  const room = tight
    ? ` Ainda há ${POINTS.format(typedIn(draft, tight.term).free)} pontos para distribuir em atividades no ${nameOf(tight.group)}.`
    : '';
  const lacks = lacksIn(draft).map((one) => ASKED[one]);
  const has = toldOf(draft).join(', ') || 'nada';
  return `Cartão aberto na tela: atividade nova, ainda sem gravar. Tem: ${has}. Falta: ${
    lacks.join(', ') || 'só o sim do professor'
  }.${room}`;
}

/** The same that the window of "Nova atividade" sends. */
export function changeOf(draft: Draft): Extract<TeachersPortalChangeV1, { operation: 'activity' }> {
  const [id, ...also] = draft.classes as readonly [string, ...string[]];
  const { max } = typedIn(draft, termIn(draft.term, classOf(id)));
  const { name, from = null, to = null, term } = draft;
  return {
    operation: 'activity',
    id,
    also,
    part: null,
    term,
    name: name.trim(),
    max: max!,
    from,
    to,
  };
}
/** The classes it goes to that have one with its name already. */
export function sameNamed(draft: Draft): string[] {
  const name = draft.name.trim().toLocaleLowerCase('pt-BR');
  const isSame = (part: { name: string }) => part.name.toLocaleLowerCase('pt-BR') === name;
  return name
    ? chosenOf(draft)
        .filter(({ term }) => term.parts.some(isSame))
        .map(({ group }) => nameOf(group))
    : [];
}
