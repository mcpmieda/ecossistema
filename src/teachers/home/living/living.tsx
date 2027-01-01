import { useState, type CSSProperties } from 'react';
import type { Light } from '../../school-picture';
import { SchoolPicture } from '../../school-picture';
import { Face } from '../../ui';
import { many, percentOf } from '../measures';
import { nameWords } from '../../school';
import type { Block, Drawn, Figure, Person } from './drawn';
import './living.css';

/** More than these in the answer and each one is a photo with what they have under it, a few of each class. */
const IN_CARDS = 24;
const OF_EACH = 8;
/** Who stands before the number, from the middle to the sides. */
const IN_FRONT = 5;
const ORDER = [3, 2, 4, 1, 5];
/** The stage is the one of the page of the day, with its sky and its hour: of whoever needs help, of what goes
 * well and of anything else. */
const LOOKS = { low: 'ajuda', high: 'aula', plain: 'escola' } as const;
/** How wide each giant letter is, in ems of its own size. */
const LETTER_EMS = 0.65;
const shortName = (name: string) => {
  const [first, ...next] = nameWords(name);
  return [first, next[0]].filter(Boolean).join(' ');
};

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
  if (figure.kind === 'step') {
    const [from, to] = [figure.from, figure.to].map((share) => 27 - (share / 100) * 24);
    return (
      <svg className="la-step" viewBox="0 0 120 30" aria-hidden="true">
        <path d={`M4 ${from}C50 ${from} 66 ${to} 112 ${to}`} />
        <circle cx="114" cy={to} r="4" />
      </svg>
    );
  }
  return null;
}
/** A student with what was asked; touched, also with the rest. */
function Card({ one, at, place }: Readonly<{ one: Person; at: number; place: number | null }>) {
  const [isOpen, setOpen] = useState(false);
  return (
    <li
      className="la-card"
      data-who={one.id}
      data-level={one.level}
      data-open={isOpen}
      style={{ '--at': Math.min(at, 12) } as CSSProperties}
    >
      <button type="button" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)}>
        <Face student={one.student} isEager />
        <span className="la-said">
          <span className="la-name">
            {place ? `${place}º ` : ''}
            {shortName(one.student.name)}
            {place ? <small>{one.label}</small> : null}
          </span>
          {one.lines.map(({ subject, before, value, after }) => (
            <span key={subject} className="la-value">
              {one.lines.length > 1 ? <small>{subject}</small> : null}
              {before ? <small>{before}</small> : null}
              <b>{value}</b>
              {after ? <small>{after}</small> : null}
            </span>
          ))}
        </span>
      </button>
      {isOpen ? (
        <div className="la-more">
          <p>{one.student.name}</p>
          {one.lines.map(({ subject, figure }) => (
            <Drawing key={subject} figure={figure} />
          ))}
          {one.notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
      ) : null}
    </li>
  );
}
function Part({
  block: { label, people, text, figure, level },
  from,
  isRanked,
  isDense,
}: Readonly<{ block: Block; from: number; isRanked: boolean; isDense: boolean }>) {
  const [isWhole, setWhole] = useState(false);
  const shown = isDense && !isWhole ? people.slice(0, OF_EACH) : people;
  return (
    <section
      className="la-block"
      data-class={label || undefined}
      data-dense={isDense}
      data-alone={people.length === 1}
    >
      {label ? (
        <h3 data-level={level}>
          {label}
          {text ? (
            <b>{text}</b>
          ) : (
            <small>{people.length === 1 ? '1 aluno' : `${people.length} alunos`}</small>
          )}
          {figure ? <Drawing figure={figure} /> : null}
        </h3>
      ) : null}
      <ul>
        {shown.map((one, at) => (
          <Card key={one.id} one={one} at={from + at} place={isRanked ? at + 1 : null} />
        ))}
      </ul>
      {shown.length < people.length ? (
        <button type="button" className="la-all" onClick={() => setWhole(true)}>
          Mais {people.length - shown.length}
        </button>
      ) : null}
    </section>
  );
}

/** Who it is about, as in a photo of the class, before the number. */
function Group({ people }: Readonly<{ people: readonly Person[] }>) {
  return (
    <span className="th-object la-group" data-many={Math.min(people.length, IN_FRONT)}>
      {people.slice(0, IN_FRONT).map(({ id, student }, at) => (
        <span key={id} style={{ order: ORDER[at], '--at': at } as CSSProperties}>
          <Face student={student} size="lg" isEager />
        </span>
      ))}
    </span>
  );
}
function Scene({
  answer,
  light,
  isGone,
  onGone,
}: Readonly<{ answer: Drawn; light: Light; isGone: boolean; onGone: () => void }>) {
  const { title, big, fits, all, clusters, blocks, isRanked, tone } = answer;
  const isOfClasses = blocks.some(({ text }) => text);
  const people = blocks.flatMap((block) => block.people);
  return (
    <div
      className="th-scene"
      data-scene={isOfClasses ? 'escola' : LOOKS[tone]}
      data-state={isGone ? 'out' : 'in'}
      inert={isGone}
      onAnimationEnd={({ currentTarget, target }) => isGone && target === currentTarget && onGone()}
    >
      <div className="th-set" style={{ '--ems': big.length * LETTER_EMS } as CSSProperties}>
        <b className="th-big" aria-hidden="true">
          {big}
        </b>
        {isOfClasses ? (
          <SchoolPicture light={light} className="th-object th-school" />
        ) : (
          <Group people={people} />
        )}
      </div>
      <div className="th-info">
        <h2>{isOfClasses || isRanked ? title : `${many(fits, 'aluno')} ${title}`}</h2>
        <p>
          {fits && !isOfClasses && !isRanked
            ? `${percentOf(fits, all)} dos seus ${all} alunos`
            : `${all} alunos, ${clusters.length} turmas`}
        </p>
      </div>
    </div>
  );
}

/** Each one in their class. Of the answer before this one, they go as the others come. */
function Cards({ answer, isGone }: Readonly<{ answer: Drawn; isGone: boolean }>) {
  const { fits, blocks, isRanked } = answer;
  let from = 0;
  return (
    <div className="la-blocks" data-state={isGone ? 'out' : 'in'} inert={isGone}>
      {blocks.map((block) => {
        const first = from;
        from += Math.min(block.people.length, OF_EACH);
        return (
          <Part
            key={block.label}
            block={block}
            from={first}
            isRanked={isRanked}
            isDense={fits > IN_CARDS}
          />
        );
      })}
    </div>
  );
}

/** An answer with no page of its own: who it is about on the stage of the page of the day, and under it each one in
 * their class. Another answer may take its place at any moment. */
export function Living({ answer, light }: Readonly<{ answer: Drawn; light: Light }>) {
  /** The answer before this one, while it leaves. */
  const [{ shown, gone }, setShown] = useState<{ shown: Drawn; gone: Drawn | null }>({
    shown: answer,
    gone: null,
  });
  if (shown !== answer) setShown({ shown: answer, gone: shown });
  const both = gone && gone.title !== answer.title ? [gone, answer] : [answer];
  return (
    <section className="th-page la" aria-label={answer.title}>
      <div className="th-stage" data-light={light}>
        {both.map((one) => (
          <Scene
            key={one.title}
            answer={one}
            light={light}
            isGone={one !== answer}
            onGone={() => setShown({ shown, gone: null })}
          />
        ))}
      </div>
      <div className="la-under">
        {both.map((one) => (
          <Cards key={one.title} answer={one} isGone={one !== answer} />
        ))}
      </div>
    </section>
  );
}
