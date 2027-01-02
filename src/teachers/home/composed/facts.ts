import { isMissing, SCHOOL, type SchoolClass } from '../../school';
import { classTold, type Known } from '../answers';
import { begun, isEnding, termsOf, type Period } from '../measures';
import { passingShare, round, sumOf } from '../standing';
import { claimsIn, inNumbers, type Claim } from './claims';
import { classIn, rowsIn, ROWS_OF, valueIn, type Series, type Unit, type Who } from './series';

/* What a number may be, of each student, of each class and of the school: always with what it is of. */
export type Fact = { value: number; unit: Unit; isChange?: boolean; isMean?: boolean };
const asMean = (fact: Fact): Fact => ({ ...fact, isMean: true });
const factsOf = (unit: Unit, ...values: (number | null | undefined)[]): Fact[] =>
  values.flatMap((value) => (value == null ? [] : { value, unit }));
const ends = (): readonly Period[] => [
  ...begun().map(({ id }) => String(id) as Period),
  ...(begun().length > 1 || isEnding() ? (['year'] as const) : []),
];
const idOf = ({ group, student }: Who) => `${group.label} ${student.number}`;
const measured = (
  of: 'sum' | 'missing' | 'share' | 'change' | 'absences' | 'undone' | 'blank',
) => ({
  of,
  part: '',
});

function ofStudent(one: Who, known: Known): Fact[] {
  const own = (of: Parameters<typeof measured>[0], period: Period) =>
    valueIn(one, measured(of), period, known);
  const parts = begun().flatMap(({ id }) =>
    termsOf(one.group, String(id) as Period).flatMap((term) => [
      ...term.parts,
      ...(term.parallel ? [term.parallel] : []),
    ]),
  );
  return [
    ...factsOf('falta', one.student.absences),
    ...parts.flatMap(({ id, max }) => {
      const mark = one.student.marks[id];
      if (mark === undefined || mark === 'NF') return [];
      return [...factsOf('ponto', mark), ...factsOf('%', max && (mark / max) * 100)];
    }),
    ...ends().flatMap((period) => [
      ...factsOf('ponto', own('sum', period), own('missing', period)),
      ...factsOf('%', own('share', period)),
      ...factsOf('%', own('change', period)).map((fact) => ({ ...fact, isChange: true })),
      ...factsOf('avaliação', own('undone', period)),
      ...factsOf('nota', own('blank', period)),
    ]),
  ];
}
function ofClass(group: SchoolClass, known: Known): Fact[] {
  const students = known.grades[group.id]!;
  const own = (of: Parameters<typeof measured>[0], period: Period) =>
    classIn(group, measured(of), period, known);
  return [
    ...factsOf('aluno', students.length),
    ...ends().flatMap((period) => {
      const terms = termsOf(group, period);
      const graded = students.flatMap((student) => sumOf(student, terms, period) ?? []);
      const below = graded.filter((one) => one.below).length;
      const blank = terms.flatMap(({ parts }) =>
        parts.map((part) => students.filter((one) => isMissing(one, part)).length),
      );
      return [
        ...factsOf('aluno', below, graded.length - below, own('undone', period), ...blank),
        ...factsOf('falta', own('absences', period)),
        ...factsOf('nota', own('blank', period)),
        ...factsOf('ponto', own('sum', period)).map(asMean),
        ...factsOf('%', own('share', period), (below / (graded.length || 1)) * 100),
        ...factsOf('%', own('change', period)).map((fact) => ({ ...fact, isChange: true })),
        ...saidIn([classTold(group, period, known)]),
      ];
    }),
  ];
}
/** What was told, each number with what it is of: with nothing said of it, it is of nobody. */
const saidIn = (lines: readonly string[]): Fact[] =>
  lines.flatMap((line) =>
    claimsIn(inNumbers(line.replace(/\{[^{}]*\}/gu, ' '))).flatMap(({ value, unit }) =>
      factsOf(unit ?? 'hora', value).filter(() => unit !== null),
    ),
  );
/** What is the same whoever it is said of: what a trimester and the year are worth, and how far they go. */
function ofSchool(): Fact[] {
  const { annualMaximumMilli, minimumApprovalMilli } = SCHOOL.points;
  const [max, min] = [annualMaximumMilli / 1000, minimumApprovalMilli / 1000];
  return [
    ...factsOf('ponto', max, min, ...SCHOOL.terms.flatMap((term) => [term.max, term.min])),
    ...factsOf('%', passingShare({ min, max })),
    ...factsOf('dia', ...SCHOOL.terms.map(({ days }) => days)),
    ...factsOf('semana', ...SCHOOL.terms.flatMap(({ week, weeks }) => [week, weeks])),
    ...factsOf('trimestre', SCHOOL.terms.length, begun().length),
    ...factsOf('turma', new Set(SCHOOL.classes.map(({ label }) => label)).size),
  ];
}
/** Of something that was counted: how many, of how many, the average, and where it was cut. */
const ofSeries = (one: Series): Fact[] => [
  ...factsOf(ROWS_OF[one.by], one.many, one.all),
  ...factsOf(one.by === 'bands' ? '%' : one.unit, one.mean).map(asMean),
  ...rowsIn(one).flatMap(({ value, id }) => [
    ...factsOf(one.unit, value).map((fact) => (one.by === 'students' ? fact : asMean(fact))),
    ...(one.by === 'bands' ? factsOf('%', Number(id)) : []),
  ]),
  ...one.limits.flatMap(({ of, value }) =>
    factsOf(of === 'share' || of === 'change' ? '%' : 'ponto', value).concat(
      factsOf('falta', of === 'absences' ? value : null),
    ),
  ),
];

const close = (one: number, other: number) => Math.abs(Math.abs(one) - other) < 0.005;
/** The same number, as it is written: a share with no decimals, and an average with one. */
const isSame = ({ value: fact, unit, isMean }: Fact, value: number) =>
  close(round(fact), value) ||
  (unit === '%' && close(Math.round(fact), value)) ||
  (isMean === true && close(Math.round(fact * 10) / 10, value));
export function factsIn(
  series: readonly Series[],
  {
    known,
    told,
    asked,
    parts,
  }: { known: Known; told: readonly string[]; asked: string; parts: readonly number[] },
) {
  const kept = new Map<string, readonly Fact[]>();
  const remember = (key: string, make: () => readonly Fact[]) => {
    const found = kept.get(key) ?? make();
    kept.set(key, found);
    return found;
  };
  const school = ofSchool();
  const any = [...series.flatMap(ofSeries), ...saidIn(told), ...school];
  const wanted = new Set(claimsIn(inNumbers(asked)).map(({ value }) => value));
  /** As many as somebody sees: "estes cinco". */
  const inSight = new Set([
    ...series.flatMap(({ sets }) => sets.map(({ rows }) => rows.length)),
    ...parts,
  ]);
  const has = (facts: readonly Fact[], { value, unit }: Claim, way: number) =>
    facts.some(
      (fact) =>
        fact.unit === unit &&
        isSame(fact, value) &&
        // What went up is not told as what went down, and a share is not how much it changed.
        (unit !== '%' || (way ? fact.isChange && Math.sign(fact.value) === way : true)),
    );
  /** Of the classes that are spoken of: a number of one of them or, of more, only how many they are. */
  const isOfClasses = (claim: Claim, classes: readonly string[], way: number) => {
    const [label = '', ...others] = classes;
    if (others.length) return claim.unit === 'turma' && claim.value === classes.length;
    const isOfIt = (one: Series) => rowsIn(one).every(({ group }) => group?.label === label);
    const own = remember(label, () => {
      const groups = SCHOOL.classes.filter((group) => group.label === label);
      return [
        ...groups.flatMap((group) => ofClass(group, known)),
        ...series.filter(isOfIt).flatMap(ofSeries),
      ];
    });
    return has(own, claim, way) || (claim.unit === 'dia' && has(any, claim, 0));
  };
  /** As many as there are in sight, or what a trimester is worth: whoever it is said of. */
  const isInSight = (claim: Claim, hasStudents: boolean) => {
    const { isRule, isPointed, isOfThings, unit, value } = claim;
    const isOfSchool =
      (isRule || (isPointed && !unit)) && has(school, { ...claim, unit: unit ?? 'ponto' }, 0);
    // "Estes cinco"; and "três jeitos de dividir o 8A", with the three of them under it.
    const isSeen = (isPointed && unit === 'aluno') || (isOfThings && !hasStudents);
    return isOfSchool || (isSeen && inSight.has(value));
  };
  return {
    /** Whether a number is of the students that are spoken of, of the classes or, with neither, of anything that is known. */
    isTrue(
      claim: Claim,
      { students, classes }: { students: readonly Who[]; classes: readonly string[] },
      way: number,
    ): boolean {
      const [one, ...others] = students;
      if (isInSight(claim, one !== undefined)) return true;
      if (one && claim.unit !== 'aluno' && claim.unit !== 'turma') {
        if (claim.isNumber) return students.some(({ student }) => student.number === claim.value);
        const own = remember(idOf(one), () => ofStudent(one, known));
        // Of two of them, whose it is only the page can say.
        return !others.length && has(own, claim, way);
      }
      if (classes.length) return isOfClasses(claim, classes, way);
      const isSeen = claim.isPointed && inSight.has(claim.value);
      return isSeen || has(any, claim, way) || wanted.has(claim.value);
    },
  };
}
