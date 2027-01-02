import {
  aloudCalledV1,
  aloudTextV1,
  aloudWaysV1,
  isPersonalV1,
  type AloudV1,
} from '../../../../shared/teachers/aloud-v1';
import { PACES_V1, type PaceV1 } from '../../../../shared/teachers/robot-voice-v1';
import { firstWord, SCHOOL } from '../../school';
import { sayAloud } from '../../server';
import { isApplePhone } from '../device';
import { echoOf, type Echo } from './echo';
import { wordsIn, type AloudOrder } from './orders';
import { play, soundIn, type Playing } from './sound';

/*
 * What the robot says out loud, one phrase at a time: with the school's voice, which is Google's, or with the
 * browser's own while that one is not there.
 */
/** What is heard and written down this long after it may still be of it. */
const LATE_MS = 2500;
/** The sound goes on a little in the room. */
const ROOM_MS = 250;
/** Nobody takes longer than this to begin, and for a letter. Not every browser says that it ended, and a phone may take
 * the sound away in the middle of it: the robot would speak for ever, and take what it hears for its own voice. */
const BEGINS_MS = 1000;
const LETTER_MS = 90;
/** Without the school's voice it is not asked for again in a while. */
const AWAY_MS = 10 * 60_000;

export type Mouth = {
  /** It answers out loud: whoever reads the next request has to know. */
  isOn: boolean;
  /** Whether something that is said picks one of what the robot asks on the page. */
  isAnswer: (text: string) => boolean;
  /** To be called at a touch: no browser lets a page speak before one. */
  wake: () => void;
  /** To be called at every touch until it tells that the browser's voice is free: an iPhone keeps it until something is
   * said within a touch, and what the robot says comes later. */
  free: () => boolean;
  say: (phrase: AloudV1) => void;
  /** Asks for the sound of what is about to be said, while the page is still being drawn. */
  bring: (phrase: AloudV1 | undefined) => void;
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
  /** What it says, or has just said; null when nothing that is heard may be of it. */
  echo: () => Echo | null;
  on: (told: { change: (isSpeaking: boolean) => void; obey: Mouth['obey'] }) => void;
  onQuiet: (tell: () => void) => void;
};

/** A name goes to nobody but Google, or to the voice of the device itself (BN-DEC-218). */
const browserVoice = (isNamed: boolean) => {
  if (!('speechSynthesis' in window)) return undefined;
  const some = speechSynthesis
    .getVoices()
    .filter(({ lang }) => /^pt[-_]BR/iu.test(lang))
    .filter(({ name, localService }) => !isNamed || localService || /google/iu.test(name));
  return some.find(({ name }) => /natural|google|luciana/iu.test(name)) ?? some[0];
};
/** The same without the name, when no voice may say it. */
const nameless = ({ say }: AloudV1): AloudV1 => {
  if (say === 'mark') return { say: 'change' };
  return { say: say === 'who' ? 'whom' : 'shown' };
};
/** How a student is called, as the server puts it in; the page does not know whose sex the register does not say. */
function calledHere(id: string) {
  const group = SCHOOL.classes.find(({ students }) => students.some((one) => one.id === id));
  const student = group?.students.find((one) => one.id === id);
  return aloudCalledV1(
    student ? { ...student, sex: null } : { name: '', number: 0, sex: null },
    group?.students ?? [],
  );
}
/** The first name of every student of the teacher, which anybody may say over its voice. */
const isName = (word: string) =>
  SCHOOL.classes.some(({ students }) =>
    students.some(({ name }) => wordsIn(firstWord(name)) === word),
  );
function byBrowser(
  text: string,
  voice: SpeechSynthesisVoice | undefined,
  pace: PaceV1,
  ended: () => void,
): Playing | null {
  if (!('speechSynthesis' in window)) return null;
  const own = new SpeechSynthesisUtterance(text);
  own.lang = 'pt-BR';
  own.voice = voice ?? null;
  own.rate = pace / 100;
  own.onend = own.onerror = ended;
  speechSynthesis.speak(own);
  return { stop: () => speechSynthesis.cancel() };
}

/** What the school made of a phrase, and the words of it, when only the server has all of them. */
type Sound = { audio: AudioBuffer | null; text?: string } | null;
export function mouthOf(): Mouth {
  let told: Parameters<Mouth['on']>[0] | null = null;
  let quiet: (() => void) | null = null;
  let context: AudioContext | null = null;
  let playing: Playing | null = null;
  let echo: Echo | null = null;
  let isSpeaking = false;
  let away = -AWAY_MS;
  let isFree = !isApplePhone() || !('speechSynthesis' in window);
  /** Until when it takes to say it, and then until the room is quiet. */
  let timer = 0;
  let late = 0;
  /** The phrase it is at: what comes late of another one is not said. */
  let run = 0;
  let last: AloudV1 | null = null;
  /** The way each of them was said the last time: the next one is another. */
  const ways = new Map<string, number>();
  /** What was asked for before it was to be said. */
  let coming: { of: string; phrase: AloudV1 } | null = null;
  /** As this teacher asked for it; otherwise as the school chose. */
  let own: PaceV1 | null = null;
  const paceNow = () => own ?? SCHOOL.assistant.pace;
  /** The ones without a name stay until the page closes; of the others, only the last one, to be said again. */
  const sounds = new Map<string, Promise<Sound>>();
  let named: string | null = null;
  const isBrief = () => SCHOOL.assistant.brief;
  /** The phrase in a way that is not the last one. */
  const another = (phrase: AloudV1): AloudV1 => {
    const before = ways.get(phrase.say);
    const all = Array.from({ length: aloudWaysV1(phrase, isBrief()) }, (_, way) => way);
    if (all.length < 2) return phrase;
    const others = all.filter((way) => way !== before);
    const way = others[Math.floor(Math.random() * others.length)]!;
    ways.set(phrase.say, way);
    return { ...phrase, way };
  };

  const speaking = (now: boolean) => {
    if (isSpeaking === now) return;
    isSpeaking = now;
    told?.change(now);
  };
  const ended = (mine: number) => {
    if (mine !== run || !isSpeaking) return;
    playing = null;
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      speaking(false);
      quiet?.();
      late = window.setTimeout(() => (echo = null), LATE_MS);
    }, ROOM_MS);
  };
  const hush = () => {
    run += 1;
    clearTimeout(timer);
    playing?.stop();
    playing = null;
    if (!isSpeaking) return;
    speaking(false);
    quiet?.();
    late = window.setTimeout(() => (echo = null), LATE_MS);
  };
  const fetched = async (phrase: AloudV1, context: AudioContext): Promise<Sound> => {
    // Of its own words only the seal goes.
    const asked = phrase.say === 'own' ? { say: phrase.say, seal: phrase.seal } : phrase;
    const answer = await sayAloud(own ? { ...asked, pace: own } : asked);
    if (answer.state === 'said')
      return { audio: await soundIn(context, answer.audio), text: answer.text };
    away = performance.now();
    return null;
  };
  const soundOf = async (phrase: AloudV1): Promise<Sound> => {
    const key = JSON.stringify([paceNow(), phrase]);
    const kept = sounds.get(key);
    if (kept || !context || performance.now() - away < AWAY_MS) return (await kept) ?? null;
    if (isPersonalV1(phrase)) {
      if (named) sounds.delete(named);
      named = key;
    }
    const sound = fetched(phrase, context);
    sounds.set(key, sound);
    // One that could not be made is asked for again.
    if (!(await sound)?.audio) sounds.delete(key);
    return sound;
  };
  const speak = async (phrase: AloudV1) => {
    hush();
    run += 1;
    const mine = run;
    last = phrase;
    const made = await soundOf(phrase);
    if (mine !== run) return;
    clearTimeout(late);
    const sound = context?.state === 'running' ? made?.audio : null;
    const isNamed = isPersonalV1(phrase);
    const voice = sound ? undefined : browserVoice(isNamed);
    const own = isNamed && !sound && !voice ? nameless(phrase) : phrase;
    const text = (sound && made?.text) || aloudTextV1(own, isBrief(), calledHere);
    echo = echoOf(text, isName);
    speaking(true);
    const done = () => ended(mine);
    playing =
      sound && context ? play(context, sound, done) : byBrowser(text, voice, paceNow(), done);
    if (!playing) return done();
    const lasts = sound ? sound.duration * 1000 : (text.length * LETTER_MS * 100) / paceNow();
    timer = window.setTimeout(() => {
      playing?.stop();
      done();
    }, BEGINS_MS + lasts);
  };
  return {
    isOn: false,
    isAnswer: () => false,
    wake: () => {
      context ??= new AudioContext();
      if (context.state === 'suspended') void context.resume();
    },
    free: () => {
      if (isFree) return true;
      // Nothing to be said never gets to the voice: it ends at once, and only when the touch was a good one.
      const nothing = new SpeechSynthesisUtterance('');
      nothing.onend = () => (isFree = true);
      speechSynthesis.speak(nothing);
      return isFree;
    },
    bring(phrase) {
      if (!phrase || !this.isOn) return;
      coming = { of: JSON.stringify(phrase), phrase: another(phrase) };
      void soundOf(coming.phrase);
    },
    say: (phrase) => {
      const isComing = coming?.of === JSON.stringify(phrase);
      void speak(isComing ? coming!.phrase : another(phrase));
      coming = null;
    },
    again: () => {
      if (last) void speak(last);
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
