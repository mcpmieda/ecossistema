import type { LeversV1 } from '../../../../../shared/teachers/board-v1';
import { made } from './drawing';
import type { Grab, Setting, Slide } from './hand';
import { readOf, type LeverV1 } from './levers';

/*
 * What is ours over the drawing: the levers it left room for, the sign of an answer, and what a screen reader says of
 * each.
 */

const BAR = { height: 12, y: -6, rx: 6, fill: 'currentColor' };
function slideOf({ lever, at: [x, y], width, color }: Slide): SVGElement {
  const knob = { id: `tela-${lever}`, r: 32, fill: 'currentColor' };
  const label = { y: -52, 'font-size': 36, 'font-weight': 700, style: 'fill:currentColor' };
  return made(
    'g',
    { class: 'tela-corre', transform: `translate(${x} ${y})`, color: color || '#1d2433' },
    made('rect', { ...BAR, width, opacity: 0.3 }),
    made('rect', { ...BAR, class: 'tela-cheia' }),
    made('circle', { ...knob, style: 'stroke:#fff;stroke-width:8' }),
    made('text', label),
  );
}

/** Right or wrong, said by a sign and not only by its colour. */
function signOf(answer: SVGGraphicsElement, isRight: boolean): SVGElement {
  const { x, y, width, height } = answer.getBBox();
  const color = isRight ? '#0f7a4d' : '#b0232a';
  const ring = { x: x - 8, y: y - 8, width: width + 16, height: height + 16, rx: 18 };
  const sign = {
    d: isRight ? 'M-15 1 L-4 12 L16 -11' : 'M-12 -12 L12 12 M12 -12 L-12 12',
    fill: 'none',
    stroke: '#fff',
    'stroke-width': 7,
    'stroke-linecap': 'round',
  };
  return made(
    'g',
    { class: 'tela-sinal', 'pointer-events': 'none' },
    made('rect', { ...ring, fill: 'none', stroke: color, 'stroke-width': 8 }),
    made(
      'g',
      { transform: `translate(${x + width} ${y})` },
      made('circle', { r: 34, fill: color }),
      made('path', sign),
    ),
  );
}

export function layOver(svg: SVGSVGElement, setting: Setting, withSlides: boolean) {
  const levers = new Map(setting.levers.map((lever): [string, LeverV1] => [lever.id, lever]));
  const slides = withSlides ? setting.slides.map((slide) => ({ slide, on: slideOf(slide) })) : [];
  svg.append(...slides.map(({ on }) => on));
  for (const { on, lever: id, by } of setting.grabs) {
    const { name, from, to } = levers.get(id)!;
    const said =
      by === 'tap'
        ? { role: 'button' }
        : {
            role: 'slider',
            'aria-label': name,
            'aria-valuemin': Math.min(from, to),
            'aria-valuemax': Math.max(from, to),
          };
    const piece = svg.querySelector(on);
    piece?.classList.add(by === 'tap' ? 'tela-toca' : 'tela-pega');
    for (const [attribute, value] of Object.entries({ tabindex: 0, ...said }))
      piece?.setAttribute(attribute, `${value}`);
  }

  const slideTo = (at: LeversV1) => {
    for (const { slide, on } of slides) {
      const lever = levers.get(slide.lever)!;
      const value = at[lever.id]!;
      const far = (slide.width * (value - lever.from)) / (lever.to - lever.from);
      on.querySelector('circle')!.setAttribute('transform', `translate(${far} 0)`);
      on.querySelector('.tela-cheia')!.setAttribute('width', `${far}`);
      on.querySelector('text')!.textContent = `${lever.name}: ${readOf(lever, value)}`;
    }
  };
  const sayOf = (grab: Grab, at: LeversV1) => {
    const piece = svg.querySelector<SVGGraphicsElement>(grab.on);
    const value = at[grab.lever]!;
    if (grab.by !== 'tap') {
      piece?.setAttribute('aria-valuenow', `${value}`);
      piece?.setAttribute('aria-valuetext', readOf(levers.get(grab.lever)!, value));
    } else if (grab.isRight !== undefined && grab.value === value)
      piece?.after(signOf(piece, grab.isRight));
  };
  return (at: LeversV1) => {
    slideTo(at);
    svg.querySelectorAll('.tela-sinal').forEach((sign) => sign.remove());
    for (const grab of setting.grabs) sayOf(grab, at);
  };
}
