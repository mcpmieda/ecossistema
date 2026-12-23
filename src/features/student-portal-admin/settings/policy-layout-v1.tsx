import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Alert, Button, Tabs } from '@heroui/react';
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
} from 'lucide-react';
import type { CardFieldV1 } from './settings-draft-v1';
import { LiveRefreshScopeV1 } from '../../../shared/live-data/live-refresh-scope-v1';
import { useHistoryStepV1 } from '../../../shared/ui/history-step-v1';
import { allowDraftNavigationV1 } from '../../../shared/forms/draft-navigation-v1';

const categories = [
  {
    id: 'access',
    label: 'Acesso',
    icon: DoorOpen,
    title: 'Entrada no Portal',
    description: 'Abra ou feche o Portal agora e agende as próximas aberturas e fechamentos.',
    fields: ['accessEnabled'],
  },
  {
    id: 'grades',
    label: 'Notas',
    icon: NotebookPen,
    title: 'Notas',
    description: 'Publique as notas de cada período e escolha quando os alunos as veem.',
    fields: [],
  },
  {
    id: 'closing',
    label: 'Relatório de notas',
    icon: GraduationCap,
    title: 'Relatório de notas',
    description: 'A orientação por disciplina que o aluno lê sobre o trimestre.',
    fields: ['showTermClosing', 'termClosingConclusive'],
  },
  {
    id: 'frequency',
    label: 'Frequência',
    icon: CalendarCheck,
    title: 'Frequência',
    description: 'Escolha se os alunos veem a própria frequência no Portal.',
    fields: ['showFrequency'],
  },
  {
    id: 'incidents',
    label: 'Ocorrências',
    icon: FileWarning,
    title: 'Ocorrências',
    description: 'Escolha se as famílias veem as ocorrências do aluno registradas no Smecel.',
    fields: ['showIncidents'],
  },
  {
    // A tab of its own, like Frequência and Ocorrências; the lesson times stay in Calendário.
    id: 'schedule',
    label: 'Horário',
    icon: Clock,
    title: 'Horário',
    description: 'Escolha se os alunos veem a grade semanal de aulas no Portal.',
    fields: ['showSchedule'],
  },
  {
    id: 'calendar',
    label: 'Calendário',
    icon: CalendarDays,
    title: 'Datas e horários',
    description:
      'Dias letivos, datas principais do ano e o horário das aulas. Notas e resultado anual ficam na aba Notas.',
    // The main dates are marked on the school calendar, no form.
    fields: [],
  },
  {
    id: 'security',
    label: 'Segurança',
    icon: ShieldCheck,
    title: 'Sessões e proteção',
    description: 'Tempo de conexão e limites para tentativas de entrada.',
    fields: ['risk'],
  },
] as const;
export type PolicyCategoryV1 = (typeof categories)[number]['id'];
/** What the Portal has only in the years whose attendance is read (attendanceReadV1). */
const ATTENDANCE_CATEGORIES_V1: ReadonlySet<PolicyCategoryV1> = new Set([
  'frequency',
  'incidents',
  'schedule',
]);

export function PolicyLayoutV1({
  field,
  grades,
  disabled,
  attendance,
  shift = false,
  customizations,
  removals,
  schoolCalendar,
  schoolBells,
  calendarEditable = false,
  initialCategory = 'access',
}: Readonly<{
  field: (name: CardFieldV1) => ReactNode;
  /** The Notas tab: periods (publication and agenda), Resultado anual and options. */
  grades?: ReactNode;
  disabled: boolean;
  /** The year has Frequência, Ocorrências and Horário in the Portal. */
  attendance: boolean;
  shift?: boolean;
  /** Tabs of their own, mounted on first visit: the class and student overrides of this scope and,
   * for the school, the accounts to remove. */
  customizations?: ReactNode;
  removals?: ReactNode;
  /** The school's calendar of school days (school scope only), editable only in edit mode. */
  schoolCalendar?: (editing: boolean) => ReactNode;
  /** The time of each lesson and of the break (school scope only), under the Horário switch. */
  schoolBells?: (editing: boolean) => ReactNode;
  /** The person may change the Calendário tab: it shows "Editar". */
  calendarEditable?: boolean;
  /** The tab shown first: a customization opened for its publication starts on Notas. */
  initialCategory?: PolicyCategoryV1;
}>) {
  const [selected, setSelected] = useState<string>(initialCategory);
  const [visited, setVisited] = useState<ReadonlySet<string>>(() => new Set([initialCategory]));
  const shown = categories.filter(
    ({ id }) =>
      // Calendário has content only at school level (its calendar and lesson times).
      (id !== 'calendar' || schoolCalendar || schoolBells) &&
      (attendance || !ATTENDANCE_CATEGORIES_V1.has(id)),
  );
  const extras = [
    {
      id: 'customizations',
      label: 'Políticas personalizadas',
      icon: UserCog,
      content: customizations,
    },
    { id: 'removals', label: 'Excluir contas', icon: UserX, content: removals },
  ].filter((extra) => extra.content);
  // Calendário opens read-only, so nothing changes by an accidental click; "Editar" unlocks it
  // and shows the save buttons. Leaving discards unsaved changes.
  const [calendarEditing, setCalendarEditing] = useState(false);
  const [calendarSession, setCalendarSession] = useState(0);
  const choose = (key: string) => {
    setSelected(key);
    setVisited((current) => (current.has(key) ? current : new Set([...current, key])));
  };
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
      if (![...shown, ...extras].some((category) => category.id === restored.category)) return;
      if (disabled || calendarEditing || !allowDraftNavigationV1()) return false;
      choose(restored.category);
    },
    (stored) => {
      const category = (stored as { category?: unknown } | null)?.category;
      return typeof category === 'string' || category === null ? { category } : null;
    },
  );
  return (
    <div ref={root} className="contents">
      <Tabs
        className="pa-policy-tabs"
        selectedKey={selected}
        onSelectionChange={(key) => choose(String(key))}
      >
        <Tabs.ListContainer className="pa-policy-navigation">
          <Tabs.List aria-label="Categorias de políticas">
            {[...shown, ...extras].map(({ id, label, icon: Icon }) => (
              <Tabs.Tab key={id} id={id} isDisabled={disabled}>
                <Icon size={16} aria-hidden />
                {label}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
        {shown.map((category) => (
          <Tabs.Panel
            key={category.id}
            id={category.id}
            shouldForceMount
            className="pa-policy-panel"
          >
            <header className="pa-policy-intro">
              <h2>{category.title}</h2>
              <p>
                {shift && category.id === 'grades'
                  ? 'Escolha quando os alunos deste turno veem as notas publicadas.'
                  : category.description}
              </p>
            </header>
            {category.fields.length ? (
              <div className="pa-settings-fields">{category.fields.map((name) => field(name))}</div>
            ) : null}
            {category.id === 'calendar' && calendarEditable ? (
              <div className="pa-policy-edit-bar">
                {calendarEditing ? (
                  <>
                    <Alert status="warning" className="pa-policy-edit-bar__note">
                      <Alert.Indicator />
                      <Alert.Content>
                        <Alert.Title>Modo de edição</Alert.Title>
                        <Alert.Description>
                          Salve cada parte antes de sair. O que não for salvo é descartado.
                        </Alert.Description>
                      </Alert.Content>
                    </Alert>
                    <Button
                      variant="secondary"
                      onPress={() => {
                        setCalendarEditing(false);
                        setCalendarSession((value) => value + 1);
                      }}
                    >
                      <LockKeyhole size={16} aria-hidden />
                      Sair da edição
                    </Button>
                  </>
                ) : (
                  <Button variant="primary" onPress={() => setCalendarEditing(true)}>
                    <PencilLine size={16} aria-hidden />
                    Editar
                  </Button>
                )}
              </div>
            ) : null}
            {category.id === 'calendar' && visited.has('calendar') ? (
              <div key={calendarSession} className="pa-policy-calendar">
                {schoolCalendar?.(calendarEditing)}
                {/* Each lesson's time, under the school calendar; the switch that shows the weekly grid
                  in the Portal has its own tab (Horário). */}
                {schoolBells?.(calendarEditing)}
              </div>
            ) : null}
            {category.id === 'grades' && visited.has('grades') ? (
              <LiveRefreshScopeV1 active={selected === 'grades'}>
                <div className="pa-grades">{grades}</div>
              </LiveRefreshScopeV1>
            ) : null}
          </Tabs.Panel>
        ))}
        {extras.map(({ id, content }) => (
          <Tabs.Panel key={id} id={id} shouldForceMount className="pa-policy-panel">
            {visited.has(id) ? (
              <LiveRefreshScopeV1 active={selected === id}>{content}</LiveRefreshScopeV1>
            ) : null}
          </Tabs.Panel>
        ))}
      </Tabs>
    </div>
  );
}
