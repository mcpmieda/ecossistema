import { useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from 'react';
import { reducedMotion } from '../device';
import type { Cluster, Drawn } from './drawn';

/** Where a student's dot is, on the screen. */
export type Spots = { of: (label: string, at: number) => { x: number; y: number; size: number } };

/** From one arrangement to the next, and between a class and the one beside it. */
const MOVES_MS = 560;
const NEXT_MS = 22;
/** Between two classes, in px. */
const GAP = 10;

type Dot = { x: number; y: number; r: number; lit: number };
/** Every student is a dot, piled up by class: whoever answers fills the pile from its foot. */
function arrange(clusters: readonly Cluster[], width: number, height: number): Map<string, Dot> {
  const wide = (width - GAP * (clusters.length - 1)) / clusters.length;
  const most = Math.max(...clusters.map(({ all }) => all));
  let across = 1;
  // As large as they fit, in whole lines.
  while ((wide / across) * Math.ceil(most / across) > height) across += 1;
  const pitch = Math.min(wide / across, 13);
  const dots = new Map<string, Dot>();
  clusters.forEach(({ label, all, fits }, cluster) => {
    const left = cluster * (wide + GAP) + (wide - pitch * across) / 2;
    for (let at = 0; at < all; at += 1)
      dots.set(`${label} ${at}`, {
        x: left + ((at % across) + 0.5) * pitch,
        y: height - (Math.floor(at / across) + 0.5) * pitch,
        r: pitch * 0.38,
        lit: at < fits ? 1 : 0,
      });
  });
  return dots;
}
const eased = (share: number) => 1 - (1 - share) ** 3;

/** Everybody that was looked at, in one picture. Another answer moves the same dots, from wherever they are. */
export function Field({
  clusters,
  tone,
  spots,
}: Readonly<{ clusters: readonly Cluster[]; tone: Drawn['tone']; spots: Ref<Spots> }>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const now = useRef(new Map<string, Dot>());
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const own = canvas.current!;
    const measure = () => setWidth(own.clientWidth);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(own);
    return () => watch.disconnect();
  }, []);
  useImperativeHandle(spots, () => ({
    of: (label, at) => {
      const { left, top, width: wide, height } = canvas.current!.getBoundingClientRect();
      const dot = arrange(clusters, wide, height).get(`${label} ${at}`);
      return dot
        ? { x: left + dot.x, y: top + dot.y, size: dot.r * 2 }
        : { x: left, y: top, size: 0 };
    },
  }));
  useLayoutEffect(() => {
    const own = canvas.current!;
    const height = own.clientHeight;
    if (!width) return;
    const sharp = Math.min(2, devicePixelRatio);
    Object.assign(own, { width: width * sharp, height: height * sharp });
    const pen = own.getContext('2d')!;
    const style = getComputedStyle(own);
    const [others, lit] = [style.color, style.getPropertyValue('--lit')];
    const next = arrange(clusters, width, height);
    const from = now.current;
    const order = new Map(clusters.map(({ label }, at) => [label, at]));
    const began = performance.now();
    const still = reducedMotion();
    const lasts = MOVES_MS + NEXT_MS * clusters.length;
    let frame = 0;
    const draw = () => {
      const passed = still ? lasts : performance.now() - began;
      const shown = new Map<string, Dot>();
      pen.setTransform(sharp, 0, 0, sharp, 0, 0);
      pen.clearRect(0, 0, width, height);
      for (const [name, to] of next) {
        const wait = order.get(name.split(' ')[0]!)! * NEXT_MS;
        const share = eased(Math.min(1, Math.max(0, (passed - wait) / MOVES_MS)));
        const old = from.get(name) ?? { ...to, y: to.y - 10, r: 0, lit: 0 };
        const mix = (key: keyof Dot) => old[key] + (to[key] - old[key]) * share;
        const dot = { x: mix('x'), y: mix('y'), r: mix('r'), lit: mix('lit') };
        shown.set(name, dot);
        for (const [paint, alpha] of [
          [others, 0.3 * (1 - dot.lit)],
          [lit, dot.lit],
        ] as const) {
          if (alpha < 0.01) continue;
          pen.globalAlpha = alpha;
          pen.fillStyle = paint;
          pen.beginPath();
          pen.arc(dot.x, dot.y, dot.r * (1 + 0.14 * dot.lit), 0, Math.PI * 2);
          pen.fill();
        }
      }
      now.current = shown;
      if (passed < lasts) frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [clusters, tone, width]);
  return (
    <div className="la-field" data-tone={tone}>
      <canvas ref={canvas} aria-hidden="true" />
      <ul style={{ gap: GAP }}>
        {clusters.map(({ label, fits }) => (
          <li key={label} data-fits={fits > 0}>
            {label}
            {fits ? <b>{fits}</b> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
