import type { CloudOrderV1, WordOrderV1 } from '../../../../shared/teachers/cloud-v1';
import type { Line } from './pages';
import type { Changed, examOfWord } from './word';

/*
 * What is done to a Word document beyond its words, as the robot asks for it and tells it.
 */
const list = (all: readonly (string | number)[]) =>
  new Intl.ListFormat('pt-BR').format(all.map(String));
/** What came along with what was asked for: the numbers, what is said of them and how much it is worth. */
export function toldOf(
  orders: readonly WordOrderV1[],
  line: string,
  { numbers, notices, card, total, cleaned }: Changed,
): string {
  const also = [
    numbers.length > 0 && 'o número das outras',
    notices > 0 && 'o que o texto diz delas',
    card === 'right' && 'o cartão de respostas',
  ].filter((one) => one !== false);
  const isNumbered = orders.every((one) => one.do === 'number');
  const isCleaned = orders.some((one) => one.do === 'clean');
  return [
    `${line}.`,
    !isNumbered && also.length > 0 && `Acertei também ${list(also)}.`,
    total && `O valor total passou de ${total[0]} para ${total[1]}.`,
    card === 'odd' && 'O cartão de respostas eu não consegui acertar: confira.',
    isCleaned && !cleaned && 'Não havia nome de aluno escrito nela.',
  ]
    .filter(Boolean)
    .join(' ');
}
/** The questions and the figures of a Word document. */
export type Exam = Awaited<ReturnType<typeof examOfWord>>;
/** The lines with the figures among them, for each to be called by its number: it is told before the words of its line, as
 * a number that Word draws, or in a line of its own, that has no place. */
export function withFigures(lines: readonly Line[], { figures, questions }: Exam): Line[] {
  const marks = figures.map(({ figure, at, question, wide, tall }) => {
    const number = questions.find((one) => one.at === question)?.number;
    const of = number === undefined ? '' : ` da questão ${number}`;
    return { at, mark: `figura ${figure}${of}, ${wide}x${tall} mm` };
  });
  const places = new Set(lines.map(([at]) => at));
  const next = lines.map(([at, text, mark]): Line => {
    const all = [mark, ...marks.filter((one) => one.at === at).map((one) => one.mark)];
    const told = all.filter(Boolean).join('; ');
    return told ? [at, text, told] : [at, text];
  });
  for (const { at, mark } of [...marks].reverse()) {
    if (places.has(at)) continue;
    const after = lines.findIndex(([place]) => Number(place) > Number(at));
    next.splice(after < 0 ? lines.length : after, 0, ['', '', mark]);
  }
  return next;
}
type Arranged = Extract<CloudOrderV1, { do: 'arrange' }>;
/** In the turn they can be done: the places of all of them are of the file as it was read, and what is more than words
 * gives others to the lines. It comes after what is written in the same file, and all at once. */
export function inTurn(orders: readonly CloudOrderV1[]): CloudOrderV1[] {
  const arranged = (n: number) =>
    orders.filter((one): one is Arranged => one.do === 'arrange' && one.n === n);
  const lastOf = (n: number) =>
    orders
      .map((one) => (one.do === 'write' || one.do === 'arrange') && one.n === n)
      .lastIndexOf(true);
  return orders.flatMap((order, at): CloudOrderV1[] => {
    if (order.do !== 'write' && order.do !== 'arrange') return [order];
    const all = at === lastOf(order.n) ? arranged(order.n) : [];
    const own = order.do === 'write' ? [order] : [];
    if (!all.length) return own;
    return [
      ...own,
      {
        ...all[0]!,
        orders: all.flatMap((one) => one.orders),
        ends: all.flatMap((one) => one.ends),
        line: all
          .map(({ line }) => line.trim())
          .filter(Boolean)
          .join(' '),
      },
    ];
  });
}
