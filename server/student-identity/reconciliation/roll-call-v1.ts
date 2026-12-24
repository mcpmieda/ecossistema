import { PT_BR_COLLATOR_V1 } from '../../../shared/locale-format-v1';

/** A line of a class roll (gradebook.vinculo). */
export interface RollLineV1 {
  readonly classId: number;
  readonly number: number;
  readonly studentId: number;
  readonly situation: number | null;
  readonly relatedClassId: number | null;
}

export interface NamedRollLineV1 extends RollLineV1 {
  readonly name: string;
}

/** The class the report has a student in, how the student left the school (null while studying) and
 * what the school marked on the student, which the report does not say (null, 1 or 2). */
export interface StudentPlaceV1 {
  readonly studentId: number;
  readonly name: string;
  readonly classId: number;
  readonly left: number | null;
  readonly mark: number | null;
}

/** The situations of a change of class: "foi para" in the old one, "estava no" in the new one. */
export const WENT_TO_V1 = 6;
const CAME_FROM_V1 = 7;
/** Who is in the classroom: studying, "Não reprova", Assistido or come from another class. */
const IN_CLASSROOM_V1 = new Set<RollLineV1['situation']>([null, 1, 2, CAME_FROM_V1]);
export const inClassroomV1 = ({ situation }: Pick<RollLineV1, 'situation'>) =>
  IN_CLASSROOM_V1.has(situation);

type NamedStudentV1 = Pick<StudentPlaceV1, 'studentId' | 'name'>;
/** Alphabetical; homonyms always in the same order. */
const byNameV1 = (one: NamedStudentV1, other: NamedStudentV1) =>
  PT_BR_COLLATOR_V1.compare(one.name, other.name) || one.studentId - other.studentId;

/** Gives each class its next number, after the ones already taken. */
function numberingV1(taken: readonly RollLineV1[]) {
  const last = new Map<number, number>();
  for (const line of taken)
    last.set(line.classId, Math.max(line.number, last.get(line.classId) ?? 0));
  return (classId: number) => {
    const number = (last.get(classId) ?? 0) + 1;
    last.set(classId, number);
    return number;
  };
}

/**
 * The number each student has in the class. Until the classes start the list is alphabetical, with
 * who already left at the end. From then on a number belongs to one student: who arrives takes the
 * next one, and who changes class keeps a line in the old one.
 */
export function rollCallV1(
  lines: readonly RollLineV1[],
  places: readonly StudentPlaceV1[],
  classesStarted: boolean,
): RollLineV1[] {
  const kept = classesStarted ? lines : [];
  const nextNumber = numberingV1(kept);
  return [...places]
    .sort(
      (one, other) =>
        Number(one.left !== null) - Number(other.left !== null) || byNameV1(one, other),
    )
    .flatMap(({ studentId, classId, left, mark }) => {
      const own = kept.filter((line) => line.studentId === studentId);
      const here = own.find((line) => line.classId === classId);
      const elsewhere = own
        .filter((line) => line !== here)
        .map((line) =>
          line.situation === WENT_TO_V1
            ? line
            : { ...line, situation: WENT_TO_V1, relatedClassId: classId },
        );
      // Moving now, from the line still open elsewhere; or what an earlier move already wrote.
      const open = own.find((line) => line !== here && line.situation !== WENT_TO_V1);
      const written = here?.situation === CAME_FROM_V1 ? here.relatedClassId : null;
      const from =
        open?.classId ??
        written ??
        elsewhere.find((line) => line.relatedClassId === classId)?.classId ??
        null;
      // The mark takes the place of "estava no"; without it, the old class tells where from again.
      const moved = left === null && mark === null && from !== null;
      return [
        ...elsewhere,
        {
          classId,
          number: here?.number ?? nextNumber(classId),
          studentId,
          situation: moved ? CAME_FROM_V1 : (left ?? mark),
          relatedClassId: moved ? from : null,
        },
      ];
    });
}

/**
 * The rolls in order again, when the school asks for it: in each class who is in the classroom comes
 * first, in alphabetical order, and who left the school or went to another class after, in the order
 * they were. Every line goes on and only its number changes; `from` is the one it had.
 */
export function reorganizedRollV1(
  lines: readonly NamedRollLineV1[],
): (NamedRollLineV1 & { readonly from: number })[] {
  const nextNumber = numberingV1([]);
  const present = lines.filter(inClassroomV1).sort(byNameV1);
  const gone = lines
    .filter((line) => !inClassroomV1(line))
    .sort((one, other) => one.number - other.number);
  return [...present, ...gone].map((line) => ({
    ...line,
    from: line.number,
    number: nextNumber(line.classId),
  }));
}
