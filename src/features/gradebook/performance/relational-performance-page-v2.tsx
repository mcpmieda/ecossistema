import './performance-v2.css';
import { ClassTabsV1 } from '../../../shared/ui/class-tabs-v1';
import {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { Alert, Button, Drawer, Label, ListBox, Select, Skeleton, Tabs } from '@heroui/react';
import { usePerformanceAnalyticsV6 } from './use-performance-analytics-v6';
import {
  PERFORMANCE_PERSPECTIVES_V6,
  PerformanceAnalyticsWorkspaceV6,
  type PerformancePerspectiveV6,
  type PerformanceSelectionV6,
} from './performance-analytics-workspace-v6';
import { PerformanceStudentDetailV2 } from './performance-student-detail-v2';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import { PerformanceResultMatrixV2 } from './performance-result-matrix-v2';
import { PerformanceGridBarV2, PerformanceGridYearV2 } from './performance-grid-v2';
import { PerformanceAnalysisPanelV3 } from './performance-analysis-panel-v3';
import {
  PERFORMANCE_LENSES_V3,
  type PerformanceLensV3,
} from '../../../../shared/gradebook-contracts/performance/performance-analysis-v3';
import type {
  PerformanceFailureV2,
  PerformancePeriodV2,
  PerformanceModeV2,
  PerformanceRowV2,
  PerformanceStatusV2,
} from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { useRelationalPerformanceV2 } from './use-relational-performance-v2';
import { ArrowLeft, CalendarRange, ChartColumn } from 'lucide-react';
import { GradebookYearContextBanner } from '../../../platform/gradebook-year-provider';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { readSessionViewV1, writeSessionViewV1 } from '../../../shared/ui/session-view-v1';
import { useHistoryStepV1 } from '../../../shared/ui/history-step-v1';
import { YearSummaryV1 } from '../shared/year-summary-v1';

/** The perspective and what was picked inside it, kept for the tab across a reload. */
const VIEW_KEY_V2 = 'gradebook-performance-view';
type StoredViewV2 = {
  perspective: PerformancePerspectiveV6;
  selection: PerformanceSelectionV6;
  year: number | null;
};
const idOrNull = (value: unknown) =>
  typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : null;
function parseViewV2(value: unknown): StoredViewV2 | null {
  if (value === null || typeof value !== 'object') return null;
  const stored = value as Record<string, unknown>;
  const perspective = PERFORMANCE_PERSPECTIVES_V6.find((item) => item.id === stored.perspective);
  if (!perspective) return null;
  const selection = (stored.selection ?? {}) as Record<string, unknown>;
  return {
    perspective: perspective.id,
    selection: {
      studentId: idOrNull(selection.studentId),
      offerId: idOrNull(selection.offerId),
      teacherId: idOrNull(selection.teacherId),
    },
    year: idOrNull(stored.year),
  };
}
function readStoredViewV2(): StoredViewV2 | null {
  return readSessionViewV1(VIEW_KEY_V2, parseViewV2);
}

const failures: Record<PerformanceFailureV2, string> = {
  'not-authorized': 'Sua sessão não possui autorização. Entre novamente com uma conta autorizada.',
  'not-found':
    'A turma ou o aluno não foi encontrado neste ano e nesta posição atual. Atualize a consulta.',
  'invalid-request':
    'Não foi possível interpretar os filtros. Selecione novamente a turma e o período.',
  unavailable: 'Não foi possível concluir a consulta. A atualização será tentada novamente.',
  'scope-too-large': 'Esta turma ultrapassa o limite de uma consulta completa.',
  'ambiguous-offers':
    'Há mais de uma oferta para o mesmo componente nesta turma. Confira as atribuições antes de consultar o resultado.',
};

interface FilterItem {
  readonly id: string;
  readonly label: string;
}
const PERIOD_TABS = [
  { id: '1', label: '1º tri' },
  { id: '2', label: '2º tri' },
  { id: '3', label: '3º tri' },
  { id: 'annual', label: 'Ano' },
] as const;

function PeriodTabsV2({
  period,
  onChange,
  ref,
}: {
  readonly period: PerformancePeriodV2;
  readonly onChange: (period: PerformancePeriodV2) => void;
  readonly ref?: RefObject<HTMLDivElement | null>;
}) {
  return (
    <Tabs
      ref={ref}
      className="performance-period-tabs"
      selectedKey={String(period)}
      onSelectionChange={(key) => {
        if (key === String(period)) return;
        onChange(key === 'annual' ? 'annual' : (Number(key) as PerformancePeriodV2));
      }}
    >
      <Tabs.ListContainer>
        <Tabs.List aria-label="Período">
          {PERIOD_TABS.map((item) => (
            <Tabs.Tab key={item.id} id={item.id}>
              {item.label}
              <Tabs.Indicator />
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.ListContainer>
    </Tabs>
  );
}

const MODE_TABS = [
  { id: 'regular', label: 'Regular' },
  { id: 'recovery', label: 'Recuperação' },
] as const;
/** Regular or recovery marks: one or the other, a tab away, as the class and the period are. */
function ModeTabsV2({
  mode,
  onChange,
}: {
  readonly mode: PerformanceModeV2;
  readonly onChange: (mode: PerformanceModeV2) => void;
}) {
  return (
    <Tabs
      className="performance-period-tabs"
      selectedKey={mode}
      onSelectionChange={(key) => {
        const next = MODE_TABS.find((item) => item.id === key);
        if (next && next.id !== mode) onChange(next.id);
      }}
    >
      <Tabs.ListContainer>
        <Tabs.List aria-label="Modo">
          {MODE_TABS.map((item) => (
            <Tabs.Tab
              key={item.id}
              id={item.id}
              className={item.id === 'regular' ? 'performance-main-tab' : undefined}
            >
              {item.label}
              <Tabs.Indicator />
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.ListContainer>
    </Tabs>
  );
}

/** The classes again, in the bar that stays on screen as the grades go down: the same tabs as the
 * period beside them, to change class without going back up. */
function StickyClassTabsV2({
  items,
  selectedId,
  onChange,
}: {
  readonly items: readonly { id: number; label: string }[];
  readonly selectedId: number;
  readonly onChange: (classId: number) => void;
}) {
  return (
    <Tabs
      className="performance-period-tabs performance-period-bar__classes"
      selectedKey={String(selectedId)}
      keyboardActivation="manual"
      onSelectionChange={(key) => {
        if (key !== String(selectedId) && items.some((item) => String(item.id) === key))
          onChange(Number(key));
      }}
    >
      <Tabs.ListContainer>
        <Tabs.List aria-label="Turma">
          {items.map((item) => (
            <Tabs.Tab key={item.id} id={String(item.id)}>
              {item.label}
              <Tabs.Indicator />
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.ListContainer>
    </Tabs>
  );
}

/**
 * Once the element has scrolled out of sight under the shell's bars: how far below the top of what
 * scrolls those bars end, for something else to stick there. Null while it is in sight.
 */
function useScrolledAwayV2(element: HTMLElement | null, enabled: boolean): number | null {
  const [state, setState] = useState({ away: false, top: 0 });
  useEffect(() => {
    if (!enabled || !element || typeof IntersectionObserver === 'undefined') return;
    let observer: IntersectionObserver | null = null;
    const measure = () => {
      const bars = Math.max(
        0,
        ...[...document.querySelectorAll('.shell-topbar, .shell-areabar:not(:empty)')].map(
          (bar) => bar.getBoundingClientRect().bottom,
        ),
      );
      // On a computer the page scrolls inside the sheet: what sticks there is measured from where
      // the sheet's content starts, after its own padding.
      const sheet = element.closest('main');
      const box = sheet === null ? null : getComputedStyle(sheet);
      const inside =
        sheet !== null && box !== null && box.overflowY !== 'visible'
          ? sheet.getBoundingClientRect().top + (Number.parseFloat(box.paddingTop) || 0)
          : 0;
      return { bars: Math.round(bars), top: Math.round(bars - inside) };
    };
    const watch = () => {
      observer?.disconnect();
      const watched = measure();
      observer = new IntersectionObserver(
        ([entry]) => {
          // Measured again when it matters: the shell may not have settled when this first ran.
          const now = measure();
          if (now.bars !== watched.bars) watch();
          else setState({ away: !entry?.isIntersecting, top: now.top });
        },
        { rootMargin: `-${watched.bars}px 0px 0px 0px` },
      );
      observer.observe(element);
    };
    watch();
    // The bars change height between the phone and the computer layouts.
    window.addEventListener('resize', watch);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', watch);
    };
    // Watched again whenever the element itself is another one: a watcher left on a bar that was
    // taken off the page would say it is out of sight for good.
  }, [element, enabled]);
  return enabled && state.away ? state.top : null;
}

/** Room for the control panel at the right of the page: the section at least this wide, so a
 * class' whole year of grades still fits beside it without sliding sideways (and the panel is as
 * wide as the Conselho's column from there). */
const CONTROL_PANEL_FROM_REM_V2 = 80;
/** Whether the section is wide enough for the control panel; measured before the first paint, so
 * the page does not draw the other layout first. */
function useControlPanelV2(section: HTMLElement | null): boolean {
  const [wide, setWide] = useState(false);
  useLayoutEffect(() => {
    if (!section) return;
    const measure = () => {
      const width = section.getBoundingClientRect().width;
      // Hidden while another area of the Banco is open, the section measures nothing: the layout
      // it had stays, so coming back shows it at once and not the other one first.
      if (width === 0) return;
      const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setWide(width >= CONTROL_PANEL_FROM_REM_V2 * rem);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    return () => observer.disconnect();
  }, [section]);
  return wide;
}

/** What goes in the control panel: there once it is on the page, where it always was without it.
 * Until the panel's place exists (the render that brings the panel) it stays hidden where it is:
 * tabs need their list before their panels. */
function placedV2(node: ReactNode, wide: boolean, slot: Element | null): ReactNode {
  if (!wide) return node;
  return slot ? createPortal(node, slot) : <div hidden>{node}</div>;
}

function PerformanceSelect({
  label,
  value,
  items,
  onChange,
}: {
  readonly label: string;
  readonly value: string;
  readonly items: readonly FilterItem[];
  readonly onChange: (value: string) => void;
}) {
  return (
    <Select
      selectedKey={value}
      onSelectionChange={(key) => {
        if (key !== null && key !== value) onChange(String(key));
      }}
    >
      <Label className="mb-1.5 block text-xs font-medium text-muted">{label}</Label>
      <Select.Trigger className="min-h-10 w-full">
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {items.map((item) => (
            <ListBox.Item key={item.id} id={item.id} textValue={item.label}>
              {item.label}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

type AnalyticsReadV2 = ReturnType<typeof usePerformanceAnalyticsV6>;
type RelationalReadV2 = ReturnType<typeof useRelationalPerformanceV2>;
/** What the Desempenho's content reads: all but the student detail. */
type PerformancePageReadV2 = Pick<
  RelationalReadV2,
  | 'year'
  | 'classes'
  | 'filters'
  | 'matrix'
  | 'analysis'
  | 'dashboard'
  | 'previousDashboard'
  | 'offers'
  | 'held'
  | 'failure'
  | 'select'
  | 'loadClasses'
>;
type AnalyticsWorkspacePropsV2 = Parameters<typeof PerformanceAnalyticsWorkspaceV6>[0];

/** The same empty list on every render while the classes are not read, for the memoized matrix. */
const NO_STATUS_OPTIONS: readonly { value: PerformanceStatusV2; label: string }[] = [];

/** What the year's summary covers, with the year chosen (`year`, null with a term): the whole
 * school, or the class open. */
function yearScopeV2(
  year: number | null,
  school: boolean,
  schoolClassIds: readonly number[],
  selected: { readonly id: number; readonly label: string } | undefined,
) {
  if (year === null) return null;
  if (school) return { year, label: 'Toda a escola', classIds: schoolClassIds };
  return selected ? { year, label: selected.label, classIds: [selected.id] } : null;
}

const studentCountTextV2 = (matrix: { rows: readonly unknown[] } | null | undefined) =>
  matrix ? ` · ${matrix.rows.length} estudantes` : '';

/** The year still loading, or the year selector saying why it cannot be read. */
function YearPendingV2({ loading }: Readonly<{ loading: boolean }>) {
  return loading ? (
    <div className="grid gap-3" aria-busy="true" aria-label="Carregando Desempenho">
      <Skeleton className="h-28 rounded-2xl" />
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  ) : (
    <div className="rounded-xl border border-separator p-5">
      <GradebookYearContextBanner />
    </div>
  );
}

/** The name of the student being opened, from whichever reading already shows it. */
function openingNameV2(
  openingId: number | null,
  matrix: { rows: readonly { student: { id: number; name: string } }[] } | null | undefined,
  analytics: { students: readonly { student: { id: number; name: string } }[] } | null | undefined,
) {
  if (openingId === null) return undefined;
  return (
    matrix?.rows.find((row) => row.student.id === openingId)?.student.name ??
    analytics?.students.find((item) => item.student.id === openingId)?.student.name
  );
}

/** One analytics tab: the last failure (keeping the last reading), the workspace, or its loading. */
function AnalyticsPanelV2({
  analytics,
  tab,
  selection,
  onSelection,
  onNavigate,
  onPeriod,
  onCell,
  onNotes,
  classChosen,
}: Readonly<{
  analytics: AnalyticsReadV2;
  tab: AnalyticsWorkspacePropsV2['tab'];
  selection: AnalyticsWorkspacePropsV2['selection'];
  onSelection: AnalyticsWorkspacePropsV2['onSelection'];
  onNavigate: AnalyticsWorkspacePropsV2['onNavigate'];
  onPeriod: AnalyticsWorkspacePropsV2['onPeriod'];
  onCell: AnalyticsWorkspacePropsV2['onCell'];
  onNotes: AnalyticsWorkspacePropsV2['onNotes'];
  classChosen: boolean;
}>) {
  return (
    <>
      {analytics.failure ? (
        <Alert status="warning" className="mb-3">
          <Alert.Content>
            <Alert.Title>
              {analytics.data ? 'Exibindo a última leitura' : 'Consulta indisponível'}
            </Alert.Title>
            <Alert.Description>
              {analytics.failure === 'not-authorized'
                ? 'Entre novamente com uma conta autorizada.'
                : 'A atualização automática tentará novamente.'}
            </Alert.Description>
          </Alert.Content>
        </Alert>
      ) : null}
      {analytics.data ? (
        <PerformanceAnalyticsWorkspaceV6
          value={analytics.data}
          tab={tab}
          selection={selection}
          onSelection={onSelection}
          onNavigate={onNavigate}
          onPeriod={onPeriod}
          onCell={onCell}
          onNotes={onNotes}
        />
      ) : null}
      {!analytics.data && analytics.busy ? (
        <output aria-label="Carregando indicadores" className="grid gap-4">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {[1, 2, 3, 4].map((id) => (
              <Skeleton key={id} className="h-32 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-72 rounded-2xl" />
        </output>
      ) : null}
      {!analytics.data && !analytics.busy ? (
        <div className="grid min-h-64 place-items-center text-center">
          <p className="text-sm text-muted">
            {classChosen ? 'Nenhuma leitura disponível.' : 'Escolha uma turma para começar.'}
          </p>
        </div>
      ) : null}
    </>
  );
}

/** The detail drawer when the student's data could not be read: the name already on screen, or a
 * title, and why. */
function DetailPlaceholderV2({
  openingId,
  openingName,
  year,
  busy,
  failure,
}: Readonly<{
  openingId: number | null;
  openingName: string | undefined;
  year: number;
  busy: boolean;
  failure: keyof typeof failures | null;
}>) {
  return (
    <>
      {openingId !== null && openingName ? (
        <Drawer.Header className="border-b border-separator pb-5 pr-10">
          <div className="flex min-w-0 items-center gap-4">
            <LinkedStudentPhotoAvatarV1
              decorative
              size="lg"
              className="pa-student-avatar size-16 shrink-0"
              fallbackTone={openingId % 6}
              subject={{
                source: 'gradebook',
                academicYear: year,
                studentIds: [openingId],
              }}
            />
            <Drawer.Heading className="min-w-0 break-words text-2xl font-bold tracking-tight">
              {openingName}
            </Drawer.Heading>
          </div>
        </Drawer.Header>
      ) : (
        <Drawer.Header>
          <Drawer.Heading>Detalhe do aluno</Drawer.Heading>
        </Drawer.Header>
      )}
      <Drawer.Body>
        {busy ? (
          <p>
            <output className="contents">Carregando detalhe…</output>
          </p>
        ) : null}
        {failure ? <p role="alert">{failures[failure]}</p> : null}
      </Drawer.Body>
    </>
  );
}

/** `term`: the trimester the breakdown opens on, the whole year ('annual') at its top, or its
 * recovery; without one, the period in view. */
type DetailStepV2 = {
  studentId: number;
  offerId?: number;
  term?: 1 | 2 | 3 | 'annual' | 'recovery';
};

/** The line of the student whose component is open, from the class' grades read. */
function yearRowOfV2(
  matrix: { rows: readonly PerformanceRowV2[] } | null | undefined,
  detail: { operation: string; student?: { id: number } },
) {
  const id = detail.operation === 'cell-detail' ? detail.student?.id : undefined;
  return matrix?.rows.find((item) => item.student.id === id) ?? null;
}

/** What "Voltar" says: back to the year notes, to the previous detail, to the indicator list it
 * came from, or nothing when the first step was opened from the page itself. */
function backLabelV2(previous: DetailStepV2 | undefined, hasOrigin: boolean) {
  if (previous) return previous.offerId === undefined ? 'Voltar às notas do ano' : 'Voltar';
  return hasOrigin ? 'Voltar à lista' : null;
}

/** The steps opened inside the student side panel, so "Voltar" walks back one step at a time
 * (a mark's breakdown → the student's year notes) and closing clears them all. */
function useDetailStepsV2(detail: {
  isOpen: boolean;
  open: (studentId: number, offerId?: number) => void;
  close: () => void;
}) {
  const lastFocus = useRef<HTMLElement | null>(null);
  // The student whose detail was asked for: the name already on screen heads the drawer when the
  // reading fails.
  const [openingId, setOpeningId] = useState<number | null>(null);
  // A mark clicked inside the student detail opens its breakdown on that trimester; the component's
  // name or total, on its whole year.
  const [focusTerm, setFocusTerm] = useState<DetailStepV2['term'] | null>(null);
  const current = useRef<DetailStepV2 | null>(null);
  const [history, setHistory] = useState<DetailStepV2[]>([]);
  // Where the detail was opened from, when that place can be reopened (the overview's list).
  const [origin, setOrigin] = useState<(() => void) | null>(null);
  // Read when a step opens, so `open` keeps one identity while the panel opens and closes and the
  // matrix that receives it does not render again.
  const isOpen = useRef(detail.isOpen);
  useLayoutEffect(() => {
    isOpen.current = detail.isOpen;
  }, [detail.isOpen]);
  const { open: openDetail, close: closeDetail } = detail;
  const show = useCallback(
    (step: DetailStepV2) => {
      current.current = step;
      setOpeningId(step.studentId);
      setFocusTerm(step.term ?? null);
      openDetail(step.studentId, step.offerId);
    },
    [openDetail],
  );
  const open = useCallback(
    (studentId: number, offerId?: number, term?: DetailStepV2['term']) => {
      const previous = current.current;
      if (!isOpen.current) {
        lastFocus.current = document.activeElement as HTMLElement;
        setHistory([]);
        setOrigin(null);
      } else if (previous) {
        setHistory((steps) => [...steps, previous]);
      }
      show({ studentId, offerId, term });
    },
    [show],
  );
  const openFromAnalytics = useCallback(
    (studentId: number, offerId?: number, from?: () => void) => {
      open(studentId, offerId);
      setOrigin(() => from ?? null);
    },
    [open],
  );
  const close = useCallback(() => {
    setOrigin(null);
    setHistory([]);
    current.current = null;
    setFocusTerm(null);
    closeDetail();
    lastFocus.current?.focus();
  }, [closeDetail]);
  const previous = history.at(-1);
  const goBack = () => {
    if (previous) {
      setHistory((steps) => steps.slice(0, -1));
      show(previous);
      return;
    }
    const from = origin;
    close();
    from?.();
  };
  // The student's whole year from a component: back to it when it is the step before.
  const openYear = (studentId: number) => {
    if (previous?.offerId === undefined && previous?.studentId === studentId) goBack();
    else open(studentId);
  };
  return {
    openingId,
    focusTerm,
    open,
    openFromAnalytics,
    close,
    goBack,
    openYear,
    backLabel: backLabelV2(previous, origin !== null),
    /** Steps open inside the panel; each one is an entry the phone's back takes away. */
    depth: history.length,
  };
}

type DetailStepsV2 = ReturnType<typeof useDetailStepsV2>;

/** "Toda escola", after the classes while the year is chosen: the year's summary of every class.
 * Another period goes back to the class that was open. */
function useSchoolChoiceV2(annual: boolean) {
  const [schoolChosen, setSchoolChosen] = useState(false);
  if (schoolChosen && !annual) setSchoolChosen(false);
  return { school: schoolChosen && annual, setSchoolChosen };
}

/** The perspective and what was picked inside it, kept for the tab across a reload and walked back
 * by the phone's back button, with the readings of the class and of the indicators they show. */
function usePerformanceViewV2(isActive: boolean) {
  const [storedView] = useState(readStoredViewV2);
  const [perspective, setPerspective] = useState<PerformancePerspectiveV6>(
    storedView?.perspective ?? 'overview',
  );
  const [selection, setSelection] = useState<PerformanceSelectionV6>(
    storedView?.selection ?? { studentId: null, offerId: null, teacherId: null },
  );
  const state = useRelationalPerformanceV2(perspective === 'notes', isActive);
  const { select, refresh, closeDetail } = state;
  const viewYear = state.year;
  const annual = state.filters.period === 'annual';
  const { school, setSchoolChosen } = useSchoolChoiceV2(annual);
  const schoolClassIds = useMemo(
    () => state.classes?.classes.map((item) => item.id) ?? [],
    [state.classes],
  );
  useEffect(() => {
    // What was picked belongs to its year: another year starts clean.
    if (viewYear !== null && storedView && storedView.year !== viewYear)
      setSelection({ studentId: null, offerId: null, teacherId: null });
  }, [viewYear, storedView]);
  useEffect(() => {
    // Before the year arrives the page is mounted only to be remounted with it; a view saved now
    // would carry no year and wipe the selection on that remount.
    if (viewYear !== null)
      writeSessionViewV1(VIEW_KEY_V2, { perspective, selection, year: viewYear });
  }, [perspective, selection, viewYear]);
  const analytics = usePerformanceAnalyticsV6(
    state.filters.classId,
    state.filters.period,
    isActive && perspective !== 'notes',
  );
  // The phone's back button returns to the perspective and the selection seen before.
  useHistoryStepV1(
    'gradebook-performance-view',
    { perspective, selection, year: viewYear },
    (restored) => {
      state.closeDetail();
      setPerspective(restored.perspective);
      setSelection(restored.selection);
      if (restored.perspective === 'notes') void state.refresh(true);
    },
    parseViewV2,
  );
  // The callbacks below keep their identity across renders: the memoized matrix, panels and
  // indicators that receive them skip the renders of the student panel.
  const navigate = useCallback(
    (tab: PerformancePerspectiveV6) => {
      if (tab === perspective) return;
      closeDetail();
      setPerspective(tab);
      if (tab === 'notes') void refresh(true);
    },
    [perspective, closeDetail, refresh],
  );
  const openAssessmentNotes = useCallback(
    (offerId: number) => {
      setPerspective('notes');
      void select({ lens: 'assessments', offerId, mode: 'regular', statuses: [null, 7] }, true);
    },
    [select],
  );
  const changeSelection = useCallback(
    (next: Partial<PerformanceSelectionV6>) =>
      setSelection((previous) => ({ ...previous, ...next })),
    [],
  );
  const changePeriod = useCallback((period: 1 | 2 | 3) => void select({ period }), [select]);
  const choosePeriod = useCallback(
    (period: PerformancePeriodV2) => void select({ period }),
    [select],
  );
  return {
    state,
    analytics,
    perspective,
    selection,
    annual,
    school,
    setSchoolChosen,
    schoolClassIds,
    navigate,
    openAssessmentNotes,
    changeSelection,
    changePeriod,
    choosePeriod,
  };
}

/** The period and the class chosen in the bar stuck under the shell's bars: the grades keep their
 * height while the other one is read, and that bar's period stands where the header's own does. */
function useGradesHoldV2(
  select: RelationalReadV2['select'],
  grades: RelationalReadV2['analysis'],
  readingGrades: boolean,
) {
  const hasGrades = grades !== null;
  // There the period stands where the header's own does, as if it had stayed on screen (their
  // right edges meet); the classes take the room at its left.
  const periodTabs = useRef<HTMLDivElement>(null);
  const alignPeriodBar = useCallback((bar: HTMLDivElement | null) => {
    if (!bar) return;
    const align = () => {
      const own = periodTabs.current?.querySelector('[role="tablist"]');
      if (!own) return;
      const shift = bar.getBoundingClientRect().right - own.getBoundingClientRect().right;
      bar.style.paddingRight = `${Math.max(0, shift)}px`;
    };
    align();
    if (typeof ResizeObserver === 'undefined') return;
    // The window or the side column changed the width: the header's own moved with it.
    const observer = new ResizeObserver(align);
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);
  // Chosen there, the grades keep their height while the other period or class is read: the page
  // stays put.
  const notesBlock = useRef<HTMLDivElement>(null);
  const selectInPlace = useCallback(
    (change: { period: PerformancePeriodV2 } | { classId: number }) => {
      const block = notesBlock.current;
      if (block && hasGrades) block.style.minHeight = `${block.offsetHeight}px`;
      void select(change);
    },
    [select, hasGrades],
  );
  // Released once the grades chosen are on screen: read, or kept from before (then nothing was read).
  useEffect(() => {
    if (!readingGrades) notesBlock.current?.style.removeProperty('min-height');
  }, [readingGrades, grades]);
  return { periodTabs, alignPeriodBar, notesBlock, selectInPlace };
}

type GradesHoldV2 = ReturnType<typeof useGradesHoldV2>;

/** The page's title and period: the panel at the right of a wide page, with the places where the
 * classes, the perspectives, the lenses and the folded charts are drawn, or the header over it. */
function PerformanceControlBarV2({
  state,
  wide,
  school,
  selectedClass,
  notesShown,
  modeTabs,
  periodTabs,
  choosePeriod,
  selectInPlace,
  setClassSlot,
  setPerspectiveSlot,
  setLensSlot,
  setChartsSlot,
}: Readonly<{
  state: PerformancePageReadV2;
  wide: boolean;
  school: boolean;
  selectedClass: { readonly id: number; readonly label: string } | undefined;
  notesShown: boolean;
  modeTabs: ReactNode;
  periodTabs: GradesHoldV2['periodTabs'];
  choosePeriod: (period: PerformancePeriodV2) => void;
  selectInPlace: GradesHoldV2['selectInPlace'];
  setClassSlot: (slot: HTMLDivElement | null) => void;
  setPerspectiveSlot: (slot: HTMLDivElement | null) => void;
  setLensSlot: (slot: HTMLDivElement | null) => void;
  setChartsSlot: (slot: HTMLDivElement | null) => void;
}>) {
  const title = (
    <>
      <span className="performance-head__icon" aria-hidden="true">
        <ChartColumn size={18} />
      </span>
      <div className="performance-head__title">
        <h2>Desempenho</h2>
        {school ? <p>Toda a escola</p> : null}
        {!school && selectedClass ? (
          <p>
            {selectedClass.label}
            {studentCountTextV2(state.held ? null : state.matrix)}
          </p>
        ) : null}
      </div>
    </>
  );
  return wide ? (
    <div className="performance-control-column">
      <aside className="performance-control" aria-label="Controles de Desempenho">
        <header className="performance-control__head">
          {title}
          <GradebookYearContextBanner />
        </header>
        <PeriodTabsV2
          period={state.filters.period}
          onChange={(period) => selectInPlace({ period })}
        />
        {/* Regular or recovery under the period, the two choices that change every grade. */}
        {notesShown ? <div className="performance-control__mode">{modeTabs}</div> : null}
        <div ref={setClassSlot} className="performance-control__classes" />
        <div ref={setPerspectiveSlot} className="performance-control__perspectives" />
        {notesShown ? (
          <div className="performance-control__notes">
            <div ref={setLensSlot} className="performance-control__lenses" />
          </div>
        ) : null}
      </aside>
      {/* Folded, the two charts stand under the panel; open, over the grades. */}
      {notesShown ? (
        <div
          ref={setChartsSlot}
          className="performance-folded-charts performance-control__charts"
        />
      ) : null}
    </div>
  ) : (
    <header className="performance-head">
      {title}
      <PeriodTabsV2 ref={periodTabs} period={state.filters.period} onChange={choosePeriod} />
      <GradebookYearContextBanner />
    </header>
  );
}

const LENS_LABELS_V2: Record<PerformanceLensV3, string> = {
  result: 'Resultado',
  quantitative: 'Quantitativo',
  qualitative: 'Qualitativo',
  assessments: 'Avaliações',
};

/** The grades of the class open (`classId`): the classes and the period stuck under the shell's
 * bars once the lenses' bar has scrolled away, the mode, and the lenses with their charts. */
function PerformanceLensesV2({
  state,
  classId,
  wide,
  periodTop,
  modeTabs,
  lensSlot,
  chartsSlot,
  setChartsSlot,
  setNotesBar,
  alignPeriodBar,
  notesBlock,
  selectInPlace,
  open,
  focusOffer,
  changeStatuses,
}: Readonly<{
  state: PerformancePageReadV2;
  classId: number;
  wide: boolean;
  periodTop: number | null;
  modeTabs: ReactNode;
  lensSlot: HTMLDivElement | null;
  chartsSlot: HTMLDivElement | null;
  setChartsSlot: (slot: HTMLDivElement | null) => void;
  setNotesBar: (bar: HTMLDivElement | null) => void;
  alignPeriodBar: GradesHoldV2['alignPeriodBar'];
  notesBlock: GradesHoldV2['notesBlock'];
  selectInPlace: GradesHoldV2['selectInPlace'];
  open: DetailStepsV2['open'];
  focusOffer: (offerId: number) => void;
  changeStatuses: (statuses: PerformanceStatusV2[]) => void;
}>) {
  return (
    <PerformanceGridYearV2.Provider value={state.year}>
      <PerformanceGridBarV2.Provider value={periodTop}>
        {periodTop !== null ? (
          <div ref={alignPeriodBar} className="performance-period-bar" style={{ top: periodTop }}>
            <StickyClassTabsV2
              items={state.classes?.classes ?? []}
              selectedId={classId}
              onChange={(next) => selectInPlace({ classId: next })}
            />
            <PeriodTabsV2
              period={state.filters.period}
              onChange={(period) => selectInPlace({ period })}
            />
          </div>
        ) : null}
        {/* The mode's tabs stand beside the lenses' but outside their box: tabs inside
            another set of tabs join its list. */}
        <div ref={notesBlock} className="performance-notes">
          {wide ? null : modeTabs}
          {wide ? null : (
            <div
              ref={setChartsSlot}
              className="performance-folded-charts performance-notes__charts"
            />
          )}
          <Tabs
            selectedKey={state.filters.lens}
            className="performance-lens-tabs"
            onSelectionChange={(key) => {
              if (
                key !== state.filters.lens &&
                PERFORMANCE_LENSES_V3.includes(key as PerformanceLensV3)
              )
                void state.select({ lens: key as PerformanceLensV3 });
            }}
          >
            {placedV2(
              <div ref={setNotesBar} className="performance-notes-bar">
                <Tabs.ListContainer className="h-10 max-w-full self-start">
                  <Tabs.List aria-label="Lentes de Desempenho">
                    {PERFORMANCE_LENSES_V3.map((lens) => (
                      <Tabs.Tab
                        key={lens}
                        id={lens}
                        className={lens === 'result' ? 'min-w-28 performance-main-tab' : 'min-w-28'}
                      >
                        {LENS_LABELS_V2[lens]}
                        <Tabs.Indicator />
                      </Tabs.Tab>
                    ))}
                  </Tabs.List>
                </Tabs.ListContainer>
              </div>,
              wide,
              lensSlot,
            )}
            <div className="performance-lens-status" aria-live="polite">
              {state.failure ? (
                <Alert status="warning">
                  <Alert.Content>
                    <Alert.Title>Consulta não concluída</Alert.Title>
                    <Alert.Description>{failures[state.failure]}</Alert.Description>
                  </Alert.Content>
                </Alert>
              ) : null}
            </div>
            {PERFORMANCE_LENSES_V3.map((lens) => (
              <Tabs.Panel
                key={lens}
                id={lens}
                className="performance-lens-panel grid min-w-0 gap-3"
                data-reading={state.held || undefined}
              >
                {state.filters.lens === lens ? (
                  <>
                    {lens === 'assessments' ? (
                      <div className="max-w-xl">
                        <PerformanceSelect
                          label="Componente das avaliações"
                          value={
                            state.filters.offerId === null ? 'none' : String(state.filters.offerId)
                          }
                          items={[
                            { id: 'none', label: 'Selecione o componente' },
                            ...state.offers.map((offer) => ({
                              id: String(offer.id),
                              label: `${offer.subject.label} · ${offer.teacher.label}`,
                            })),
                          ]}
                          onChange={(value) =>
                            void state.select({
                              offerId: value === 'none' ? null : Number(value),
                            })
                          }
                        />
                      </div>
                    ) : null}
                    {state.analysis && state.dashboard ? (
                      <PerformanceAnalysisPanelV3
                        value={state.analysis}
                        dashboard={state.dashboard}
                        previous={state.previousDashboard}
                        open={open}
                        statuses={state.filters.statuses}
                        focusOffer={focusOffer}
                        foldedSlot={chartsSlot}
                        renderResult={(ids) => (
                          <PerformanceResultMatrixV2
                            value={state.analysis!.matrix}
                            open={open}
                            allowedIds={ids}
                            focusOffer={focusOffer}
                            statusOptions={state.classes?.statusOptions ?? NO_STATUS_OPTIONS}
                            statuses={state.filters.statuses}
                            onStatusesChange={changeStatuses}
                          />
                        )}
                      />
                    ) : null}
                  </>
                ) : null}
              </Tabs.Panel>
            ))}
          </Tabs>
        </div>
      </PerformanceGridBarV2.Provider>
    </PerformanceGridYearV2.Provider>
  );
}

type DetailViewV2 = Readonly<{
  state: RelationalReadV2;
  steps: DetailStepsV2;
  year: number;
  openingName: string | undefined;
}>;
/** What the student panel shows, for what is inside its window. */
const DetailViewContextV2 = createContext<DetailViewV2 | null>(null);

/** The student side panel. Its window renders when it opens or closes, and what is in it follows
 * the reading: React Aria's window measures the whole page at every render of it, and the panel's
 * reading changes it several times while a detail opens (measured 19/12/2026). */
function PerformanceDetailDialogV2(view: DetailViewV2) {
  const isOpen = view.state.detailOpen;
  const { close } = view.steps;
  const frame = useMemo(
    () => (
      <Drawer.Backdrop
        isOpen={isOpen}
        onOpenChange={(open) => {
          if (!open) close();
        }}
      >
        <Drawer.Content placement="right">
          <PerformanceDetailContentV2 />
        </Drawer.Content>
      </Drawer.Backdrop>
    ),
    [isOpen, close],
  );
  return <DetailViewContextV2.Provider value={view}>{frame}</DetailViewContextV2.Provider>;
}

/** In the student panel: back a step, and from a component to the student's whole year, at its
 * top; the detail, or why it could not be read; back again and close at its foot. */
function PerformanceDetailContentV2() {
  const view = useContext(DetailViewContextV2);
  if (!view) return null;
  const { state, steps, year, openingName } = view;
  const { openingId, focusTerm, open, close, goBack, openYear, backLabel, depth } = steps;
  const detail = state.detail;
  return (
    <Drawer.Dialog
      className="performance-detail-drawer w-full max-w-full sm:w-[min(52rem,90vw)]"
      // Another step on its way: the one on screen stays as it is (it is not stale, it is
      // about to give way), only locked, until the next one replaces it.
      data-held={state.detailHeld || undefined}
    >
      <Drawer.CloseTrigger aria-label="Fechar detalhe" className="performance-detail-close" />
      {/* Back to the screen behind (or to the indicator list it came from), and from a
          component to the student's whole year, at the top so they are always in reach
          without scrolling the detail. */}
      {backLabel || detail?.operation === 'cell-detail' ? (
        <div className="-ml-2 mb-1 flex flex-wrap items-center gap-1 self-start">
          {backLabel ? (
            <Button variant="ghost" size="sm" onPress={goBack} data-back-step={String(depth)}>
              <ArrowLeft size={16} aria-hidden="true" />
              {backLabel}
            </Button>
          ) : null}
          {detail?.operation === 'cell-detail' ? (
            <Button variant="ghost" size="sm" onPress={() => openYear(detail.student.id)}>
              <CalendarRange size={16} aria-hidden="true" />
              Ver ano completo
            </Button>
          ) : null}
        </div>
      ) : null}
      {detail ? (
        <PerformanceStudentDetailV2
          detail={detail}
          focusPeriod={focusTerm ?? state.filters.period}
          openComponent={open}
          yearRow={yearRowOfV2(state.matrix, detail)}
        />
      ) : (
        <DetailPlaceholderV2
          openingId={openingId}
          openingName={openingName}
          year={year}
          busy={state.busy.detail}
          failure={state.detailFailure}
        />
      )}
      {detail && state.detailFailure ? (
        <p>
          <output className="contents">{failures[state.detailFailure]}</output>
        </p>
      ) : null}
      <Drawer.Footer>
        {/* The same step back, where the thumb is on a phone. */}
        {backLabel ? (
          <Button isIconOnly variant="secondary" aria-label={backLabel} onPress={goBack}>
            <ArrowLeft size={18} aria-hidden="true" />
          </Button>
        ) : null}
        <Button variant="secondary" onPress={close}>
          Fechar
        </Button>
      </Drawer.Footer>
    </Drawer.Dialog>
  );
}

type PerformanceViewV2 = ReturnType<typeof usePerformanceViewV2>;
type SlotSetterV2 = (slot: HTMLDivElement | null) => void;

/** The Desempenho's content: the panel or header of choices, the classes, the perspectives and
 * their panels. Memoized on the page's reading without the student detail: the panel of the detail
 * opens, reads and closes without rendering it again (about eight times a detail, each one
 * rendering the 33 tabs of the page and its control bar, measured 19/12/2026). */
const PerformanceWorkspaceV2 = memo(function PerformanceWorkspaceV2({
  page,
  busyClasses,
  analytics,
  perspective,
  selection,
  annual,
  school,
  setSchoolChosen,
  schoolClassIds,
  navigate,
  openAssessmentNotes,
  changeSelection,
  changePeriod,
  choosePeriod,
  isActive,
  setSection,
  wide,
  classSlot,
  setClassSlot,
  perspectiveSlot,
  setPerspectiveSlot,
  lensSlot,
  setLensSlot,
  chartsSlot,
  setChartsSlot,
  setNotesBar,
  periodTop,
  periodTabs,
  alignPeriodBar,
  notesBlock,
  selectInPlace,
  focusOffer,
  changeStatuses,
  chooseClass,
  open,
  openFromAnalytics,
}: Readonly<{
  page: PerformancePageReadV2;
  busyClasses: boolean;
  analytics: AnalyticsReadV2;
  perspective: PerformanceViewV2['perspective'];
  selection: PerformanceViewV2['selection'];
  annual: boolean;
  school: boolean;
  setSchoolChosen: PerformanceViewV2['setSchoolChosen'];
  schoolClassIds: PerformanceViewV2['schoolClassIds'];
  navigate: PerformanceViewV2['navigate'];
  openAssessmentNotes: PerformanceViewV2['openAssessmentNotes'];
  changeSelection: PerformanceViewV2['changeSelection'];
  changePeriod: PerformanceViewV2['changePeriod'];
  choosePeriod: PerformanceViewV2['choosePeriod'];
  isActive: boolean;
  setSection: (section: HTMLElement | null) => void;
  wide: boolean;
  classSlot: HTMLDivElement | null;
  setClassSlot: SlotSetterV2;
  perspectiveSlot: HTMLDivElement | null;
  setPerspectiveSlot: SlotSetterV2;
  lensSlot: HTMLDivElement | null;
  setLensSlot: SlotSetterV2;
  chartsSlot: HTMLDivElement | null;
  setChartsSlot: SlotSetterV2;
  setNotesBar: (bar: HTMLDivElement | null) => void;
  periodTop: number | null;
  periodTabs: GradesHoldV2['periodTabs'];
  alignPeriodBar: GradesHoldV2['alignPeriodBar'];
  notesBlock: GradesHoldV2['notesBlock'];
  selectInPlace: GradesHoldV2['selectInPlace'];
  focusOffer: (offerId: number) => void;
  changeStatuses: (statuses: PerformanceStatusV2[]) => void;
  chooseClass: (classId: number | null) => void;
  open: DetailStepsV2['open'];
  openFromAnalytics: DetailStepsV2['openFromAnalytics'];
}>) {
  const selectedClass = page.classes?.classes.find((item) => item.id === page.filters.classId);
  const notesShown = perspective === 'notes' && page.filters.classId !== null;
  const shown = school ? 'overview' : perspective;
  const yearScope = yearScopeV2(annual ? page.year : null, school, schoolClassIds, selectedClass);
  const modeTabs = (
    <ModeTabsV2 mode={page.filters.mode} onChange={(mode) => void page.select({ mode })} />
  );
  return (
    <section
      ref={setSection}
      aria-label="Desempenho relacional"
      className="performance-workspace grid min-w-0 grid-cols-1 gap-4"
      data-control={wide || undefined}
    >
      <PerformanceControlBarV2
        state={page}
        wide={wide}
        school={school}
        selectedClass={selectedClass}
        notesShown={notesShown}
        modeTabs={modeTabs}
        periodTabs={periodTabs}
        choosePeriod={choosePeriod}
        selectInPlace={selectInPlace}
        setClassSlot={setClassSlot}
        setPerspectiveSlot={setPerspectiveSlot}
        setLensSlot={setLensSlot}
        setChartsSlot={setChartsSlot}
      />
      <ClassTabsV1
        items={page.classes?.classes ?? []}
        selectedId={school ? null : page.filters.classId}
        allLabel={annual ? 'Toda escola' : undefined}
        allLast
        onChange={chooseClass}
        label="Turmas de Desempenho"
        listTarget={wide ? classSlot : undefined}
      >
        {/* The whole school is the overview's panel with the year's summary alone: the summary and
            the tabs stay where they are from a class to another and to the whole school. Another
            perspective chosen there goes back to the class that was open. */}
        <Tabs
          selectedKey={shown}
          onSelectionChange={(key) => {
            if (!PERFORMANCE_PERSPECTIVES_V6.some((item) => item.id === key)) return;
            setSchoolChosen(false);
            navigate(key as PerformancePerspectiveV6);
          }}
          className="min-w-0"
        >
          {placedV2(
            // In the panel they are tabs as the others there; over the page, underlined.
            <Tabs.ListContainer className={wide ? undefined : 'performance-perspectives'}>
              <Tabs.List aria-label="Perspectivas de Desempenho">
                {PERFORMANCE_PERSPECTIVES_V6.map((item) => (
                  <Tabs.Tab
                    id={item.id}
                    key={item.id}
                    className={item.id === 'notes' ? 'performance-main-tab' : undefined}
                  >
                    {item.label}
                    <Tabs.Indicator />
                  </Tabs.Tab>
                ))}
              </Tabs.List>
            </Tabs.ListContainer>,
            wide,
            perspectiveSlot,
          )}
          {/* A column, not a grid: the period bar sticks along all of it, not to a row of its own. */}
          <Tabs.Panel id="notes" className="flex min-w-0 flex-col gap-4">
            {page.filters.classId !== null ? (
              <PerformanceLensesV2
                state={page}
                classId={page.filters.classId}
                wide={wide}
                periodTop={periodTop}
                modeTabs={modeTabs}
                lensSlot={lensSlot}
                chartsSlot={chartsSlot}
                setChartsSlot={setChartsSlot}
                setNotesBar={setNotesBar}
                alignPeriodBar={alignPeriodBar}
                notesBlock={notesBlock}
                selectInPlace={selectInPlace}
                open={open}
                focusOffer={focusOffer}
                changeStatuses={changeStatuses}
              />
            ) : (
              <p className="py-16 text-center text-sm text-muted">Escolha uma turma.</p>
            )}
          </Tabs.Panel>
          {PERFORMANCE_PERSPECTIVES_V6.filter((item) => item.id !== 'notes').map((item) => (
            <Tabs.Panel
              key={item.id}
              id={item.id}
              className="grid min-w-0 gap-3"
              data-held={analytics.held || undefined}
            >
              {yearScope && item.id === 'overview' ? (
                <YearSummaryV1
                  heading="Resumo do ano letivo"
                  scope={yearScope.label}
                  year={yearScope.year}
                  classIds={yearScope.classIds}
                  active={isActive}
                />
              ) : null}
              {!school && perspective === item.id && perspective !== 'notes' ? (
                <div className="min-w-0">
                  <AnalyticsPanelV2
                    analytics={analytics}
                    tab={perspective}
                    selection={selection}
                    onSelection={changeSelection}
                    onNavigate={navigate}
                    onPeriod={changePeriod}
                    onCell={openFromAnalytics}
                    onNotes={openAssessmentNotes}
                    classChosen={page.filters.classId !== null}
                  />
                </div>
              ) : null}
            </Tabs.Panel>
          ))}
        </Tabs>
      </ClassTabsV1>
      {!page.classes && !busyClasses ? (
        <Button
          variant="secondary"
          className="justify-self-start"
          onPress={() => void page.loadClasses()}
        >
          Tentar carregar turmas
        </Button>
      ) : null}
    </section>
  );
});

export function RelationalPerformancePageV2({
  isActive = true,
}: { readonly isActive?: boolean } = {}) {
  const {
    state,
    analytics,
    perspective,
    selection,
    annual,
    school,
    setSchoolChosen,
    schoolClassIds,
    navigate,
    openAssessmentNotes,
    changeSelection,
    changePeriod,
    choosePeriod,
  } = usePerformanceViewV2(isActive);
  const { select, closeDetail } = state;
  // On a wide page every choice stands in a panel at the right that stays in sight; the classes,
  // the perspectives and the lenses keep their own tabs, drawn there.
  const [section, setSection] = useState<HTMLElement | null>(null);
  const wide = useControlPanelV2(section);
  const [classSlot, setClassSlot] = useState<HTMLDivElement | null>(null);
  const [perspectiveSlot, setPerspectiveSlot] = useState<HTMLDivElement | null>(null);
  const [lensSlot, setLensSlot] = useState<HTMLDivElement | null>(null);
  // The period again, stuck under the shell's bars, once the bar of the grades has scrolled away
  // (not needed beside the panel).
  const [notesBar, setNotesBar] = useState<HTMLDivElement | null>(null);
  /** Where the charts go while folded: under the panel at the right, or beside the tabs of the
   * grades without it. */
  const [chartsSlot, setChartsSlot] = useState<HTMLDivElement | null>(null);
  const periodTop = useScrolledAwayV2(
    notesBar,
    !wide && perspective === 'notes' && state.year !== null && state.filters.classId !== null,
  );
  const { periodTabs, alignPeriodBar, notesBlock, selectInPlace } = useGradesHoldV2(
    select,
    state.analysis,
    state.busy.matrix,
  );
  const focusOffer = useCallback(
    (offerId: number) => void select({ lens: 'assessments', offerId }),
    [select],
  );
  const changeStatuses = useCallback(
    (statuses: PerformanceStatusV2[]) => void select({ statuses }),
    [select],
  );
  const steps = useDetailStepsV2({
    isOpen: state.detailOpen,
    open: state.open,
    close: closeDetail,
  });
  const chooseClass = useCallback(
    (classId: number | null) => {
      if (classId === null) {
        setSchoolChosen(true);
        return;
      }
      setSchoolChosen(false);
      // Back from the whole school to the class that was open: nothing to read again.
      if (classId === state.filters.classId) return;
      if (wide) selectInPlace({ classId });
      else void select({ classId });
    },
    [setSchoolChosen, state.filters.classId, wide, selectInPlace, select],
  );
  const sharedYear = useGradebookYear();
  useEffect(() => {
    const next = state.classes?.nextOffset;
    if (next != null && !state.busy.classes && !state.failure) void state.loadClasses(next);
  }, [state.classes, state.busy.classes, state.failure]);
  // The content's reading without the student detail: its panel changes the detail several times
  // while it opens, and the content stays as it is.
  const page = useMemo<PerformancePageReadV2>(
    () => ({
      year: state.year,
      classes: state.classes,
      filters: state.filters,
      matrix: state.matrix,
      analysis: state.analysis,
      dashboard: state.dashboard,
      previousDashboard: state.previousDashboard,
      offers: state.offers,
      held: state.held,
      failure: state.failure,
      select: state.select,
      loadClasses: state.loadClasses,
    }),
    [
      state.year,
      state.classes,
      state.filters,
      state.matrix,
      state.analysis,
      state.dashboard,
      state.previousDashboard,
      state.offers,
      state.held,
      state.failure,
      state.select,
      state.loadClasses,
    ],
  );
  const analyticsRead = useMemo<AnalyticsReadV2>(
    () => ({
      data: analytics.data,
      held: analytics.held,
      busy: analytics.busy,
      failure: analytics.failure,
    }),
    [analytics.data, analytics.held, analytics.busy, analytics.failure],
  );
  if (state.year === null)
    // The year is still being read right after the page opens or reloads: that is loading, not
    // a lost session. When it cannot be read, the year selector says why and offers to retry.
    return <YearPendingV2 loading={!!sharedYear?.loading} />;
  const openingName = openingNameV2(steps.openingId, state.matrix, analytics.data);
  return (
    <>
      <PerformanceWorkspaceV2
        page={page}
        busyClasses={state.busy.classes}
        analytics={analyticsRead}
        perspective={perspective}
        selection={selection}
        annual={annual}
        school={school}
        setSchoolChosen={setSchoolChosen}
        schoolClassIds={schoolClassIds}
        navigate={navigate}
        openAssessmentNotes={openAssessmentNotes}
        changeSelection={changeSelection}
        changePeriod={changePeriod}
        choosePeriod={choosePeriod}
        isActive={isActive}
        setSection={setSection}
        wide={wide}
        classSlot={classSlot}
        setClassSlot={setClassSlot}
        perspectiveSlot={perspectiveSlot}
        setPerspectiveSlot={setPerspectiveSlot}
        lensSlot={lensSlot}
        setLensSlot={setLensSlot}
        chartsSlot={chartsSlot}
        setChartsSlot={setChartsSlot}
        setNotesBar={setNotesBar}
        periodTop={periodTop}
        periodTabs={periodTabs}
        alignPeriodBar={alignPeriodBar}
        notesBlock={notesBlock}
        selectInPlace={selectInPlace}
        focusOffer={focusOffer}
        changeStatuses={changeStatuses}
        chooseClass={chooseClass}
        open={steps.open}
        openFromAnalytics={steps.openFromAnalytics}
      />
      <PerformanceDetailDialogV2
        state={state}
        steps={steps}
        year={state.year}
        openingName={openingName}
      />
    </>
  );
}
