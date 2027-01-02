import type { CloudEditV1, CloudOrderV1, WordOrderV1 } from '../../../../shared/teachers/cloud-v1';
import { CANNOT, NotReadable } from './words';
import type { Changed } from './word';

/*
 * What is done to a Word document beyond its words, as the robot asks for it and tells it.
 */
type Order<Do extends CloudOrderV1['do']> = Extract<CloudOrderV1, { do: Do }>;
export type Arranged = Pick<Order<'arrange'>, 'edits' | 'orders' | 'ends'>;
/** The file with all of it done, after what was changed `before` and is not in it yet; or why not. */
export async function arrangedIn(
  file: ArrayBuffer,
  { edits = [], orders, ends }: Arranged,
  before: readonly CloudEditV1[] = [],
): Promise<Changed> {
  const { changeWord } = await import('./word');
  const writes = [before, edits]
    .filter((some) => some.length > 0)
    .map((some) => ({ do: 'write', edits: some }) as const);
  const changed = await changeWord(file, [...writes, ...orders], ends);
  if (typeof changed !== 'string') return changed;
  throw new NotReadable(orders.every((one) => one.do === 'head') ? CANNOT.head : CANNOT[changed]);
}
/** They were one after the other already. */
export const isAsItWas = ({ edits, orders }: Arranged, { numbers, notices, total }: Changed) =>
  !edits?.length &&
  orders.every((one) => one.do === 'number') &&
  !numbers.length &&
  !notices &&
  !total;

const list = (all: readonly string[]) => new Intl.ListFormat('pt-BR').format(all);
/** What came along with what was asked for: the numbers, what is said of them and how much it is worth. */
export function toldOf(
  orders: readonly WordOrderV1[],
  line: string,
  { numbers, notices, card, total, cleaned, fit }: Changed,
): string {
  const also = [
    numbers.length > 0 && 'os números',
    notices > 0 && 'o que o texto diz das questões',
    card === 'right' && 'o cartão de respostas',
  ].filter((one) => one !== false);
  const isNumbered = orders.every((one) => one.do === 'number');
  const isCleaned = orders.some((one) => one.do === 'clean');
  return [
    `${line}.`,
    !isNumbered && also.length > 0 && `Acertei também ${list(also)}.`,
    total && `O valor total passou de ${total[0]} para ${total[1]}.`,
    card === 'odd' && 'O cartão de respostas eu não consegui acertar: confira.',
    fit === 'some' && 'A letra só aumentou até caber na caixa.',
    fit === 'none' && 'A letra ficou do mesmo tamanho: maior, ela não cabe na caixa.',
    isCleaned && !cleaned && 'Não havia nome de aluno escrito nela.',
  ]
    .filter(Boolean)
    .join(' ');
}

/** All that is asked of one file, done at once: the places of all of it are of the file as it was read, and what is more
 * than words gives others to the lines. */
function together(all: readonly (Order<'write'> | Order<'arrange'>)[]): Order<'arrange'> {
  const some = all.flatMap((one) => (one.do === 'arrange' ? [one] : []));
  return {
    do: 'arrange',
    n: all[0]!.n,
    edits: all.flatMap((one) => one.edits ?? []),
    orders: some.flatMap((one) => one.orders),
    ends: some.flatMap((one) => one.ends),
    line: all
      .map(({ line }) => line.trim())
      .filter(Boolean)
      .join(' '),
  };
}
/** In the turn they can be done. What is saved with another name after it is the one that has the change. */
export function inTurn(orders: readonly CloudOrderV1[]): CloudOrderV1[] {
  return orders.flatMap((order, at): CloudOrderV1[] => {
    if (order.do !== 'write' && order.do !== 'arrange' && order.do !== 'save-as') return [order];
    const isOfIt = (one: CloudOrderV1): one is Order<'write'> | Order<'arrange'> =>
      (one.do === 'write' || one.do === 'arrange') && one.n === order.n;
    const all = orders.filter(isOfIt);
    if (!all.some((one) => one.do === 'arrange')) return [order];
    const last = orders.map(isOfIt).lastIndexOf(true);
    const saved = orders.findIndex(
      (one, index) => index > last && one.do === 'save-as' && one.n === order.n,
    );
    if (order.do === 'save-as') return at === saved ? [{ ...order, as: together(all) }] : [order];
    return at === last && saved < 0 ? [together(all)] : [];
  });
}
