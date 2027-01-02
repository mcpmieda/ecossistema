import { writeDown } from '../server';
import { ANSWERED_MS, handlers, microphone, type Dictation, type Hearing } from './dictation';
import { LOOKS_MS, loudness, pausesIn, type Look } from './pauses';

/*
 * What is said, recorded here and written down by the school's own service on Cloudflare (BN-DEC-170), and
 * not by the maker of the browser. It hears through the pauses, and is told which words to expect. Nothing
 * of the recording stays here.
 */
/** Enough for a voice, and little for a phone to send. */
const BITS_A_SECOND = 24_000;
/** What the browsers record in, the lightest first. */
export const MP4 = 'audio/mp4';
const KINDS = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', MP4];
const SOUND = {
  channelCount: 1,
  noiseSuppression: true,
  autoGainControl: true,
  // The robot may be speaking out loud.
  echoCancellation: true,
};
/** Shorter than this, nothing was said. */
const LEAST_MS = 300;
/** Longer than the school takes to write it down, or to say that it could not. */
const PATIENCE_MS = 45_000;

/** Why the microphone did not open. Said no for good, the browser does not ask again. */
export async function whyOf(cause: unknown): Promise<string> {
  const { name } = cause as Error;
  if (name === 'NotFoundError' || name === 'NotReadableError') return 'taken';
  if (name !== 'NotAllowedError') return 'unavailable';
  return (await microphone())?.state === 'denied' ? 'blocked' : 'not_granted';
}

/** The microphone stays open for this long after it was last needed: to open it takes half a second, which the
 * first word does not wait for. Nothing of it is recorded meanwhile. */
const KEPT_MS = 60_000;
export type Microphone = {
  stream: MediaStream;
  /** Tells at each look whether somebody speaks or has just rested, until it is told to stop. */
  listen: (tell: (look: Look) => void) => () => void;
  close: () => void;
};
const volume = handlers<number>();
/** How loud it is, of 1, at each look while it listens: to be drawn, and for nothing else. */
export const onVolume = volume.on;
const openMicrophone = async (): Promise<Microphone> => {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: SOUND });
  const context = new AudioContext();
  const ear = context.createAnalyser();
  context.createMediaStreamSource(stream).connect(ear);
  const wave = new Float32Array(ear.fftSize);
  return {
    stream,
    listen: (tell) => {
      void context.resume();
      const lookAt = pausesIn();
      const timer = setInterval(() => {
        // Where the browser does not let it be measured, somebody may be speaking all the time.
        if (context.state !== 'running') return tell('voice');
        ear.getFloatTimeDomainData(wave);
        const loud = loudness(wave);
        volume.tell(loud);
        tell(lookAt(loud));
      }, LOOKS_MS);
      return () => clearInterval(timer);
    },
    close: () => {
      for (const track of stream.getTracks()) track.stop();
      void context.close();
    },
  };
};
const ready = handlers<{ isReady: boolean }>();
/** One microphone for all that is said in the page, held or live. */
function keptMicrophone(tell: (isOpen: boolean) => void) {
  let kept: Promise<Microphone> | null = null;
  let isUsed = false;
  let timer = 0;
  /** The last time it was to be opened beforehand: closed meanwhile, it is not any more. */
  let warming = 0;
  const close = () => {
    clearTimeout(timer);
    warming += 1;
    const own = kept;
    kept = null;
    tell(false);
    void own?.then(
      (open) => open.close(),
      () => undefined,
    );
  };
  const hidden = () => document.hidden && !isUsed && close();
  const open = () => {
    clearTimeout(timer);
    if (kept) return kept;
    const own = openMicrophone();
    kept = own;
    document.addEventListener('visibilitychange', hidden);
    own.then(
      ({ stream }) => {
        if (kept !== own) return;
        tell(true);
        // Unplugged, or taken by a call.
        for (const track of stream.getTracks()) track.onended = close;
      },
      () => {
        if (kept === own) kept = null;
      },
    );
    return own;
  };
  const leave = () => {
    isUsed = false;
    clearTimeout(timer);
    if (document.hidden) return close();
    timer = window.setTimeout(close, KEPT_MS);
  };
  return {
    take: () => {
      isUsed = true;
      return open();
    },
    leave,
    /** Opened beforehand, where nobody has to be asked. */
    warm: async () => {
      warming += 1;
      const mine = warming;
      if (isUsed || (!kept && (await microphone())?.state !== 'granted')) return;
      if (mine !== warming || isUsed) return;
      await open().catch(() => undefined);
      if (!isUsed && kept) leave();
    },
    rest: () => isUsed || close(),
  };
}
export const KEPT = keptMicrophone((isReady) => ready.tell({ isReady }));
/** In the lightest way this browser records. */
export const recorderOn = ({ stream }: Microphone) =>
  new MediaRecorder(stream, {
    mimeType: KINDS.find((kind) => MediaRecorder.isTypeSupported(kind)),
    audioBitsPerSecond: BITS_A_SECOND,
  });

export const inBase64 = (sound: Blob) =>
  new Promise<string>((done, fail) => {
    const reader = new FileReader();
    reader.onload = () => done((reader.result as string).split(',')[1]!);
    reader.onerror = () => fail(reader.error as Error);
    reader.readAsDataURL(sound);
  });

/** What was said until a pause is written down already there, for whoever says no more to find it done: as many
 * times, and as far into it, as a request goes. Who dictates a whole class is written down at the end, and so is
 * what an iPhone records in MP4, which until its end may be without the last seconds. */
const DRAFTS = 3;
const DRAFTS_UNTIL_MS = 20_000;

/** None where the browser does not record. */
export function recordedDictation(): Dictation | null {
  if (!('MediaRecorder' in window) || !navigator.mediaDevices) return null;
  const partial = handlers<{ text: string }>();
  const final = handlers<{ text: string; others: string[]; cost: number }>();
  const sound = handlers<object>();
  const state = handlers<Hearing>();
  const end = (reason: string) => state.tell({ state: 'idle', reason });
  let recorder: MediaRecorder | null = null;
  /** The one that listens now: one given up on has nothing more to say. */
  let turn = 0;
  const open = async (): Promise<Microphone | null> => {
    turn += 1;
    const mine = turn;
    state.tell({ state: 'opening' });
    const isLet = (await microphone())?.state === 'granted';
    // Given up on already: nobody would close it.
    if (mine !== turn) return null;
    const from = performance.now();
    const late = setTimeout(
      () => mine === turn && !isLet && state.tell({ state: 'asking' }),
      ANSWERED_MS,
    );
    const own = await KEPT.take()
      .catch(async (cause: unknown) => {
        const why = await whyOf(cause);
        if (mine === turn) end(why);
        return null;
      })
      .finally(() => clearTimeout(late));
    // Whoever said yes to the browser is not holding the button any more.
    const hasAsked = !isLet && performance.now() - from >= ANSWERED_MS;
    if (!own || (mine === turn && !hasAsked)) return own;
    if (mine !== turn) return null;
    KEPT.leave();
    end('let');
    return null;
  };
  const record = (open: Microphone, words: () => string) => {
    const mine = turn;
    const own = recorderOn(open);
    const pieces: Blob[] = [];
    let from = 0;
    /** Of what came by the end: the school counts all of it by itself, and nobody waits here for the rest. */
    let cost = 0;
    let drafts = own.mimeType.startsWith(MP4) ? DRAFTS : 0;
    /** What was said until the last pause, and whether something was said after it. */
    let draft: ReturnType<typeof writeDown> | null = null;
    let goesOn = false;
    const write = async () => {
      const written = await writeDown({ audio: await inBase64(new Blob(pieces)), words: words() });
      if (written.state === 'written') cost += written.cost;
      return written;
    };
    let rest = () => undefined as void;
    own.ondataavailable = ({ data }) => {
      pieces.push(data);
      // The last piece comes with the end.
      if (own.state !== 'recording') return;
      const written = write();
      draft = written;
      void written.then((now) => {
        // What comes late is only the half of what was sent.
        const isHere = mine === turn && draft === written && own.state === 'recording';
        if (isHere && now.state === 'written' && now.text) partial.tell({ text: now.text });
      });
    };
    own.onstart = () => {
      from = performance.now();
      rest = open.listen((look) => {
        if (look === 'voice') {
          goesOn = true;
          sound.tell({});
        }
        if (look !== 'pause' || drafts === DRAFTS || performance.now() - from > DRAFTS_UNTIL_MS)
          return;
        drafts += 1;
        goesOn = false;
        own.requestData();
      });
      if (mine === turn) state.tell({ state: 'listening' });
    };
    own.onstop = async () => {
      rest();
      if (mine !== turn) return;
      KEPT.leave();
      if (performance.now() - from < LEAST_MS) return end('stopped');
      let written = goesOn ? null : await draft;
      // Somebody was heard: with no words in it, it is worth another look.
      if (written?.state !== 'written' || !written.text) written = await write();
      if (mine !== turn) return;
      if (written.state !== 'written') return end(written.state);
      if (written.text) final.tell({ text: `${written.text} `, others: [], cost });
      end('stopped');
    };
    recorder = own;
    own.start();
  };
  const stop = () => recorder?.state === 'recording' && recorder.stop();
  return {
    ears: 'cloudflare',
    patience: PATIENCE_MS,
    start: async ({ words }) => {
      const own = await open();
      if (own) record(own, words);
    },
    stop,
    abort: () => {
      turn += 1;
      KEPT.leave();
      stop();
    },
    warm: () => void KEPT.warm(),
    rest: KEPT.rest,
    onPartial: partial.on,
    onFinal: final.on,
    onSound: sound.on,
    onState: state.on,
    onReady: ready.on,
  };
}
