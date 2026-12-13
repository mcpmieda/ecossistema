import { performanceResultCountsV2 } from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { schoolTimeTextV1 } from '../../../../shared/locale-format-v1';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { PerformanceTeacherExportV6 } from './performance-teacher-export-v6';
import { PerformanceLearningOverviewV1 } from './performance-learning-overview-v1';
import { PerformanceStudentLearningV1 } from './performance-student-learning-v1';
import { Alert, Button, Chip, Label, ListBox, Select } from '@heroui/react';
import type { PerformanceAnalyticsV6 } from '../../../../shared/gradebook-contracts/performance/performance-analytics-v6';
import {
  AnalyticsBarsV6,
  AnalyticsCompositionV6,
  AnalyticsCoverageV6,
  AnalyticsDistributionV6,
  AnalyticsKpisV6,
  AnalyticsPanelV6,
  AnalyticsRecoveryV6,
  AnalyticsTimelineV6,
} from './performance-analytics-charts-v6';
import {
  analyticsStudentItemsV6,
  AnalyticsHeatmapV6,
  AnalyticsInstrumentsV6,
  AnalyticsStudentsTableV6,
} from './performance-analytics-tables-v6';
import { analyticsMeanBelowV6, analyticsPercentV6 as percent } from './analytics-format-v6';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import { YearSummaryV1 } from '../shared/year-summary-v1';

export type PerformancePerspectiveV6 =
  'overview' | 'notes' | 'classes' | 'students' | 'components' | 'teachers';
export type PerformanceSelectionV6 = {
  studentId: number | null;
  offerId: number | null;
  teacherId: number | null;
};
export const PERFORMANCE_PERSPECTIVES_V6: readonly {
  id: PerformancePerspectiveV6;
  label: string;
}[] = [
  { id: 'overview', label: 'Visão geral' },
  { id: 'notes', label: 'Notas' },
  { id: 'classes', label: 'Turmas' },
  { id: 'students', label: 'Alunos' },
  { id: 'components', label: 'Componentes' },
  { id: 'teachers', label: 'Professores' },
];

type EntitySelectId = 'student' | 'component' | 'teacher';
function EntitySelect({
  id,
  label,
  value,
  items,
  onChange,
}: Readonly<{
  id: EntitySelectId;
  label: string;
  value: number | undefined;
  items: readonly { id: number; label: string }[];
  onChange: (id: number) => void;
}>) {
  const [isOpen, setIsOpen] = useState(false);
  const root = useRef<HTMLDivElement | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (event: PointerEvent) => {
      const target = event.target;
      if (
        !(target instanceof Element) ||
        root.current?.contains(target) ||
        target.closest(`[data-performance-entity-popover="${id}"]`)
      )
        return;
      setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      queueMicrotask(() => trigger.current?.focus());
    };
    document.addEventListener('pointerdown', closeOutside, true);
    document.addEventListener('keydown', closeOnEscape, true);
    return () => {
      document.removeEventListener('pointerdown', closeOutside, true);
      document.removeEventListener('keydown', closeOnEscape, true);
    };
  }, [id, isOpen]);
  return (
    <Select
      ref={root}
      className="w-full max-w-md"
      data-performance-entity-select={id}
      selectedKey={value === undefined ? null : String(value)}
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      onSelectionChange={(key) => {
        if (key !== null) {
          if (Number(key) !== value) onChange(Number(key));
          setIsOpen(false);
        }
      }}
    >
      <Label>{label}</Label>
      <Select.Trigger ref={trigger}>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover isNonModal data-performance-entity-popover={id}>
        <ListBox>
          {items.map((item) => (
            <ListBox.Item key={item.id} id={String(item.id)} textValue={item.label}>
              {item.label}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

type AnalyticsComponentV6 = PerformanceAnalyticsV6['components'][number];
type AnalyticsTeacherV6 = PerformanceAnalyticsV6['teachers'][number];

/** The summary, components and offers of the scope on screen: a component, a teacher or the class. */
function analyticsScopeV6(
  value: PerformanceAnalyticsV6,
  tab: Exclude<PerformancePerspectiveV6, 'notes'>,
  component: AnalyticsComponentV6 | undefined,
  teacher: AnalyticsTeacherV6 | undefined,
) {
  if (tab === 'components' && component)
    return {
      selectedSummary: component.summary,
      components: value.components,
      scopeOffers: [component.offer.id],
    };
  if (tab === 'teachers' && teacher)
    return {
      selectedSummary: teacher.summary,
      components: value.components.filter((item) => teacher.offerIds.includes(item.offer.id)),
      scopeOffers: teacher.offerIds,
    };
  return { selectedSummary: value.summary, components: value.components, scopeOffers: null };
}

/** Results with a blank instrument in the scope on screen, read from the cells. */
function scopePartialV6(value: PerformanceAnalyticsV6, scopeOffers: readonly number[] | null) {
  return value.students.reduce(
    (sum, item) =>
      sum +
      item.cells.filter(
        (cell) =>
          (scopeOffers === null || scopeOffers.includes(cell.offerId)) &&
          cell.result.state === 'partial',
      ).length,
    0,
  );
}

function missingSelectionV6(
  tab: Exclude<PerformancePerspectiveV6, 'notes'>,
  student: unknown,
  component: unknown,
  teacher: unknown,
) {
  return (
    (tab === 'students' && !student) ||
    (tab === 'components' && !component) ||
    (tab === 'teachers' && !teacher)
  );
}

/** Each student's result in one component, as the students table reads it. */
function componentStudentItemsV6(value: PerformanceAnalyticsV6, component: AnalyticsComponentV6) {
  return value.students.map((item) => {
    const cell = item.cells.find((entry) => entry.offerId === component.offer.id)!;
    return {
      id: item.student.id,
      number: item.student.number,
      name: item.student.name,
      meanPercent: performanceResultCountsV2(cell.result.state) ? cell.percent : null,
      below: performanceResultCountsV2(cell.result.state) && cell.result.level === 'below' ? 1 : 0,
      complete: performanceResultCountsV2(cell.result.state) ? 1 : 0,
      partial: cell.result.state === 'partial' ? 1 : 0,
      deltaPP: cell.deltaPP,
    };
  });
}

/** The student, component or teacher on screen, with its selector. */
function AnalyticsEntityHeaderV6({
  value,
  tab,
  student,
  component,
  teacher,
  onSelection,
  onCell,
}: Readonly<{
  value: PerformanceAnalyticsV6;
  tab: Exclude<PerformancePerspectiveV6, 'notes'>;
  student: PerformanceAnalyticsV6['students'][number] | undefined;
  component: AnalyticsComponentV6 | undefined;
  teacher: AnalyticsTeacherV6 | undefined;
  onSelection: (selection: Partial<PerformanceSelectionV6>) => void;
  onCell: (studentId: number, offerId?: number) => void;
}>) {
  return (
    <>
      {tab === 'students' && student ? (
        <div className="flex flex-wrap items-end gap-4">
          <LinkedStudentPhotoAvatarV1
            decorative
            size="lg"
            subject={{
              source: 'gradebook',
              academicYear: value.context.year,
              studentIds: [student.student.id],
            }}
          />
          <EntitySelect
            id="student"
            label="Aluno"
            value={student.student.id}
            items={value.students.map((item) => ({
              id: item.student.id,
              label: `${item.student.number}. ${item.student.name}`,
            }))}
            onChange={(studentId) => onSelection({ studentId })}
          />
          <Chip size="sm" variant="soft">
            {value.classGroup.label}
          </Chip>
          <Button variant="ghost" size="sm" onPress={() => onCell(student.student.id)}>
            Detalhe completo
          </Button>
        </div>
      ) : null}
      {tab === 'components' && component ? (
        <div className="flex flex-wrap items-end gap-3">
          <EntitySelect
            id="component"
            label="Componente"
            value={component.offer.id}
            items={value.components.map((item) => ({
              id: item.offer.id,
              label: item.offer.subject.label,
            }))}
            onChange={(offerId) => onSelection({ offerId })}
          />
          <span className="pb-2 text-xs text-muted">{component.offer.teacher.label}</span>
        </div>
      ) : null}
      {tab === 'teachers' && teacher ? (
        <div className="flex flex-wrap items-end gap-3">
          <EntitySelect
            id="teacher"
            label="Professor"
            value={teacher.id}
            items={value.teachers}
            onChange={(teacherId) => onSelection({ teacherId })}
          />
          <span className="pb-2 text-xs text-muted">
            {value.classGroup.label} · {teacher.offerIds.length} componentes
          </span>
          <div className="ml-auto">
            <PerformanceTeacherExportV6 value={value} teacherId={teacher.id} />
          </div>
        </div>
      ) : null}
    </>
  );
}

/** The overview: with the year chosen, how it ended leads, over the class's indicators. */
function AnalyticsOverviewV6({
  value,
  ...actions
}: Readonly<
  { value: PerformanceAnalyticsV6 } & Omit<
    Parameters<typeof PerformanceLearningOverviewV1>[0],
    'value'
  >
>) {
  return (
    <div data-testid="performance-analytics-v6" className="grid min-w-0 gap-3">
      {value.period === 'annual' ? (
        <YearSummaryV1
          heading="Resumo do ano letivo"
          scope={value.classGroup.label}
          year={value.context.year}
          classIds={[value.classGroup.id]}
        />
      ) : null}
      <PerformanceLearningOverviewV1 value={value} {...actions} />
    </div>
  );
}

export const PerformanceAnalyticsWorkspaceV6 = memo(function PerformanceAnalyticsWorkspaceV6({
  value,
  tab,
  selection,
  onSelection,
  onNavigate,
  onPeriod,
  onCell,
  onNotes,
}: Readonly<{
  value: PerformanceAnalyticsV6;
  tab: Exclude<PerformancePerspectiveV6, 'notes'>;
  selection: PerformanceSelectionV6;
  onSelection: (selection: Partial<PerformanceSelectionV6>) => void;
  onNavigate: (tab: PerformancePerspectiveV6) => void;
  onPeriod: (period: 1 | 2 | 3) => void;
  /** `back` reopens where the click came from, offered as a button in the student detail. */
  onCell: (studentId: number, offerId?: number, back?: () => void) => void;
  onNotes: (offerId: number) => void;
}>) {
  const student =
    value.students.find((item) => item.student.id === selection.studentId) ?? value.students[0];
  const component =
    value.components.find((item) => item.offer.id === selection.offerId) ?? value.components[0];
  const teacher =
    value.teachers.find((item) => item.id === selection.teacherId) ?? value.teachers[0];
  const openStudent = useCallback(
    (id: number) => {
      onSelection({ studentId: id });
      onNavigate('students');
    },
    [onSelection, onNavigate],
  );
  const openComponent = useCallback(
    (id: number) => {
      onSelection({ offerId: id });
      onNavigate('components');
    },
    [onSelection, onNavigate],
  );
  if (tab === 'overview')
    return (
      <AnalyticsOverviewV6
        value={value}
        onStudent={onCell}
        onComponent={openComponent}
        onPeriod={onPeriod}
        onNotes={onNotes}
      />
    );
  const { selectedSummary, components, scopeOffers } = analyticsScopeV6(
    value,
    tab,
    component,
    teacher,
  );
  const scopePartial = scopePartialV6(value, scopeOffers);
  const allStudents = analyticsStudentItemsV6(value);
  const componentBars = (
    <AnalyticsBarsV6
      items={components.map((item) => ({
        id: item.offer.id,
        label: item.offer.subject.label,
        value: item.summary.result.mean,
        below: analyticsMeanBelowV6(item.summary.result.mean, value.minimumPercent),
        secondary: `${item.summary.complete}/${item.summary.readings} resultados · ${item.summary.below} abaixo`,
      }))}
      onSelect={openComponent}
    />
  );
  if (missingSelectionV6(tab, student, component, teacher))
    return (
      <Alert>
        <Alert.Content>
          <Alert.Title>Nenhum registro neste recorte.</Alert.Title>
        </Alert.Content>
      </Alert>
    );
  return (
    <div className="grid min-w-0 gap-4" data-testid="performance-analytics-v6">
      <AnalyticsEntityHeaderV6
        value={value}
        tab={tab}
        student={student}
        component={component}
        teacher={teacher}
        onSelection={onSelection}
        onCell={onCell}
      />

      {tab === 'students' && student ? (
        <PerformanceStudentLearningV1
          key={`${value.context.year}:${value.classGroup.id}:${value.period}:${student.student.id}`}
          value={value}
          studentId={student.student.id}
          onPeriod={onPeriod}
          onCell={onCell}
        />
      ) : (
        <>
          <AnalyticsKpisV6 summary={selectedSummary} />
          {tab === 'classes' ? (
            <>
              <AnalyticsHeatmapV6
                value={value}
                onStudent={openStudent}
                onComponent={openComponent}
                onCell={onCell}
              />
              <div className="grid gap-4 xl:grid-cols-2">
                <AnalyticsPanelV6 title="Componentes">{componentBars}</AnalyticsPanelV6>
                <AnalyticsDistributionV6 summary={value.summary} />
              </div>
              <AnalyticsStudentsTableV6
                title="Acompanhamento da turma"
                items={allStudents.filter(
                  (item) => item.below > 0 || item.partial > 0 || item.complete === 0,
                )}
                onSelect={openStudent}
              />
            </>
          ) : (
            <>
              <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
                <AnalyticsTimelineV6 summary={selectedSummary} onPeriod={onPeriod} />
                <AnalyticsCompositionV6 summary={selectedSummary} />
              </div>
              {tab === 'components' && component ? (
                <>
                  <AnalyticsInstrumentsV6 component={component} onNotes={onNotes} />
                  <AnalyticsStudentsTableV6
                    title="Alunos neste componente"
                    items={componentStudentItemsV6(value, component)}
                    onSelect={(id) => onCell(id, component.offer.id)}
                  />
                </>
              ) : null}
              {tab === 'teachers' && teacher ? (
                <>
                  <AnalyticsPanelV6 title="Componentes nesta turma">
                    {componentBars}
                  </AnalyticsPanelV6>
                  <AnalyticsStudentsTableV6
                    title="Acompanhamento do professor"
                    items={analyticsStudentItemsV6(value, teacher.id)}
                    onSelect={openStudent}
                  />
                </>
              ) : null}
            </>
          )}
          <div className="grid gap-4 xl:grid-cols-2">
            <AnalyticsRecoveryV6 summary={selectedSummary} />
            <AnalyticsCoverageV6 summary={selectedSummary} partial={scopePartial} />
          </div>
          <footer className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
            <span>Limite: {percent(value.minimumPercent)}</span>
            <span>
              {value.summary.students}/{value.classStudents} alunos considerados
            </span>
            <span>Estatísticas incluem resultados com instrumento em branco</span>
            <span className="ml-auto">Leitura {schoolTimeTextV1(value.readAt)}</span>
          </footer>
        </>
      )}
    </div>
  );
});
