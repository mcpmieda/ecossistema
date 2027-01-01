import { aloudTextV1, type AloudV1 } from '../../../../shared/teachers/aloud-v1';
import type { Heard, LiveEars } from '../live/ears';
import { orderIn } from '../live/for-robot';
import type { Mouth } from './mouth';
import { aloudOrderIn, wordsIn } from './orders';

/*
 * The microphone stays open while the robot speaks, to hear "para de falar", and so it hears the robot too. While it
 * speaks nothing but that, and how fast, is obeyed; what is written down late, after it, is known by its own words.
 */
/** What a phrase may come back as: its words, and its numbers as a microphone writes them. */
export function echoOf(phrase: AloudV1, isBrief = false): ReadonlySet<string> {
  const words = wordsIn(aloudTextV1(phrase, isBrief)).split(' ');
  const digits = 'many' in phrase ? [String(phrase.many)] : [];
  if ('at' in phrase) {
    const [hour, minute] = [Math.floor(phrase.at / 60), phrase.at % 60];
    digits.push(
      ...wordsIn(`${phrase.class} ${phrase.class[0]} ${phrase.class[1]}`).split(' '),
      ...[hour, minute, `${hour}h${minute}`, `${hour}h`].map(String),
    );
  }
  return new Set([...words, ...digits]);
}
/** A microphone far from the sound gets some of the words wrong: with this many of them right it is the robot. */
const SAME = 0.6;
export function isEcho(heard: string, echo: ReadonlySet<string>): boolean {
  const words = wordsIn(heard).split(' ');
  return words.filter((one) => echo.has(one)).length >= words.length * SAME;
}

/** What was said after it, when the end of what the robot said came first: nothing when it is all of the robot. */
export function withoutEcho(heard: string, echo: ReadonlySet<string>): string {
  if (isEcho(heard, echo)) return '';
  const words = heard.trim().split(/\s+/u);
  const first = words.findIndex((one) => !echo.has(wordsIn(one)));
  // One word alone may be of anybody: "está abaixo".
  return first > 1 ? words.slice(first).join(' ') : heard;
}

/** The ears beside a mouth: they do not take what it says for a request. */
export function earsBeside(ears: LiveEars, mouth: Mouth): LiveEars {
  /** What the robot had just said when the request in hand began. */
  let late: ReadonlySet<string> | null = null;
  const next = () => {
    late = null;
    ears.next();
  };
  /** While it speaks, only to be quiet, and not to listen any more, are for it. */
  const over = (told: Parameters<LiveEars['on']>[0], heard: Heard) => {
    const echo = mouth.echo()!;
    const own = wordsIn(heard.text)
      .split(' ')
      .filter((one) => !echo.has(one))
      .join(' ');
    const isHushed = [heard.text, own, ...heard.others].some(
      (one) => aloudOrderIn(one, 'speaking', true) === 'hush',
    );
    const order = isHushed ? 'hush' : aloudOrderIn(own, 'speaking', true);
    if (order) mouth.obey(order);
    else if (orderIn(own) === 'end') {
      mouth.hush();
      told.voice();
      told.heard({ ...heard, text: own, others: [], isWhole: true });
    }
  };
  return {
    ...ears,
    next,
    on: (told) => {
      ears.on({
        ...told,
        voice: () => mouth.isSpeaking() || told.voice(),
        heard: (heard) => {
          if (mouth.isSpeaking()) return over(told, heard);
          late ??= mouth.echo();
          if (!late) return told.heard(heard);
          const text = withoutEcho(heard.text, late);
          // Only its own words until now, which may be the first ones of a request too: what comes will tell.
          if (!text) return;
          const others = heard.others.map((one) => withoutEcho(one, late!)).filter(Boolean);
          told.heard({ ...heard, text, others });
        },
      });
      // What was heard until here is of nobody: the next request begins now, and somebody listens to it.
      mouth.onQuiet(() => {
        next();
        ears.awake?.();
      });
    },
  };
}
