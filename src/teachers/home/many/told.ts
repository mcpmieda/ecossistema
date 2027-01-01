import { many, nameOf, together } from '../measures';
import type { Unsent } from '../use-grades';
import type { Row } from './plan';

/** What came of a grade that went to several classes: where it is, where it is not, and why. `isToTry` when trying again
 * may take it there; without internet it goes by itself. */
export function savedTold(
  rows: readonly Row[],
  unsent: readonly Unsent[],
): { line: string; isToTry: boolean } {
  const whyOf = (row: Row) => unsent.find(({ group }) => group === row.group.id)?.why;
  const { name } = rows[0]!.part;
  const classes = (some: readonly Row[], of: string) =>
    together.format(some.map(({ group }) => `${of} ${nameOf(group)}`));
  const saved = rows.filter((row) => !whyOf(row));
  const away = rows.filter((row) => whyOf(row) === 'away');
  const stuck = rows.filter((row) => !saved.includes(row) && !away.includes(row));
  const total = saved.reduce((sum, { values }) => sum + values.size, 0);
  const lines: string[] = [];
  if (total) {
    const sent = total === 1 ? 'lançada' : 'lançadas';
    lines.push(`${many(total, 'nota')} ${sent} em ${name}: ${classes(saved, 'no')}.`);
  }
  if (away.length)
    lines.push(
      `Sem conexão: as notas ${classes(away, 'do')} ficam guardadas neste aparelho e vão sozinhas quando a internet voltar.`,
    );
  for (const row of stuck) {
    const why = whyOf(row)!;
    const reason = why === 'changed' ? 'outra pessoa mudou nota lá enquanto isso.' : why;
    lines.push(`O ${nameOf(row.group)} não entrou: ${reason}`);
  }
  return { line: lines.join(' '), isToTry: stuck.length > 0 };
}
