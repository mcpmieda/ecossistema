import { Button, Label, ListBox, Select } from '@heroui/react';
import { List } from 'lucide-react';
import {
  auditKindV1,
  type AdminQueryV1,
} from '../../../../shared/student-portal-contracts/admin-v1';
import { DayFieldV1 } from '../../../shared/ui/day-field-v1';
import { DeskChoiceV1, DeskGroupV1, type DeskChoiceItemV1 } from '../../../shared/ui/desk-v1';
import { FilterTagsV1 } from '../../../shared/ui/filter-tags-v1';
import { calendarInstantV1 } from '../settings/settings-values-v1';
import { daysFromV1 } from './audit-days-v1';
import { AUDIT_EVENTS_V1, AUDIT_RESULTS_V1 } from './audit-events-v1';

const PERIODS_V1 = [
  { id: 'today', label: 'Hoje' },
  { id: 'week', label: '7 dias' },
  { id: 'month', label: '30 dias' },
  { id: 'all', label: 'Tudo' },
  { id: 'dates', label: 'Datas', wide: 'two' },
] as const satisfies readonly DeskChoiceItemV1<string>[];
/** How many days before today each quick period begins. */
const DAYS_BEFORE_V1 = { today: 0, week: 6, month: 29 };

interface AuditFiltersV1 {
  period: (typeof PERIODS_V1)[number]['id'];
  /** The days Desde and Até, both included: they count only while the period is `dates`. */
  from: string;
  until: string;
  event?: AdminQueryV1['event'];
  result?: AdminQueryV1['result'];
}
export const NO_AUDIT_FILTERS_V1: AuditFiltersV1 = { period: 'all', from: '', until: '' };

export const countAuditFiltersV1 = ({ period, event, result }: AuditFiltersV1) =>
  [period !== 'all', event, result].filter(Boolean).length;

/** The day the period begins; empty when it has no beginning. */
function startOfV1({ period, from }: AuditFiltersV1, today: string) {
  if (period === 'dates') return from;
  return period === 'all' ? '' : daysFromV1(today, -DAYS_BEFORE_V1[period]);
}

/** What the server is asked for; null while the dates make no interval. */
export function auditQueryV1(filters: AuditFiltersV1, today: string) {
  const { period, until, event, result } = filters;
  try {
    const first = startOfV1(filters, today);
    const start = calendarInstantV1(first && `${first}T00:00:00`);
    const end = calendarInstantV1(period === 'dates' && until ? `${until}T23:59:59` : '');
    if (start && end && Date.parse(start) > Date.parse(end)) return null;
    return {
      ...(start ? { from: start } : {}),
      ...(end ? { until: new Date(Date.parse(end) + 999).toISOString() } : {}),
      ...(event ? { event } : {}),
      ...(result ? { result } : {}),
    };
  } catch {
    return null;
  }
}

/** The filters of the events: the groups of the page's panel or, inside the record, one line. */
export function AuditFilterFieldsV1({
  filters,
  today,
  invalid,
  record,
  onChange,
}: Readonly<{
  filters: AuditFiltersV1;
  today: string;
  /** The dates typed make no interval. */
  invalid: boolean;
  record: boolean;
  /** `typing`: a date still on its way, digit by digit. */
  onChange: (filters: AuditFiltersV1, typing?: boolean) => void;
}>) {
  const period = (
    <DeskChoiceV1
      label="Período"
      items={PERIODS_V1}
      value={filters.period}
      onChange={(next) =>
        onChange({
          ...filters,
          period: next,
          // The dates open on the period that was chosen.
          ...(next === 'dates' ? { from: startOfV1(filters, today), until: '' } : {}),
        })
      }
    />
  );
  const dates =
    filters.period === 'dates' ? (
      <div className="pa-audit-dates">
        <DayFieldV1
          className="pa-date-picker"
          label="Desde"
          value={filters.from}
          onChange={(from) => onChange({ ...filters, from }, true)}
        />
        <DayFieldV1
          className="pa-date-picker"
          label="Até"
          value={filters.until}
          onChange={(until) => onChange({ ...filters, until }, true)}
        />
        {invalid ? <p role="alert">Confira a ordem das datas.</p> : null}
      </div>
    ) : null;
  const event = (
    <Select
      className="pa-audit-event"
      selectedKey={filters.event ?? 'all'}
      onSelectionChange={(key) =>
        onChange({ ...filters, event: key === 'all' ? undefined : auditKindV1.parse(key) })
      }
    >
      <Label className="desk-group__label">Evento</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          <ListBox.Item id="all" textValue="Todos os eventos">
            <List size={14} aria-hidden="true" />
            Todos os eventos
            <ListBox.ItemIndicator />
          </ListBox.Item>
          {auditKindV1.options.map((kind) => {
            const { label, icon: Icon } = AUDIT_EVENTS_V1[kind];
            return (
              <ListBox.Item key={kind} id={kind} textValue={label}>
                <Icon size={14} aria-hidden="true" />
                {label}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            );
          })}
        </ListBox>
      </Select.Popover>
    </Select>
  );
  const result = (
    <FilterTagsV1
      single
      label="Resultado"
      selected={new Set([filters.result ?? 'all'])}
      options={[
        { id: 'all', label: 'Todos', icon: <List size={13} aria-hidden="true" /> },
        ...Object.entries(AUDIT_RESULTS_V1).map(([id, { label, icon: Icon }]) => ({
          id,
          label,
          icon: <Icon size={13} aria-hidden="true" />,
        })),
      ]}
      onChange={([id]) =>
        onChange({
          ...filters,
          result: id === 'all' ? undefined : (id as AuditFiltersV1['result']),
        })
      }
    />
  );
  const active = countAuditFiltersV1(filters) > 0;
  const clear = (
    <Button
      size="sm"
      variant="tertiary"
      isDisabled={!active}
      onPress={() => onChange(NO_AUDIT_FILTERS_V1)}
    >
      Limpar filtros
    </Button>
  );
  if (record)
    return (
      <>
        <div className="pa-audit-bar desk-strip">
          {period}
          {event}
          {result}
          {active ? clear : null}
        </div>
        {dates}
      </>
    );
  return (
    <>
      <DeskGroupV1 label="Período" columns={3}>
        {period}
        {dates}
      </DeskGroupV1>
      <DeskGroupV1>{event}</DeskGroupV1>
      <DeskGroupV1 columns={2}>{result}</DeskGroupV1>
      <div className="desk-actions">{clear}</div>
    </>
  );
}
