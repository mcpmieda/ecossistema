/*
 * The sound of a vote on the phone. Fetched and decoded with the page, never at the press: the
 * press only starts what is already in memory, so it sounds at once. A phone that cannot play it
 * (no Web Audio, the file not arrived, the browser refusing) votes in silence.
 */

const SOUND_URL_V1 = new URL('./vote-sound.mp3', import.meta.url).href;

/** The vote sounds 30% louder than the file (its peak, 0.75, still fits: nothing distorts). */
const LOUDNESS_V1 = 1.3;

let decoded: AudioBuffer | null = null;
let output: AudioContext | null = null;
let preloaded = false;

/** The browser's audio, started (or woken after the phone slept) inside a person's gesture. */
function outputV1(): AudioContext {
  output ??= new AudioContext();
  if (output.state !== 'running') void output.resume().catch(() => undefined);
  return output;
}

function startV1(buffer: AudioBuffer) {
  const context = outputV1();
  const source = context.createBufferSource();
  source.buffer = buffer;
  const louder = context.createGain();
  louder.gain.value = LOUDNESS_V1;
  source.connect(louder).connect(context.destination);
  source.start();
}

/** The phone's first touch or key wakes the audio, so the first vote already sounds at once; an
 * empty instant played in it is what iPhones ask for before they let a page make a sound. */
function wakeOnFirstGestureV1() {
  const wake = () => {
    removeEventListener('pointerup', wake, true);
    removeEventListener('keydown', wake, true);
    try {
      const context = outputV1();
      startV1(context.createBuffer(1, 1, context.sampleRate));
    } catch {
      // No sound for the vote, nothing else.
    }
  };
  addEventListener('pointerup', wake, { capture: true, passive: true });
  addEventListener('keydown', wake, { capture: true, passive: true });
}

/** An iPhone mutes a page's audio with its silent switch unless the page plays as a media player
 * (Safari 16.4+): the vote sounds also on a phone set to silent, the responsável's choice of
 * 15/12/2026. Other browsers have no such setting for a page. */
function soundEvenOnSilentV1() {
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
  if (session) session.type = 'playback';
}

/** With the page: the file fetched and decoded (outside any gesture, so in an offline context,
 * which the browser never holds back), and the audio waiting for the first touch. */
export function preloadVoteSoundV1() {
  if (
    preloaded ||
    typeof AudioContext === 'undefined' ||
    typeof OfflineAudioContext === 'undefined'
  )
    return;
  preloaded = true;
  soundEvenOnSilentV1();
  wakeOnFirstGestureV1();
  void fetch(SOUND_URL_V1)
    .then((response) => (response.ok ? response.arrayBuffer() : null))
    .then((bytes) => (bytes ? new OfflineAudioContext(1, 1, 44_100).decodeAudioData(bytes) : null))
    .then((buffer) => {
      decoded = buffer;
    })
    .catch(() => undefined);
}

/** At the press of Aprovar or Reprovar: the sound already in memory, now. */
export function playVoteSoundV1() {
  if (!decoded) return;
  try {
    startV1(decoded);
  } catch {
    // No sound for the vote, nothing else.
  }
}
