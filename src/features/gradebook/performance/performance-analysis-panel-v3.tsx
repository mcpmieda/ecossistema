import { GranularStatusV1 } from '../../../shared/grades/granular-status-v1';
import { useMemo, useState, type ReactNode } from 'react';
import { Button } from '@heroui/react';
import type {
  PerformanceAnalysisV3,
  AnalysisReadingV3,
} from '../../../../shared/gradebook-contracts/performance/performance-analysis-v3';
import type { PerformanceStatusV2 } from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import type { PerformanceDashboardV5 } from '../../../../shared/gradebook-contracts/performance/performance-dashboard-v5';
import { gradeText, subjectText } from './performance-display-v2';
import { analyticsPercentV6 as percent } from './analytics-format-v6';
import {
  PerformanceDashboardWidgetsV5,
  type PerformanceDashboardSelectionV5,
} from './performance-dashboard-widgets-v5';
import { PerformanceGridV2, trimesterToneV2 } from './performance-grid-v2';
import { useHistoryStepV1 } from '../../../shared/ui/history-step-v1';

const STATE: Record<AnalysisReadingV3['state'], string> = {
  complete: '',
  partial: 'Parcial',
  'not-recorded': 'Sem nota',
  unavailable: 'Indisponível',
  'not-applicable': 'Não se aplica',
  'recovery-pending': 'Pendente',
  'no-show': 'N/C',
  'repeat-failure': 'R/R',
};

const BUCKET_TONE: Partial<Record<string, string>> = { below: 'text-danger', above: 'text-accent' };

/** A cell: "não fez" or zero on an assessment (granular), N/C for a no-show, otherwise the grade. */
function readingContent(
  reading: {
    notDone?: boolean;
    recordedMilli?: number | null;
    state: string;
    valueMilli: number | null;
  },
  granular: boolean,
): ReactNode {
  if (granular)
    return <GranularStatusV1 notDone={reading.notDone} zero={reading.recordedMilli === 0} />;
  return reading.state === 'no-show' ? 'N/C' : gradeText(reading.valueMilli);
}

const GROUPS_V3 = ['allAtOrAbove', 'withBelow', 'pending'] as const;
function dashboardSelectionV3(value: unknown): PerformanceDashboardSelectionV5 | undefined {
  if (value === null) return null;
  if (typeof value !== 'object') return undefined;
  const item = value as Record<string, unknown>;
  if (
    item.kind === 'column' &&
    typeof item.key === 'string' &&
    (item.bucket === 'above' || item.bucket === 'below')
  )
    return { kind: 'column', key: item.key, bucket: item.bucket };
  const group = GROUPS_V3.find((name) => name === item.group);
  return item.kind === 'group' && group ? { kind: 'group', group } : undefined;
}

export function PerformanceAnalysisPanelV3({
  value,
  dashboard,
  previous,
  open,
  renderResult,
  focusOffer,
  statuses,
  foldedSlot = null,
}: {
  readonly value: PerformanceAnalysisV3;
  readonly dashboard: PerformanceDashboardV5;
  /** The same reading of the trimester before, when there is one. */
  readonly previous?: PerformanceDashboardV5 | null;
  readonly open: (studentId: number, offerId?: number) => void;
  readonly renderResult: (ids: readonly number[] | null) => ReactNode;
  readonly focusOffer: (offerId: number) => void;
  /** Situations listed in the lens matrix. */
  readonly statuses: readonly PerformanceStatusV2[];
  /** Where the charts go while folded (`PerformanceDashboardWidgetsV5`). */
  readonly foldedSlot?: Element | null;
}) {
  const [selection, setSelection] = useState<PerformanceDashboardSelectionV5>(null);
  // A component's detail is of its class: another class closes it; a group filter stays.
  const classId = value.matrix.classGroup.id;
  const [selectionClass, setSelectionClass] = useState(classId);
  if (selectionClass !== classId) {
    setSelectionClass(classId);
    if (selection?.kind === 'column') setSelection(null);
  }
  // The phone's back button returns from a bar's students (or a group filter) to the chart.
  useHistoryStepV1(
    'performance-dashboard-selection',
    { selection },
    (restored) => setSelection(restored.selection),
    (stored) => {
      if (stored === null || typeof stored !== 'object') return null;
      const restored = dashboardSelectionV3((stored as { selection?: unknown }).selection);
      return restored === undefined ? null : { selection: restored };
    },
  );
  const column =
    selection?.kind === 'column' ? value.columns.find((item) => item.key === selection.key) : null;
  // The reading's own list: the same array while the reading and the group stay.
  const ids = selection?.kind === 'group' ? dashboard.overview.groups[selection.group] : null;
  const students = useMemo(
    () => new Map(value.matrix.rows.map((row) => [row.student.id, row.student])),
    [value],
  );
  const rows = useMemo(
    () =>
      value.rows.filter(
        (row) =>
          (ids === null || ids.includes(row.studentId)) &&
          statuses.includes(students.get(row.studentId)?.status ?? null),
      ),
    [value, ids, statuses, students],
  );
  // Built once per reading and filter, so the grid keeps its rendered rows across other renders.
  const gridColumns = useMemo(() => {
    const offers = new Map(value.matrix.offers.map((offer) => [offer.id, offer]));
    return value.columns.map((item) => ({
      key: item.key,
      label: value.lens === 'assessments' ? item.label : subjectText(offers.get(item.offerId)!),
      title: item.label,
      offerId: item.offerId,
    }));
  }, [value]);
  const gridRows = useMemo(
    () =>
      rows.map((row) => ({
        student: students.get(row.studentId)!,
        below: row.values.map((reading) => reading.bucket === 'below'),
        tone: trimesterToneV2(
          value.matrix.period,
          students.get(row.studentId)!,
          row.values.map((reading) => reading.bucket),
        ),
        values: row.values.map((reading) => {
          const granular =
            value.lens === 'assessments' &&
            (reading.notDone === true || reading.recordedMilli === 0);
          return (
            <span key={reading.key} className="inline-flex flex-col items-center gap-0.5">
              <span className={`font-semibold tabular-nums ${BUCKET_TONE[reading.bucket] ?? ''}`}>
                {readingContent(reading, granular)}
              </span>
              {!granular && STATE[reading.state] ? (
                <span className="text-[10px]">{STATE[reading.state]}</span>
              ) : null}
              {!granular && reading.percent !== null ? (
                <span className="text-[10px] text-muted">{percent(reading.percent)}</span>
              ) : null}
            </span>
          );
        }),
      })),
    [rows, students, value.lens, value.matrix.period],
  );
  const selectionLabel =
    selection?.kind === 'group'
      ? {
          allAtOrAbove: 'todos os componentes no mínimo ou acima',
          withBelow: 'algum componente abaixo do mínimo',
          pending: 'ainda sem classificação integral',
        }[selection.group]
      : null;
  let selectionNote: ReactNode = null;
  if (selection?.kind === 'column') {
    selectionNote = (
      <>
        Detalhe de <strong>{column?.label ?? 'componente'}</strong> aberto no card; a matriz
        permanece completa.
      </>
    );
  } else if (selectionLabel) {
    selectionNote = (
      <>
        Investigando: <strong>{selectionLabel}</strong> · {rows.length} estudante(s)
        <Button size="sm" variant="ghost" onPress={() => setSelection(null)}>
          Limpar filtro
        </Button>
      </>
    );
  }
  return (
    <>
      <PerformanceDashboardWidgetsV5
        value={dashboard}
        previous={previous ?? null}
        selection={selection}
        onSelectionChange={setSelection}
        open={open}
        foldedSlot={foldedSlot}
      />
      {value.lens !== 'result' && value.matrix.mode === 'recovery' ? (
        <p className="text-xs text-muted">
          <output className="contents">
            Composição regular dos alunos em recuperação. A nota de REC está em Resultado.
          </output>
        </p>
      ) : null}
      {selection?.kind === 'column' || selectionLabel ? (
        <output
          className={
            selection?.kind === 'column'
              ? 'sr-only'
              : 'flex min-h-9 flex-wrap items-center gap-2 text-sm'
          }
        >
          {selectionNote}
        </output>
      ) : null}
      {value.lens === 'result' ? (
        renderResult(ids)
      ) : (
        <PerformanceGridV2
          label="Matriz da lente"
          open={open}
          focusOffer={focusOffer}
          columns={gridColumns}
          rows={gridRows}
        />
      )}
    </>
  );
}
