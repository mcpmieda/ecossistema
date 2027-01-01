import { useState, type CSSProperties } from 'react';
import { nameWords } from '../../school';
import { SchoolPicture, type Light } from '../../school-picture';
import { Face } from '../../ui';
import { many, percentOf } from '../measures';
import type { Block, Drawn, Figure, Person } from './drawn';
import { Portraits, type Act } from './living';

/** More than these in the answer and each one is a photo with what they have under it, a few of each class. */
const IN_CARDS = 24;
const OF_EACH = 8;
/** Of whoever needs help, of what goes well and of anything else. */
const LOOKS = { low: 'ajuda', high: 'aula', plain: 'escola' } as const;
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

/** Many students, or the classes side by side: who they are on the stage and, under it, each one in their class. */
export function actOfMany(answer: Drawn, light: Light): Act {
  const { title, big, fits, all, clusters, blocks, isRanked, tone } = answer;
  const isOfClasses = blocks.some(({ text }) => text);
  const isList = !isOfClasses && !isRanked;
  let from = 0;
  const firsts = blocks.map(({ people }) => {
    const first = from;
    from += Math.min(people.length, OF_EACH);
    return first;
  });
  return {
    id: title,
    look: isOfClasses ? 'escola' : LOOKS[tone],
    big,
    picture: isOfClasses ? (
      <SchoolPicture light={light} className="th-object th-school" />
    ) : (
      <Portraits students={blocks.flatMap(({ people }) => people.map(({ student }) => student))} />
    ),
    title: isList ? `${fits ? many(fits, 'aluno') : 'Ninguém'} ${title}` : title,
    line:
      isList && fits
        ? `${percentOf(fits, all)} dos seus ${all} alunos`
        : `${all} alunos, ${clusters.length} turmas`,
    under: blocks.map((block, at) => (
      <Part
        key={block.label}
        block={block}
        from={firsts[at]!}
        isRanked={isRanked}
        isDense={fits > IN_CARDS}
      />
    )),
  };
}
