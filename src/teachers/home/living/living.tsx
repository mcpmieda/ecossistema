import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { reducedMotion } from '../device';
import { Face } from '../../ui';
import { many, percentOf } from '../measures';
import type { Block, Drawn, Figure, Person } from './drawn';
import { Field, type Spots } from './field';
import './living.css';

/** From the dots being in place to the first face leaving, how long one goes, and the last one's wait. With another
 * answer already there, the dots only change their light. */
const LEAVES_MS = 420;
const LEAVES_NEXT_MS = 160;
const GOES_MS = 620;
const WAITS_MS = 700;
/** More than these in the answer and each one is only a face with what they have, side by side. */
const IN_LINES = 24;

function Drawing({ figure }: Readonly<{ figure: Figure }>) {
  if (figure.kind === 'way')
    return (
      <span
        className="la-way"
        style={{ '--share': figure.share, '--least': figure.least } as CSSProperties}
      >
        <i />
      </span>
    );
  if (figure.kind === 'ones')
    return (
      <span className="la-ones">
        {Array.from({ length: Math.min(figure.value, 20) }, (_, at) => (
          <i key={at} />
        ))}
      </span>
    );
  if (figure.kind === 'step') {
    const [from, to] = [figure.from, figure.to].map((share) => 27 - (share / 100) * 24);
    return (
      <svg
        className="la-step"
        viewBox="0 0 120 30"
        data-up={figure.to >= figure.from}
        aria-hidden="true"
      >
        <path d={`M4 ${from}C50 ${from} 66 ${to} 112 ${to}`} pathLength="1" />
        <circle cx="4" cy={from} r="3" />
        <circle cx="114" cy={to} r="4" />
      </svg>
    );
  }
  return null;
}
function Somebody({ one, at, isRanked }: Readonly<{ one: Person; at: number; isRanked: boolean }>) {
  return (
    <li className="la-person" data-who={one.id} data-level={one.level}>
      {isRanked ? <b className="la-place">{at + 1}</b> : null}
      <Face student={one.student} />
      <div>
        <strong>{one.student.name}</strong>
        {isRanked ? <em>{one.label}</em> : null}
        {one.lines.map(({ subject, text, figure }) => (
          <p key={subject}>
            <span>
              {one.lines.length > 1 ? `${subject}, ` : ''}
              <b>{text}</b>
            </span>
            <Drawing figure={figure} />
          </p>
        ))}
        {one.notes.length ? <small>{one.notes.join(' e ')}</small> : null}
      </div>
    </li>
  );
}
function Part({
  block,
  isRanked,
  isDense,
}: Readonly<{ block: Block; isRanked: boolean; isDense: boolean }>) {
  const { label, people, text, figure, level } = block;
  return (
    <section
      className="la-block"
      data-class={label || undefined}
      data-ranked={isRanked}
      data-dense={isDense}
    >
      {label ? (
        <h2 data-level={level}>
          {label}
          {text ? <span>{text}</span> : null}
          {figure ? <Drawing figure={figure} /> : null}
        </h2>
      ) : null}
      <ul>
        {people.map((one, at) => (
          <Somebody key={one.id} one={one} at={at} isRanked={isRanked} />
        ))}
      </ul>
    </section>
  );
}

function Blocks({ answer, onGone }: Readonly<{ answer: Drawn; onGone?: () => void }>) {
  const { blocks, isRanked, fits } = answer;
  return (
    <div className="la-blocks" inert={onGone !== undefined} onAnimationEnd={onGone}>
      {blocks.map((block) => (
        <Part key={block.label} block={block} isRanked={isRanked} isDense={fits > IN_LINES} />
      ))}
    </div>
  );
}

/** An answer with no page of its own, drawn from its numbers. Another one may take its place at any moment: the
 * dots go on from where they are, and who is in both stays. */
export function Living({ answer }: Readonly<{ answer: Drawn }>) {
  const { title, fits, all, clusters, blocks, isRanked, tone } = answer;
  /** The answer before this one, while it goes away. */
  const [{ shown, gone }, setShown] = useState<{ shown: Drawn; gone: Drawn | null }>({
    shown: answer,
    gone: null,
  });
  if (shown !== answer) setShown({ shown: answer, gone: shown });
  const own = useRef<HTMLElement>(null);
  const spots = useRef<Spots>(null);
  const here = useRef(new Set<string>());
  useLayoutEffect(() => {
    const places = [
      ...own.current!.querySelectorAll<HTMLElement>('.la-blocks:not([inert]) [data-who]'),
    ];
    const before = here.current;
    here.current = new Set(places.map(({ dataset }) => dataset.who!));
    if (reducedMotion()) return;
    const left = new Map<string, number>();
    const coming = places.filter(({ dataset }) => !before.has(dataset.who!));
    const leaves = before.size ? LEAVES_NEXT_MS : LEAVES_MS;
    const each = Math.min(70, WAITS_MS / Math.max(1, coming.length));
    const runs = coming.flatMap((place, index) => {
      const face = place.querySelector<HTMLElement>('.tp-face')!;
      const label = place.dataset.who!.split(' ')[0]!;
      const at = left.get(label) ?? 0;
      left.set(label, at + 1);
      const delay = leaves + index * each;
      place.style.setProperty('--wait', `${delay + GOES_MS * 0.7}ms`);
      const box = face.getBoundingClientRect();
      if (box.top > innerHeight) return [];
      const dot = spots.current!.of(label, at);
      const [x, y] = [dot.x - box.left - box.width / 2, dot.y - box.top - box.height / 2];
      const small = dot.size / box.width;
      return face.animate(
        [
          { transform: `translate(${x}px, ${y}px) scale(${small})`, opacity: 0 },
          { opacity: 1, offset: 0.12 },
          { transform: `translate(${x * 0.35}px, ${y * 0.5}px) scale(0.62)`, offset: 0.45 },
          { transform: 'none' },
        ],
        { duration: GOES_MS, delay, easing: 'cubic-bezier(0.3, 0.9, 0.35, 1)', fill: 'backwards' },
      );
    });
    return () => runs.forEach((run) => run.cancel());
  }, [answer]);
  const isList = !isRanked && !blocks.some(({ text }) => text);
  const count = fits ? many(fits, 'aluno') : 'Ninguém';
  return (
    <section ref={own} className="la" data-tone={tone} aria-label={title}>
      <header key={title}>
        <h1>{isList ? `${count} ${title}` : title}</h1>
        <p>
          {isList && fits ? `${percentOf(fits, all)} dos ${all}, ` : `${all} alunos, `}
          {clusters.length === 1 ? `no ${clusters[0]!.label}` : `em ${clusters.length} turmas`}
        </p>
      </header>
      <Field clusters={clusters} tone={tone} spots={spots} />
      <div className="la-stage">
        {gone ? (
          <Blocks key={gone.title} answer={gone} onGone={() => setShown({ shown, gone: null })} />
        ) : null}
        <Blocks key={title} answer={answer} />
      </div>
    </section>
  );
}
