import { plainV1 as plain } from '../../../../shared/teachers/names-v1';
import { pointsText, type Mark, type Student } from '../../school';
import type { Known } from '../answers';
import type { Grid } from './lists';
import { columnsFor, type Sheet, type Unsure } from './paper';

type Read = Pick<Sheet, 'marks' | 'doubts' | 'unsure' | 'lost'>;
const told = (value: Mark) => (typeof value === 'number' ? pointsText(value) : String(value));
/** What a reading has of each student: a grade or, when it is not clear, what is written. */
type Own = { student: Student; value?: Mark; text: string; marks: readonly Mark[] };
function readOf({ marks, unsure }: Read): Map<string, Own> {
  const sure = marks.map(({ student, value }): Own => ({
    student,
    value,
    text: told(value),
    marks: [value],
  }));
  return new Map([...sure, ...unsure].map((one) => [one.student.id, one]));
}
/** Whether a grade that may be of some is this one. */
const mayBe = ({ students, value }: Read['doubts'][number], id: string, mark: Mark | undefined) =>
  value === mark && students.some((student) => student.id === id);

function together(one: Read, other: Read): Read {
  const [mine, theirs] = [readOf(one), readOf(other)];
  const marks: { student: Student; value: Mark }[] = [];
  const unsure: Unsure[] = [];
  for (const id of new Set([...mine.keys(), ...theirs.keys()])) {
    const both = [mine.get(id), theirs.get(id)].flatMap((own) => own ?? []);
    const [{ student, value }] = both as [Own, Own?];
    const [silent] = mine.has(id) ? [other] : [one];
    const isSame =
      both.length > 1
        ? both[0]!.value === both[1]!.value
        : silent.doubts.some((doubt) => mayBe(doubt, id, value));
    if (value !== undefined && isSame) marks.push({ student, value });
    else
      unsure.push({
        student,
        text: [...new Set(both.map(({ text }) => text))].join(' ou '),
        marks: [...new Set(both.flatMap((own) => own.marks))],
      });
  }
  /** Somebody is already sure of whose it is. */
  const isOpen = (doubt: Read['doubts'][number]) =>
    ![...mine, ...theirs].some(([id, { value }]) => mayBe(doubt, id, value));
  const doubts = [
    ...new Map(
      [...one.doubts, ...other.doubts]
        .filter(isOpen)
        .map((doubt) => [`${plain(doubt.name)} ${doubt.value}`, doubt]),
    ).values(),
  ];
  const lost = one.lost.length <= other.lost.length ? one.lost : other.lost;
  return { marks, unsure, doubts, lost };
}
/** The grades of a photo that was read twice, each time by another reader. What both of them read the same is what is
 * there; of anything else only the teacher knows, who sees what each one read. The column of the other reading is the
 * one that has the most of these grades. */
export function agreed(sheet: Sheet, again: readonly Grid[], known: Known): Sheet {
  const same = ({ marks }: Read) => {
    const theirs = new Map(marks.map(({ student, value }) => [student.id, value]));
    return sheet.marks.filter(({ student, value }) => theirs.get(student.id) === value).length;
  };
  const [other] = columnsFor(again, known, sheet.target).sort((a, b) => same(b) - same(a));
  return { ...sheet, ...together(sheet, other ?? { marks: [], unsure: [], doubts: [], lost: [] }) };
}
