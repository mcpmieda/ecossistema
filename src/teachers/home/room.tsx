import { useLayoutEffect, useRef, useState } from 'react';
import type { SchoolClass } from '../sample-data';
import { subjectPhoto } from '../subjects';
import { squareTo, type Plan, type Point } from './plans';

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
  corners: readonly [Point, Point, Point, Point],
): string {
  const { across, down, from } = squareTo(corners);
  const [ax, ay, ag] = across.map((value) => value / w);
  const [bx, by, bk] = down.map((value) => value / h);
  return `matrix3d(${[ax!, ay!, 0, ag!, bx!, by!, 0, bk!, 0, 0, 1, 0, from[0], from[1], 0, 1]
    .map((value) => Number(value.toFixed(8)))
    .join(',')})`;
}
/** The subject's photo and a few words on the screen of a picture of the room. */
export function RoomScreen({
  view,
  group,
  headline,
  detail,
}: Readonly<{ view: Plan; group: SchoolClass; headline: string; detail: string }>) {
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
