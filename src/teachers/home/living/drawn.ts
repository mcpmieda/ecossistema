import type { ActionV1, MeasureV1 } from '../../../../shared/teachers/assistant-v1';
import { isMissing, markOf, pointsText, type SchoolClass, type Student } from '../../school';
import { subjectName } from '../../subjects';
import { many, termsOf, WORDS, type Period } from '../measures';
import { MANY_ABSENCES, passingShare, sumOf, type Level } from '../standing';
import type { Choice } from './pieces';

/*
 * An answer that has no page of its own is drawn from what was counted for it: everybody that was looked at, and
 * who fits. How it is drawn comes from the numbers, and never from the question.
 */
/** Somebody that was looked at, in one subject, with what they are compared by or what stands `instead` of it. */
export type Seen = {
  group: SchoolClass;
  student: Student;
  value: number | null;
  fits: boolean;
  instead: string | null;
};
export type Counted = {
  /** What was asked, as it is said over the answer; of a list in its order, only of what and when. */
  title: string;
  /** What goes with it: how many they are of all, and what came of them. */
  line: string;
  measure: MeasureV1;
  first: 'most' | 'least';
  period: Period;
  /** In the order of the answer. */
  seen: readonly Seen[];
  /** The first of a list, one after the other, and not whoever meets something. */
  isRanked: boolean;
  /** They were named, and the title is of them. */
  isNamed?: boolean;
};
export type OfClasses = {
  kind: 'classes';
  action: ActionV1<'classes'>;
  title: string;
  line: string;
  /** What the students of each class are shown by. */
  measure: MeasureV1;
  period: Period;
  /** In the order of the answer, each with who to look at first in it. */
  rows: readonly {
    group: SchoolClass;
    text: string;
    /** What the text is of; nothing of a class by itself. */
    value?: number;
    share: number | null;
    people: readonly Seen[];
    /** Everybody in it. */
    all: readonly Seen[];
  }[];
};
/** What an answer is drawn from, and the request it is of with its classes and its period said: whoever comes back
 * to it has it counted again. */
export type Draws =
  | { kind: 'students'; action: ActionV1<'students'> | ActionV1<'student'>; counted: Counted }
  | OfClasses
  | { kind: 'student'; action: ActionV1<'student'>; group: SchoolClass; student: Student };

/** What somebody has, drawn: how far along to the least, one by one, from one to the other, or only said. */
export type Figure =
  | { kind: 'way'; share: number; least: number }
  | { kind: 'step'; from: number; to: number }
  | { kind: 'said' };
/** The number, large, and the word that goes with it before or after. */
export type Line = {
  subject: string;
  before: string;
  value: string;
  after: string;
  figure: Figure;
};
export type Person = {
  id: string;
  student: Student;
  group: SchoolClass;
  label: string;
  /** As in the room: below what was graded until now, or not. */
  level: Level;
  /** In each subject the teacher has with them, when there is more than one. */
  lines: Line[];
  /** What else is worth knowing of them now. */
  notes: string[];
  /** In a list in its order, which one they are. */
  place?: number;
};
/** By class or, of a list in its order, all together. Of a question about classes, with what each one has. */
export type Block = {
  /** The class. */
  label: string;
  /** Who they are, where there is no class to say. */
  title?: string;
  people: Person[];
  text?: string;
  figure?: Figure;
};
export type Drawn = {
  title: string;
  line: string;
  /** In giant letters behind them: how many they are, what the first has or the class at the front. */
  big: string;
  fits: number;
  blocks: Block[];
  isRanked: boolean;
  /** The class at the front, in an answer about classes. */
  front: SchoolClass | null;
  tone: 'low' | 'high' | 'plain';
};

const COUNTS = new Set<MeasureV1['of']>(['absences', 'undone', 'blank']);
const LOW = new Set<MeasureV1['of']>([...COUNTS, 'missing', 'failed', 'missed', 'recovery']);
const POINTS = new Set<MeasureV1['of']>(['sum', 'missing', 'share', 'below']);
const HIGH = new Set<MeasureV1['of']>(['passed', 'mark', 'final']);

function figureOf(one: Seen, { of }: MeasureV1, period: Period): Figure {
  const { group, student, value } = one;
  if (value === null) return { kind: 'said' };
  if (COUNTS.has(of)) return { kind: 'said' };
  const terms = termsOf(group, period, of);
  if (of === 'change') {
    const [from, to] = [terms.slice(0, 1), terms.slice(-1)].map((some) =>
      sumOf(student, some, period),
    );
    return from && to ? { kind: 'step', from: from.share, to: to.share } : { kind: 'said' };
  }
  const sum = POINTS.has(of) ? sumOf(student, terms, period) : null;
  if (!sum) return { kind: 'said' };
  const least = sum.sum + sum.missing;
  const max = terms.reduce((all, term) => all + term.max, 0);
  return {
    kind: 'way',
    share: sum.sum / max,
    least:
      Math.max(
        least,
        terms.reduce((all, { min }) => all + min, 0),
      ) / max,
  };
}
/** What somebody has, the number apart from its word. */
function saidOf(
  of: MeasureV1['of'],
  value: number | null,
): Pick<Line, 'before' | 'value' | 'after'> {
  if (value === null) return { before: 'sem nota', value: '', after: '' };
  if (of === 'missing') return { before: 'faltam', value: pointsText(value), after: '' };
  if (of === 'sum' || of === 'mark' || of === 'final')
    return { before: '', value: pointsText(value), after: 'pontos' };
  if (of === 'absences')
    return { before: '', value: String(value), after: value === 1 ? 'falta' : 'faltas' };
  return { before: '', value: WORDS[of].text(value), after: '' };
}
/** What is not in the answer and a teacher would want to know with it: two at most. */
function notesOf({ group, student }: Seen, { of }: MeasureV1, period: Period): string[] {
  const parts = termsOf(group, period).flatMap(({ parts: some }) => some);
  const undone = parts.filter(({ id }) => markOf(student, id) === 'NF');
  const blank = parts.filter((part) => isMissing(student, part));
  const notes = [
    of !== 'absences' &&
      (student.absences ?? 0) >= MANY_ABSENCES &&
      many(student.absences!, 'falta') + ' no mês',
    of !== 'undone' &&
      undone.length > 0 &&
      `não fez ${undone.length === 1 ? undone[0]!.name : many(undone.length, 'avaliação').replace('avaliaçãos', 'avaliações')}`,
    of !== 'blank' &&
      blank.length > 0 &&
      blank.length < parts.length &&
      (blank.length === 1 ? '1 nota em branco' : `${blank.length} notas em branco`),
  ];
  return notes.filter((note) => note !== false).slice(0, 2);
}

/** Only of what is about points: whoever misses lessons is not below for it. */
function levelOf({ group, student }: Seen, { of }: MeasureV1, period: Period): Level {
  const sum = POINTS.has(of) ? sumOf(student, termsOf(group, period), period) : null;
  if (!sum) return 'none';
  return sum.below ? 'below' : 'passing';
}
/** The same person in two subjects of the teacher is one. */
function peopleIn(
  seen: readonly Seen[],
  { measure, period }: Pick<Counted, 'measure' | 'period'>,
): Person[] {
  const people = new Map<string, Person>();
  for (const one of seen) {
    const { group, student, value } = one;
    const line = {
      subject: subjectName(group.subject),
      ...(one.instead ? { before: one.instead, value: '', after: '' } : saidOf(measure.of, value)),
      figure: figureOf(one, measure, period),
    };
    const id = `${group.label} ${student.number}`;
    const known = people.get(id);
    if (known) known.lines.push(line);
    else
      people.set(id, {
        id,
        student,
        group,
        label: group.label,
        level: levelOf(one, measure, period),
        lines: [line],
        notes: notesOf(one, measure, period),
      });
  }
  return [...people.values()];
}
/** The first ones of a list, as it is said over them. */
const FIRSTS: Partial<Record<MeasureV1['of'], readonly [most: string, least: string]>> = {
  sum: ['com mais pontos', 'com menos pontos'],
  missing: ['mais longe do mínimo', 'mais perto do mínimo'],
  share: ['com maior aproveitamento', 'com menor aproveitamento'],
  change: ['que mais subiram', 'que mais caíram'],
  mark: ['com as maiores notas', 'com as menores notas'],
  final: ['com mais pontos no fim do ano', 'com menos pontos no fim do ano'],
  absences: ['com mais faltas no mês', 'com menos faltas no mês'],
  undone: ['com mais avaliações sem fazer', 'com menos avaliações sem fazer'],
  blank: ['com mais notas em branco', 'com menos notas em branco'],
};
const classesOf = (groups: Iterable<SchoolClass>) => new Set([...groups].map(({ label }) => label));
function titleOf({ title, measure, first, isRanked, isNamed }: Counted, fits: number): string {
  if (isNamed) return title;
  // What is said of many is said of one.
  if (!isRanked && fits === 1) return `1 aluno ${title.replaceAll('ados na', 'ado na')}`;
  if (!isRanked) return `${many(fits, 'aluno')} ${title}`;
  const words = FIRSTS[measure.of]?.[first === 'most' ? 0 : 1];
  if (!words) return title;
  const who = fits === 1 ? 'O aluno' : `Os ${fits}`;
  return `${who} ${words}${title}`;
}
function ofStudents(counted: Counted): Drawn {
  const { line, measure, seen, isRanked } = counted;
  const people = peopleIn(
    seen.filter(({ fits }) => fits),
    counted,
  );
  const all = new Set(seen.map(({ group, student }) => `${group.label} ${student.number}`)).size;
  const classes = classesOf(seen.map(({ group }) => group)).size;
  const labels = classesOf(people.map(({ group }) => group));
  const inClass = [...labels].map((label) => ({
    label,
    people: people.filter((one) => one.label === label),
  }));
  inClass.sort((a, b) => b.people.length - a.people.length);
  const fits = people.length;
  let tone: Drawn['tone'] = 'plain';
  if (LOW.has(measure.of)) tone = 'low';
  else if (POINTS.has(measure.of) || HIGH.has(measure.of)) tone = 'high';
  return {
    title: titleOf(counted, fits),
    line: line || `${all} alunos, ${classes} turmas`,
    big: isRanked ? (people[0]?.lines[0]?.value ?? '') : String(fits),
    fits,
    blocks: isRanked
      ? [{ label: '', people: people.map((one, at) => ({ ...one, place: at + 1 })) }]
      : inClass,
    isRanked,
    front: null,
    tone,
  };
}
/** As many of each class as are seen at once. */
const FIRST = 3;
/** And when it is the only one. */
const OF_ONE = 8;
/** The classes side by side, each with who to look at first in it. */
function ofClasses(draws: OfClasses): Drawn {
  const { title, line, period, rows } = draws;
  const [{ group: front }] = rows as [OfClasses['rows'][number]];
  const isOne = rows.length === 1;
  return {
    title,
    line,
    big: front.label,
    fits: 0,
    blocks: rows.map(({ group, text, share, people }) => ({
      // The page is of it already.
      ...(isOne
        ? { label: '', title: WORDS[draws.measure.of].most }
        : { label: group.label, text }),
      figure:
        share === null
          ? undefined
          : {
              kind: 'way',
              share: share / 100,
              least: passingShare(termsOf(group, period)[0]!) / 100,
            },
      people: peopleIn(people.slice(0, isOne ? OF_ONE : FIRST), draws),
    })),
    isRanked: false,
    front,
    tone: 'plain',
  };
}
/** An answer in a few words, beside its page. */
export function headlineOf(draws: Draws): string {
  if (draws.kind === 'student') return `${draws.student.name}, ${draws.group.label}.`;
  return `${drawn(draws).title}.`;
}
export const drawn = (draws: Exclude<Draws, { kind: 'student' }>): Drawn =>
  draws.kind === 'students' ? ofStudents(draws.counted) : ofClasses(draws);
/** Only some of whoever the answer is of, as they are in it. Of classes, also who was not among the first. */
export function onlyOf(
  draws: Exclude<Draws, { kind: 'student' }>,
  { blocks }: Drawn,
  { who, group: of }: Choice,
): Block[] {
  const some = new Set(who);
  const all =
    draws.kind === 'students'
      ? blocks
      : draws.rows.flatMap(({ group, all: everyone }, at) => {
          if (of && of !== group.id) return [];
          const own = blocks[at]!;
          return { ...own, title: own.title && '', people: peopleIn(everyone, draws) };
        });
  return all
    .map((block) => ({ ...block, people: block.people.filter(({ id }) => some.has(id)) }))
    .filter(({ people }) => people.length);
}
