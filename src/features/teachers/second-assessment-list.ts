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
const textOf = (cell: unknown) => (cell === null || cell === undefined ? '' : String(cell).trim());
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
        ...[code, number, name],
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
    const typed = headings.flatMap((heading, column) => {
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
    const group = classes.find((item) => item.code === plain(code).replace(/[^\dA-Z]/gu, ''));
    if (!group) return problem(`A turma ${code || 'está em branco e'} não existe.`);
    const called = group.students.filter((item) => plain(item.name) === plain(name));
    const student = called.find((item) => item.number === null || item.number === Number(number));
    if (!student)
      return problem(
        called[0]
          ? `No ${group.code} o número é ${called[0].number}.`
          : `Não está no ${group.code}.`,
      );
    if (seen.has(student.id)) return problem('Está duas vezes na lista.');
    seen.add(student.id);
    for (const { heading, to, cell } of typed) {
      const subject = group.subjects.find((item) => plain(item.name) === plain(heading));
      const now = subject && student.marks[subject.part];
      if (!subject) problem(`O ${group.code} não tem ${heading}.`);
      else if (to === undefined) problem(`${subject.name}: “${cell}” não é uma nota.`);
      else if (now?.mark === to) found.same += 1;
      else if (now?.code)
        problem(`${subject.name}: já tem ${markText(now.mark)} no ${now.code}, de onde veio.`);
      else if (typeof to === 'number' && to > subject.max)
        problem(`${subject.name}: ${written(to)} passa de ${written(subject.max)}.`);
      else {
        const from = now?.mark ?? null;
        found.marks.push({ part: subject.part, student: student.id, from, to: to ?? null });
        if (from !== null) found.changed.push({ who, subject: subject.name, from, to: to ?? null });
      }
    }
  });
  return found;
}
