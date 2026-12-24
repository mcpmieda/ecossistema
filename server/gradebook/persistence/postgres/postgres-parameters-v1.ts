import type { GradebookPostgresScalarV1 } from './postgres-database-v1';

/**
 * Assign the placeholder and its bound value together, including optional SQL clauses. A whole number
 * goes in the text itself: on a new connection a statement with a value apart costs two round trips to
 * the database (the driver asks for its types first), without one it costs one.
 */
export function createGradebookPostgresParametersV1() {
  const values: GradebookPostgresScalarV1[] = [];
  return {
    values,
    param(value: GradebookPostgresScalarV1): string {
      if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0)
        return String(value);
      values.push(value);
      return `$${String(values.length)}`;
    },
  };
}
