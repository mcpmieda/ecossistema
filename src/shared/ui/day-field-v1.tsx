import { useState } from 'react';
import { parseDate, type CalendarDate } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { DateField, DatePicker, Label } from '@heroui/react';
import { DatePickerCalendarV1, DatePickerSuffixV1 } from './date-picker-parts-v1';

export const ISO_DATE_V1 = /^\d{4}-\d{2}-\d{2}$/u;

/** The chosen day for the calendar; none when the value is empty or not a real day. */
function calendarDayV1(value: string): CalendarDate | null {
  if (!ISO_DATE_V1.test(value)) return null;
  try {
    return parseDate(value);
  } catch {
    return null;
  }
}

/** One day ('AAAA-MM-DD'), typed or chosen from the calendar, or empty. */
export function DayFieldV1({
  label,
  className,
  value,
  isRequired = false,
  onChange,
}: Readonly<{
  label: string;
  className: string;
  value: string;
  /** There is always one: nothing clears it. */
  isRequired?: boolean;
  onChange: (value: string) => void;
}>) {
  const [isOpen, setIsOpen] = useState(false);
  const parsed = calendarDayV1(value);
  return (
    <I18nProvider locale="pt-BR">
      <DatePicker
        className={className}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        value={parsed}
        onChange={(date) => onChange(date?.toString() ?? '')}
        shouldForceLeadingZeros
      >
        <Label className="text-xs text-muted">{label}</Label>
        <DateField.Group>
          <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
          <DatePickerSuffixV1
            label={label}
            onClear={parsed && !isRequired ? () => onChange('') : null}
          />
        </DateField.Group>
        <DatePickerCalendarV1 label={label} />
      </DatePicker>
    </I18nProvider>
  );
}
