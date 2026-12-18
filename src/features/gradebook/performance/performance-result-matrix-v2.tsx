import { memo, useMemo, useState } from 'react';
import { Button, Chip, Dropdown, Label, Surface } from '@heroui/react';
import {
  CircleAlert,
  CircleCheck,
  CircleDashed,
  ListFilter,
  ListChecks,
  Table2,
} from 'lucide-react';
import {
  calculatedAnnualLabelV2,
  type PerformanceMatrixV2,
  type PerformanceStatusV2,
} from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { FilterTagsV1 } from '../../../shared/ui/filter-tags-v1';
import { GradeMark, subjectText } from './performance-display-v2';
import { PerformanceGridV2, cellMarkV2, trimesterToneV2 } from './performance-grid-v2';

const statusKey = (status: PerformanceStatusV2) =>
  status === null ? 'status-current' : `status-${status}`;
type InvestigationV2 = 'all' | 'below' | 'partial' | 'total';
const INVESTIGATIONS_V2 = [
  { id: 'all', label: 'Todos', icon: <ListChecks size={13} aria-hidden /> },
  { id: 'below', label: 'Abaixo do limite', icon: <CircleAlert size={13} aria-hidden /> },
  { id: 'partial', label: 'Realização parcial', icon: <CircleDashed size={13} aria-hidden /> },
  { id: 'total', label: 'Realização total', icon: <CircleCheck size={13} aria-hidden /> },
] as const;

/** The situations shown, in a few words: "Todas", or the first one and how many more. */
function statusSummaryV2(shown: readonly string[], total: number) {
  if (shown.length === total) return 'Todas';
  const more = shown.length > 1 ? ' +' + String(shown.length - 1) : '';
  return (shown[0] ?? '') + more;
}

/** A student's result of the year, for the grid of the whole year only: a Conselho decision in
 * force before the calculated one, as the Ficha has it. */
export const yearResultV2 = (
  period: PerformanceMatrixV2['period'],
  row: Pick<PerformanceMatrixV2['rows'][number], 'formalCouncilDecision' | 'calculatedAnnual'>,
): string | null =>
  period === 'annual'
    ? (row.formalCouncilDecision?.label ?? calculatedAnnualLabelV2(row.calculatedAnnual))
    : null;

type YearRowV2 = Pick<PerformanceMatrixV2['rows'][number], 'calculatedAnnual'>;
/** Approved by the previous year's Conselho: failed at the first component lost, or with a recovery
 * still to come and none lost yet. */
export const previousCouncilV2 = (row: YearRowV2): boolean =>
  row.calculatedAnnual?.councilBlock === 'previous-council';
/** The first of the two: already failed for it, with no decision of the Conselho as the result. */
export const failedByPreviousCouncilV2 = (
  row: YearRowV2 & Pick<PerformanceMatrixV2['rows'][number], 'formalCouncilDecision'>,
): boolean =>
  row.formalCouncilDecision === null &&
  row.calculatedAnnual?.state === 'final' &&
  previousCouncilV2(row);

export const PerformanceResultMatrixV2 = memo(function PerformanceResultMatrixV2({
  value,
  open,
  allowedIds,
  focusOffer,
  statusOptions,
  statuses,
  onStatusesChange,
}: {
  readonly value: PerformanceMatrixV2;
  readonly open: (studentId: number, offerId?: number) => void;
  readonly allowedIds: readonly number[] | null;
  readonly focusOffer: (offerId: number) => void;
  readonly statusOptions: readonly {
    readonly value: PerformanceStatusV2;
    readonly label: string;
  }[];
  readonly statuses: readonly PerformanceStatusV2[];
  readonly onStatusesChange: (statuses: PerformanceStatusV2[]) => void;
}) {
  const [investigation, setInvestigation] = useState<InvestigationV2>('all');
  const rows = useMemo(
    () =>
      value.rows
        .filter((row) => statuses.includes(row.student.status))
        .filter((row) => allowedIds === null || allowedIds.includes(row.student.id))
        .filter((row) => {
          if (investigation === 'all') return true;
          if (!row.student.indicatorEligible) return false;
          if (investigation === 'below') return row.cells.some((cell) => cell.level === 'below');
          // Something left undone: a blank activity, a mark not yet entered or a pending recovery.
          const undone = row.cells.some(
            (cell) =>
              cell.state !== 'complete' &&
              cell.state !== 'no-show' &&
              cell.state !== 'repeat-failure' &&
              (value.mode === 'regular' || cell.recoveryApplicable === true),
          );
          // Partial and total split the eligible students in two: some activity undone, or all done.
          return investigation === 'partial' ? undone : !undone;
        }),
    [value, statuses, allowedIds, investigation],
  );
  // Built once per reading and filter, so the grid keeps its rendered rows across other renders.
  const gridColumns = useMemo(
    () =>
      value.offers.map((offer) => ({
        key: String(offer.id),
        label: subjectText(offer),
        title: offer.subject.label,
        offerId: offer.id,
      })),
    [value.offers],
  );
  const gridRows = useMemo(
    () =>
      rows.map((row) => ({
        student: row.student,
        values: row.cells.map((cell) => <GradeMark key={cell.offerId} cell={cell} />),
        below: row.cells.map((cell) => cell.level === 'below'),
        annual: yearResultV2(value.period, row),
        previousCouncil: value.period === 'annual' && failedByPreviousCouncilV2(row),
        tone: trimesterToneV2(value.period, row.student, row.cells.map(cellMarkV2)),
      })),
    [rows, value.period],
  );
  const selectedStatuses = useMemo(() => new Set(statuses.map(statusKey)), [statuses]);
  const selectedInvestigation = useMemo(() => new Set<string>([investigation]), [investigation]);
  // The situations live behind one button, so the title and filters share a single line.
  const statusSummary = statusSummaryV2(
    statusOptions.filter((option) => statuses.includes(option.value)).map((option) => option.label),
    statusOptions.length,
  );
  return (
    <Surface variant="default" className="performance-widget grid min-w-0 gap-2">
      <header className="performance-widget__header performance-matrix-header">
        <span className="performance-widget__icon performance-widget__icon--accent">
          <Table2 size={18} />
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <h3 className="text-sm font-semibold">Matriz de resultados</h3>
          <Chip size="sm" variant="soft">
            {rows.length}
          </Chip>
        </span>
        <div className="performance-matrix-filters">
          <FilterTagsV1
            inline
            single
            label="Filtros rápidos"
            selected={selectedInvestigation}
            options={INVESTIGATIONS_V2}
            onChange={(keys) => {
              const next = INVESTIGATIONS_V2.find((item) => keys.has(item.id));
              if (next) setInvestigation(next.id);
            }}
          />
        </div>
        <Dropdown>
          <Button
            size="sm"
            isIconOnly
            className="performance-matrix-status-filter"
            variant={statusSummary === 'Todas' ? 'ghost' : 'secondary'}
            aria-label={`Situações exibidas: ${statusSummary}`}
          >
            <ListFilter size={15} aria-hidden="true" />
          </Button>
          <Dropdown.Popover placement="bottom end">
            <Dropdown.Menu
              aria-label="Situações exibidas"
              selectionMode="multiple"
              selectedKeys={selectedStatuses}
              onSelectionChange={(keys) => {
                // At least one situation stays shown; an emptied menu keeps the last reading.
                const selected = statusOptions
                  .filter((option) => keys === 'all' || keys.has(statusKey(option.value)))
                  .map((option) => option.value);
                if (selected.length > 0) onStatusesChange(selected);
              }}
            >
              {statusOptions.map((option) => (
                <Dropdown.Item
                  key={statusKey(option.value)}
                  id={statusKey(option.value)}
                  textValue={option.label}
                >
                  <Dropdown.ItemIndicator />
                  <Label>{option.label}</Label>
                </Dropdown.Item>
              ))}
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </header>
      <PerformanceGridV2
        label="Matriz de Desempenho"
        columns={gridColumns}
        rows={gridRows}
        open={open}
        focusOffer={focusOffer}
      />
    </Surface>
  );
});
