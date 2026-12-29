import type { SecondAssessmentClassV1 } from '../../../shared/teachers/panel-v1';
import type { MarkChangeV1, MarkV1 } from '../../../shared/teachers/portal-v1';
import { normalizeStudentNameV1 as plain } from '../../../shared/student-identity/reconciliation-normalization-v1';
import { byName } from './panel-data';
import { written } from './parts';

/*
 * The list of the second assessment: every student of the school with a column for each subject. It goes
 * out with the grades there are, and what comes back is measured against the classes as they are now.
 */
const HEAD = ['Turma', 'Nº', 'Aluno'] as const;
/** The same headings as somebody may type them. */
const HEAD_READ = [/^TURMA$/u, /^(?:N[º°O.]*|NUMERO)$/u, /^(?:ALUNO|NOME|ESTUDANTE)$/u] as const;
const textOf = (cell: unknown) => String((cell ?? '') as string | number).trim();
export const markText = (mark: MarkV1) => {
  if (mark === null) return '–';
  return mark === 'NF' ? 'Não fez' : written(mark);
};

export function listRowsV1(classes: readonly SecondAssessmentClassV1[]): unknown[][] {
  const names = new Set(classes.flatMap(({ subjects }) => subjects.map(({ name }) => name)));
  const subjects = [...names].map((name) => ({ name })).sort(byName);
  return [
    [...HEAD, ...subjects.map(({ name }) => name)],
    ...classes.flatMap(({ code, subjects: own, students }) =>
      students.map(({ number, name, marks }) => [
        code,
        number,
        name,
        ...subjects.map((subject) => {
          const part = own.find((item) => item.name === subject.name)?.part;
          const mark = part ? marks[part]?.mark : undefined;
          return mark === 'NF' ? markText(mark) : mark;
        }),
      ]),
    ),
  ];
}

/** What a cell says: nothing, a grade or something else (undefined). */
function markIn(cell: unknown): MarkV1 | undefined {
  const text = plain(textOf(cell));
  if (/^[-–]?$/u.test(text)) return null;
  if (/^(?:NF|NAO FEZ)$/u.test(text)) return 'NF';
  return /^\d+(?:[.,]\d+)?$/u.test(text)
    ? Math.round(Number(text.replace(',', '.')) * 100) / 100
    : undefined;
}

export type CheckedListV1 = {
  /** The new ones and the ones that change. */
  marks: MarkChangeV1[];
  changed: { who: string; subject: string; from: MarkV1; to: MarkV1 }[];
  /** How many are already so. */
  same: number;
  /** What does not go in. */
  problems: { line: number; who: string; why: string }[];
};
/** Whose line it is; a text is why it is nobody's. */
function studentOf(
  classes: readonly SecondAssessmentClassV1[],
  code: string,
  number: string,
  name: string,
) {
  const group = classes.find((item) => item.code === plain(code).replace(/[^\dA-Z]/gu, ''));
  if (!group) return `A turma ${code || 'está em branco e'} não existe.`;
  const called = group.students.filter((item) => plain(item.name) === plain(name));
  const student = called.find((item) => item.number === null || item.number === Number(number));
  if (student) return { group, student };
  return called[0]
    ? `No ${group.code} o número é ${called[0].number}.`
    : `Não está no ${group.code}.`;
}
type TypedV1 = { heading: string; to: MarkV1 | undefined; cell: string };
/** Where a grade of the list goes in the class and over what; a text is why it does not go in. */
function placeOf(
  group: SecondAssessmentClassV1,
  student: SecondAssessmentClassV1['students'][number],
  { heading, to, cell }: TypedV1,
) {
  const subject = group.subjects.find((item) => plain(item.name) === plain(heading));
  if (!subject) return `O ${group.code} não tem ${heading}.`;
  const { name, max } = subject;
  if (to === undefined) return `${name}: “${cell}” não é uma nota.`;
  const now = student.marks[subject.part];
  const place = { subject, from: now?.mark ?? null, to };
  if (place.from === to) return place;
  if (now?.code) return `${name}: já tem ${markText(now.mark)} no ${now.code}, de onde veio.`;
  return typeof to === 'number' && to > max
    ? `${name}: ${written(to)} passa de ${written(max)}.`
    : place;
}
/** What the filled list brings, or null when it is another sheet. */
export function checkListV1(
  classes: readonly SecondAssessmentClassV1[],
  rows: readonly (readonly unknown[])[],
): CheckedListV1 | null {
  const columnsOf = (row: readonly unknown[]) =>
    HEAD_READ.map((heading) => row.findIndex((cell) => heading.test(plain(textOf(cell)))));
  const top = rows.findIndex((row) => columnsOf(row).every((column) => column >= 0));
  if (top < 0) return null;
  const [codeAt, numberAt, nameAt] = columnsOf(rows[top]!) as [number, number, number];
  const headings = rows[top]!.map(textOf);
  const found: CheckedListV1 = { marks: [], changed: [], same: 0, problems: [] };
  const seen = new Set<string>();
  rows.forEach((row, index) => {
    const typed = headings.flatMap((heading, column): TypedV1[] => {
      const to = markIn(row[column]);
      const isMark = heading && to !== null && ![codeAt, numberAt, nameAt].includes(column);
      return isMark ? [{ heading, to, cell: textOf(row[column]) }] : [];
    });
    if (index <= top || !typed.length) return;
    const [code, number, name] = [codeAt, numberAt, nameAt].map((column) =>
      textOf(row[column]),
    ) as [string, string, string];
    const who = `${code} · ${name}`;
    const problem = (why: string) => found.problems.push({ line: index + 1, who, why });
    const one = studentOf(classes, code, number, name);
    if (typeof one === 'string') return problem(one);
    const { group, student } = one;
    if (seen.has(student.id)) return problem('Está duas vezes na lista.');
    seen.add(student.id);
    for (const mark of typed) {
      const place = placeOf(group, student, mark);
      if (typeof place === 'string') {
        problem(place);
        continue;
      }
      const { subject, from, to } = place;
      if (from === to) found.same += 1;
      else found.marks.push({ part: subject.part, student: student.id, from, to });
      if (from !== null && from !== to)
        found.changed.push({ who, subject: subject.name, from, to });
    }
  });
  return found;
}
