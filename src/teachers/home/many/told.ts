import { many, nameOf, together } from '../measures';
import type { Unsent } from '../use-grades';
import type { Row } from './plan';

const CHANGED = 'outra pessoa mudou enquanto isso. Escolha na tela qual fica.';
/** "O 8A não entrou: O prazo já fechou.", "No 8A, 1 nota não entrou: outra pessoa mudou enquanto isso." */
function missedTold({ group, values }: Row, { many: size, why }: Unsent): string {
  const went = size === 1 ? 'entrou' : 'entraram';
  const which =
    size === values.size
      ? `O ${nameOf(group)} não entrou`
      : `No ${nameOf(group)}, ${many(size, 'nota')} não ${went}`;
  return `${which}: ${why === 'changed' ? CHANGED : why}`;
}
/** What came of a grade that went to several classes: how many got there, which did not, and why. `isToTry` when trying
 * again may take them there; without internet they go by themselves, and over somebody else's only the teacher puts one. */
export function savedTold(
  rows: readonly Row[],
  unsent: readonly Unsent[],
): { line: string; isToTry: boolean } {
  const { name } = rows[0]!.part;
  const classes = (some: readonly Row[], of: string) =>
    together.format(some.map(({ group }) => `${of} ${nameOf(group)}`));
  const ofRow = ({ group }: Row) => unsent.filter((one) => one.group === group.id);
  const missing = (row: Row) => ofRow(row).reduce((sum, one) => sum + one.many, 0);
  const saved = rows.filter((row) => missing(row) < row.values.size);
  const total = saved.reduce((sum, row) => sum + row.values.size - missing(row), 0);
  const away = rows.filter((row) => ofRow(row).some(({ why }) => why === 'away'));
  const missed = rows.flatMap((row) =>
    ofRow(row)
      .filter(({ why }) => why !== 'away')
      .map((one) => missedTold(row, one)),
  );
  const sent = total === 1 ? 'lançada' : 'lançadas';
  const line = [
    ...(total ? [`${many(total, 'nota')} ${sent} em ${name}: ${classes(saved, 'no')}.`] : []),
    ...(away.length
      ? [
          `Sem conexão: as notas ${classes(away, 'do')} ficam guardadas neste aparelho e vão sozinhas quando a internet voltar.`,
        ]
      : []),
    ...missed,
  ].join(' ');
  return { line, isToTry: unsent.some(({ why }) => why !== 'away' && why !== 'changed') };
}
