import './reading-trace-v1.css';
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

type TracePhaseV1 = 'idle' | 'start' | 'run' | 'close' | 'fade';
/** How much of the border is drawn in each moment: as far as what has arrived (the share of the
 * classes read), creeping on towards the end when there is no share to tell. */
function traceDrawnV1(phase: TracePhaseV1, share: number | null) {
  if (phase === 'idle' || phase === 'start') return 0;
  if (phase === 'run') return share === null ? 0.9 : 0.06 + 0.86 * share;
  return 1;
}
const TRACE_EASE_V1: Record<TracePhaseV1, string> = {
  idle: 'none',
  start: 'none',
  run: 'stroke-dashoffset 600ms ease-out',
  close: 'stroke-dashoffset 400ms ease-in-out',
  fade: 'opacity 350ms ease',
};
/** Readings this close to each other are one for the eye: the line does not close and begin again. */
const GRACE_MS_V1 = 150;
/** The card's own measure, and its corner, for the line to follow its border (also the QR's
 * running line, in the Conselho's full screen). */
export function useTraceBoxV1(svg: RefObject<SVGSVGElement | null>) {
  const [box, setBox] = useState({ width: 0, height: 0, radius: 0 });
  useLayoutEffect(() => {
    const node = svg.current;
    const card = node?.parentElement;
    if (!node || !card) return;
    const measure = () => {
      const style = getComputedStyle(card);
      const radius =
        Number.parseFloat(style.borderTopLeftRadius) - Number.parseFloat(style.borderTopWidth);
      setBox({ width: node.clientWidth, height: node.clientHeight, radius: Math.max(radius, 0) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [svg]);
  return box;
}
/** Data on its way: a line drawing the card's border from its top left corner round, as far as
 * what has arrived (`share`, from 0 to 1; null creeps on); once all of it is in, the line closes
 * and fades. It lies on the card's edge and moves nothing. The card is its parent: positioned,
 * with its corner (border-radius) (Boletim e ficha, the year's summary, and the trimester the
 * Desempenho's panel opens on). */
export function ReadingTraceV1({
  active,
  share,
}: Readonly<{ active: boolean; share: number | null }>) {
  const svg = useRef<SVGSVGElement>(null);
  const { width, height, radius } = useTraceBoxV1(svg);
  const [phase, setPhase] = useState<TracePhaseV1>('idle');
  const was = useRef(false);
  useEffect(() => {
    const before = was.current;
    was.current = active;
    if (active) {
      // Drawn from nothing: the line is laid at its start, and goes on from the next frame. One still
      // on its way (another reading right after the last) only goes on.
      setPhase((phase) => (phase === 'run' ? phase : 'start'));
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setPhase('run'));
      });
      return () => cancelAnimationFrame(frame);
    }
    if (!before) return;
    const close = window.setTimeout(() => setPhase('close'), GRACE_MS_V1);
    const fade = window.setTimeout(() => setPhase('fade'), GRACE_MS_V1 + 450);
    const idle = window.setTimeout(() => setPhase('idle'), GRACE_MS_V1 + 850);
    return () => {
      window.clearTimeout(close);
      window.clearTimeout(fade);
      window.clearTimeout(idle);
    };
  }, [active]);
  // The line is drawn inside the card's frame, along it: half its width in from the edge.
  const inset = 1;
  const w = Math.max(width - 2 * inset, 0);
  const h = Math.max(height - 2 * inset, 0);
  const r = Math.min(Math.max(radius - inset, 0), w / 2, h / 2);
  const length = 2 * (w + h) - 8 * r + 2 * Math.PI * r;
  const drawn = traceDrawnV1(phase, share);
  // With no share to tell, the line creeps on slowly; with one, it follows each class read.
  const ease =
    phase === 'run' && share === null
      ? 'stroke-dashoffset 3s cubic-bezier(0.2, 0.6, 0.3, 1)'
      : TRACE_EASE_V1[phase];
  return (
    <svg ref={svg} className="reading-trace" aria-hidden="true" data-phase={phase}>
      {width > 0 ? (
        <rect
          x={inset}
          y={inset}
          width={w}
          height={h}
          rx={r}
          style={{
            strokeDasharray: `${length} ${length}`,
            strokeDashoffset: length * (1 - drawn),
            transition: ease,
          }}
        />
      ) : null}
    </svg>
  );
}
