import type {
  GradebookImportPersistenceRequestV9,
  GradebookImportPersistenceResponseV9,
  GradebookNotesImportRequestV9,
  GradebookRelationWarningV9,
} from '../../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';
import { holdNameMismatchesV1, studentKeyV1 } from '../../onedrive-sync/server-audit-v1';

/**
 * Rules 14 and 14b (BN-DEC-046) in the manual import, by the same function as the OneDrive reading:
 * a student the system's Relação does not have in that class would make the database refuse the
 * whole file, so only that student is left out; one whose workbook name is not the Relação's for
 * that number is held. Both are reported. A class the Relação does not have at all is left for the
 * import to refuse (Relação first). Without names (an older tab) only the first rule applies.
 */
export function holdManualRelationChecksV1(
  request: GradebookNotesImportRequestV9,
  relationNames: ReadonlyMap<string, string>,
): {
  readonly request: GradebookNotesImportRequestV9;
  readonly warnings: GradebookRelationWarningV9[];
} {
  const { nomes, ...rest } = request;
  const sheetNames = new Map(
    (nomes ?? []).map(
      ([classCode, number, name]) => [studentKeyV1(classCode, number), name] as const,
    ),
  );
  const checked = holdNameMismatchesV1(rest, sheetNames, relationNames);
  // One warning per student, even when several subjects of the class list them.
  const warnings = (code: 'student-not-in-relation' | 'student-name-mismatch') => {
    const unique = new Map<string, GradebookRelationWarningV9>();
    for (const item of checked.items) {
      if (item.code !== code || !item.classCode || !item.studentNumber) continue;
      const classCode = item.classCode.trim().toUpperCase();
      unique.set(`${classCode}:${item.studentNumber}`, {
        code,
        classCode,
        number: item.studentNumber,
      });
    }
    return [...unique.values()];
  };
  return {
    request: checked.request,
    warnings: [...warnings('student-not-in-relation'), ...warnings('student-name-mismatch')],
  };
}

/** Adds the left-out students to a written import's warnings. */
export function withUnboundWarningsV1(
  response: GradebookImportPersistenceResponseV9,
  warnings: readonly GradebookRelationWarningV9[],
): GradebookImportPersistenceResponseV9 {
  if (warnings.length === 0 || (response.state !== 'applied' && response.state !== 'no-changes'))
    return response;
  return { ...response, warnings: [...(response.warnings ?? []), ...warnings] };
}

export function isNotesRequestV1(
  request: GradebookImportPersistenceRequestV9,
): request is GradebookNotesImportRequestV9 {
  return request.operation === 'persist-notas';
}
