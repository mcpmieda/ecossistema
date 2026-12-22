import { PT_BR_COLLATOR_V1 } from '../../../shared/locale-format-v1';

/** A line of a class roll (gradebook.vinculo). */
export interface RollLineV1 {
  readonly classId: number;
  readonly number: number;
  readonly studentId: number;
  readonly situation: number | null;
  readonly relatedClassId: number | null;
}

/** The class the report has a student in, and how the student left the school (null while studying). */
export interface StudentPlaceV1 {
  readonly studentId: number;
  readonly name: string;
  readonly classId: number;
  readonly left: number | null;
}

/** The situations of a change of class: "foi para" in the old one, "estava no" in the new one. */
export const WENT_TO_V1 = 6;
const CAME_FROM_V1 = 7;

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
  const last = new Map<number, number>();
  const nextNumber = (classId: number) => {
    const number = (last.get(classId) ?? 0) + 1;
    last.set(classId, number);
    return number;
  };
  const kept = classesStarted ? lines : [];
  for (const line of kept)
    last.set(line.classId, Math.max(line.number, last.get(line.classId) ?? 0));
  return [...places]
    .sort(
      (one, other) =>
        Number(one.left !== null) - Number(other.left !== null) ||
        PT_BR_COLLATOR_V1.compare(one.name, other.name) ||
        one.studentId - other.studentId,
    )
    .flatMap(({ studentId, classId, left }) => {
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
      const moved = left === null && from !== null;
      return [
        ...elsewhere,
        {
          classId,
          number: here?.number ?? nextNumber(classId),
          studentId,
          situation: moved ? CAME_FROM_V1 : left,
          relatedClassId: moved ? from : null,
        },
      ];
    });
}
