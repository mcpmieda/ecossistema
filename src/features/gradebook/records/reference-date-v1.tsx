import { ISO_DATE_V1 } from '../../../shared/ui/day-field-v1';

/** The date the Ficha is dated with: the one chosen (yyyy-mm-dd), or today when none is. */
export function referenceDayV1(value: string): Date {
  if (!ISO_DATE_V1.test(value)) return new Date();
  const [year, month, day] = value.split('-').map(Number) as [number, number, number];
  return new Date(year, month - 1, day);
}
