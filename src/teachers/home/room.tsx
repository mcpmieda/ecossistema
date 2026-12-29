import { useLayoutEffect, useRef, useState } from 'react';
import type { SchoolClass } from '../sample-data';
import { subjectPhoto } from '../subjects';
import type { Point, View } from './seats';

/** The screen's content is laid out this wide and then fitted to its corners in the picture. */
export const SCREEN_WIDTH = 1000;

/** The stage a picture of the room stands on, and how much its screen's content shrinks there. */
export function useStage(first: number) {
  const stage = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(first);
  useLayoutEffect(() => {
    const element = stage.current;
    if (!element) return;
    const measure = () => element.clientWidth && setScale(element.clientWidth / SCREEN_WIDTH);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(element);
    return () => watch.disconnect();
  }, []);
  return { stage, scale };
}

/** The projection that takes a w by h rectangle to four corners: the photo on the room's screen. */
export function projection(
  w: number,
  h: number,
  [a, b, c, d]: readonly [Point, Point, Point, Point],
): string {
  const [dx1, dy1] = [b[0] - c[0], b[1] - c[1]];
  const [dx2, dy2] = [d[0] - c[0], d[1] - c[1]];
  const [dx3, dy3] = [a[0] - b[0] + c[0] - d[0], a[1] - b[1] + c[1] - d[1]];
  const area = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / area;
  const k = (dx1 * dy3 - dx3 * dy1) / area;
  const across = [b[0] - a[0] + g * b[0], b[1] - a[1] + g * b[1], 0, g].map((v) => v / w);
  const down = [d[0] - a[0] + k * d[0], d[1] - a[1] + k * d[1], 0, k].map((v) => v / h);
  return `matrix3d(${[...across, ...down, 0, 0, 1, 0, a[0], a[1], 0, 1]
    .map((value) => Number(value.toFixed(8)))
    .join(',')})`;
}
/** The subject's photo and a few words on the screen of a picture of the room. */
export function RoomScreen({
  view,
  group,
  headline,
  detail,
}: Readonly<{ view: View; group: SchoolClass; headline: string; detail: string }>) {
  const height = Math.round(SCREEN_WIDTH * view.screenRatio);
  /** The picture's own %, in px of the frame the screen is laid out in. */
  const inFrame = ([x, y]: Point): Point => [x * 10, (y * 10 * view.height) / view.width];
  const [a, b, c, d] = view.screen;
  const corners = [inFrame(a), inFrame(b), inFrame(c), inFrame(d)] as const;
  return (
    <div className="tr-frame" aria-hidden="true">
      <div
        className="tr-screen"
        style={{
          width: SCREEN_WIDTH,
          height,
          transform: projection(SCREEN_WIDTH, height, corners),
        }}
      >
        <img key={group.id} src={subjectPhoto(group.subject)} alt="" />
        <p key={`${headline}${detail}`} data-big={headline.length < 6}>
          <strong>{headline}</strong>
          {detail}
        </p>
      </div>
    </div>
  );
}
