import type { ReactNode } from 'react';
import { Chip } from '@heroui/react';
import type {
  PerformanceCellV2,
  PerformanceOfferV2,
} from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { reportNumberV3 } from '../council/council-marks-v3';

export { analyticsGradeV6 as gradeText } from './analytics-format-v6';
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
  'recovery-pending': 'REC',
};

const toneOfV2 = (
  level: PerformanceCellV2['level'],
): 'text-danger' | 'text-accent' | 'text-foreground' => {
  if (level === 'below') return 'text-danger';
  return level === 'at-or-above' ? 'text-accent' : 'text-foreground';
};

/** Under the grade: the level for screen readers when complete, else the state's word (none for
 * N/C, R/R or the partial asterisk); in a table, the word is for screen readers only. */
function footerOfV2(
  cell: PerformanceCellV2,
  shown: { prominent: boolean; mark: boolean; pending: boolean; partialMarker: boolean },
): ReactNode {
  if (cell.state === 'complete')
    return (
      <span className="sr-only">
        {cell.level === 'below' ? 'Abaixo do limite' : 'No limite ou acima'}
      </span>
    );
  if (shown.pending) return <span className="sr-only">Recuperação pendente</span>;
  if (cell.state === 'no-show' || cell.state === 'repeat-failure' || shown.partialMarker)
    return null;
  if (shown.prominent)
    return (
      <Chip size="sm" color={cell.state === 'partial' ? 'warning' : 'default'} variant="soft">
        <Chip.Label>{stateText[cell.state]}</Chip.Label>
      </Chip>
    );
  return (
    <span className={shown.mark ? 'sr-only' : 'text-[10px] leading-tight'}>
      {stateText[cell.state]}
    </span>
  );
}

/**
 * A mark. In a table (`mark`) it stays on one line, the state's word only for screen readers: a
 * partial result is its grade with an asterisk, a recovery still to come an empty yellow chip, and
 * a recovery that does not apply leaves the cell blank.
 */
export function GradeValue({
  cell,
  prominent = false,
  mark = false,
}: {
  readonly cell: PerformanceCellV2;
  readonly prominent?: boolean;
  readonly mark?: boolean;
}) {
  if (mark && cell.state === 'not-applicable')
    // A blank space, so the empty cell keeps the line of the grades beside it.
    return (
      <span className="text-sm leading-4">
        {'\u00a0'}
        <span className="sr-only">{stateText[cell.state]}</span>
      </span>
    );
  const tone = toneOfV2(cell.level);
  const partialMarker = cell.state === 'partial' && mark;
  const pending = mark && cell.state === 'recovery-pending';
  const footer = footerOfV2(cell, { prominent, mark, pending, partialMarker });
  return (
    <span
      className={`inline-flex flex-col items-center ${prominent ? 'gap-0.5' : 'gap-0'} ${tone}`}
    >
      {/* The grade's own box: in the matrix it is filled in its level's colour. */}
      <span
        data-level={cell.level}
        data-pending={pending || undefined}
        className={`performance-grade font-semibold tabular-nums ${prominent ? 'text-4xl tracking-tight' : 'text-sm leading-4'}`}
      >
        <span className="relative">
          {/* Always with its decimal, as the Conselho's table shows a grade. Empty, the chip keeps
              a grade's height. */}
          {pending
            ? '\u00a0'
            : (SHORT_STATE[cell.state] ??
              (cell.valueMilli === null ? '—' : reportNumberV3(cell.valueMilli)))}
          {partialMarker ? (
            // Right after the last digit, raised: it never moves the number.
            <span
              className="absolute left-full -top-0.5 text-[10px] font-bold leading-none"
              title="Resultado parcial"
            >
              <span aria-hidden="true">*</span>
              <span className="sr-only">Resultado parcial</span>
            </span>
          ) : null}
        </span>
      </span>
      {footer}
    </span>
  );
}
