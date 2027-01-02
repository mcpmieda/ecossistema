import { useEffect, useRef, useState } from 'react';
import type { AssistantEarsV1 } from '../../../../shared/teachers/assistant-v1';
import { checkedAt, drawn, DRAWN_MS, liveLook, SEEN_MS, UNSEEN, useLook } from '../spoken';
import { chime } from './chime';
import type { Heard, LiveEars, Lost } from './ears';
import type { LiveRead } from './take';
import { ownPace, waitsFor, type Waits } from './turn';

/*
 * The live voice: touched once, it hears one request after another until it is told to stop. A request ends at a
 * silence, which is as long as what was said looks unfinished (`turn.ts`); who goes on before it ends goes on with
 * the same request, which is done again, whole, when it was done already.
 */
/** With nothing asked for this long it stops by itself, and says so before. */
export const LIVE_ENDS_MS = 120_000;
export const LIVE_WARNS_MS = 90_000;
const TICK_MS = 50;
/** Between two words nobody rests for this long. */
const RESTS_MS = 300;
/** Between two times it listens there is less than this. Longer, and nobody is heard: then it is seen not to listen. */
const DEAF_MS = 600;
/** What is heard and has no word by now is of the room. */
const NOISE_MS = 1000;
/** They are done one after the other, in the order they were said; but one that goes to Claude takes seconds, and whoever
 * speaks meanwhile does not wait for it. */
const SLOW_MS = 600;
const late = () => new Promise<void>((next) => setTimeout(next, SLOW_MS));
/** Whoever speaks again this soon after a request was taken may be still saying it. */
const SAME_MS = 2500;

export type LiveSpoken = {
  ears: AssistantEarsV1;
  cost: number;
  others: readonly string[];
  /** What was heard before it and taken for the robot's own voice. */
  dropped: readonly string[];
  spoken: number;
  /** The silence there was until it was taken. */
  quiet: number;
};
type Told = {
  words: () => string;
  /** `instead` is what was done already of the same request. */
  read: (text: string, instead: string | null) => LiveRead;
  /** What is done with a request: whether it was one for the robot. */
  take: (
    text: string,
    spoken: LiveSpoken,
    now: { before: string | null; instead: string | null; sinceLast: number },
  ) => Promise<boolean>;
  lost: (why: Lost | 'silence') => void;
};
/** What it is doing, for it to be seen. */
export type LiveStep = 'off' | 'opening' | 'listening' | 'hearing' | 'paused';

export function useLive(ears: LiveEars | null, told: Told) {
  const [step, setStep] = useState<LiveStep>('off');
  /** What is seen of it, which goes by its own time: nothing that is done waits for it. */
  const [look, tell] = useLook();
  const [isEnding, setIsEnding] = useState(false);
  const last = useRef(told);
  last.current = told;
  const pace = useRef(ownPace());
  const now = useRef({
    heard: null as Heard | null,
    voice: 0,
    began: 0,
    asked: 0,
    taken: { text: '', at: 0 },
    /** What was done already of what is being said. */
    done: null as Heard | null,
    /** Something was said, and it was neither taken nor found to be nothing. */
    isOwed: false,
    /** What was taken is there to be checked, until it was answered and for a while: of when somebody last spoke. */
    said: null as { text: string; voice: number; after: number; leaves: number } | null,
    /** Since when the microphone is closed. */
    closed: Infinity,
  });
  const queue = useRef(Promise.resolve());
  /** The time it was last started: told to stop before the microphone opens, it does not open. */
  const run = useRef(0);

  const deafen = () => {
    run.current += 1;
    ears?.stop();
  };
  const clear = () => {
    now.current.isOwed = false;
    now.current.said = null;
  };
  const stop = (why?: Lost | 'silence') => {
    deafen();
    setStep('off');
    clear();
    tell(UNSEEN);
    setIsEnding(false);
    if (why) last.current.lost(why);
  };
  const give = (heard: Heard) => {
    const { text: said, others, cost, dropped = [] } = heard;
    const { taken, began, voice, done } = now.current;
    const before = taken.text && began - taken.at < SAME_MS ? taken.text : null;
    const sinceLast = began - now.current.asked;
    now.current.done = heard;
    const from = performance.now();
    const after = from - voice;
    const own = { text: said, voice, after, leaves: Infinity };
    now.current.said = own;
    now.current.isOwed = false;
    setStep('listening');
    const spoken = {
      ears: ears!.ears,
      cost: cost - (done?.cost ?? 0),
      others,
      dropped,
      spoken: Math.round(voice - began),
      quiet: Math.round(after + DRAWN_MS),
    };
    const instead = done?.text ?? null;
    const take = async () => {
      await drawn();
      const isForRobot = await last.current.take(said, spoken, { before, instead, sinceLast });
      if (isForRobot) now.current.asked = performance.now();
    };
    // One that breaks does not keep the next ones from being heard.
    const next = () =>
      take()
        .catch((cause: unknown) => console.error(cause))
        .finally(() => {
          own.leaves = checkedAt(ears!.ears, said, from);
        });
    queue.current = queue.current.then(() => Promise.race([next(), late()]));
  };
  /** Nothing more is said of it: what comes is the next one. */
  const end = ({ text: said }: Heard) => {
    now.current.heard = null;
    now.current.done = null;
    now.current.taken = { text: said, at: performance.now() };
    ears!.next();
  };
  /** Read once for each thing that is heard: it takes the whole school to know whether it is understood. */
  const read = useRef({ text: '', its: null as LiveRead | null });
  const waitsOf = ({ text: said, isOver }: Heard): Waits => {
    if (read.current.text !== said)
      read.current = {
        text: said,
        its: last.current.read(said, now.current.done?.text ?? null),
      };
    return waitsFor({ ...read.current.its!, text: said, isOver }, pace.current.factor());
  };
  /** The noise of the room, with no word in it. */
  const goBy = (quiet: number) => {
    if (quiet <= NOISE_MS) return;
    if (now.current.heard?.isWhole) {
      ears!.next();
      now.current.isOwed = false;
    }
    now.current.heard = null;
    setStep('listening');
  };
  /** Shows how it goes, which is known by the silence there is. */
  const see = (acts: number) => {
    const { heard, voice, isOwed, said } = now.current;
    const at = performance.now();
    if (said && at > said.leaves + SEEN_MS) now.current.said = null;
    tell(
      liveLook({
        ears: ears!.ears,
        step,
        isOwed,
        quiet: at - voice,
        text: heard?.text ?? '',
        acts,
        said: now.current.said && {
          text: said!.text,
          isLast: said!.voice === voice,
          after: said!.after,
          left: said!.leaves - at,
        },
      }),
    );
  };
  const tick = () => {
    const at = performance.now();
    const { heard, voice, asked, done } = now.current;
    const quiet = at - voice;
    if (at - now.current.closed > DEAF_MS) setStep('opening');
    if (!heard?.text || !heard.isWhole) {
      // From the last request on, for a noisy room not to keep it open, nor to be written down and paid for.
      const idle = at - asked;
      setIsEnding(idle > LIVE_WARNS_MS);
      if (idle > LIVE_ENDS_MS) return stop('silence');
    }
    if (!heard?.text) goBy(quiet);
    if (!heard?.text || !heard.isWhole) return see(0);
    const { acts, ends } = waitsOf(heard);
    // It is seen to be taken first, and done when it was to be.
    if (heard.text !== done?.text && quiet >= acts - DRAWN_MS) give(heard);
    if (quiet >= ends) end(heard);
    see(acts);
  };
  const latest = useRef(tick);
  latest.current = tick;
  const isOn = step !== 'off' && step !== 'paused';
  useEffect(() => {
    if (!ears) return;
    ears.on({
      open: () => {
        now.current.closed = Infinity;
        setStep((before) => (before === 'opening' ? 'listening' : before));
      },
      closed: () => {
        now.current.closed = performance.now();
      },
      voice: () => {
        const at = performance.now();
        const { heard, voice } = now.current;
        // A pause in the middle of a request is of whoever speaks: their own pace.
        if (heard?.text && at - voice > RESTS_MS) pace.current.paused(at - voice);
        if (!heard?.text && at - voice > RESTS_MS) now.current.began = at;
        now.current.voice = at;
        now.current.isOwed = true;
        setStep('hearing');
      },
      nothing: () => {
        now.current.isOwed = false;
      },
      heard: (heard) => {
        now.current.heard = heard;
      },
      lost: (why) => stop(why),
    });
    return deafen;
  }, [ears]);
  useEffect(() => {
    if (!isOn) return;
    const timer = setInterval(() => latest.current(), TICK_MS);
    const hidden = () => document.hidden && pause();
    document.addEventListener('visibilitychange', hidden);
    const awake = navigator.wakeLock?.request('screen').catch(() => null);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', hidden);
      void awake?.then((screen) => screen?.release());
    };
  }, [isOn]);
  const start = () => {
    if (!ears) return;
    const at = performance.now();
    now.current = {
      heard: null,
      voice: at,
      began: at,
      asked: at,
      taken: { text: '', at: 0 },
      done: null,
      isOwed: false,
      said: null,
      closed: Infinity,
    };
    setStep('opening');
    tell({ ...UNSEEN, step: 'opening' });
    run.current += 1;
    const mine = run.current;
    const open = () => mine === run.current && void ears.start(() => last.current.words());
    // Turned on, it is heard once, by itself or by the phone; and going on after a pause, by the phone alone.
    if (step === 'off' && !ears.rings) void chime().then(open);
    else open();
  };
  const pause = () => {
    deafen();
    now.current.heard = null;
    now.current.done = null;
    clear();
    setStep('paused');
    tell({ ...UNSEEN, step: 'paused' });
  };
  /** All the words there are of what is being said, or was said and is still there. */
  const known = () => now.current.heard?.text || (look.step === 'gone' ? '' : look.text);
  return { offered: ears !== null, step, look, known, isEnding, start, pause, stop };
}
export type Live = ReturnType<typeof useLive>;
