import type { ActionV1, MeasureV1, WhenV1 } from '../../../shared/teachers/assistant-v1';
import type { FinalV1, RecoveryMarkV1 } from '../../../shared/teachers/portal-v1';
import {
  classTerm,
  isMissing,
  markOf,
  pointsText,
  SCHOOL,
  type ClassTerm,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import { subjectName } from '../subjects';
import { hasStarted, levelIn, passingShare, standingOf } from './standing';
import { partCalled } from './understand';

/*
 * What students are compared by, in a trimester or in the whole year, and how each measure is said. A
 * student is written "{6A:4}" until the line is shown, so that no name is in what is remembered.
 */
export const together = new Intl.ListFormat('pt-BR');
export const total = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0);
export const round = (value: number) => Math.round(value * 100) / 100;
export const many = (value: number, one: string) => `${value} ${one}${value === 1 ? '' : 's'}`;
/** "96%" and, of next to none or of nearly all, "0,3%". */
export function percentOf(some: number, all: number): string {
  const share = (some / all) * 100;
  const digits = share < 1 || share > 99 ? 1 : 0;
  return `${share.toLocaleString('pt-BR', { maximumFractionDigits: digits })}%`;
}
export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
export const small = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** A class as the teacher calls it: with the subject only when they have more than one there. */
export const nameOf = ({ label, subject }: SchoolClass) =>
  SCHOOL.classes.filter((group) => group.label === label).length > 1
    ? `${label} ${subjectName(subject)}`
    : label;
export const refOf = ({ label }: SchoolClass, { number }: Pick<Student, 'number'>) =>
  `{${label}:${number}}`;

export type Period = Exclude<WhenV1, ''>;
export const begun = () => SCHOOL.terms.filter(({ state }) => state !== 'ahead');
/** The final recovery began: whoever passes does so in the year. */
export const isEnding = () => SCHOOL.recovery.state !== 'ahead';
export function inPeriod(period: Period, of?: MeasureV1['of']): string {
  if (of === 'change') {
    const [from, to] = [begun()[0]!.id, begun().at(-1)!.id];
    return period === 'year'
      ? `do ${from}º para o ${to}º trimestre`
      : `do ${Number(period) - 1}º para o ${period}º trimestre`;
  }
  return period === 'year' ? 'no ano' : `no ${period}º trimestre`;
}
/** The trimesters of a period as a class has them; of a change, with the one before. */
export const termsOf = ({ parts }: SchoolClass, period: Period, of?: MeasureV1['of']) => {
  const last = Number(period);
  const isOf = (id: number) => id === last || (of === 'change' && id === last - 1);
  return begun()
    .filter(({ id }) => period === 'year' || isOf(id))
    .map((term) => classTerm(term, parts));
};

/** What a student has in the trimesters of a period; null while nothing is graded. Whoever is `below` is
 * so for what was graded until now, and `missing` is always to the least of the whole of it: of the year,
 * also of its trimesters to come. */
export function sumOf(student: Student, terms: readonly ClassTerm[], period: Period) {
  const graded = terms
    .map((term) => ({ term, standing: standingOf(student, term) }))
    .filter(({ standing }) => standing.sum !== null);
  if (!graded.length) return null;
  const sum = round(total(graded.map(({ standing }) => standing.sum!)));
  const worth = total(graded.map(({ term, standing }) => term.max - standing.left));
  const [min, max] = [total(terms.map((term) => term.min)), total(terms.map((term) => term.max))];
  const least = period === 'year' ? SCHOOL.points.minimumApprovalMilli / 1000 : min;
  const share = worth ? Math.min(100, (sum / worth) * 100) : 100;
  return {
    sum,
    share,
    missing: Math.max(0, round(least - sum)),
    below: share < passingShare({ min, max }) ? 1 : 0,
  };
}

export type Somebody = {
  group: SchoolClass;
  student: Student;
  /** The whole class. */
  students: readonly Student[];
  /** How their year ended in the subject; nothing while it did not. */
  end: () => FinalV1 | undefined;
};
type End = FinalV1['result'];
/** The ends of a year that each of them is. Whom the regimento failed takes no final recovery. */
export const ENDED_AS = {
  recovery: ['passed', 'failed', 'missed', 'to-come'],
  passed: ['direct', 'passed'],
  failed: ['failed', 'missed', 'regiment'],
  pending: ['to-come'],
  missed: ['missed'],
} as const satisfies Partial<Record<MeasureV1['of'], readonly End[]>>;
/** What is of the end of the year, whatever the trimester. */
export const isOfEnd = ({ of }: Pick<MeasureV1, 'of'>) => of === 'final' || of in ENDED_AS;
/** Whoever is one of these took the final recovery. */
export const IN_IT = new Set<MeasureV1['of']>(['recovery', 'pending', 'missed']);
export const tookIt = ({ of, value }: ActionV1<'students'>['where'][number]) =>
  IN_IT.has(of) && value === 1;
/** Whether a student is below in an assessment, for what it is worth, as each grade is colored; null without a
 * grade in it. */
function belowIn(student: Student, part: string, terms: readonly ClassTerm[]): number | null {
  const levels = terms.flatMap((term) => {
    const own = partCalled(part, term);
    return own ? [levelIn(markOf(student, own.id), own, term)] : [];
  });
  const level = levels.find((one) => one !== 'none');
  return level ? Number(level === 'below') : null;
}
/** What a student has of something in a period; null while there is nothing, or the class has not that
 * assessment. */
export function valueOf(
  { group, student, students, end }: Somebody,
  { of, part }: MeasureV1,
  period: Period,
): number | null {
  const terms = termsOf(group, period, of);
  const parts = terms.flatMap((term) => (part ? (partCalled(part, term) ?? []) : term.parts));
  if (part && !parts.length) return null;
  /** "Não fez" the parallel test because there was no need to. */
  const isSpared = ({ kind, term }: Part) =>
    kind === 'paralela' && terms.some((one) => one.id === term && standingOf(student, one).spared);
  switch (of) {
    case 'absences':
      return student.absences;
    case 'size':
      return 1;
    case 'final':
      return end()?.total ?? null;
    case 'recovery':
    case 'passed':
    case 'failed':
    case 'pending':
    case 'missed': {
      const ends: readonly End[] = ENDED_AS[of];
      const ended = end();
      return ended ? Number(ends.includes(ended.result)) : null;
    }
    case 'mark': {
      const marks = parts.map(({ id }) => markOf(student, id)).filter((mark) => mark !== null);
      return marks.length ? round(total(marks.map((mark) => (mark === 'NF' ? 0 : mark)))) : null;
    }
    case 'below':
      if (part) return belowIn(student, part, terms);
      return sumOf(student, terms, period)?.below ?? null;
    case 'undone':
      return parts.filter((one) => markOf(student, one.id) === 'NF' && !isSpared(one)).length;
    case 'blank':
      // One that nobody has yet is only still to be typed when it is the one asked for.
      return parts.filter(
        (one) =>
          (part || hasStarted(students, one.id)) && isMissing(student, one) && !isSpared(one),
      ).length;
    case 'change': {
      const [before, after] = [terms.slice(0, 1), terms.slice(-1)].map((one) =>
        sumOf(student, one, period),
      );
      return terms.length > 1 && before && after ? after.share - before.share : null;
    }
    default:
      return sumOf(student, terms, period)?.[of] ?? null;
  }
}

/** How a measure is said: over a list, from the most and from the least; as what is counted; and by
 * itself, as it is lit over a student. */
type Words = { most: string; least: string; noun: string; text: (value: number) => string };
/** Of what is met or not, `most` is of who meets it. */
const met = (most: string, least: string, noun = `alunos ${small(most)}`): Words => ({
  most,
  least,
  noun,
  text: String,
});
export const WORDS: Record<MeasureV1['of'], Words> = {
  sum: { most: 'Maior soma', least: 'Menor soma', noun: 'soma', text: pointsText },
  missing: {
    most: 'Mais longe do mínimo',
    least: 'Mais perto do mínimo',
    noun: 'pontos que faltam',
    text: (value) => `−${pointsText(value)}`,
  },
  below: met('Abaixo', 'Na média'),
  share: {
    most: 'Maior aproveitamento',
    least: 'Menor aproveitamento',
    noun: 'aproveitamento',
    text: (value) => `${Math.round(value)}%`,
  },
  change: {
    most: 'Quem mais subiu',
    least: 'Quem mais caiu',
    noun: 'mudança no aproveitamento',
    text: (value) => `${value < 0 ? '−' : '+'}${Math.abs(Math.round(value))}%`,
  },
  mark: { most: 'Maior nota', least: 'Menor nota', noun: 'nota', text: pointsText },
  undone: {
    most: 'Mais avaliações sem fazer',
    least: 'Menos avaliações sem fazer',
    noun: 'avaliações sem fazer',
    text: (value) => `${value} sem fazer`,
  },
  blank: {
    most: 'Mais notas em branco',
    least: 'Menos notas em branco',
    noun: 'notas em branco',
    text: (value) => `${value} em branco`,
  },
  absences: {
    most: 'Mais faltas no mês',
    least: 'Menos faltas no mês',
    noun: 'faltas no mês',
    text: (value) => (value ? many(value, 'falta') : 'nenhuma falta'),
  },
  size: { most: 'Mais alunos', least: 'Menos alunos', noun: 'alunos', text: String },
  final: {
    most: 'Mais pontos no fim do ano',
    least: 'Menos pontos no fim do ano',
    noun: 'pontos no fim do ano',
    text: pointsText,
  },
  recovery: met('De recuperação final', 'Sem recuperação final'),
  passed: met('Aprovados na matéria', 'Não aprovados na matéria', 'aprovados na matéria'),
  failed: met('Reprovados na matéria', 'Não reprovados na matéria', 'reprovados na matéria'),
  pending: met('Aguardando nota da recuperação final', 'Sem nota da recuperação final a aguardar'),
  missed: met('Com N/C na recuperação final', 'Sem N/C na recuperação final'),
};
/** Whether a student only is it, or is not. */
export const isEither = ({ of }: Pick<MeasureV1, 'of'>) => of === 'below' || of in ENDED_AS;
/** "60%": what a student needs of what was graded so far. */
export const passing = () => {
  const { minimumApprovalMilli: min, annualMaximumMilli: max } = SCHOOL.points;
  return `${Math.round(passingShare({ min, max }))}%`;
};
export const ofPart = (part: string) => (part ? ` em ${part}` : '');
/** How the year ended, as it is said of a student. */
const END_WORDS: Readonly<Record<End, string>> = {
  direct: 'passou sem recuperação',
  passed: 'passou na recuperação final',
  failed: 'não passou na recuperação final',
  missed: 'não passou: N/C na recuperação final',
  'to-come': 'está de recuperação final, e falta nota',
  regiment: 'não passou, pelo regimento, sem recuperação final',
};
function recoveryTold(mark: RecoveryMarkV1): string {
  if (mark === null) return 'sem nota';
  return mark === 'NC' ? 'N/C' : pointsText(mark);
}
/** "Passou na recuperação final (30,0 no 2º trimestre), com 60,0 no fim do ano". */
export function endTold({ result, total: points, taken = [] }: FinalV1): string {
  const each = together.format(taken.map(({ term, mark }) => `${recoveryTold(mark)} no ${term}º`));
  const isKnown = result === 'passed' || result === 'failed';
  return (
    END_WORDS[result] +
    (each && ` (${each} trimestre)`) +
    (isKnown ? `, com ${pointsText(points)} no fim do ano` : '')
  );
}
/** After a name: "com 38,0", "faltam 2,0", "4 faltas". */
export function told(of: MeasureV1['of'], value: number): string {
  if (of === 'missing') return `${value === 1 ? 'falta' : 'faltam'} ${pointsText(value)}`;
  const text = WORDS[of].text(value);
  return ['sum', 'share', 'mark', 'final'].includes(of) ? `com ${text}` : text;
}

export type Condition = ActionV1<'students'>['where'][number];
/** `words` go before a value, and `far` before the points to the least. */
type Sign = { words: string; far: string; holds: (has: number, value: number) => boolean };
const SIGNS: Record<Condition['is'], Sign> = {
  '>': { words: 'acima de', far: 'a mais de', holds: (has, value) => has > value },
  '>=': { words: 'de pelo menos', far: 'a pelo menos', holds: (has, value) => has >= value },
  '<': { words: 'abaixo de', far: 'a menos de', holds: (has, value) => has < value },
  '<=': { words: 'de até', far: 'a até', holds: (has, value) => has <= value },
  '=': { words: 'igual a', far: 'a', holds: (has, value) => has === value },
};
export const holds = ({ is, value }: Condition, has: number | null) =>
  has !== null && SIGNS[is].holds(has, value);
/** What is counted, and not measured in points or shares. */
const isCount = (of: MeasureV1['of']) => ['undone', 'blank', 'absences'].includes(of);
/** A condition of there being any of it, whatever it is. */
function someOf({ of, part }: MeasureV1): string | null {
  if (of === 'missing') return 'abaixo do mínimo';
  if (of === 'undone') return part ? `sem fazer ${part}` : 'com avaliação sem fazer';
  if (of === 'blank') return part ? `sem nota em ${part}` : 'com nota em branco';
  return null;
}
/** "Mais de 5 faltas no mês". */
const COUNTED_AS: Record<Condition['is'], (value: number) => string> = {
  '>': (value) => `mais de ${value}`,
  '>=': (value) => `${value} ou mais`,
  '<': (value) => `menos de ${value}`,
  '<=': (value) => `até ${value}`,
  '=': String,
};
const nounOf = (of: MeasureV1['of'], value: number) => {
  const { noun } = WORDS[of];
  return value === 1
    ? noun.replace(/^avaliações/u, 'avaliação').replace(/^(falta|nota)s/u, '$1')
    : noun;
};
/** How far from the least and, with nothing missing to it, "com o mínimo". */
const toLeast = ({ is, value }: Condition) =>
  is === '=' && !value ? 'com o mínimo' : `${SIGNS[is].far} ${pointsText(value)} do mínimo`;
const limited = ({ of, part, is }: Condition, limit: string) =>
  `com ${WORDS[of].noun}${ofPart(part)} ${SIGNS[is].words} ${limit}`;
const counting = (condition: Condition) => {
  const { of, part, is, value } = condition;
  if (part) return limited(condition, String(value));
  return `com ${COUNTED_AS[is](value)} ${nounOf(of, value)}`;
};
/** "Abaixo de 60%", "sem fazer Prova", "com nota em Prova acima de 8,0". */
export function conditionOf(condition: Condition): string {
  const { of, part, is, value } = condition;
  const hasOne = holds(condition, 1);
  if (of === 'below')
    return (hasOne ? `abaixo de ${passing()}` : `com ${passing()} ou mais`) + ofPart(part);
  if (isEither(condition)) return small(WORDS[of][hasOne ? 'most' : 'least']);
  if (of === 'change' && value === 0) return is.startsWith('<') ? 'em queda' : 'em alta';
  const some = hasOne && !holds(condition, 0) ? someOf(condition) : null;
  if (some) return some;
  if (of === 'missing') return toLeast(condition);
  return isCount(of) ? counting(condition) : limited(condition, WORDS[of].text(value));
}
