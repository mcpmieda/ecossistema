import { useState } from 'react';
import { parseDate, type CalendarDate } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { DateField, DatePicker, Label } from '@heroui/react';
import { DatePickerCalendarV1, DatePickerSuffixV1 } from '../../../shared/ui/date-picker-parts-v1';

const ISO_DATE_V1 = /^\d{4}-\d{2}-\d{2}$/u;

/** The date the Ficha is dated with: the one chosen (yyyy-mm-dd), or today when none is. */
export function referenceDayV1(value: string): Date {
  if (!ISO_DATE_V1.test(value)) return new Date();
  const [year, month, day] = value.split('-').map(Number) as [number, number, number];
  return new Date(year, month - 1, day);
}

/** The chosen day for the calendar; none when the value is empty or not a real day. */
function calendarDayV1(value: string): CalendarDate | null {
  if (!ISO_DATE_V1.test(value)) return null;
  try {
    return parseDate(value);
  } catch {
    return null;
  }
}

/** "Data de referência" of the Ficha: a day from the calendar, or empty for today. */
export function ReferenceDateFieldV1({
  value,
  onChange,
}: Readonly<{ value: string; onChange: (value: string) => void }>) {
  const [isOpen, setOpen] = useState(false);
  const parsed = calendarDayV1(value);
  return (
    <I18nProvider locale="pt-BR">
      <DatePicker
        className="records-reference-date"
        isOpen={isOpen}
        onOpenChange={setOpen}
        value={parsed}
        onChange={(date) => onChange(date?.toString() ?? '')}
        shouldForceLeadingZeros
      >
        <Label className="text-xs text-muted">Data de referência</Label>
        <DateField.Group>
          <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
          <DatePickerSuffixV1
            label="data de referência"
            onClear={parsed ? () => onChange('') : null}
          />
        </DateField.Group>
        <DatePickerCalendarV1 label="Data de referência" />
      </DatePicker>
    </I18nProvider>
  );
}
