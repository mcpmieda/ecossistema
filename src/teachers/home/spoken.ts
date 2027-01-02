import { useEffect, useRef, useState } from 'react';
import type { AssistantEarsV1 } from '../../../shared/teachers/assistant-v1';
import { PAUSE_MS } from './pauses';

/*
 * What is seen in the field of what is said out loud, held or live (BN-DEC-224). Only here it is decided, by who writes
 * it down. The browser gives the words as they are said. The school's own service gives all of them, some two seconds
 * after the last one: until then there is the voice to be seen, and that it is being written, and no word is promised.
 */
export type SpokenLook = {
  step:
    | 'off'
    /** Touched, which may be all there is to it: nothing is seen yet but the button. */
    | 'touched'
    | 'opening'
    | 'ready'
    | 'hearing'
    /** Nobody speaks any more: the field fills up with red, and stays so until it is known what was said. */
    | 'writing'
    /** It was taken, and waits for its answer. */
    | 'said'
    /** And is there for a while more, to be checked. */
    | 'answered'
    /** It fades. */
    | 'gone'
    | 'paused';
  text: string;
  /** In how long, in ms, the field is full. */
  fillsIn: number;
  /** Nothing but the voice itself is known of it while somebody speaks. */
  isVoice: boolean;
};
export const UNSEEN: SpokenLook = { step: 'off', text: '', fillsIn: 0, isVoice: false };

/** Nothing is seen for less than this: what changes sooner waits, and of what waits only the last one comes. */
export const SEEN_MS = 250;
/** The field takes at least so long to fill. */
export const FILLS_MS = 450;
/** Nobody speaks any more after this much silence. Where the pause is heard, that is when it begins to be written; the
 * browser only gives words, and between two of them there is often nearly as much. */
const RESTS_MS: Record<AssistantEarsV1, number> = { browser: 500, cloudflare: PAUSE_MS };
/** Two frames of a slow phone. */
const DRAWN_MS = 40;
/** And what was said stays for this long beside its answer. */
const STAYS_MS = 800;
/** When what was said `from` then on, and is answered now, was checked. In the browser it was read as it came. */
export const checkedAt = (ears: AssistantEarsV1, text: string, from: number): number => {
  const reads = ears === 'browser' ? 1200 : Math.min(3000, 1000 + 45 * text.length);
  return Math.max(from + reads, performance.now() + STAYS_MS);
};

const TAKEN: ReadonlySet<SpokenLook['step']> = new Set(['said', 'answered', 'gone']);
/** What came all at once is there to be read before the page goes on to answer it, which may take the whole of the phone. */
export const drawn = (ears: AssistantEarsV1): Promise<void> | void =>
  ears === 'browser'
    ? undefined
    : new Promise((done) => {
        setTimeout(done, DRAWN_MS);
      });

/** Held: `text` is what was understood until now. */
export const heldLook = (
  ears: AssistantEarsV1,
  step: SpokenLook['step'],
  text: string,
): SpokenLook => ({
  step,
  text: ears === 'browser' || TAKEN.has(step) ? text : '',
  fillsIn: FILLS_MS,
  isVoice: ears === 'cloudflare',
});

type Live = {
  ears: AssistantEarsV1;
  step: 'off' | 'opening' | 'listening' | 'hearing' | 'paused';
  /** Something was said, and it was neither taken nor found to be nothing. */
  isOwed: boolean;
  /** For how long nobody speaks, in ms. */
  quiet: number;
  /** What is known of what is being said, and how much silence it takes to go. */
  text: string;
  acts: number;
  /** What was taken and is still there, if it is what was last said, and for how much longer: until it is answered
   * nobody knows. It was taken after this much silence (`after`). */
  said: { text: string; isLast: boolean; after: number; left: number } | null;
};
/** Live: the field fills up in the silence that there is until what was said is taken and, when it is taken sooner, as it
 * is. */
export function liveLook({ ears, step, isOwed, quiet, text, acts, said }: Live): SpokenLook {
  const seen = { text: '', fillsIn: 0, isVoice: ears === 'cloudflare' };
  if (step === 'off' || step === 'opening' || step === 'paused') return { ...seen, step };
  const rests = RESTS_MS[ears];
  // Who speaks again before the answer sees both: what was said, and the voice.
  if (isOwed && quiet < rests)
    return { ...seen, step: 'hearing', text: text || (said?.text ?? '') };
  if (isOwed) return { ...seen, step: 'writing', text, fillsIn: Math.max(FILLS_MS, acts - rests) };
  if (said?.isLast && quiet < Math.min(said.after, rests) + FILLS_MS)
    return { ...seen, step: 'writing', text: said.text, fillsIn: FILLS_MS };
  if (said) {
    const answered = said.left > 0 ? 'answered' : 'gone';
    return { ...seen, step: said.left === Infinity ? 'said' : answered, text: said.text };
  }
  return { ...seen, step: 'ready' };
}

const isSame = (one: SpokenLook, other: SpokenLook) =>
  one.step === other.step && one.text === other.text && one.fillsIn === other.fillsIn;
/** What is of a finger waits for nothing, nor does an answer. */
const AT_ONCE: ReadonlySet<SpokenLook['step']> = new Set(['off', 'touched', 'paused', 'answered']);
/** What is seen, which is told as often as it is known. */
export function useLook(): [look: SpokenLook, tell: (next: SpokenLook) => void] {
  const [look, setLook] = useState(UNSEEN);
  const now = useRef({ last: UNSEEN, since: -Infinity, timer: 0 });
  useEffect(() => () => clearTimeout(now.current.timer), []);
  const tell = (next: SpokenLook) => {
    const own = now.current;
    if (isSame(next, own.last)) return;
    own.last = next;
    clearTimeout(own.timer);
    const show = () => {
      own.since = performance.now();
      setLook(next);
    };
    const left = AT_ONCE.has(next.step) ? 0 : own.since + SEEN_MS - performance.now();
    if (left > 0) own.timer = window.setTimeout(show, left);
    else show();
  };
  return [look, tell];
}
