import { many, nameOf, together } from '../measures';
import type { Unsent } from '../use-grades';
import type { Row } from './plan';

const WHY: Readonly<Record<string, string>> = {
  away: 'sem conexão. Fica neste aparelho e vai sozinha quando a internet voltar.',
  changed: 'outra pessoa mudou enquanto isso. Escolha na tela qual fica.',
};
/** What came of a grade that went to several classes: how many got there, which did not, and why. `isToTry` when trying
 * again may take them there; without internet they go by themselves, and over somebody else's only the teacher puts one. */
export function savedTold(
  rows: readonly Row[],
  unsent: readonly Unsent[],
): { line: string; isToTry: boolean } {
  const { name } = rows[0]!.part;
  const missing = (group: string) =>
    unsent.reduce((sum, one) => sum + (one.group === group ? one.many : 0), 0);
  const saved = rows
    .map(({ group, values }) => ({ group, size: values.size - missing(group.id) }))
    .filter(({ size }) => size > 0);
  const total = saved.reduce((sum, { size }) => sum + size, 0);
  const lines: string[] = [];
  if (total) {
    const sent = total === 1 ? 'lançada' : 'lançadas';
    const where = together.format(saved.map(({ group }) => `no ${nameOf(group)}`));
    lines.push(`${many(total, 'nota')} ${sent} em ${name}: ${where}.`);
  }
  for (const one of unsent) {
    const { group, values } = rows.find((row) => row.group.id === one.group)!;
    const why = WHY[one.why] ?? one.why;
    const some = `No ${nameOf(group)}, ${many(one.many, 'nota')} não ${one.many === 1 ? 'entrou' : 'entraram'}`;
    lines.push(`${one.many === values.size ? `O ${nameOf(group)} não entrou` : some}: ${why}`);
  }
  return { line: lines.join(' '), isToTry: unsent.some(({ why }) => !(why in WHY)) };
}
