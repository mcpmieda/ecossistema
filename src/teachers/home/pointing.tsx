import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { reducedMotion } from './device';
import { torchTo } from './robot/sizes';
import './pointing.css';

/** As long as the page may take to be there, and as long as the light is on (`--on`). */
const COMES_MS = 4000;
const ON_MS = 4600;
/** Half of the light where it falls, in px: of something wide it is on the middle. */
const WIDEST = 54;

/** Under what stays at the top of the page, and over the robot's box. */
function isInSight(place: Element): boolean {
  const { top, bottom } = place.getBoundingClientRect();
  const box = document.querySelector('.ta')?.getBoundingClientRect();
  return top > 130 && bottom < (box?.top ?? innerHeight);
}
/** The robot goes to what it shows and holds its torch to it, and a light runs round it for a while. `at` is where
 * that is, as the page marks it: the page may still be opening. These are the places in the light now. It stops
 * nothing: the page scrolls, and with a touch the light goes. */
export function usePointing(at: readonly string[] | undefined): readonly HTMLElement[] {
  const [places, setPlaces] = useState<readonly HTMLElement[]>([]);
  useEffect(() => {
    if (!at?.length) return;
    let next = 0;
    let over = 0;
    const until = performance.now() + COMES_MS;
    const end = () => setPlaces([]);
    const look = () => {
      // In the order they were told.
      const found = at
        .flatMap((where) => [...document.querySelectorAll<HTMLElement>(where)])
        .filter((one) => one.getClientRects().length > 0);
      if (!found.length) {
        if (performance.now() < until) next = requestAnimationFrame(look);
        return;
      }
      setPlaces(found);
      over = window.setTimeout(end, ON_MS);
      const [first] = found as [HTMLElement];
      const behavior = reducedMotion() ? 'auto' : 'smooth';
      const block = isInSight(first) ? 'nearest' : 'center';
      first.scrollIntoView({ behavior, block, inline: 'center' });
    };
    next = requestAnimationFrame(look);
    addEventListener('click', end, true);
    return () => {
      cancelAnimationFrame(next);
      clearTimeout(over);
      removeEventListener('click', end, true);
      end();
    };
  }, [at]);
  return places;
}

/** In front of everything, as the student's card on a phone. */
export const isInFront = (place: Element | undefined) =>
  place !== undefined && place.closest('[role="dialog"]') !== null;

/** The torch is up, and then it goes from one place to the next: as many as there is time for. */
const UP_MS = 700;
const EACH_MS = 820;
const VISITS = 5;
/** From 0 to 1, slow at both ends. */
const eased = (share: number) => share * share * (3 - 2 * share);
/** Where the light is by now, between two of the places in sight. */
function lightAt(places: readonly Element[], passed: number) {
  const [first] = places as [Element];
  const seen = places.filter((one) => one === first || isInSight(one)).slice(0, VISITS);
  const now = Math.min(seen.length - 1, Math.max(0, (passed - UP_MS) / EACH_MS));
  const [from, to] = [Math.floor(now), Math.ceil(now)].map((at) =>
    seen[at]!.getBoundingClientRect(),
  ) as [DOMRect, DOMRect];
  // It stays at each for the first half of its time.
  const share = eased(Math.max(0, (now % 1) * 2 - 1));
  const mix = (one: number, other: number) => one + (other - one) * share;
  return {
    x: mix(from.left + from.width / 2, to.left + to.width / 2),
    y: mix(from.top + from.height / 2, to.top + to.height / 2),
    width: mix(from.width, to.width),
    height: mix(from.height, to.height),
  };
}

/** The light that comes out of the torch, and the page darker around it. It follows the places as the page
 * scrolls. */
function Beam({ places }: Readonly<{ places: readonly Element[] }>) {
  const dark = useRef<SVGSVGElement>(null);
  const beam = useRef<SVGSVGElement>(null);
  // At once, for no frame to be drawn on what is gone.
  useLayoutEffect(() => {
    const [svg, around] = [beam.current!, dark.current!.querySelector('radialGradient')!];
    const [along, cone, lens] = ['linearGradient', 'path', 'circle'].map((part) =>
      svg.querySelector(part)!,
    ) as [Element, Element, Element];
    const began = performance.now();
    let next = 0;
    const draw = () => {
      next = requestAnimationFrame(draw);
      // Without its 3D there is no hand to hold it.
      const picture = document.querySelector('.tb-robot canvas')?.getBoundingClientRect();
      for (const one of [svg, dark.current!]) one.toggleAttribute('data-off', !picture);
      if (!picture) return;
      const { x, y, width, height } = lightAt(
        places,
        reducedMotion() ? 0 : performance.now() - began,
      );
      // For the robot to look there too.
      Object.assign(svg.dataset, { x, y });
      const [across, down] = [width / 2 + 46, height / 2 + 46];
      around.setAttribute('gradientTransform', `translate(${x} ${y}) scale(${across} ${down})`);
      const { tip } = torchTo({ x, y }, picture);
      const far = Math.hypot(x - tip.x, y - tip.y) || 1;
      const [u, v] = [(x - tip.x) / far, (y - tip.y) / far];
      const wide = Math.min(WIDEST, Math.abs(v) * (width / 2) + Math.abs(u) * (height / 2) + 8);
      const narrow = picture.height * 0.028;
      cone.setAttribute(
        'd',
        `M${tip.x - v * narrow} ${tip.y + u * narrow}L${x - v * wide} ${y + u * wide}` +
          `A${wide} ${wide} 0 0 0 ${x + v * wide} ${y - u * wide}L${tip.x + v * narrow} ${tip.y - u * narrow}Z`,
      );
      for (const [name, value] of Object.entries({ x1: tip.x, y1: tip.y, x2: x, y2: y }))
        along.setAttribute(name, String(value));
      lens.setAttribute('transform', `translate(${tip.x} ${tip.y}) scale(${narrow * 3.4})`);
    };
    draw();
    return () => cancelAnimationFrame(next);
  }, [places]);
  const isFront = isInFront(places[0]);
  return (
    <>
      <svg ref={dark} className="tl-dark" data-front={isFront} aria-hidden="true">
        <radialGradient id="tl-around" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1">
          <stop offset="0.62" stopColor="#080a32" stopOpacity="0" />
          <stop offset="1" stopColor="#080a32" stopOpacity="0.5" />
        </radialGradient>
        <rect width="100%" height="100%" fill="url(#tl-around)" />
      </svg>
      <svg ref={beam} className="tl-beam" data-front={isFront} aria-hidden="true">
        <linearGradient id="tl-along" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff0bd" stopOpacity="0.72" />
          <stop offset="0.3" stopColor="#ffe08a" stopOpacity="0.42" />
          <stop offset="1" stopColor="#ffd66b" stopOpacity="0.2" />
        </linearGradient>
        <radialGradient id="tl-lens">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.3" stopColor="#fff3c4" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffd66b" stopOpacity="0" />
        </radialGradient>
        <path fill="url(#tl-along)" />
        <circle r="1" fill="url(#tl-lens)" />
      </svg>
    </>
  );
}

/** The torch, and another light that runs round every place at once. */
export function Pointing({ places }: Readonly<{ places: readonly HTMLElement[] }>) {
  // Its place measures the light. Found by the style itself (`:has`), it would be looked for all over the
  // page at every change of anything in it.
  useLayoutEffect(() => {
    for (const { dataset } of places) dataset.lantern = 'true';
    return () => {
      for (const { dataset } of places) delete dataset.lantern;
    };
  }, [places]);
  return (
    <>
      {places.map((place, index) =>
        createPortal(
          <svg className="tl-light" aria-hidden="true">
            <rect pathLength="100" />
            <rect pathLength="100" />
          </svg>,
          place,
          String(index),
        ),
      )}
      {places.length ? createPortal(<Beam places={places} />, document.body) : null}
    </>
  );
}
