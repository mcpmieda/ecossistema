import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import './card-pile-v1.css';

/** Nothing moves: the person asked for less motion, or there is no screen to ask. */
export const cardPileStillV1 = () =>
  typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Long enough for the last card of a pile to finish leaving or coming in (card-pile-v1.css). */
export const CARD_PILE_SETTLE_MS_V1 = 1200;

type CardV1 = { readonly node: ReactNode; readonly skeleton: boolean };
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
  skeleton = false,
  children,
}: Readonly<{
  identity: string;
  /** The card is a placeholder: it fades instead of flying. */
  skeleton?: boolean;
  children: ReactNode;
}>) {
  // What is on screen, for the card that leaves.
  const shown = useRef<CardV1>({ node: children, skeleton });
  useLayoutEffect(() => {
    shown.current = { node: children, skeleton };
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
          data-skeleton={layer.skeleton || undefined}
          aria-hidden="true"
          inert
        >
          {layer.node}
        </div>
      ))}
      <div
        key={`p${view.id}`}
        className="card-pile"
        data-motion={view.enter ? 'enter' : undefined}
        data-skeleton={skeleton || undefined}
      >
        {children}
      </div>
    </>
  );
}
