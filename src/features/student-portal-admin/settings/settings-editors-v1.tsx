import { SCHOOL_TIME_ZONE_V1 } from '../../../../shared/school-time-zone-v1';
import { useMemo, useState } from 'react';
import { CalendarDateTime, parseDateTime, today } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { DateField, DatePicker, Label } from '@heroui/react';
import { DatePickerCalendarV1, DatePickerSuffixV1 } from '../../../shared/ui/date-picker-parts-v1';
import type { EffectiveSettingsV1 } from '../../../../shared/student-portal-contracts/policy-v1';
import { booleanLabelsV1, type SettingsFieldV1 } from './settings-values-v1';
import { riskLimitTextV1 } from './security-duration-v1';
import { RISK_LABELS_V1 } from './settings-draft-v1';

export function DateInputV1({
  label,
  value,
  onChange,
  disabled,
  endOfDay = false,
}: Readonly<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  /** An upper bound picked from the calendar covers the whole chosen day. */
  endOfDay?: boolean;
}>) {
  const [isOpen, setOpen] = useState(false);
  const placeholder = useMemo(() => {
    const date = today(SCHOOL_TIME_ZONE_V1);
    return endOfDay
      ? new CalendarDateTime(date.year, date.month, date.day, 23, 59, 0)
      : new CalendarDateTime(date.year, date.month, date.day, 0, 0, 0);
  }, [endOfDay]);
  let parsed: CalendarDateTime | null = null;
  try {
    parsed = value ? parseDateTime(value) : null;
  } catch {
    /* Keep invalid source visible through the field error state. */
  }
  return (
    <I18nProvider locale="pt-BR">
      <DatePicker
        className="pa-date-picker"
        isOpen={isOpen}
        onOpenChange={setOpen}
        value={parsed}
        onChange={(date) => onChange(date?.toString() ?? '')}
        placeholderValue={placeholder}
        isDisabled={disabled}
        isInvalid={Boolean(value && !parsed)}
        granularity="minute"
        hourCycle={24}
        shouldForceLeadingZeros
        aria-description="Horário de Brasília."
      >
        <Label>{label}</Label>
        <DateField.Group>
          <DateField.Input
            onClick={(event) => {
              const type = (event.target as HTMLElement).closest<HTMLElement>('[data-type]')
                ?.dataset.type;
              if (!disabled && (!type || ['day', 'month', 'year', 'literal'].includes(type)))
                setOpen(true);
            }}
          >
            {(segment) => <DateField.Segment segment={segment} />}
          </DateField.Input>
          <DatePickerSuffixV1
            label={label}
            onClear={value && !disabled ? () => onChange('') : null}
          />
        </DateField.Group>
        <DatePickerCalendarV1 label={label} />
      </DatePicker>
    </I18nProvider>
  );
}
/** The new value of an option or of the security limits, in the confirmation. */
export function SettingsValueSummaryV1({
  field,
  value,
}: Readonly<{
  field: SettingsFieldV1;
  value: EffectiveSettingsV1['value'][SettingsFieldV1];
}>) {
  if (field !== 'risk') return <p>{booleanLabelsV1(field)[value ? 0 : 1]}</p>;
  const risk = value as EffectiveSettingsV1['value']['risk'];
  return (
    <dl className="pa-settings-summary">
      {(Object.keys(RISK_LABELS_V1) as (keyof typeof RISK_LABELS_V1)[]).map((name) => (
        <div key={name}>
          <dt>{RISK_LABELS_V1[name]}</dt>
          <dd>{riskLimitTextV1(name, risk[name])}</dd>
        </div>
      ))}
    </dl>
  );
}
