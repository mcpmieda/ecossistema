import { useState } from 'react';
import { parseDate, type CalendarDate } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { Calendar, CloseButton, DateField, DatePicker, Label } from '@heroui/react';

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
          <DateField.Suffix>
            {parsed ? (
              <CloseButton
                slot={null}
                aria-label="Limpar a data de referência"
                onPress={() => onChange('')}
              />
            ) : null}
            <DatePicker.Trigger aria-label="Abrir calendário: Data de referência">
              <DatePicker.TriggerIndicator />
            </DatePicker.Trigger>
          </DateField.Suffix>
        </DateField.Group>
        <DatePicker.Popover>
          <Calendar aria-label="Data de referência">
            <Calendar.Header>
              <Calendar.YearPickerTrigger>
                <Calendar.YearPickerTriggerHeading />
                <Calendar.YearPickerTriggerIndicator />
              </Calendar.YearPickerTrigger>
              <Calendar.NavButton slot="previous" />
              <Calendar.NavButton slot="next" />
            </Calendar.Header>
            <Calendar.Grid>
              <Calendar.GridHeader>
                {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
              </Calendar.GridHeader>
              <Calendar.GridBody>{(date) => <Calendar.Cell date={date} />}</Calendar.GridBody>
            </Calendar.Grid>
            <Calendar.YearPickerGrid>
              <Calendar.YearPickerGridBody>
                {({ year }) => <Calendar.YearPickerCell year={year} />}
              </Calendar.YearPickerGridBody>
            </Calendar.YearPickerGrid>
          </Calendar>
        </DatePicker.Popover>
      </DatePicker>
    </I18nProvider>
  );
}
