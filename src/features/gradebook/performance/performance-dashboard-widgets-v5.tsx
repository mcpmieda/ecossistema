import { memo, useEffect, useRef, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { Button, Chip, Surface } from '@heroui/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ChartNoAxesColumnIncreasing,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Medal,
  PieChart,
} from 'lucide-react';
import type { PerformanceDashboardV5 } from '../../../../shared/gradebook-contracts/performance/performance-dashboard-v5';
import {
  dashboardAnalysisV5,
  PERFORMANCE_RANKING_PLACES_V5,
  rankingPlacesV5,
} from '../../../../shared/gradebook-contracts/performance/performance-dashboard-v5';
import { gradeText, subjectText } from './performance-display-v2';
import { analyticsPercentV6 as percent } from './analytics-format-v6';
import { useHistoryStepV1 } from '../../../shared/ui/history-step-v1';
import { readSessionRecordV1, writeSessionViewV1 } from '../../../shared/ui/session-view-v1';

/** Whether the person left the two charts folded: kept with their last view, on any computer. */
const CHARTS_KEY_V5 = 'gradebook-performance-charts';
type ChartsFoldV5 = { readonly folded: boolean; readonly toggle: () => void };

/** Folded, a chart is its title and the whole of it opens the two: the arrow stays the button for
 * the keyboard and the screen reader. */
function foldedPressV5(fold: ChartsFoldV5) {
  return {
    'data-folded': true,
    onClick: (event: MouseEvent<HTMLDivElement>) => {
      if (!(event.target as Element).closest('button')) fold.toggle();
    },
  };
}

/** Folds the two charts into their titles, or opens them again. */
function FoldButtonV5({ folded, toggle }: ChartsFoldV5) {
  return (
    <Button
      size="sm"
      isIconOnly
      variant="ghost"
      className="performance-widget__fold"
      aria-label={folded ? 'Abrir os gráficos' : 'Recolher os gráficos'}
      aria-expanded={!folded}
      onPress={toggle}
    >
      {folded ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
    </Button>
  );
}

export type PerformanceDashboardSelectionV5 =
  | { readonly kind: 'column'; readonly key: string; readonly bucket: 'above' | 'below' }
  | { readonly kind: 'group'; readonly group: 'allAtOrAbove' | 'withBelow' | 'pending' }
  | null;

/** Names without an abbreviation are shortened so they fit on one line: initials of a longer name
 * (PV), the start of a single word (ESP); when two would read the same, each keeps the start of
 * its last word (E.FÍS, E.FIN). */
function shortSubjectsV5(texts: readonly string[]): string[] {
  const words = (text: string) => text.split(/\s+/u).filter((word) => word.length > 2);
  const initials = (text: string) => {
    if (text.length <= 4) {
      return text;
    }
    if (words(text).length > 1) {
      return words(text)
        .map((word) => word[0])
        .join('')
        .toUpperCase();
    }
    return text.slice(0, 3).toUpperCase();
  };
  const first = texts.map(initials);
  return texts.map((text, index) => {
    if (first.indexOf(first[index]!) === first.lastIndexOf(first[index]!) || first[index] === text)
      return first[index]!;
    const parts = words(text);
    return `${parts[0]![0]}.${parts.at(-1)!.slice(0, 3)}`.toUpperCase();
  });
}

/** The change of one bar since the trimester before, over its number: blue up, red down. */
function DeltaV5({
  now,
  before,
  period,
}: {
  readonly now: number;
  readonly before: number | undefined;
  readonly period: number;
}) {
  if (before === undefined) return null;
  const change = now - before;
  let direction: 'up' | 'down' | 'none' = 'none';
  if (change > 0) direction = 'up';
  else if (change < 0) direction = 'down';
  return (
    <span
      className="performance-delta"
      data-change={direction}
      title={`${change > 0 ? '+' : ''}${change} em relação ao ${period}º trimestre`}
    >
      {direction === 'up' ? <ArrowUp size={9} strokeWidth={3} aria-hidden /> : null}
      {direction === 'down' ? <ArrowDown size={9} strokeWidth={3} aria-hidden /> : null}
      {change === 0 ? '=' : Math.abs(change)}
    </span>
  );
}

function ComponentBarsV5({
  value,
  previous,
  selection,
  onSelectionChange,
  open,
  fold,
}: {
  readonly value: PerformanceDashboardV5;
  readonly previous: PerformanceDashboardV5 | null;
  readonly selection: PerformanceDashboardSelectionV5;
  readonly onSelectionChange: (selection: PerformanceDashboardSelectionV5) => void;
  readonly open: (studentId: number, offerId?: number) => void;
  readonly fold: ChartsFoldV5;
}) {
  const analysis = dashboardAnalysisV5(value);
  const offers = new Map(analysis.matrix.offers.map((offer) => [offer.id, offer]));
  const students = new Map(analysis.matrix.rows.map((row) => [row.student.id, row.student]));
  const selectedColumn =
    selection?.kind === 'column'
      ? analysis.columns.find((column) => column.key === selection.key)
      : undefined;
  const selectedBucket = selection?.kind === 'column' ? selection.bucket : 'below';
  const selectedStudents =
    selectedColumn?.summary.groups[selectedBucket]
      .map((id) => students.get(id))
      .filter((student) => student !== undefined) ?? [];
  const bucketText = selectedBucket === 'above' ? 'no mínimo ou acima' : 'abaixo do mínimo';
  const maximum = Math.max(
    1,
    ...value.overview.columns.flatMap((column) => [column.atOrAbove, column.below]),
  );
  const before = new Map(
    previous?.overview.columns.map((column) => [column.offerId, column]) ?? [],
  );
  const period = analysis.matrix.period;
  const previousPeriod = typeof period === 'number' && period > 1 && previous ? period - 1 : null;
  const labels = shortSubjectsV5(
    value.overview.columns.map((column) => {
      const offer = offers.get(column.offerId);
      return offer ? subjectText(offer) : column.label;
    }),
  );
  // Slides: the list comes in from the right, the chart back from the left. Focus follows: to the
  // back button when a list opens, to the bar it came from when it closes.
  const [back, setBack] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const opened = useRef<string | null>(null);
  const openKey = selectedColumn ? `${selectedColumn.key}:${selectedBucket}` : null;
  useEffect(() => {
    if (openKey) {
      opened.current = openKey;
      card.current?.querySelector<HTMLElement>('.performance-bars__detail-header button')?.focus();
    } else if (opened.current) {
      card.current
        ?.querySelector<HTMLElement>(`[data-bar="${CSS.escape(opened.current)}"]`)
        ?.focus();
      opened.current = null;
    }
  }, [openKey]);
  const choose = (key: string, bucket: 'above' | 'below') => {
    const active =
      selection?.kind === 'column' && selection.key === key && selection.bucket === bucket;
    setBack(active);
    onSelectionChange(active ? null : { kind: 'column', key, bucket });
  };
  let slide = '';
  if (selectedColumn) slide = 'performance-widget--detail';
  else if (back) slide = 'performance-slide--back';
  const title = (
    <header className="performance-widget__header">
      <span className="performance-widget__icon performance-widget__icon--accent">
        <ChartNoAxesColumnIncreasing size={18} />
      </span>
      <span className="min-w-0">
        <h3 className="text-sm font-semibold">Situação por componente</h3>
      </span>
      <FoldButtonV5 {...fold} />
    </header>
  );
  if (fold.folded)
    return (
      <Surface
        ref={card}
        variant="default"
        className="performance-widget min-w-0"
        {...foldedPressV5(fold)}
      >
        {title}
      </Surface>
    );
  return (
    <Surface ref={card} variant="default" className={`performance-widget min-w-0 ${slide}`}>
      {selectedColumn ? null : title}
      {selectedColumn ? (
        <section
          className="performance-bars__detail"
          aria-label={`Estudantes por situação em ${selectedColumn.label}`}
          aria-live="polite"
        >
          <header className="performance-bars__detail-header">
            <Button
              size="sm"
              variant="ghost"
              onPress={() => {
                setBack(true);
                onSelectionChange(null);
              }}
            >
              <ArrowLeft size={15} />
              Voltar ao gráfico
            </Button>
            <span className="performance-bars__detail-title" data-bucket={selectedBucket}>
              <h4>{selectedColumn.label}</h4>
              <Chip
                size="sm"
                variant="soft"
                color={selectedBucket === 'above' ? 'accent' : 'danger'}
              >
                {selectedStudents.length} {bucketText}
              </Chip>
            </span>
          </header>
          <div className="performance-bars__student-groups">
            <section
              className="performance-bars__student-group"
              aria-label={`${selectedStudents.length} estudante(s) ${bucketText}`}
            >
              {selectedStudents.length > 0 ? (
                <ul>
                  {selectedStudents.map((student) => (
                    <li key={student.id}>
                      <button
                        type="button"
                        onClick={() => open(student.id, selectedColumn.offerId)}
                      >
                        <small>{student.number}</small>
                        <span className="truncate">{student.name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Nenhum estudante {bucketText} neste componente.</p>
              )}
            </section>
          </div>
          {/* The same way back, where the thumb is on a phone. */}
          <footer className="performance-bars__detail-footer">
            <Button
              isIconOnly
              size="sm"
              variant="secondary"
              aria-label="Voltar ao gráfico"
              onPress={() => {
                setBack(true);
                onSelectionChange(null);
              }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </Button>
          </footer>
        </section>
      ) : (
        <fieldset
          className="min-w-auto performance-bars"
          aria-label="Barras por componente curricular"
        >
          {value.overview.columns.map((column, index) => {
            const offer = offers.get(column.offerId);
            const label = labels[index];
            const prior = previousPeriod === null ? undefined : before.get(column.offerId);
            const title = offer?.subject.label ?? column.label;
            return (
              <div className="performance-bars__column" key={column.key}>
                <div className="performance-bars__plot">
                  {(['above', 'below'] as const).map((bucket) => {
                    const count = bucket === 'above' ? column.atOrAbove : column.below;
                    const active =
                      selection?.kind === 'column' &&
                      selection.key === column.key &&
                      selection.bucket === bucket;
                    let priorCount;
                    if (prior === undefined) {
                      priorCount = undefined;
                    } else if (bucket === 'above') {
                      priorCount = prior.atOrAbove;
                    } else {
                      priorCount = prior.below;
                    }
                    let change = '';
                    if (priorCount !== undefined && priorCount !== count)
                      change = `, ${count > priorCount ? 'mais' : 'menos'} que no ${previousPeriod}º trimestre (${priorCount})`;
                    return (
                      <button
                        key={bucket}
                        type="button"
                        data-bar={`${column.key}:${bucket}`}
                        className={`performance-bar performance-bar--${bucket} ${active ? 'performance-bar--selected' : ''}`}
                        style={{
                          height: `${Math.max(count === 0 ? 1.5 : 8, (count / maximum) * 86)}%`,
                        }}
                        aria-pressed={active}
                        aria-label={`${title}: ${count} estudante(s) ${bucket === 'above' ? 'no mínimo ou acima' : 'abaixo do mínimo'}${change}`}
                        onClick={() => choose(column.key, bucket)}
                      >
                        <span>
                          {previousPeriod !== null ? (
                            <DeltaV5 now={count} before={priorCount} period={previousPeriod} />
                          ) : null}
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <span className="performance-bars__label" title={title}>
                  {label}
                </span>
                {column.incomplete + column.noShow + column.unscaled > 0 ? (
                  <span
                    className="performance-bars__pending"
                    title="Leituras ainda não classificadas"
                  >
                    +{column.incomplete + column.noShow + column.unscaled}
                  </span>
                ) : null}
              </div>
            );
          })}
        </fieldset>
      )}
    </Surface>
  );
}

function ClassPanoramaV5({
  value,
  previous,
  selection,
  onSelectionChange,
  open,
  fold,
}: {
  readonly value: PerformanceDashboardV5;
  readonly previous: PerformanceDashboardV5 | null;
  readonly selection: PerformanceDashboardSelectionV5;
  readonly onSelectionChange: (selection: PerformanceDashboardSelectionV5) => void;
  readonly open: (studentId: number, offerId?: number) => void;
  readonly fold: ChartsFoldV5;
}) {
  const analysis = dashboardAnalysisV5(value);
  const stats = value.overview.students;
  const denominator = Math.max(1, stats.eligible);
  const good = (stats.allAtOrAbove / denominator) * 100;
  const below = (stats.withBelow / denominator) * 100;
  const pending = (stats.pending / denominator) * 100;
  const pendingLabel =
    analysis.lens === 'result' ? 'Sem nota numérica para classificar' : 'Ainda sem classificação';
  const students = new Map(analysis.matrix.rows.map((row) => [row.student.id, row.student]));
  const withRed = new Set(
    analysis.matrix.rows
      .filter((row) => row.cells.some((cell) => cell.level === 'below'))
      .map((row) => row.student.id),
  );
  const totalLabel =
    analysis.matrix.period === 'annual' ? 'Total anual' : `Total do T${analysis.matrix.period}`;
  const period = analysis.matrix.period;
  const previousPeriod = typeof period === 'number' && period > 1 && previous ? period - 1 : null;
  const before = previousPeriod === null ? null : previous!.overview.students;
  const [rankingOpen, setRankingOpen] = useState(false);
  const [back, setBack] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  // Folded from either chart, the ranking closes with them.
  useEffect(() => {
    if (fold.folded) setRankingOpen(false);
  }, [fold.folded]);
  useEffect(() => {
    if (rankingOpen)
      card.current?.querySelector<HTMLElement>('.performance-bars__detail-header button')?.focus();
    else if (back) card.current?.querySelector<HTMLElement>('.performance-ranking__open')?.focus();
  }, [rankingOpen, back]);
  // The phone's back button closes the ranking, as "Voltar ao gráfico" does.
  useHistoryStepV1(
    'performance-ranking',
    { open: rankingOpen },
    (restored) => {
      setBack(!restored.open);
      setRankingOpen(restored.open);
    },
    (stored) =>
      stored !== null &&
      typeof stored === 'object' &&
      typeof (stored as { open?: unknown }).open === 'boolean'
        ? { open: (stored as { open: boolean }).open }
        : null,
  );
  const partial = value.overview.ranking.some((entry) => entry.partial);
  // Equal totals share a place and a medal (1º, 2º, 2º, 4º).
  const places = rankingPlacesV5(value.overview.ranking.map((entry) => entry.totalMilli));
  if (rankingOpen && !fold.folded)
    return (
      <Surface
        ref={card}
        variant="default"
        className="performance-widget performance-widget--detail min-w-0"
      >
        <section
          className="performance-bars__detail"
          aria-label="Classificação da turma"
          aria-live="polite"
        >
          <header className="performance-bars__detail-header">
            <Button
              size="sm"
              variant="ghost"
              onPress={() => {
                setBack(true);
                setRankingOpen(false);
              }}
            >
              <ArrowLeft size={15} />
              Voltar ao gráfico
            </Button>
            <span className="performance-bars__detail-title" data-bucket="above">
              <Chip size="sm" variant="soft" color="accent">
                {`Top ${PERFORMANCE_RANKING_PLACES_V5}`}
              </Chip>
            </span>
          </header>
          <div className="performance-bars__student-groups">
            <section className="performance-bars__student-group performance-bars__student-group--ranking">
              {value.overview.ranking.length > 0 ? (
                <ul>
                  {value.overview.ranking.map((entry, index) => {
                    const student = students.get(entry.studentId);
                    if (student === undefined) return null;
                    const place = places[index]!;
                    return (
                      <li key={entry.studentId}>
                        <button
                          type="button"
                          className={withRed.has(entry.studentId) ? 'text-danger' : undefined}
                          onClick={() => open(entry.studentId)}
                          aria-label={`${place}º lugar${places.filter((other) => other === place).length > 1 ? ' (empate)' : ''}, ${student.name}, ${totalLabel}: ${gradeText(entry.totalMilli)}${entry.partial ? ', somatório parcial' : ''}`}
                        >
                          {place <= 3 ? (
                            <Medal
                              className={`performance-medal performance-medal--${['gold', 'silver', 'bronze'][place - 1]}`}
                              size={15}
                              strokeWidth={2.25}
                              aria-hidden
                            />
                          ) : (
                            <small>{place}</small>
                          )}
                          <span className="truncate">{student.name}</span>
                          <strong className="tabular-nums">
                            {gradeText(entry.totalMilli)}
                            {entry.partial ? '*' : ''}
                          </strong>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p>Nenhum estudante tem valor numérico em todos os componentes deste recorte.</p>
              )}
            </section>
          </div>
          <footer className="performance-ranking__note">
            <span>
              {totalLabel}
              {partial ? ' · * soma com componente parcial' : ''}
            </span>
            <Button
              isIconOnly
              size="sm"
              variant="secondary"
              aria-label="Voltar ao gráfico"
              onPress={() => {
                setBack(true);
                setRankingOpen(false);
              }}
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </Button>
          </footer>
        </section>
      </Surface>
    );
  const choose = (group: 'allAtOrAbove' | 'withBelow' | 'pending') => {
    const active = selection?.kind === 'group' && selection.group === group;
    onSelectionChange(active ? null : { kind: 'group', group });
  };
  return (
    <Surface
      ref={card}
      variant="default"
      className={`performance-widget performance-widget--panorama min-w-0 ${back ? 'performance-slide--back' : ''}`}
      {...(fold.folded ? foldedPressV5(fold) : {})}
    >
      <header className="performance-widget__header">
        <span className="performance-widget__icon performance-widget__icon--accent">
          <PieChart size={18} />
        </span>
        <span>
          <h3 className="text-sm font-semibold">Panorama da turma</h3>
        </span>
        {fold.folded ? null : (
          <button
            type="button"
            className="performance-ranking__open"
            aria-label={`Classificação da turma: ${PERFORMANCE_RANKING_PLACES_V5} maiores somatórios`}
            onClick={() => {
              setBack(false);
              setRankingOpen(true);
            }}
          >
            <span className="flex items-center gap-1.5">
              <Chip size="md" variant="soft" color="accent">
                {`Top ${PERFORMANCE_RANKING_PLACES_V5}`}
              </Chip>
              <ChevronRight className="text-muted" size={17} />
            </span>
          </button>
        )}
        <FoldButtonV5 {...fold} />
      </header>
      {fold.folded ? null : (
        <div className="performance-panorama">
          <div
            className="performance-donut"
            role="img"
            aria-label={`${stats.allAtOrAbove} estudantes com todos os componentes no mínimo ou acima, ${stats.withBelow} com pelo menos um abaixo e ${stats.pending} sem leitura classificada`}
            style={{
              background: `conic-gradient(var(--performance-above) 0 ${good}%, var(--performance-below) ${good}% ${good + below}%, var(--performance-pending) ${good + below}% ${good + below + pending}%, var(--performance-empty) 0)`,
            }}
          >
            <div className="performance-donut__center">
              <strong>{percent(good)}</strong>
              <span>
                {stats.allAtOrAbove} de {stats.eligible}
              </span>
            </div>
          </div>
          <div className="performance-panorama__counts" aria-label="Quantidades do panorama">
            {(
              [
                [
                  'allAtOrAbove',
                  'above',
                  'No mínimo ou acima',
                  'Todos no mínimo ou acima',
                  'com todos os componentes no mínimo ou acima',
                ],
                [
                  'withBelow',
                  'below',
                  'Abaixo do mínimo',
                  'Algum componente abaixo do mínimo',
                  'com algum componente abaixo do mínimo',
                ],
                ['pending', 'pending', 'Sem classificação', pendingLabel, `: ${pendingLabel}`],
              ] as const
            )
              .filter(([group]) => group !== 'pending' || stats.pending > 0)
              .map(([group, tone, , title, spoken]) => (
                <button
                  key={group}
                  type="button"
                  className="performance-panorama__item"
                  title={title}
                  aria-label={`${stats[group]} estudante(s) ${spoken}`}
                  aria-pressed={selection?.kind === 'group' && selection.group === group}
                  onClick={() => choose(group)}
                >
                  <i className={`performance-legend performance-legend--${tone}`} />
                  <strong>{String(stats[group]).padStart(2, '0')}</strong>
                  {before && previousPeriod !== null ? (
                    <DeltaV5 now={stats[group]} before={before[group]} period={previousPeriod} />
                  ) : null}
                </button>
              ))}
          </div>
        </div>
      )}
    </Surface>
  );
}

export const PerformanceDashboardWidgetsV5 = memo(function PerformanceDashboardWidgetsV5({
  value,
  previous = null,
  selection,
  onSelectionChange,
  open,
  foldedSlot = null,
}: {
  readonly value: PerformanceDashboardV5;
  readonly previous?: PerformanceDashboardV5 | null;
  readonly selection: PerformanceDashboardSelectionV5;
  readonly onSelectionChange: (selection: PerformanceDashboardSelectionV5) => void;
  readonly open: (studentId: number, offerId?: number) => void;
  /** Where the two titles go while folded: under the panel at the right, or beside the tabs of the
   * grades. */
  readonly foldedSlot?: Element | null;
}) {
  const [folded, setFolded] = useState(() => readSessionRecordV1(CHARTS_KEY_V5)?.folded === true);
  const grid = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  // Folding moves the charts to another place on the page: the keyboard follows its button there.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    grid.current?.querySelector<HTMLElement>('.performance-widget__fold')?.focus();
  }, [folded]);
  const fold: ChartsFoldV5 = {
    folded,
    toggle: () => {
      moved.current = foldedSlot !== null;
      setFolded(!folded);
      writeSessionViewV1(CHARTS_KEY_V5, { folded: !folded });
      // A column or group picked on a chart filters the matrix: folded, nothing says so.
      if (!folded) onSelectionChange(null);
    },
  };
  const charts = (
    <div ref={grid} className="performance-dashboard-grid">
      <ComponentBarsV5
        value={value}
        previous={previous}
        selection={selection}
        onSelectionChange={onSelectionChange}
        open={open}
        fold={fold}
      />
      <ClassPanoramaV5
        value={value}
        previous={previous}
        selection={selection}
        onSelectionChange={onSelectionChange}
        open={open}
        fold={fold}
      />
    </div>
  );
  return folded && foldedSlot ? createPortal(charts, foldedSlot) : charts;
});
