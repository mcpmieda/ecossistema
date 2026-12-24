import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button, Tabs } from '@heroui/react';
import {
  CalendarCheck,
  CalendarDays,
  Clock,
  DoorOpen,
  FileWarning,
  GraduationCap,
  LockKeyhole,
  NotebookPen,
  PencilLine,
  ShieldCheck,
  UserCog,
  UserX,
  type LucideIcon,
} from 'lucide-react';
import type { SectionFieldV1 } from './policy-options-v1';
import { PolicyReadingV1 } from './policy-parts-v1';
import { LiveRefreshScopeV1 } from '../../../shared/live-data/live-refresh-scope-v1';
import { centerInStripV1 } from '../../../shared/ui/center-in-strip-v1';
import { useHistoryStepV1 } from '../../../shared/ui/history-step-v1';
import { allowDraftNavigationV1 } from '../../../shared/forms/draft-navigation-v1';

export type PolicyCategoryV1 =
  | 'access'
  | 'grades'
  | 'closing'
  | 'frequency'
  | 'incidents'
  | 'schedule'
  | 'calendar'
  | 'security';
/** What a subject's page is about; Notas and Calendário have their own content. */
export type PolicyFieldV1 = 'accessEnabled' | 'risk' | SectionFieldV1;
type CategoryV1 = Readonly<{
  id: PolicyCategoryV1;
  label: string;
  icon: LucideIcon;
  field?: PolicyFieldV1;
}>;
const CATEGORIES_V1: readonly CategoryV1[] = [
  { id: 'access', label: 'Acesso', icon: DoorOpen, field: 'accessEnabled' },
  { id: 'grades', label: 'Notas', icon: NotebookPen },
  { id: 'closing', label: 'Relatório de notas', icon: GraduationCap, field: 'showTermClosing' },
  { id: 'frequency', label: 'Frequência', icon: CalendarCheck, field: 'showFrequency' },
  { id: 'incidents', label: 'Ocorrências', icon: FileWarning, field: 'showIncidents' },
  // A tab of its own, like Frequência and Ocorrências; the lesson times stay in Calendário.
  { id: 'schedule', label: 'Horário', icon: Clock, field: 'showSchedule' },
  { id: 'calendar', label: 'Calendário', icon: CalendarDays },
  { id: 'security', label: 'Segurança', icon: ShieldCheck, field: 'risk' },
];

/** The policies of one scope by subject: the list of subjects and, under it (or beside, where the
 * page has a panel), the chosen one. */
export function PolicyLayoutV1({
  category,
  listTarget,
  field,
  grades,
  failure,
  disabled,
  customizations,
  removals,
  schoolCalendar,
  schoolBells,
  calendarEditable = false,
}: Readonly<{
  /** The subject on screen and how to change it, when it outlives this scope. */
  category?: readonly [string, (category: string) => void];
  /** Where the list of subjects stands when not above them: the page's panel (null while it is
   * not there, or while another scope has it). */
  listTarget?: Element | null;
  /** The card of an option; null while the options are on their way, when the list and what does
   * not depend on them are here already. */
  field: ((name: PolicyFieldV1, icon: LucideIcon) => ReactNode) | null;
  /** The Notas tab: its options, the periods (publication and agenda) and Resultado anual. */
  grades?: ReactNode;
  /** Why the options could not be read, in their place. */
  failure?: ReactNode;
  disabled: boolean;
  /** Tabs of their own, mounted on first visit: the class and student overrides of this scope and,
   * for the school, the accounts to remove. */
  customizations?: ReactNode;
  removals?: ReactNode;
  /** The school's calendar of school days (school scope only), editable only in edit mode. */
  schoolCalendar?: (editing: boolean) => ReactNode;
  /** The time of each lesson and of the break (school scope only). */
  schoolBells?: (editing: boolean) => ReactNode;
  /** The person may change the Calendário tab: it shows "Editar". */
  calendarEditable?: boolean;
}>) {
  const [ownChoice, setOwnChoice] = useState('access');
  const [chosen, choose] = category ?? [ownChoice, setOwnChoice];
  // Calendário has content only at school level (its calendar and lesson times).
  const shown = CATEGORIES_V1.filter(
    ({ id }) => id !== 'calendar' || schoolCalendar || schoolBells,
  );
  const extras = [
    { id: 'customizations', label: 'Personalizadas', icon: UserCog, content: customizations },
    { id: 'removals', label: 'Excluir contas', icon: UserX, content: removals },
  ].filter((extra) => extra.content);
  const listed = [...shown, ...extras];
  // A subject this scope does not have (Calendário, on a class) opens on the first one.
  const selected = listed.some(({ id }) => id === chosen) ? chosen : 'access';
  const [visited, setVisited] = useState<ReadonlySet<string>>(() => new Set([selected]));
  if (!visited.has(selected)) setVisited(new Set([...visited, selected]));
  // Calendário opens read-only, so nothing changes by an accidental click; "Editar" unlocks it
  // and shows the save buttons. Leaving discards unsaved changes.
  const [calendarEditing, setCalendarEditing] = useState(false);
  const [calendarSession, setCalendarSession] = useState(0);
  // On the page, the phone's back button returns to the category seen before. Inside a window
  // (a class or student customization) back closes the window instead, so no step is kept there.
  const root = useRef<HTMLDivElement>(null);
  const [inWindow, setInWindow] = useState(true);
  useLayoutEffect(() => {
    setInWindow(Boolean(root.current?.closest('[role="dialog"], [data-slot$="-dialog"]')));
  }, []);
  useHistoryStepV1(
    'policy-category',
    { category: inWindow ? null : selected },
    (restored) => {
      if (restored.category === null || restored.category === selected) return;
      if (!listed.some(({ id }) => id === restored.category)) return;
      if (disabled || calendarEditing || !allowDraftNavigationV1()) return false;
      choose(restored.category);
    },
    (stored) => {
      const step = (stored as { category?: unknown } | null)?.category;
      return typeof step === 'string' || step === null ? { category: step } : null;
    },
  );
  const content = (item: CategoryV1) => {
    if (item.id === 'calendar')
      return visited.has('calendar') ? (
        <>
          {calendarEditable ? (
            <EditBarV1
              editing={calendarEditing}
              onEdit={() => setCalendarEditing(true)}
              onLeave={() => {
                setCalendarEditing(false);
                setCalendarSession((value) => value + 1);
              }}
            />
          ) : null}
          <div key={calendarSession} className="pa-policy-panel">
            {schoolCalendar?.(calendarEditing)}
            {/* Each lesson's time; the switch that shows the weekly grid in the Portal has its own
                tab (Horário). */}
            {schoolBells?.(calendarEditing)}
          </div>
        </>
      ) : null;
    if (!field)
      return item.id === selected
        ? (failure ?? (
            <>
              <output className="sr-only">Carregando configurações</output>
              <PolicyReadingV1 icon={item.icon} strong={item.id === 'access'} />
            </>
          ))
        : null;
    if (item.field) return field(item.field, item.icon);
    return visited.has('grades') ? (
      <LiveRefreshScopeV1 active={selected === 'grades'}>{grades}</LiveRefreshScopeV1>
    ) : null;
  };
  const list = (
    <Tabs.ListContainer
      className="desk-choice pa-policy-menu"
      // In the panel it is the page's main choice.
      data-strong={listTarget !== undefined || undefined}
    >
      <Tabs.List aria-label="Categorias de políticas">
        {listed.map(({ id, label, icon: Icon }) => (
          <Tabs.Tab
            key={id}
            id={id}
            ref={id === selected ? centerInStripV1 : undefined}
            isDisabled={disabled}
          >
            <Icon aria-hidden />
            <span>{label}</span>
            <Tabs.Indicator />
          </Tabs.Tab>
        ))}
      </Tabs.List>
    </Tabs.ListContainer>
  );
  // In a record, under its own tabs: lighter than them.
  let placed: ReactNode = (
    <div className="desk-group" data-look="pills">
      {list}
    </div>
  );
  // Until its place exists the list stays hidden here: tabs need their list before their panels.
  if (listTarget) placed = createPortal(list, listTarget);
  else if (listTarget === null) placed = <div hidden>{list}</div>;
  return (
    <div ref={root} className="contents">
      <Tabs
        className="pa-policy-tabs"
        selectedKey={selected}
        onSelectionChange={(key) => choose(String(key))}
      >
        {placed}
        {shown.map((item) => (
          <Tabs.Panel key={item.id} id={item.id} shouldForceMount className="pa-policy-panel">
            {content(item)}
          </Tabs.Panel>
        ))}
        {extras.map((extra) => (
          <Tabs.Panel key={extra.id} id={extra.id} shouldForceMount className="pa-policy-panel">
            {visited.has(extra.id) ? (
              <LiveRefreshScopeV1 active={selected === extra.id}>
                {extra.content}
              </LiveRefreshScopeV1>
            ) : null}
          </Tabs.Panel>
        ))}
      </Tabs>
    </div>
  );
}

/** Whether Calendário can be changed now: one line of one height in both states. */
function EditBarV1({
  editing,
  onEdit,
  onLeave,
}: Readonly<{ editing: boolean; onEdit: () => void; onLeave: () => void }>) {
  return (
    <div className="pa-note" data-tone={editing ? 'warning' : 'neutral'}>
      {editing ? <PencilLine size={15} aria-hidden /> : <LockKeyhole size={15} aria-hidden />}
      <p>
        <strong>{editing ? 'Modo de edição' : 'Somente leitura'}</strong>
        {editing ? (
          <span>Salve cada parte antes de sair. O que não for salvo é descartado.</span>
        ) : null}
      </p>
      {editing ? (
        <Button size="sm" variant="secondary" onPress={onLeave}>
          Sair da edição
        </Button>
      ) : (
        <Button size="sm" onPress={onEdit}>
          Editar
        </Button>
      )}
    </div>
  );
}
