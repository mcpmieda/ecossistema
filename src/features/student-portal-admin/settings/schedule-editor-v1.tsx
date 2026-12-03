import { SCHOOL_TIME_ZONE_V1 } from '../../../../shared/school-time-zone-v1';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button, Label, ListBox, Select } from '@heroui/react';
import { Plus, Trash2 } from 'lucide-react';
import {
  ACCESS_SCHEDULE_INPUT_MAX_V1,
  settleAccessPlanV1,
  type AccessEventV1,
  type AccessPlanV1,
} from '../../../../shared/student-portal-contracts/access-schedule-v1';
import { DateInputV1 } from './settings-editors-v1';
import { calendarInputV1, calendarInstantV1 } from './settings-values-v1';

/*
 * The agenda editor shared by Acesso (Abrir/Fechar), Notas and Resultado anual (Mostrar/Ocultar):
 * rows of an action and a date in the school's time zone (SCHOOL_TIME_ZONE_V1), validated into a
 * time-ordered schedule.
 */
type ScheduleRowV1 = { id: number; at: string; action: AccessEventV1['action'] };
type ScheduleLabelsV1 = { open: string; close: string; noEffect: string };

let nextRowId = 1;
const scheduleRowsOfV1 = (events: readonly AccessEventV1[]): ScheduleRowV1[] =>
  events.map((event) => ({ id: nextRowId++, at: calendarInputV1(event.at), action: event.action }));
const scheduleRowsKeyV1 = (rows: readonly ScheduleRowV1[]) =>
  JSON.stringify(rows.map(({ at, action }) => [at, action]));

/**
 * The rows of a saved plan: what is still ahead of `now` (the clock). Settled again once an action
 * happens while the page is open, so it leaves the rows; an edit in progress is kept. `pending`
 * drops from the rows the saved actions already past at the moment of saving.
 */
export function useScheduleRowsV1(plan: AccessPlanV1, now: number) {
  const happened = plan.schedule.filter((event) => Date.parse(event.at) <= now).length;
  const saved = useMemo(
    () =>
      settleAccessPlanV1(plan, happened ? Date.parse(plan.schedule[happened - 1]!.at) : Date.now()),
    [plan, happened],
  );
  const sourceRows = useMemo(() => scheduleRowsOfV1(saved.schedule), [saved]);
  const [rows, setRows] = useState(sourceRows);
  const sourceKey = scheduleRowsKeyV1(sourceRows);
  const precedingSource = useRef(sourceKey);
  useEffect(() => {
    const wasDirty = scheduleRowsKeyV1(rows) !== precedingSource.current;
    precedingSource.current = sourceKey;
    if (!wasDirty) setRows(sourceRows);
  }, [sourceRows, sourceKey]);
  const pending = (current: number) => {
    const done = scheduleRowsOfV1(plan.schedule.filter((event) => Date.parse(event.at) <= current));
    return rows.filter(
      (row) => !done.some((item) => item.at === row.at && item.action === row.action),
    );
  };
  return { saved, rows, setRows, dirty: scheduleRowsKeyV1(rows) !== sourceKey, pending };
}

/**
 * Rows followed by the same action: following the agenda, the state before an action is already
 * its opposite, so the earlier of two equal actions changes nothing.
 */
function redundantRowsV1(rows: readonly ScheduleRowV1[]): Set<number> {
  const instant = (input: string) => {
    try {
      return calendarInstantV1(input);
    } catch {
      return null;
    }
  };
  const dated = rows
    .map((row) => ({ row, at: instant(row.at) }))
    .filter((item): item is { row: ScheduleRowV1; at: string } => item.at !== null)
    .sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  return new Set(
    dated
      .filter((item, index) => dated[index + 1]?.row.action === item.row.action)
      .map((item) => item.row.id),
  );
}

/** Validates the rows into a time-ordered schedule; every action must still be ahead. */
export function parseScheduleRowsV1(rows: readonly ScheduleRowV1[], now: number): AccessEventV1[] {
  const events = rows.map((row) => {
    const at = calendarInstantV1(row.at);
    if (at === null)
      throw new Error('Informe a data e o horário de cada agendamento, ou remova a linha.');
    if (Date.parse(at) <= now) throw new Error('Cada agendamento precisa estar no futuro.');
    return { at, action: row.action };
  });
  events.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  if (events.some((event, index) => index > 0 && event.at === events[index - 1]!.at))
    throw new Error('Dois agendamentos não podem ter o mesmo horário.');
  if (events.length > ACCESS_SCHEDULE_INPUT_MAX_V1)
    throw new Error(`Use no máximo ${ACCESS_SCHEDULE_INPUT_MAX_V1} agendamentos.`);
  return events;
}

/** Re-renders every 15 s so "agora" and the next change stay true while the page is open. */
export function useScheduleClockV1() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

const whenFormat = new Intl.DateTimeFormat('pt-BR', {
  timeZone: SCHOOL_TIME_ZONE_V1,
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
export const scheduleWhenV1 = (at: string | number) =>
  whenFormat.format(new Date(at)).replace(',', '');

export function ScheduleEditorV1({
  rows,
  onRowsChange,
  labels,
  openNow,
  canWrite,
  disabled,
  error,
  empty,
  notice,
  actions,
}: Readonly<{
  rows: ScheduleRowV1[];
  onRowsChange: (rows: ScheduleRowV1[]) => void;
  labels: ScheduleLabelsV1;
  /** The state now, so a first new row proposes the change that makes sense. */
  openNow: boolean;
  canWrite: boolean;
  disabled: boolean;
  error: string | null;
  empty: string;
  notice?: ReactNode;
  /** Save / personalize / default buttons, after "Novo agendamento". */
  actions?: ReactNode;
}>) {
  const redundant = redundantRowsV1(rows);
  const update = (id: number, patch: Partial<ScheduleRowV1>) =>
    onRowsChange(rows.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  return (
    <div className="pa-access-schedule">
      {notice}
      {rows.length === 0 ? (
        <p className="pa-settings-hint">{empty}</p>
      ) : (
        <ol className="pa-access-rows">
          {rows.map((row, index) => (
            <li key={row.id} className="pa-access-row">
              <Select
                className="pa-access-action"
                selectedKey={row.action}
                isDisabled={disabled || !canWrite}
                onSelectionChange={(key) => {
                  if (key === 'open' || key === 'close') update(row.id, { action: key });
                }}
              >
                <Label>Ação {index + 1}</Label>
                <Select.Trigger>
                  <Select.Value />
                  <Select.Indicator />
                </Select.Trigger>
                <Select.Popover>
                  <ListBox>
                    <ListBox.Item id="open" textValue={labels.open}>
                      {labels.open}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                    <ListBox.Item id="close" textValue={labels.close}>
                      {labels.close}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  </ListBox>
                </Select.Popover>
              </Select>
              <DateInputV1
                label="Em"
                value={row.at}
                disabled={disabled || !canWrite}
                onChange={(at) => update(row.id, { at })}
              />
              {redundant.has(row.id) ? (
                <p className="pa-settings-hint pa-access-row-note">{labels.noEffect}</p>
              ) : null}
              {canWrite ? (
                <Button
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  className="pa-access-remove"
                  aria-label={`Remover agendamento ${index + 1}`}
                  isDisabled={disabled}
                  onPress={() => onRowsChange(rows.filter((item) => item.id !== row.id))}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </Button>
              ) : null}
            </li>
          ))}
        </ol>
      )}
      {error ? (
        <p className="pa-settings-error" role="alert">
          {error}
        </p>
      ) : null}
      {canWrite ? (
        <div className="pa-settings-actions pa-access-actions">
          <Button
            size="sm"
            variant="tertiary"
            isDisabled={disabled || rows.length >= ACCESS_SCHEDULE_INPUT_MAX_V1}
            onPress={() => {
              const last = rows.at(-1);
              let action: 'close' | 'open';
              if (last) {
                if (last.action === 'open') {
                  action = 'close';
                } else {
                  action = 'open';
                }
              } else if (openNow) {
                action = 'close';
              } else {
                action = 'open';
              }
              onRowsChange([...rows, { id: nextRowId++, at: '', action }]);
            }}
          >
            <Plus size={16} aria-hidden="true" />
            Novo agendamento
          </Button>
          {actions}
        </div>
      ) : null}
    </div>
  );
}
