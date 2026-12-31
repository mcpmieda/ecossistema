import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { reducedMotion } from './device';
import './pointing.css';

/** As long as the page may take to be there, and as long as the light is seen (`tl-seen`). */
const COMES_MS = 4000;
const SEEN_MS = 7000;

/** The robot goes to what it shows, and a light runs round it for a while. `at` is where that is, as the page
 * marks it: the page may still be opening. */
export function Pointing({ at }: Readonly<{ at: readonly string[] | undefined }>) {
  const [places, setPlaces] = useState<readonly Element[]>([]);
  useEffect(() => {
    if (!at?.length) return;
    let next = 0;
    let over = 0;
    const until = performance.now() + COMES_MS;
    const look = () => {
      const all = [...document.querySelectorAll(at.join())];
      const found = all.filter((one) => one.getClientRects().length > 0);
      if (!found.length) {
        if (performance.now() < until) next = requestAnimationFrame(look);
        return;
      }
      setPlaces(found);
      over = window.setTimeout(() => setPlaces([]), SEEN_MS);
      const behavior = reducedMotion() ? 'auto' : 'smooth';
      found[0]!.scrollIntoView({ behavior, block: 'nearest', inline: 'center' });
    };
    next = requestAnimationFrame(look);
    return () => {
      cancelAnimationFrame(next);
      clearTimeout(over);
      setPlaces([]);
    };
  }, [at]);
  return places.map((place, index) =>
    createPortal(
      <svg className="tl-light" aria-hidden="true">
        <rect pathLength="100" />
        <rect pathLength="100" />
      </svg>,
      place,
      String(index),
    ),
  );
}
