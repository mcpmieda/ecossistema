import { Button } from '@heroui/react';
import { TriangleAlert } from 'lucide-react';
import type { PortalRefusalV1 } from '../../../shared/teachers/portal-v1';
import { REFUSALS } from '../server';
import { conflictLine } from './changes';
import type { Stuck, Value } from './keeper';
import { written } from './assistant';

/** Why the school did not take a grade that was already typed. */
const WHY: Partial<Record<PortalRefusalV1, string>> = {
  'not-yours': 'O aluno não está mais nesta turma, ou a atividade foi apagada.',
  'over-maximum': 'Passa do que a avaliação vale agora.',
  'no-recovery': 'O aluno não tem mais essa recuperação.',
};
const textOf = (value: Value) => (value === 'NC' ? 'N/C' : written(value));

/**
 * The grades that were typed and did not go in, until the teacher says of each one which stays: theirs
 * or the one the school has. Nothing typed goes away by itself.
 */
export function StuckGrades({
  items,
  nameOf,
  onDecide,
}: Readonly<{
  items: readonly Stuck[];
  /** "6A Português · Breno Lima · Prova, 1º trimestre". */
  nameOf: (item: Stuck) => string;
  onDecide: (item: Stuck, isMine: boolean) => void;
}>) {
  if (!items.length) return null;
  const each = (isMine: boolean) => () => items.forEach((item) => onDecide(item, isMine));
  return (
    <section className="tp-stuck" role="alert">
      <header>
        <TriangleAlert size={18} aria-hidden="true" />
        <strong>
          {items.length === 1
            ? '1 nota que você digitou não entrou'
            : `${items.length} notas que você digitou não entraram`}
        </strong>
        {items.length > 1 ? (
          <>
            <Button size="sm" variant="secondary" onPress={each(false)}>
              Deixar todas como estão
            </Button>
            <Button size="sm" onPress={each(true)}>
              Usar todas as minhas
            </Button>
          </>
        ) : null}
      </header>
      <ul>
        {items.map((item) => {
          const { group, part, student, to, now, why } = item;
          return (
            <li key={`${group} ${part} ${student}`}>
              <p>
                <strong>{nameOf(item)}</strong>
                <span>
                  {typeof why === 'string' ? (WHY[why] ?? REFUSALS[why]) : conflictLine(now, why)}
                </span>
              </p>
              <Button size="sm" variant="secondary" onPress={() => onDecide(item, false)}>
                {now === null ? 'Deixar sem nota' : `Deixar ${textOf(now)}`}
              </Button>
              <Button size="sm" onPress={() => onDecide(item, true)}>
                {to === null ? 'Apagar a nota' : `Usar a minha, ${textOf(to)}`}
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
