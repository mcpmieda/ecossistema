import { writeDown } from '../../server';
import { LOOKS_MS } from '../pauses';
import { inBase64, KEPT, MP4, recorderOn, whyOf, type Microphone } from '../recording';
import type { LiveEars, Lost } from './ears';

/*
 * One request after another, recorded here and written down by the school's own service. Only what has a voice in
 * it goes: silence costs nothing. At each pause all that was said of the request is written down, and read while
 * the teacher may still go on.
 */
/** With nobody speaking the recording begins again this often, for what comes to have little before it. */
const FRESH_MS = 4000;
/** And both go on together for this long, for the beginning of a word not to fall between them. */
const TOGETHER_MS = 400;
/** Less voice than this is a knock on the table. */
const LEAST_VOICE_MS = 300;
/** Whisper reads half a minute at a time: a longer request is written down in pieces, each ended at a pause. */
const PIECE_MS = 20_000;
/** In a noisy room there is no pause to be heard: then it is written down this often, and two that say the same
 * are all that was said. */
const ANYWAY_MS = 5000;

const LOST: Record<string, Lost> = { not_granted: 'refused', blocked: 'blocked', taken: 'taken' };

/** A recording that goes on, with a voice in it or not yet. */
type Take = {
  recorder: MediaRecorder;
  pieces: Blob[];
  from: number;
  /** For how long somebody spoke in it. */
  voice: number;
};
/** What a piece of the request says, as it was last written down. */
type Piece = { text: string; version: number };

export function recordedEars(): LiveEars | null {
  if (!('MediaRecorder' in window) || !navigator.mediaDevices) return null;
  let told: Parameters<LiveEars['on']>[0] | null = null;
  let open: Microphone | null = null;
  let words: () => string = () => '';
  let rest = () => undefined as void;
  let take: Take | null = null;
  let spare: Take | null = null;
  /** The time it was last started, and the request that is being said: what comes late of another one is of none. */
  let run = 0;
  let turn = 0;
  let said: Piece[] = [];
  let cost = 0;
  let waiting = 0;
  let hasMore = false;
  let written = 0;

  const begin = (): Take => {
    const own: Take = {
      recorder: recorderOn(open!),
      pieces: [],
      from: performance.now(),
      voice: 0,
    };
    own.recorder.ondataavailable = ({ data }) => own.pieces.push(data);
    own.recorder.start();
    return own;
  };
  const leave = (one: Take | null) => {
    if (one?.recorder.state === 'recording') one.recorder.stop();
  };
  /** All of it until now, as a recording. Where half of one is not a recording, it ends, and another goes on. */
  const until = (own: Take, isEnd: boolean): Promise<Blob> =>
    new Promise((done) => {
      const { recorder, pieces } = own;
      recorder.ondataavailable = ({ data }) => {
        pieces.push(data);
        done(new Blob(pieces));
      };
      if (isEnd) recorder.stop();
      else recorder.requestData();
    });
  const tell = () =>
    told?.heard({
      text: said
        .map(({ text }) => text)
        .join(' ')
        .trim(),
      others: [],
      isWhole: waiting === 0 && !hasMore,
      isOver: false,
      cost,
    });
  const write = async () => {
    const own = take!;
    const mine = turn;
    const isEnd = own.recorder.mimeType.startsWith(MP4) || performance.now() - own.from > PIECE_MS;
    const at = Math.max(0, said.length - 1);
    const piece = (said[at] ??= { text: '', version: 0 });
    const version = (piece.version += 1);
    [hasMore, written] = [false, performance.now()];
    waiting += 1;
    if (isEnd) {
      take = begin();
      said.push({ text: '', version: 0 });
    }
    const audio = await inBase64(await until(own, isEnd));
    const now = await writeDown({ audio, words: words() });
    if (mine !== turn) return;
    waiting -= 1;
    // What was said is lost: whoever said it has to know.
    if (now.state !== 'written') return told?.lost(now.state);
    cost += now.cost;
    if (version === piece.version) piece.text = now.text;
    tell();
  };
  const freshen = () => {
    if (!take || take.voice) return;
    const old = performance.now() - take.from;
    if (!spare && old > FRESH_MS) spare = begin();
    else if (spare && performance.now() - spare.from > TOGETHER_MS) {
      leave(take);
      [take, spare] = [spare, null];
    }
  };
  const hear = () =>
    open!.listen((look) => {
      if (look === 'voice') {
        take!.voice += LOOKS_MS;
        leave(spare);
        spare = null;
        if (take!.voice < LEAST_VOICE_MS) return;
        hasMore = true;
        told?.voice();
        if (performance.now() - Math.max(written, take!.from) > ANYWAY_MS) void write();
      } else if (look === 'pause' && take!.voice >= LEAST_VOICE_MS) void write();
      else freshen();
    });
  const clear = () => {
    turn += 1;
    [said, cost, waiting, hasMore] = [[], 0, 0, false];
  };
  return {
    ears: 'cloudflare',
    rings: false,
    start: async (expected) => {
      words = expected;
      clear();
      run += 1;
      const mine = run;
      const own = await KEPT.take().catch(async (cause: unknown) => {
        const why = await whyOf(cause);
        if (mine === run) told?.lost(LOST[why] ?? 'unavailable');
        return null;
      });
      if (!own || mine !== run) return;
      open = own;
      // A call takes the microphone away, and nobody would be heard any more.
      for (const track of own.stream.getTracks())
        track.addEventListener('ended', () => mine === run && told?.lost('taken'));
      take = begin();
      rest = hear();
      told?.open();
    },
    next: () => {
      clear();
      const old = take;
      take = begin();
      leave(old);
    },
    stop: () => {
      run += 1;
      clear();
      rest();
      leave(take);
      leave(spare);
      [take, spare] = [null, null];
      // Whoever stops it sees the light of the microphone go out.
      KEPT.leave();
      KEPT.rest();
    },
    on: (handlers) => {
      told = handlers;
    },
  };
}
