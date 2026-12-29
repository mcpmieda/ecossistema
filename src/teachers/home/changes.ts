import type { ElsewhereV1, MarkConflictV1, MarkV1 } from '../../../shared/teachers/portal-v1';
import {
  elsewhereOf,
  isoOf,
  pointsText,
  SCHOOL,
  shortDay,
  type ClassTerm,
  type Part,
  type Student,
} from '../school';
import { written } from './assistant';
import { standingOf } from './standing';

/*
 * What the teacher is told when a grade is not only theirs: who typed it, what, when and why.
 */

const quoted = (name: string) => `“${name}”`;
/** "hoje às 14:05" or "em 14/05 às 14:05". */
function moment(at: string): string {
  const date = new Date(at);
  const time = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const day = isoOf(date);
  return `${day === isoOf(SCHOOL.today.date) ? 'hoje' : `em ${shortDay(day)}`} às ${time}`;
}
/** By the first and the last name: a class may have two with the same first one. */
const nameOf = ({ name }: Pick<Student, 'name'>) => {
  const words = name.split(' ');
  return words.length > 1 ? `${words[0]} ${words.at(-1)}` : name;
};
/** After a change of class, with it. */
function called(student: Pick<Student, 'name' | 'move'>): string {
  const { move } = student;
  const name = nameOf(student);
  if (!move) return name;
  if (move.way === 'to') return `${name}, que foi para o ${move.code}`;
  return `${name}, que veio ${move.code ? `do ${move.code}` : 'de outra escola'}`;
}

/** The teacher typed over a grade that was not there any more: whose it is, and that it stays. */
export function conflictLine(
  { now, by }: Pick<MarkConflictV1<MarkV1 | 'NC'>, 'now' | 'by'>,
  {
    student,
    part,
    label,
  }: { student: Pick<Student, 'name' | 'move'>; part: Pick<Part, 'name'>; label: string },
): string {
  const whose = `${quoted(part.name)} ${now === null ? 'de' : 'para'} ${called(student)} (${label})`;
  const grade = now === 'NC' ? 'N/C' : written(now);
  if (!by) return `A nota de ${quoted(part.name)} de ${called(student)} já era ${grade}.`;
  const who = {
    self: 'Em outro aparelho, você',
    office: `A secretaria (${by.name})`,
    teacher: by.name,
  }[by.as];
  return now === null
    ? `${who} apagou ${whose}, ${moment(by.at)}. Ficou sem nota.`
    : `${who} lançou ${grade} em ${whose}, ${moment(by.at)}. Ficou essa nota.`;
}

type PartName = ElsewhereV1['part'];
const KINDS = { first: 'primeira', second: 'segunda', parallel: 'paralela' } as const;
/** The parts by the names they have in the class; the activities go together. */
const partName = (part: PartName, { parts, parallel }: ClassTerm) =>
  part === 'activities'
    ? 'atividades'
    : ([...parts, parallel].find((item) => item?.kind === KINDS[part])?.name ?? 'avaliação');
const most = (part: PartName, term: ClassTerm) =>
  part === 'activities'
    ? term.activities
    : (term.parts.find(({ kind }) => kind === KINDS[part])?.max ?? 0);
const listed = (items: readonly string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} e ${items.at(-1)}` : items.join('');

/** Together, the two classes went over what a part is worth: both teachers are told. */
export function stoppedLine(student: Student, term: ClassTerm): string | null {
  const { stopped } = standingOf(student, term);
  if (!stopped.length || !student.move) return null;
  const where = listed(
    stopped.map((part) => `${pointsText(most(part, term))} em ${quoted(partName(part, term))}`),
  );
  return `Somando com o ${student.move.code}, a nota de ${nameOf(student)} passou do máximo e parou: ${where}.`;
}
/** Why a student is here with grades of another class, or still here after leaving. */
export function movedLine(student: Student, term: ClassTerm): string {
  const { move } = student;
  if (!move) return '';
  const name = nameOf(student);
  const day = shortDay(move.day);
  const teacher = move.teacher ? `, com ${move.teacher}` : '';
  if (move.way === 'to')
    return `${name} foi para o ${move.code}${teacher}, em ${day}. O que você lançar aqui soma lá.`;
  if (!move.code) return `${name} veio de outra escola em ${day}.`;
  const came = elsewhereOf(student, term.id).map(
    ({ part, points }) => `${partName(part, term)} ${written(points)}`,
  );
  return `${name} veio do ${move.code}${teacher}, em ${day}. ${came.length ? `De lá já soma ${listed(came)}.` : 'De lá ainda não veio nota.'}`;
}
/** What the teacher of the other class typed since the school was last read, for who came from it. */
export function newsOf(before: Student | undefined, now: Student, term: ClassTerm): string | null {
  const { move } = now;
  if (move?.way !== 'from' || !move.code) return null;
  const old = before ? elsewhereOf(before, term.id) : [];
  const typed = elsewhereOf(now, term.id).filter(
    ({ part, points }) => old.find((item) => item.part === part)?.points !== points,
  );
  if (!typed.length) return null;
  const grades = listed(
    typed.map(({ part, points }) => `${written(points)} em ${quoted(partName(part, term))}`),
  );
  return `${move.teacher ?? 'Quem dá aula'}, do ${move.code}, lançou para ${nameOf(now)}, por causa da troca de turma: ${grades}. Já somou aqui.`;
}
