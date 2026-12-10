import { Calendar, CloseButton, DatePicker, DateField } from '@heroui/react';

/** The end of a date field: a button that empties it (when it has a value) and the calendar's. */
export function DatePickerSuffixV1({
  label,
  onClear,
}: Readonly<{ label: string; onClear: (() => void) | null }>) {
  return (
    <DateField.Suffix>
      {onClear ? (
        <CloseButton slot={null} aria-label={`Limpar ${label}`} onPress={onClear} />
      ) : null}
      <DatePicker.Trigger aria-label={`Abrir calendário: ${label}`}>
        <DatePicker.TriggerIndicator />
      </DatePicker.Trigger>
    </DateField.Suffix>
  );
}

/** The calendar a date field opens: month days and, from its title, the years. */
export function DatePickerCalendarV1({ label }: Readonly<{ label: string }>) {
  return (
    <DatePicker.Popover>
      <Calendar aria-label={label}>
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
  );
}
