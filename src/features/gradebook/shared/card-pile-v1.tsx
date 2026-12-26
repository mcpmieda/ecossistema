import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import './card-pile-v1.css';

/** Nothing moves: the person asked for less motion, or there is no screen to ask. */
export const cardPileStillV1 = () =>
  typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Long enough for the last card of a pile to finish leaving or coming in (card-pile-v1.css). */
export const CARD_PILE_SETTLE_MS_V1 = 1200;

/** The cards behind the one on top (`position` in `queue`), at most four, nearest first: two of the
 * ones before it at the left and two of the ones after it at the right, one side taking the
 * other's place where that one has fewer (the first of a class shows four at the right). */
export function pileBehindV1<T>(queue: readonly T[], position: number) {
  const left = position;
  const right = queue.length - position - 1;
  let before = Math.min(2, left);
  let after = Math.min(2, right);
  before += Math.min(4 - before - after, left - before);
  after += Math.min(4 - before - after, right - after);
  return {
    before: queue.slice(position - before, position).reverse(),
    after: queue.slice(position + 1, position + 1 + after),
  };
}

/** The places behind a tall card, the furthest first. */
const BEHIND_V1 = [
  { side: 'before', depth: 2 },
  { side: 'after', depth: 2 },
  { side: 'before', depth: 1 },
  { side: 'after', depth: 1 },
] as const;
/** The plain cards behind a tall one, while the list has them: up to two of the ones before it at the
 * left and two of the ones after it at the right. The furthest first; in a pile that changes whole
 * they leave after the one on top and come in before it (`--i`). */
export function CardsBehindV1({
  position,
  count,
  className,
}: Readonly<{ position: number; count: number; className: string }>) {
  return BEHIND_V1.filter(({ side, depth }) =>
    side === 'before' ? position >= depth : position + depth < count,
  ).map(({ side, depth }) => (
    <div
      key={`${side}${depth}`}
      className={`card-behind ${className}`}
      data-side={side}
      data-depth={depth}
      style={{ '--i': depth } as CSSProperties}
      aria-hidden="true"
    />
  ));
}

type CardV1 = { readonly node: ReactNode };
type ViewV1 = {
  readonly identity: string;
  readonly id: number;
  readonly enter: boolean;
  /** The cards still leaving, as they were on screen. */
  readonly layers: readonly (CardV1 & { readonly id: number })[];
};

/** One card that changes whole when what it shows changes (`identity`): the card on screen falls to
 * the left and the new one comes in from the right, as the Conselho's pile does with a class. */
export function CardPileV1({
  identity,
  children,
}: Readonly<{
  identity: string;
  children: ReactNode;
}>) {
  // What is on screen, for the card that leaves.
  const shown = useRef<CardV1>({ node: children });
  useLayoutEffect(() => {
    shown.current = { node: children };
  });
  const [view, setView] = useState<ViewV1>(() => ({ identity, id: 0, enter: false, layers: [] }));
  if (view.identity !== identity) {
    const motion = !cardPileStillV1();
    setView({
      identity,
      id: view.id + 1,
      enter: motion,
      layers: motion ? [...view.layers, { id: view.id, ...shown.current }] : [],
    });
  }
  // Once everything has landed, only the card on screen stays.
  useEffect(() => {
    if (!view.enter && !view.layers.length) return;
    const timer = setTimeout(
      () => setView((current) => ({ ...current, enter: false, layers: [] })),
      CARD_PILE_SETTLE_MS_V1,
    );
    return () => clearTimeout(timer);
  }, [view]);
  // The cards leaving first, each with the key it had, so none starts its motion again.
  return (
    <>
      {view.layers.map((layer) => (
        <div
          key={`p${layer.id}`}
          className="card-pile"
          data-motion="leave"
          aria-hidden="true"
          inert
        >
          {layer.node}
        </div>
      ))}
      <div key={`p${view.id}`} className="card-pile" data-motion={view.enter ? 'enter' : undefined}>
        {children}
      </div>
    </>
  );
}
