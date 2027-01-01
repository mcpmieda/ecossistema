import { aloudTextV1, type AloudV1 } from '../../../../shared/teachers/aloud-v1';
import { sayAloud } from '../../server';
import { echoOf } from './echo';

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

/** A sound that is on: to be stopped, and it tells once that it ended, by itself or not. */
type Playing = { stop: () => void };
export type Mouth = {
  /** It answers out loud: whoever reads the next request has to know. */
  isOn: boolean;
  /** To be called at a touch: no browser lets a page speak before one. */
  wake: () => void;
  say: (phrase: AloudV1) => void;
  /** Stops what it is saying. */
  hush: () => void;
  /** It was told to be quiet while it spoke. */
  silenced: () => void;
  isSpeaking: () => boolean;
  /** The words of what it says, or has just said; null when nothing that is heard may be of it. */
  echo: () => ReadonlySet<string> | null;
  on: (told: { change: (isSpeaking: boolean) => void; silenced: () => void }) => void;
  onQuiet: (tell: () => void) => void;
};

const browserVoice = () => {
  const some = speechSynthesis.getVoices().filter(({ lang }) => /^pt[-_]BR/iu.test(lang));
  return some.find(({ name }) => /natural|google|luciana/iu.test(name)) ?? some[0];
};
function byBrowser(text: string, ended: () => void): Playing | null {
  if (!('speechSynthesis' in window)) return null;
  const own = new SpeechSynthesisUtterance(text);
  own.lang = 'pt-BR';
  own.voice = browserVoice() ?? null;
  const timer = setTimeout(ended, BEGINS_MS + text.length * LETTER_MS);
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
    const kept = sounds.get(text);
    if (kept || !context || performance.now() - away < AWAY_MS) return kept ?? null;
    const answer = await sayAloud(phrase);
    if (answer.state === 'away') {
      away = performance.now();
      return null;
    }
    const bytes = Uint8Array.from(atob(answer.audio), (one) => one.codePointAt(0)!);
    const sound = await context.decodeAudioData(bytes.buffer).catch(() => null);
    if (sound) sounds.set(text, sound);
    return sound;
  };
  const play = (sound: AudioBuffer, done: () => void): Playing => {
    const own = context!.createBufferSource();
    own.buffer = sound;
    own.connect(context!.destination);
    own.onended = done;
    own.start();
    return { stop: () => own.stop() };
  };
  const say = async (phrase: AloudV1) => {
    hush();
    run += 1;
    const mine = run;
    const text = aloudTextV1(phrase);
    const sound = await soundOf(phrase, text);
    if (mine !== run) return;
    clearTimeout(late);
    echo = echoOf(phrase);
    speaking(true);
    const done = () => ended(mine);
    playing = sound && context?.state === 'running' ? play(sound, done) : byBrowser(text, done);
    if (!playing) done();
  };
  return {
    isOn: false,
    wake: () => {
      context ??= new AudioContext();
      if (context.state === 'suspended') void context.resume();
    },
    say: (phrase) => void say(phrase),
    hush,
    silenced: () => {
      hush();
      told?.silenced();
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
