import { GUESSES, listenerOf, microphone, REFUSED, rings, type Recognition } from '../dictation';
import { since } from '../sounds';
import type { Heard, LiveEars, Lost } from './ears';

/*
 * The browser's own recognition, for one request after another. It is started as few times as it can be: on a
 * phone each start is heard, and nothing turns that sound off.
 */
const LOST: Record<string, Lost> = {
  not_granted: 'refused',
  unavailable: 'unavailable',
  taken: 'taken',
  offline: 'offline',
};
/** Ended without a word, it begins again a little later each time, for a browser that cannot go on not to be asked
 * all the time. What is said meanwhile is lost. */
const AGAIN_MS = [0, 300, 600, 1000];
/** Android is still closing what listened before, as the touch that began this did, and says that the microphone is
 * taken, or not allowed, or that there is no internet: only after these is it so. */
const BUSY_MS = [300, 700, 1500];
/** It opens in much less than this, or not at all: a phone whose sound was taken away may never say so. */
const OPENS_MS = 4000;
/** Nor that it went deaf with the microphone open, as when the robot's voice took the sound from it: with nothing heard for
 * this long it is opened again. One that hears ends by itself, in the silence, before this. */
const DEAF_MS = 12_000;
/** And this soon once the robot spoke and nothing of it was heard. */
const DOUBT_MS = 1500;

type Result = { text: string; others: string[] };
/** On Android each result may bring the ones before it again, grown: the last of those is all of them. */
export function joined(results: readonly Result[]): Result[] {
  const kept: Result[] = [];
  for (const one of results) {
    const last = kept.at(-1);
    const isGrown = last && one.text.toLowerCase().startsWith(last.text.toLowerCase());
    if (isGrown) kept.pop();
    if (one.text) kept.push(one);
  }
  return kept;
}
export function browserEars(): LiveEars | null {
  const Listener = listenerOf();
  if (!Listener) return null;
  let told: Parameters<LiveEars['on']>[0] | null = null;
  let listener: Recognition | null = null;
  let timer = 0;
  /** Begins again, while it rests. */
  let again: ((silent: number) => void) | null = null;
  /** Opens again the one that is open, unless something is heard first. */
  let doubt: (() => void) | null = null;
  /** How many times it was refused since something was heard. */
  let refusals = 0;
  /** What was heard in the sessions before this one of the request that is being said. */
  let said = '';
  let now: Result[] = [];
  /** How many results this session has, with what the last one is until now; and as they were when the request
   * before was taken. */
  let seen = { many: 0, last: '' };
  let taken = seen;
  /** What was told of this request. Android gives the sentence again when it is over, more than a second after the
   * last word: nobody spoke then. */
  let shown = '';
  /** It opened since it was started: nobody is being asked to let it listen. */
  let hasOpened = false;
  const tell = (isOver: boolean) => {
    const pieces = joined(now);
    const last = pieces.at(-1);
    const text = [said, ...pieces.map((one) => one.text)].join(' ').trim();
    const before = [said, ...pieces.slice(0, -1).map((one) => one.text)].join(' ').trim();
    const heard: Heard = {
      text,
      others: (last?.others ?? []).map((other) => `${before} ${other}`.trim()),
      isWhole: true,
      isOver,
      cost: 0,
    };
    if (text.toLowerCase() !== shown) told?.voice();
    shown = text.toLowerCase();
    told?.heard(heard);
  };
  const begin = (silent: number) => {
    const own = new Listener();
    const rest = (times: number, wait: number) => {
      again = (now) => {
        clearTimeout(timer);
        again = null;
        if (listener === own) begin(now);
      };
      clearTimeout(timer);
      timer = window.setTimeout(() => again?.(times), wait);
    };
    let isOpen = false;
    const keep = () => {
      said = [said, ...joined(now).map(({ text }) => text)].join(' ').trim();
    };
    const renewIn = (wait: number) => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        listener = null;
        own.abort();
        if (isOpen) told?.closed?.();
        keep();
        begin(silent);
      }, wait);
    };
    doubt = () => renewIn(DOUBT_MS);
    let refused: string | undefined;
    let hasHeard = false;
    now = [];
    seen = { many: 0, last: '' };
    taken = seen;
    own.lang = 'pt-BR';
    own.interimResults = true;
    own.maxAlternatives = GUESSES;
    own.continuous = true;
    own.onaudiostart = () => {
      if (listener !== own) return;
      renewIn(DEAF_MS);
      isOpen = true;
      hasOpened = true;
      told?.open();
    };
    own.onresult = ({ results }) => {
      if (listener !== own) return;
      renewIn(DEAF_MS);
      hasHeard = true;
      refusals = 0;
      now = Array.from(results, (result, at): Result => {
        const [text = '', ...others] = Array.from(result, (one) => one.transcript.trim());
        if (at === results.length - 1) seen = { many: results.length, last: text };
        if (at >= taken.many) return { text, others };
        // The piece the request before ended in may go on with the next one, and be written a little otherwise.
        const isLast = at === taken.many - 1;
        return { text: isLast ? (since(text, taken.last) ?? '') : '', others: [] };
      });
      const last = results[results.length - 1]!;
      // Android calls all of them final, and is sure only of the one that is.
      const isOver = last.isFinal && last[0].confidence !== 0;
      if (now.some(({ text }) => text)) tell(isOver);
    };
    own.onerror = ({ error }) => {
      refused = REFUSED[error] ?? refused;
    };
    own.onend = () => {
      if (listener !== own) return;
      clearTimeout(timer);
      doubt = null;
      told?.closed?.();
      if (refused)
        return void microphone().then((status) => {
          if (listener !== own) return;
          const isLet = refused !== 'not_granted' || status?.state === 'granted';
          const wait = refused !== 'unavailable' && isLet ? BUSY_MS[refusals++] : undefined;
          if (wait !== undefined) return rest(silent, wait);
          listener = null;
          told?.lost(status?.state === 'denied' ? 'blocked' : (LOST[refused!] ?? 'unavailable'));
        });
      keep();
      const times = hasHeard ? 0 : silent + 1;
      rest(times, AGAIN_MS[Math.min(times, AGAIN_MS.length - 1)]!);
    };
    listener = own;
    if (hasOpened) renewIn(OPENS_MS);
    own.start();
  };
  return {
    ears: 'browser',
    rings: rings(),
    start: async () => {
      said = '';
      shown = '';
      refusals = 0;
      hasOpened = false;
      begin(0);
    },
    next: () => {
      said = '';
      shown = '';
      now = [];
      taken = seen;
    },
    awake: (isDeaf) => (again ? again(0) : isDeaf && doubt?.()),
    stop: () => {
      clearTimeout(timer);
      again = null;
      doubt = null;
      const own = listener;
      listener = null;
      own?.abort();
    },
    on: (handlers) => {
      told = handlers;
    },
  };
}
