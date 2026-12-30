import { writeDown } from '../server';
import { ANSWERED_MS, handlers, microphone, type Dictation, type Hearing } from './dictation';

/*
 * What is said, recorded here and written down by the school's own service on Cloudflare (BN-DEC-170), and
 * not by the maker of the browser. It hears through the pauses, and is told which words to expect. Nothing
 * of the recording stays here.
 */
/** Enough for a voice, and little for a phone to send. */
const BITS_A_SECOND = 24_000;
/** What the browsers record in, the lightest first. */
const KINDS = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/mp4'];
const SOUND = { channelCount: 1, noiseSuppression: true, autoGainControl: true };
/** Shorter than this, nothing was said. */
const LEAST_MS = 300;
/** Longer than the school takes to write it down, or to say that it could not. */
const PATIENCE_MS = 45_000;

/** Why the microphone did not open. Said no for good, the browser does not ask again. */
async function whyOf(cause: unknown): Promise<string> {
  const { name } = cause as Error;
  if (name === 'NotFoundError' || name === 'NotReadableError') return 'taken';
  if (name !== 'NotAllowedError') return 'unavailable';
  return (await microphone())?.state === 'denied' ? 'blocked' : 'not_granted';
}

/** How loud, of 1, somebody is. */
const LOUD = 0.02;
const LISTENS_MS = 200;
/** Tells while something is heard, and also where the browser does not let it be measured. */
function listenFor(stream: MediaStream, tell: () => void): () => void {
  const context = new AudioContext();
  const ear = context.createAnalyser();
  context.createMediaStreamSource(stream).connect(ear);
  const level = new Float32Array(ear.fftSize);
  const timer = setInterval(() => {
    ear.getFloatTimeDomainData(level);
    if (context.state !== 'running' || level.some((one) => Math.abs(one) > LOUD)) tell();
  }, LISTENS_MS);
  return () => {
    clearInterval(timer);
    void context.close();
  };
}

const inBase64 = (sound: Blob) =>
  new Promise<string>((done, fail) => {
    const reader = new FileReader();
    reader.onload = () => done((reader.result as string).split(',')[1]!);
    reader.onerror = () => fail(reader.error as Error);
    reader.readAsDataURL(sound);
  });

/** None where the browser does not record. */
export function recordedDictation(): Dictation | null {
  if (!('MediaRecorder' in window) || !navigator.mediaDevices) return null;
  const final = handlers<{ text: string; others: string[]; cost: number }>();
  const sound = handlers<object>();
  const state = handlers<Hearing>();
  const end = (reason: string) => state.tell({ state: 'idle', reason });
  let recorder: MediaRecorder | null = null;
  /** The one that listens now: one given up on has nothing more to say. */
  let turn = 0;
  const open = async (): Promise<MediaStream | null> => {
    turn += 1;
    const mine = turn;
    state.tell({ state: 'opening' });
    const isLet = (await microphone())?.state === 'granted';
    const from = performance.now();
    const late = setTimeout(
      () => mine === turn && !isLet && state.tell({ state: 'asking' }),
      ANSWERED_MS,
    );
    const stream = await navigator.mediaDevices
      .getUserMedia({ audio: SOUND })
      .catch(async (cause: unknown) => {
        const why = await whyOf(cause);
        if (mine === turn) end(why);
        return null;
      })
      .finally(() => clearTimeout(late));
    // Whoever said yes to the browser is not holding the button any more.
    const hasAsked = !isLet && performance.now() - from >= ANSWERED_MS;
    if (!stream || (mine === turn && !hasAsked)) return stream;
    for (const track of stream.getTracks()) track.stop();
    if (mine === turn) end('let');
    return null;
  };
  const record = (stream: MediaStream, words: () => string) => {
    const mine = turn;
    const mimeType = KINDS.find((kind) => MediaRecorder.isTypeSupported(kind));
    const own = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: BITS_A_SECOND });
    const pieces: Blob[] = [];
    let from = 0;
    let rest = () => undefined as void;
    own.ondataavailable = ({ data }) => pieces.push(data);
    own.onstart = () => {
      from = performance.now();
      rest = listenFor(stream, () => sound.tell({}));
      if (mine === turn) state.tell({ state: 'listening' });
    };
    own.onstop = async () => {
      rest();
      for (const track of stream.getTracks()) track.stop();
      if (mine !== turn) return;
      if (performance.now() - from < LEAST_MS) return end('stopped');
      const written = await writeDown({ audio: await inBase64(new Blob(pieces)), words: words() });
      if (mine !== turn) return;
      if (written.state !== 'written') return end(written.state);
      const { text, cost } = written;
      if (text) final.tell({ text: `${text} `, others: [], cost });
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
      const stream = await open();
      if (stream) record(stream, words);
    },
    stop,
    abort: () => {
      turn += 1;
      stop();
    },
    // The words only come at the end.
    onPartial: () => () => undefined,
    onFinal: final.on,
    onSound: sound.on,
    onState: state.on,
  };
}
