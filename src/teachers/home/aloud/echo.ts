import { aloudTextV1, type AloudV1 } from '../../../../shared/teachers/aloud-v1';
import type { LiveEars } from '../live/ears';
import { orderIn } from '../live/for-robot';
import type { Mouth } from './mouth';
import { aloudOrderIn, wordsIn } from './orders';

/*
 * The microphone stays open while the robot speaks, to hear "para de falar", and so it hears the robot too. While it
 * speaks nothing but that is obeyed; what is written down late, after it, is known by its own words.
 */
/** What a phrase may come back as: its words, and its numbers as a microphone writes them. */
export function echoOf(phrase: AloudV1): ReadonlySet<string> {
  const words = wordsIn(aloudTextV1(phrase)).split(' ');
  const digits = 'many' in phrase ? [String(phrase.many)] : [];
  if ('at' in phrase) {
    const [hour, minute] = [Math.floor(phrase.at / 60), phrase.at % 60];
    digits.push(...wordsIn(`${phrase.class} ${phrase.class[0]} ${phrase.class[1]}`).split(' '));
    digits.push(String(hour), String(minute), `${hour}h${minute}`, `${hour}h`);
  }
  return new Set([...words, ...digits]);
}
/** A microphone far from the sound gets some of the words wrong: with this many of them right it is the robot. */
const SAME = 0.6;
export function isEcho(heard: string, echo: ReadonlySet<string>): boolean {
  const words = wordsIn(heard).split(' ');
  return words.filter((one) => echo.has(one)).length >= words.length * SAME;
}

/** The ears beside a mouth: they do not take what it says for a request. */
export function earsBeside(ears: LiveEars, mouth: Mouth): LiveEars {
  return {
    ...ears,
    on: (told) => {
      ears.on({
        ...told,
        voice: () => mouth.isSpeaking() || told.voice(),
        heard: (heard) => {
          const echo = mouth.echo();
          if (!mouth.isSpeaking()) {
            if (!echo || !isEcho(heard.text, echo)) told.heard(heard);
            return;
          }
          const own = wordsIn(heard.text)
            .split(' ')
            .filter((one) => !echo?.has(one))
            .join(' ');
          const isTold = [heard.text, own, ...heard.others].some(
            (one) => aloudOrderIn(one, 'speaking', true) === 'hush',
          );
          if (isTold) mouth.silenced();
          // "Desligar" is of the live voice itself, whoever is speaking.
          else if (orderIn(own) === 'end') {
            mouth.hush();
            told.voice();
            told.heard({ ...heard, text: own, others: [], isWhole: true });
          }
        },
      });
      // What was heard until here is of nobody: the next request begins now.
      mouth.onQuiet(() => ears.next());
    },
  };
}
