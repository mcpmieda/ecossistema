import { Send } from 'lucide-react';
import { Fragment, useEffect, useMemo, useState } from 'react';
import type { BoxV1, ShownV1 } from '../../../../shared/teachers/shown-v1';
import type { Light } from '../../school-picture';
import type { Known } from '../answers';
import { showsThem } from '../living/steps';
import { refOf } from '../measures';
import { Comes, questionOf } from './box';
import { compose, countsIn, type Composed } from './compose';
import './composed.css';
import type { From } from './pages';
import { widthsOf } from './draws';
import { StageContext, type Stage } from './stage';
import { plainOf } from './truth';
import { Words } from './words';

/** All that is in a box, whatever it is in. */
const withInside = (box: BoxV1): readonly BoxV1[] => [box, ...box.has.flatMap(withInside)];
/** Where what each of the boxes shows came from, said once. */
function sourcesOf({ page, data }: Composed): readonly (readonly string[])[] {
  const said = new Set<string>();
  return page.map((box) => {
    const own = withInside(box)
      .flatMap(({ draw, of }) => (draw ? of : []))
      .flatMap((name) => data.get(name.split('.')[0]!)?.source ?? [])
      .filter((source) => !said.has(source));
    for (const source of own) said.add(source);
    return [...new Set(own)];
  });
}
/** In the largest letters it would take half of a phone, or a word of it would not fit in a line. */
const isLong = (title: string) =>
  title.length > 34 || title.split(' ').some((word) => word.length > 12);
/** Everybody that is counted in it, as they are written: "{6D:30}". */
const peopleIn = ({ data }: Composed): readonly string[] => {
  const all = [...data.values()].flatMap(({ sets }) =>
    sets.flatMap(({ who, rows }) => [who, ...rows.map((row) => row.who)]),
  );
  return [...new Set(all.flatMap((one) => (one ? refOf(one.group, one.student) : [])))];
};
/** A page that Claude drew for an answer (BN-DEC-228), on the wall of the portal and in the colour of the moment. */
export function ComposedPage({
  shown,
  from,
  known,
  light,
  isGrowing = false,
  onOpen,
  onAsk,
}: Readonly<{
  shown: ShownV1;
  from: From;
  known: Known;
  light: Light;
  /** Claude is still writing it. */
  isGrowing?: boolean;
  onOpen: Stage['onOpen'];
  /** What the teacher answered, as if it had been said. */
  onAsk: (text: string) => void;
}>) {
  const composed = useMemo(
    () => compose(shown, from, known),
    [shown, from, known.grades, known.termOf, known.finals],
  );
  // "O 30", said here, is first of whoever is on it.
  useEffect(() => showsThem(peopleIn(composed), []), [composed]);
  const [answers, setAnswers] = useState<Stage['answers']>(new Map());
  const [sent, setSent] = useState<Stage['sent']>(new Set());
  const { title, page, says, data } = composed;
  const asked = ({ ways, title: its, text }: BoxV1) => ways.length > 0 && Boolean(its || text);
  const all = page.flatMap(withInside).filter(asked);
  const open = all.filter((box) => !sent.has(questionOf(box, { says })));
  const isOne = open.length === 1 && !open[0]!.many;
  const send = (chosen: Stage['answers']) => {
    const told = open.flatMap((box) => {
      const ways = chosen.get(box.id) ?? [];
      const answer = ways.join('; ');
      if (isOne || !ways.length) return ways;
      return `${questionOf(box, { says })} ${answer}`;
    });
    setSent(new Set([...sent, ...open.map((box) => questionOf(box, { says }))]));
    onAsk(told.join('\n'));
  };
  const onChoose: Stage['onChoose'] = (box, way) => {
    // With nothing asked, it is what the teacher wants next.
    if (!asked(box)) {
      setSent(new Set([...sent, way]));
      return onAsk(way);
    }
    const own = answers.get(box.id) ?? [];
    const others = own.filter((one) => one !== way);
    const isOut = box.many && others.length < own.length;
    const chosen = box.many ? [...others, ...(isOut ? [] : [way])] : [way];
    const next = new Map(answers).set(box.id, chosen);
    setAnswers(next);
    if (isOne) send(next);
  };
  const stage: Stage = {
    data,
    says,
    light,
    isGrowing,
    counts: countsIn(data),
    onOpen,
    answers,
    sent,
    onChoose,
  };
  const isAnswered = open.some(({ id }) => answers.get(id)?.length);
  const widths = widthsOf(page, isGrowing);
  const sources = sourcesOf(composed);
  const lastAsk = open.length
    ? page.findIndex((box) => withInside(box).includes(open.at(-1)!))
    : -1;
  const isFirst = shown.begins !== 'title' && page.length > 0;
  const heading = (
    <h2
      className={shown.begins === 'none' ? 'sr-only' : 'cp-head'}
      data-long={isLong(plainOf(title))}
    >
      <Words said={title} />
    </h2>
  );
  return (
    <StageContext value={stage}>
      <section
        className="th-page cp"
        aria-label={plainOf(title)}
        aria-busy={isGrowing}
        data-tone={shown.tone}
        data-light={light}
        data-open={shown.begins}
      >
        <div className="cp-page">
          {isFirst ? null : heading}
          {page.map((box, at) => (
            <Fragment key={box.id}>
              <Comes box={{ ...box, wide: widths[at]! }} at={at}>
                {at === lastAsk && !isOne ? (
                  <button
                    type="button"
                    className="cp-send"
                    disabled={!isAnswered}
                    onClick={() => send(answers)}
                  >
                    Responder
                    <Send size={17} aria-hidden="true" />
                  </button>
                ) : null}
                {sources[at]!.length ? (
                  <p className="cp-source">{sources[at]!.join(' · ')}</p>
                ) : null}
              </Comes>
              {at === 0 && isFirst ? heading : null}
            </Fragment>
          ))}
          {isGrowing ? <i className="cp-grows" aria-hidden="true" /> : null}
        </div>
      </section>
    </StageContext>
  );
}
