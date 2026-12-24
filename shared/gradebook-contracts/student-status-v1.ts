/**
 * What the school calls the situation of a student in the class (gradebook.vinculo.situacao). The
 * Relação writes ESPECIAL for the first; the school calls it "Não reprova" (owner, 23/12/2026).
 * Without one the student is em curso; 6 and 7 are the two ends of a change of class.
 */
export const STUDENT_STATUS_LABELS_V1 = {
  1: 'Não reprova',
  2: 'Assistido',
  3: 'Desistente',
  4: 'Transferido',
  5: 'Falecido',
} as const;
