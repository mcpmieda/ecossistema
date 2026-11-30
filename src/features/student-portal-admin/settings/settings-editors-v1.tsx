import { SCHOOL_TIME_ZONE_V1 } from '../../../../shared/school-time-zone-v1';
import { useMemo, useState } from 'react';
import { CalendarDateTime, parseDateTime, today } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import {
  Calendar,
  Checkbox,
  CloseButton,
  DateField,
  DatePicker,
  Input,
  Label,
  TextField,
  Switch,
} from '@heroui/react';
import {
  riskPolicyV1,
  type EffectiveSettingsV1,
} from '../../../../shared/student-portal-contracts/policy-v1';
import {
  CALENDAR_LABELS_V1,
  PERIODS_V1,
  SETTINGS_LABELS_V1,
  booleanLabelsV1,
  periodLabelV1,
  type CalendarDateKeyV1,
  type CalendarPeriodV1,
  type SettingsFieldV1,
} from './settings-values-v1';
import { InfoV1 } from '../shared/info-v1';
import { DurationEditorV1, durationLabelV1, RISK_HELP_V1 } from './security-duration-v1';
import { RISK_LABELS_V1, type RiskDraftV1, type SettingsDraftV1 } from './settings-draft-v1';

/** A yes/no option in words: the orientation type says what it means, the others on or off. */
function booleanText(field: SettingsFieldV1, value: unknown) {
  const [on, off] = booleanLabelsV1(field);
  return value ? on : off;
}

export function SettingsCheckboxV1({
  label,
  selected,
  disabled,
  onChange,
}: Readonly<{
  label: string;
  selected: boolean;
  disabled?: boolean;
  onChange: (selected: boolean) => void;
}>) {
  return (
    <Checkbox isSelected={selected} isDisabled={disabled} onChange={onChange}>
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
        <Label>{label}</Label>
      </Checkbox.Content>
    </Checkbox>
  );
}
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
          <DateField.Suffix>
            {value && !disabled ? (
              <CloseButton
                slot={null}
                aria-label={`Limpar ${label}`}
                onPress={() => onChange('')}
              />
            ) : null}
            <DatePicker.Trigger aria-label={`Abrir calendário: ${label}`}>
              <DatePicker.TriggerIndicator />
            </DatePicker.Trigger>
          </DateField.Suffix>
        </DateField.Group>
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
      </DatePicker>
    </I18nProvider>
  );
}
export function SettingsEditorV1({
  field,
  value,
  disabled,
  onChange,
}: Readonly<{
  field: SettingsFieldV1;
  value: SettingsDraftV1;
  disabled: boolean;
  onChange: (value: SettingsDraftV1) => void;
}>) {
  if (field === 'risk') {
    const risk = value as RiskDraftV1;
    return (
      <div className="pa-security-grid">
        {Object.entries(RISK_LABELS_V1).map(([key, label]) => {
          const name = key as keyof RiskDraftV1,
            schema = riskPolicyV1.shape[name];
          return (
            <div className="pa-security-field" key={key}>
              <div className="pa-security-label">
                <span>{label}</span>
                <InfoV1 label={`Sobre ${label}`}>{RISK_HELP_V1[name]}</InfoV1>
              </div>
              {name.endsWith('Seconds') ? (
                <DurationEditorV1
                  label={label}
                  value={risk[name]}
                  disabled={disabled}
                  min={schema.minValue ?? 1}
                  max={schema.maxValue ?? 31_536_000}
                  onChange={(next) => onChange({ ...risk, [name]: next })}
                />
              ) : (
                <TextField isDisabled={disabled} aria-label={label}>
                  <Input
                    aria-label={label}
                    type="number"
                    inputMode="numeric"
                    step={1}
                    min={schema.minValue ?? undefined}
                    max={schema.maxValue ?? undefined}
                    value={risk[name]}
                    onChange={(e) => onChange({ ...risk, [name]: e.currentTarget.value })}
                  />
                  <span className="pa-settings-hint">tentativas</span>
                </TextField>
              )}
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <Switch
      aria-label={SETTINGS_LABELS_V1[field]}
      isSelected={value as boolean}
      isDisabled={disabled}
      onChange={onChange}
    >
      <Switch.Content>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Label>{booleanText(field, value)}</Label>
      </Switch.Content>
    </Switch>
  );
}
const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  timeZone: SCHOOL_TIME_ZONE_V1,
  dateStyle: 'short',
  timeStyle: 'medium',
});
const dateLabel = (value: string | null) =>
  value === null ? 'Não definido' : dateFormatter.format(new Date(value));
export function SettingsValueSummaryV1({
  field,
  value,
}: Readonly<{
  field: SettingsFieldV1;
  value: EffectiveSettingsV1['value'][SettingsFieldV1];
}>) {
  if (field === 'allowedPeriods')
    return <p>{(value as CalendarPeriodV1[]).map(periodLabelV1).join(', ') || 'Nenhum período'}</p>;
  if (field === 'risk') {
    const risk = value as EffectiveSettingsV1['value']['risk'];
    return (
      <dl className="pa-settings-summary">
        {Object.entries(RISK_LABELS_V1).map(([key, label]) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>
              {key.endsWith('Seconds')
                ? durationLabelV1(risk[key as keyof typeof risk])
                : `${risk[key as keyof typeof risk]} tentativas`}
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  if (field === 'calendar') {
    const calendar = value as EffectiveSettingsV1['value']['calendar'];
    return (
      <div>
        <p className="text-xs text-muted">Horário de Brasília</p>
        <dl className="pa-settings-summary">
          {Object.entries(CALENDAR_LABELS_V1)
            .filter(
              ([key]) =>
                key !== 'accessStartsAt' &&
                key !== 'accessEndsAt' &&
                calendar[key as CalendarDateKeyV1] != null,
            )
            .map(([key, label]) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{dateLabel(calendar[key as CalendarDateKeyV1] ?? null)}</dd>
              </div>
            ))}
          {calendar.disclosure.mode === 'single' ? (
            <div>
              <dt>Data única: {calendar.disclosure.periods.join(', ')}</dt>
              <dd>
                {dateLabel(calendar.disclosure.at)} até{' '}
                {dateLabel(calendar.disclosure.endsAt ?? null)}
              </dd>
            </div>
          ) : (
            PERIODS_V1.filter(
              (period) =>
                calendar.disclosure.mode === 'per-period' &&
                (calendar.disclosure.at[period] !== null ||
                  calendar.disclosure.endsAt?.[period] != null),
            ).map((period) => (
              <div key={period}>
                <dt>Divulgação de {period}</dt>
                <dd>
                  {dateLabel(
                    calendar.disclosure.mode === 'per-period'
                      ? calendar.disclosure.at[period]
                      : null,
                  )}{' '}
                  até{' '}
                  {dateLabel(
                    calendar.disclosure.mode === 'per-period'
                      ? (calendar.disclosure.endsAt?.[period] ?? null)
                      : null,
                  )}
                </dd>
              </div>
            ))
          )}
        </dl>
      </div>
    );
  }
  if (field === 'accessSchedule') {
    const schedule = (value as EffectiveSettingsV1['value']['accessSchedule']) ?? [];
    return (
      <p>
        {schedule.length
          ? schedule
              .map(
                (event) =>
                  `${event.action === 'open' ? 'Abrir' : 'Fechar'} em ${dateLabel(event.at)}`,
              )
              .join(' · ')
          : 'Nenhum agendamento'}
      </p>
    );
  }
  return <p>{booleanText(field, value)}</p>;
}
