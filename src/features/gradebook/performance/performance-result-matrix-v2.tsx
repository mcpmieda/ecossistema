import { memo, useCallback, useMemo, useState } from 'react';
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
  AWAITING_COUNCIL_V2,
  calculatedAnnualLabelV2,
  type PerformanceMatrixV2,
  type PerformanceStatusV2,
} from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { FilterTagsV1 } from '../../../shared/ui/filter-tags-v1';
import { GradeMark, subjectText } from './performance-display-v2';
import { PerformanceGridV2, cellMarkV2, trimesterToneV2 } from './performance-grid-v2';

/** The year's results whose components show the total after the recovery taken for them: passed by
 * it, failed after it, left to the Conselho, and what the Conselho then decided (the vote does not
 * change what the matrix shows of the student). */
const AFTER_RECOVERY_V2: ReadonlySet<string | null> = new Set([
  'APROVADO PELA RECUPERAÇÃO',
  'REPROVADO APÓS RECUPERAÇÃO',
  AWAITING_COUNCIL_V2,
  'APROVADO PELO CONSELHO',
  'REPROVADO PELO CONSELHO',
  'REPROVADO POR FALTA',
]);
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
  /** `term` 'recovery': the breakdown opens on the component's recovery. */
  readonly open: (studentId: number, offerId?: number, term?: 'recovery') => void;
  readonly allowedIds: readonly number[] | null;
  readonly focusOffer: (offerId: number) => void;
  readonly statusOptions: readonly {
    readonly value: PerformanceStatusV2;
    readonly label: string;
  }[];
  readonly statuses: readonly PerformanceStatusV2[];
  readonly onStatusesChange: (statuses: PerformanceStatusV2[]) => void;
}) {
  const [chosenInvestigation, setChosenInvestigation] = useState<InvestigationV2>('all');
  // The quick filters are the regular marks': on the recovery ones they are hidden and the class is
  // whole; the one chosen comes back with the regular marks.
  const recovery = value.mode === 'recovery';
  const investigation = recovery ? 'all' : chosenInvestigation;
  const rows = useMemo(
    () =>
      value.rows
        .filter((row) => statuses.includes(row.student.status))
        .filter((row) => allowedIds === null || allowedIds.includes(row.student.id))
        .filter((row) => {
          if (investigation === 'all') return true;
          if (!row.student.indicatorEligible) return false;
          if (investigation === 'below') return row.cells.some((cell) => cell.level === 'below');
          // Something left undone: a blank activity or a mark not yet entered.
          const undone = row.cells.some(
            (cell) =>
              cell.state !== 'complete' &&
              cell.state !== 'no-show' &&
              cell.state !== 'repeat-failure',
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
      rows.map((row) => {
        const annual = yearResultV2(value.period, row);
        // The year decided after the recovery: each component it was taken for shows its total
        // after it.
        const recovered = AFTER_RECOVERY_V2.has(annual);
        return {
          student: row.student,
          values: row.cells.map((cell) => (
            <GradeMark key={cell.offerId} cell={cell} recovered={recovered} />
          )),
          below: row.cells.map((cell) =>
            recovered && cell.recovered ? cell.recovered.level === 'below' : cell.level === 'below',
          ),
          annual,
          tone: trimesterToneV2(value.period, row.student, row.cells.map(cellMarkV2)),
          recoveredOffers: recovered
            ? row.cells.filter((cell) => cell.recovered).map((cell) => cell.offerId)
            : [],
        };
      }),
    [rows, value.period],
  );
  // A recovery mark opens the component on its recovery, pointed out, and so does a year's total
  // shown after its recovery; the student's name, the year.
  const openMark = useCallback(
    (studentId: number, offerId?: number) => {
      const onRecovery =
        offerId !== undefined &&
        (recovery ||
          gridRows.some(
            (row) => row.student.id === studentId && row.recoveredOffers.includes(offerId),
          ));
      open(studentId, offerId, onRecovery ? 'recovery' : undefined);
    },
    [open, recovery, gridRows],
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
        {recovery ? null : (
          <div className="performance-matrix-filters">
            <FilterTagsV1
              inline
              single
              label="Filtros rápidos"
              selected={selectedInvestigation}
              options={INVESTIGATIONS_V2}
              onChange={(keys) => {
                const next = INVESTIGATIONS_V2.find((item) => keys.has(item.id));
                if (next) setChosenInvestigation(next.id);
              }}
            />
          </div>
        )}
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
        open={openMark}
        focusOffer={focusOffer}
      />
    </Surface>
  );
});
