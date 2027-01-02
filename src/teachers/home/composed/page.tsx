import { Send } from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';
import type { BoxV1, ShownV1 } from '../../../../shared/teachers/shown-v1';
import type { Light } from '../../school-picture';
import type { Known } from '../answers';
import { Comes } from './box';
import { compose, countsIn, type Composed, type From } from './compose';
import './composed.css';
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
/** A page that Claude drew for an answer (BN-DEC-227), on the wall of the portal and in the colour of the moment. */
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
  const [answers, setAnswers] = useState<Stage['answers']>(new Map());
  const [isSent, setSent] = useState(false);
  const { title, page, says, data } = composed;
  const isAsk = ({ ways, title, text }: BoxV1) => ways.length > 0 && Boolean(title || text);
  const questions = page.flatMap(withInside).filter(isAsk);
  const isOne = questions.length === 1 && !questions[0]!.many;
  const send = (all: Stage['answers']) => {
    setSent(true);
    const each = [...all].map(([question, ways]) =>
      isOne || !question ? ways.join('; ') : `${question} ${ways.join('; ')}`,
    );
    onAsk(each.join('\n'));
  };
  const stage: Stage = {
    data,
    says,
    light,
    isGrowing,
    counts: countsIn(data),
    onOpen,
    answers,
    isSent,
    onChoose: (question, way, many) => {
      // With nothing asked, it is what the teacher wants next.
      if (!question) return send(new Map([[question, [way]]]));
      const own = answers.get(question) ?? [];
      const others = own.filter((one) => one !== way);
      const isOut = many && others.length < own.length;
      const next = many ? [...others, ...(isOut ? [] : [way])] : [way];
      const all = new Map(answers).set(question, next);
      if (!next.length) all.delete(question);
      setAnswers(all);
      if (isOne) send(all);
    },
  };
  const widths = widthsOf(page, isGrowing);
  const sources = sourcesOf(composed);
  const lastAsk = page.findIndex((box) => withInside(box).includes(questions.at(-1)!));
  const isFirst = shown.open !== 'title' && page.length > 0;
  const heading = (
    <h2
      className={shown.open === 'none' ? 'sr-only' : 'cp-head'}
      data-long={plainOf(title).length > 34}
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
        data-open={shown.open}
      >
        <div className="cp-page">
          {isFirst ? null : heading}
          {page.map((box, at) => (
            <Fragment key={composed.places[at]}>
              <Comes box={{ ...box, wide: widths[at]! }} at={at}>
                {at === lastAsk && !isOne ? (
                  <button
                    type="button"
                    className="cp-send"
                    disabled={!answers.size || isSent}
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
