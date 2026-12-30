import type { ReactNode } from 'react';
import { Chip } from '@heroui/react';
import { Clock3, Gavel } from 'lucide-react';
import type {
  PerformanceCellV2,
  PerformanceOfferV2,
} from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { reportNumberV3 } from '../council/council-marks-v3';

export { analyticsGradeV6 as gradeText } from './analytics-format-v6';
/** The total so far of a trimester, or of the year, still under way: no colour, for no minimum judges
 * it yet. */
const isUnderWayV2 = ({ valueMilli, level }: PerformanceCellV2) =>
  valueMilli !== null && level === 'not-classified';
const stateText: Record<PerformanceCellV2['state'], string> = {
  complete: 'Completo',
  partial: 'Parcial',
  'not-recorded': 'Sem nota',
  unavailable: 'Indisponível',
  'not-applicable': 'Não se aplica',
  'recovery-pending': 'Pendente',
  'no-show': 'N/C',
  'repeat-failure': 'Reprovado pelo regimento (R/R)',
};
export const subjectText = (offer: PerformanceOfferV2) =>
  offer.subject.abbreviation || offer.subject.label;
/** States shown as a short code in place of the grade. */
const SHORT_STATE: Partial<Record<PerformanceCellV2['state'], string>> = {
  'no-show': 'N/C',
  'repeat-failure': 'R/R',
};

const toneOfV2 = (
  level: PerformanceCellV2['level'],
): 'text-danger' | 'text-accent' | 'text-foreground' => {
  if (level === 'below') return 'text-danger';
  return level === 'at-or-above' ? 'text-accent' : 'text-foreground';
};

/** What a table's mark says only to screen readers: the level when complete, else the state's word
 * (none for N/C and R/R, which the mark itself shows). */
function spokenV2(cell: PerformanceCellV2): string | null {
  if (isUnderWayV2(cell)) return 'Em curso';
  if (cell.state === 'complete')
    return cell.level === 'below' ? 'Abaixo do limite' : 'No limite ou acima';
  if (cell.state === 'partial') return 'Resultado parcial';
  if (cell.state === 'recovery-pending' || cell.noShowPending) return 'Recuperação pendente';
  if (cell.state === 'no-show' || cell.state === 'repeat-failure') return null;
  return stateText[cell.state];
}
/** The figures of a grade, always with its decimal, as the Conselho's table shows them; the state's
 * code where it stands in their place. */
const figuresV2 = (cell: PerformanceCellV2): string =>
  SHORT_STATE[cell.state] ?? (cell.valueMilli === null ? '—' : reportNumberV3(cell.valueMilli));

/**
 * A mark of a table, on one line and in as few elements as it takes (a class has hundreds of them):
 * a partial result is its grade with a dot, a recovery still to come the Conselho's clock in a
 * yellow chip, and a recovery that does not apply leaves the cell blank. A year's total whose
 * recoveries have started to come is the total as it stands, with the clock; an N/C total with a
 * recovery still to come, its N/C with the clock. A total the Conselho raised by approving the
 * student is that total, with the Conselho's gavel. It is filled in its level's colour. `recovered`:
 * the year's total after the recovery in the place of the one before it, outlined in red so the
 * component the recovery was taken for is seen at a glance.
 */
export function GradeMark({
  cell,
  recovered = false,
}: {
  readonly cell: PerformanceCellV2;
  readonly recovered?: boolean;
}) {
  if (cell.councilTotalMilli !== undefined)
    return <CouncilTotalMarkV2 valueMilli={cell.councilTotalMilli} />;
  const after = recovered ? cell.recovered : undefined;
  if (after)
    return (
      <span data-level={after.level} data-recovered="" className="performance-grade">
        {reportNumberV3(after.valueMilli)}
        <span className="sr-only">Total após a recuperação</span>
      </span>
    );
  const spoken = spokenV2(cell);
  const provisional = cell.provisional;
  const pending = cell.state === 'recovery-pending' && !provisional;
  const partial = cell.state === 'partial';
  const clock = <Clock3 size={11} strokeWidth={2.6} aria-hidden="true" />;
  let figures: ReactNode = figuresV2(cell);
  if (pending) figures = clock;
  // Blank, the cell keeps a grade's height.
  else if (cell.state === 'not-applicable') figures = '\u00a0';
  else if (provisional || cell.noShowPending)
    figures = (
      <>
        {provisional ? reportNumberV3(provisional.valueMilli) : figuresV2(cell)}
        {clock}
      </>
    );
  return (
    <span
      data-level={provisional?.level ?? cell.level}
      data-pending={pending || undefined}
      data-partial={partial || undefined}
      data-provisional={provisional || cell.noShowPending ? true : undefined}
      title={partial ? 'Resultado parcial' : undefined}
      className="performance-grade"
    >
      {figures}
      {spoken === null ? null : <span className="sr-only">{spoken}</span>}
    </span>
  );
}

/** A year's total the Conselho raised to the minimum by approving the student. */
export function CouncilTotalMarkV2({ valueMilli }: { readonly valueMilli: number }) {
  return (
    <span data-level="at-or-above" data-council className="performance-grade">
      {reportNumberV3(valueMilli)}
      <Gavel size={11} strokeWidth={2.6} aria-hidden="true" />
      <span className="sr-only">Total após conselho</span>
    </span>
  );
}

/** A grade on its own, large, with its state's word under it when it is not complete. */
export function GradeValue({ cell }: { readonly cell: PerformanceCellV2 }) {
  const underWay = isUnderWayV2(cell);
  return (
    <span className={`inline-flex flex-col items-center gap-0.5 ${toneOfV2(cell.level)}`}>
      <span className="text-4xl font-semibold tracking-tight tabular-nums">{figuresV2(cell)}</span>
      {cell.state === 'complete' && !underWay ? (
        <span className="sr-only">{spokenV2(cell)}</span>
      ) : (
        <Chip size="sm" color={cell.state === 'partial' ? 'warning' : 'default'} variant="soft">
          <Chip.Label>{underWay ? 'Em curso' : stateText[cell.state]}</Chip.Label>
        </Chip>
      )}
    </span>
  );
}
