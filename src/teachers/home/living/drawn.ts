import type { MeasureV1 } from '../../../../shared/teachers/assistant-v1';
import { isMissing, markOf, pointsText, type SchoolClass, type Student } from '../../school';
import { subjectName } from '../../subjects';
import { many, sumOf, termsOf, valueOf, WORDS, type Period } from '../measures';
import { MANY_ABSENCES, type Level } from '../standing';

/*
 * An answer that has no page of its own is drawn from what was counted for it: everybody that was looked at, and
 * who fits. How it is drawn comes from the numbers, and never from the question.
 */
/** Somebody that was looked at, in one subject. */
export type Seen = { group: SchoolClass; student: Student; value: number | null; fits: boolean };
export type Counted = {
  /** What was asked, as it is said over the answer. */
  title: string;
  measure: MeasureV1;
  period: Period;
  /** In the order of the answer. */
  seen: readonly Seen[];
  /** The first of a list, one after the other, and not whoever meets something. */
  isRanked: boolean;
};

/** What somebody has, drawn: how far along to the least, one by one, from one to the other, or only said. */
export type Figure =
  | { kind: 'way'; share: number; least: number }
  | { kind: 'ones'; value: number }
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
};
/** By class or, of a list in its order, all together. Of a question about classes, with what each one has. */
export type Block = {
  label: string;
  people: Person[];
  text?: string;
  figure?: Figure;
  level?: Level;
};
export type Cluster = { label: string; all: number; fits: number };
export type Drawn = {
  title: string;
  /** In giant letters behind them: how many they are, what the first has or the class at the front. */
  big: string;
  fits: number;
  all: number;
  clusters: Cluster[];
  blocks: Block[];
  isRanked: boolean;
  tone: 'low' | 'high' | 'plain';
};

const COUNTS = new Set<MeasureV1['of']>(['absences', 'undone', 'blank']);
const LOW = new Set<MeasureV1['of']>([...COUNTS, 'missing', 'failed', 'missed', 'recovery']);
const POINTS = new Set<MeasureV1['of']>(['sum', 'missing', 'share', 'below']);

function figureOf(one: Seen, { of }: MeasureV1, period: Period): Figure {
  const { group, student, value } = one;
  if (value === null) return { kind: 'said' };
  if (COUNTS.has(of)) return { kind: 'ones', value };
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
function peopleIn(seen: readonly Seen[], { measure, period }: Counted): Person[] {
  const people = new Map<string, Person>();
  for (const one of seen) {
    const { group, student, value } = one;
    const line = {
      subject: subjectName(group.subject),
      ...saidOf(measure.of, value),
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
export function drawn(counted: Counted): Drawn {
  const { title, measure, seen, isRanked } = counted;
  const people = peopleIn(
    seen.filter(({ fits }) => fits),
    counted,
  );
  const everybody = new Map(
    seen.map(({ group, student }) => [`${group.label} ${student.number}`, group.label]),
  );
  const labels = [...new Set(everybody.values())].sort();
  const in_ = (label: string) => people.filter((one) => one.label === label);
  const clusters = labels.map((label) => ({
    label,
    all: [...everybody.values()].filter((one) => one === label).length,
    fits: in_(label).length,
  }));
  const blocks = isRanked
    ? [{ label: '', people }]
    : clusters
        .filter(({ fits }) => fits)
        .sort((a, b) => b.fits - a.fits)
        .map(({ label }) => ({ label, people: in_(label) }));
  return {
    title,
    big: isRanked ? (people[0]?.lines[0]?.value ?? '') : String(people.length),
    fits: people.length,
    all: everybody.size,
    clusters,
    blocks,
    isRanked,
    tone: LOW.has(measure.of)
      ? 'low'
      : POINTS.has(measure.of) || measure.of === 'passed'
        ? 'high'
        : 'plain',
  };
}
/** The classes side by side, each with who is the furthest behind in it. */
export function drawnClasses(
  title: string,
  rows: readonly { group: SchoolClass; share: number; least: number; low: readonly Seen[] }[],
  period: Period,
): Drawn {
  const measure: MeasureV1 = { of: 'missing', part: '' };
  const blocks = rows.map(({ group, share, least, low }) => ({
    label: group.label,
    text: `${Math.round(share)}%`,
    level: share < least ? ('below' as const) : ('passing' as const),
    figure: { kind: 'way', share: share / 100, least: least / 100 } as const,
    people: peopleIn(low.slice(0, 3), { title, measure, period, seen: low, isRanked: false }),
  }));
  const clusters = rows.map(({ group, low }) => ({
    label: group.label,
    all: group.students.length,
    fits: low.length,
  }));
  const all = clusters.reduce((sum, one) => sum + one.all, 0);
  return {
    title,
    big: rows[0]!.group.label,
    fits: 0,
    all,
    clusters,
    blocks,
    isRanked: false,
    tone: 'low',
  };
}
export const valuesOf = (groups: readonly SchoolClass[], measure: MeasureV1, period: Period) =>
  groups.flatMap((group) =>
    group.students.map((student) => ({
      group,
      student,
      value: valueOf(
        { group, student, students: group.students, end: () => undefined },
        measure,
        period,
      ),
    })),
  );
