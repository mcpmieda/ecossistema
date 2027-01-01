import { aloudTextV1, type AloudV1 } from '../../../../shared/teachers/aloud-v1';
import { PACES_V1, type PaceV1 } from '../../../../shared/teachers/robot-voice-v1';
import { SCHOOL } from '../../school';
import { sayAloud } from '../../server';
import { echoOf } from './echo';
import type { AloudOrder } from './orders';
import { play, soundIn, type Playing } from './sound';

/*
 * What the robot says out loud, one phrase at a time: with the school's voice, which is Google's, or with the
 * browser's own while that one is not there.
 */
/** What is heard and written down this long after it may still be of it. */
const LATE_MS = 2500;
/** The sound goes on a little in the room. */
const ROOM_MS = 250;
/** A browser that never says that it ended: nobody takes longer than this to begin, and for a letter. Until then
 * nothing that is said to the robot is heard. */
const BEGINS_MS = 1000;
const LETTER_MS = 90;
/** Without the school's voice it is not asked for again in a while. */
const AWAY_MS = 10 * 60_000;

export type Mouth = {
  /** It answers out loud: whoever reads the next request has to know. */
  isOn: boolean;
  /** To be called at a touch: no browser lets a page speak before one. */
  wake: () => void;
  say: (phrase: AloudV1) => void;
  /** Says the last phrase again: whether there was one. */
  again: () => boolean;
  /** One step slower or faster than it speaks now, or as the school chose, until the page closes: whether there was
   * one. */
  hurry: (step: -1 | 0 | 1) => boolean;
  /** Stops what it is saying. */
  hush: () => void;
  /** What it was told while it spoke. */
  obey: (order: AloudOrder) => void;
  isSpeaking: () => boolean;
  /** The words of what it says, or has just said; null when nothing that is heard may be of it. */
  echo: () => ReadonlySet<string> | null;
  on: (told: { change: (isSpeaking: boolean) => void; obey: Mouth['obey'] }) => void;
  onQuiet: (tell: () => void) => void;
};

const browserVoice = () => {
  const some = speechSynthesis.getVoices().filter(({ lang }) => /^pt[-_]BR/iu.test(lang));
  return some.find(({ name }) => /natural|google|luciana/iu.test(name)) ?? some[0];
};
function byBrowser(text: string, pace: PaceV1, ended: () => void): Playing | null {
  if (!('speechSynthesis' in window)) return null;
  const own = new SpeechSynthesisUtterance(text);
  own.lang = 'pt-BR';
  own.voice = browserVoice() ?? null;
  own.rate = pace / 100;
  const timer = setTimeout(ended, BEGINS_MS + (text.length * LETTER_MS) / own.rate);
  own.onend = own.onerror = () => {
    clearTimeout(timer);
    ended();
  };
  speechSynthesis.speak(own);
  return {
    stop: () => {
      clearTimeout(timer);
      speechSynthesis.cancel();
    },
  };
}

export function mouthOf(): Mouth {
  let told: Parameters<Mouth['on']>[0] | null = null;
  let quiet: (() => void) | null = null;
  let context: AudioContext | null = null;
  let playing: Playing | null = null;
  let echo: ReadonlySet<string> | null = null;
  let isSpeaking = false;
  let away = -AWAY_MS;
  let late = 0;
  /** The phrase it is at: what comes late of another one is not said. */
  let run = 0;
  let last: AloudV1 | null = null;
  /** As this teacher asked for it; otherwise as the school chose. */
  let own: PaceV1 | null = null;
  const paceNow = () => own ?? SCHOOL.assistant.pace;
  const sounds = new Map<string, AudioBuffer>();

  const speaking = (now: boolean) => {
    if (isSpeaking === now) return;
    isSpeaking = now;
    told?.change(now);
  };
  const ended = (mine: number) => {
    if (mine !== run || !isSpeaking) return;
    playing = null;
    setTimeout(() => {
      if (mine !== run) return;
      speaking(false);
      quiet?.();
      late = window.setTimeout(() => (echo = null), LATE_MS);
    }, ROOM_MS);
  };
  const hush = () => {
    run += 1;
    playing?.stop();
    playing = null;
    if (!isSpeaking) return;
    speaking(false);
    quiet?.();
    late = window.setTimeout(() => (echo = null), LATE_MS);
  };
  const soundOf = async (phrase: AloudV1, text: string): Promise<AudioBuffer | null> => {
    const pace = paceNow();
    const kept = sounds.get(`${pace} ${text}`);
    if (kept || !context || performance.now() - away < AWAY_MS) return kept ?? null;
    const answer = await sayAloud(own ? { ...phrase, pace } : phrase);
    if (answer.state === 'away') {
      away = performance.now();
      return null;
    }
    const sound = await soundIn(context, answer.audio);
    if (sound) sounds.set(`${pace} ${text}`, sound);
    return sound;
  };
  const say = async (phrase: AloudV1) => {
    hush();
    run += 1;
    const mine = run;
    last = phrase;
    const { brief } = SCHOOL.assistant;
    const text = aloudTextV1(phrase, brief);
    const sound = await soundOf(phrase, text);
    if (mine !== run) return;
    clearTimeout(late);
    echo = echoOf(phrase, brief);
    speaking(true);
    const done = () => ended(mine);
    playing =
      sound && context?.state === 'running'
        ? play(context, sound, done)
        : byBrowser(text, paceNow(), done);
    if (!playing) done();
  };
  return {
    isOn: false,
    wake: () => {
      context ??= new AudioContext();
      if (context.state === 'suspended') void context.resume();
    },
    say: (phrase) => void say(phrase),
    again: () => {
      if (last) void say(last);
      return last !== null;
    },
    hurry: (step) => {
      const next = step ? PACES_V1[PACES_V1.indexOf(paceNow()) + step] : null;
      if (next !== undefined) own = next;
      return next !== undefined;
    },
    hush,
    obey: (order) => {
      hush();
      told?.obey(order);
    },
    isSpeaking: () => isSpeaking,
    echo: () => echo,
    on: (handlers) => {
      told = handlers;
    },
    onQuiet: (tell) => {
      quiet = tell;
    },
  };
}
