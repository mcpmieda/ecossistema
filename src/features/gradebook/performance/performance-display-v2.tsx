import type { ReactNode } from 'react';
import { Chip } from '@heroui/react';
import type {
  PerformanceCellV2,
  PerformanceOfferV2,
} from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { reportNumberV3 } from '../council/council-marks-v3';
import { analyticsGradeV6 as gradeText } from './analytics-format-v6';

export { gradeText };
const stateText: Record<PerformanceCellV2['state'], string> = {
  complete: 'Completo',
  partial: 'Parcial',
  'not-recorded': 'Sem nota',
  unavailable: 'Indisponível',
  'not-applicable': 'Não se aplica',
  'recovery-pending': 'Pendente',
  'no-show': 'N/C',
  'repeat-failure': 'Reprovado (R/R)',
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

export function GradeValue({
  cell,
  prominent = false,
  partialAsMarker = false,
}: {
  readonly cell: PerformanceCellV2;
  readonly prominent?: boolean;
  readonly partialAsMarker?: boolean;
}) {
  const tone = toneOfV2(cell.level);
  const partialMarker = cell.state === 'partial' && partialAsMarker;
  // Under the grade: the level for screen readers when complete, else the state (not for N/C, R/R or a marker).
  let footer: ReactNode = null;
  if (cell.state === 'complete')
    footer = (
      <span className="sr-only">
        {cell.level === 'below' ? 'Abaixo do limite' : 'No limite ou acima'}
      </span>
    );
  else if (cell.state !== 'no-show' && cell.state !== 'repeat-failure' && !partialMarker)
    footer = prominent ? (
      <Chip size="sm" color={cell.state === 'partial' ? 'warning' : 'default'} variant="soft">
        <Chip.Label>{stateText[cell.state]}</Chip.Label>
      </Chip>
    ) : (
      <span className="text-[10px] leading-tight">{stateText[cell.state]}</span>
    );
  return (
    <span
      className={`inline-flex flex-col items-center ${prominent ? 'gap-0.5' : 'gap-0'} ${tone}`}
    >
      {/* The grade's own box: in the matrix it is filled in its level's colour. */}
      <span
        data-level={cell.level}
        className={`performance-grade font-semibold tabular-nums ${prominent ? 'text-4xl tracking-tight' : 'text-sm leading-4'}`}
      >
        <span className="relative">
          {/* Always with its decimal, as the Conselho's table shows a grade. */}
          {SHORT_STATE[cell.state] ??
            (cell.valueMilli === null ? '—' : reportNumberV3(cell.valueMilli))}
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
