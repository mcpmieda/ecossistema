/*
 * The phone's sounds: the vote's, at the press of Aprovar or Reprovar, and the result's, as the
 * card turns green or red when the coordinator shows it. Fetched and decoded with the page, never
 * when they play: they only start what is already in memory, so they sound at once. A phone that
 * cannot play them (no Web Audio, a file not arrived, the browser refusing) goes on in silence.
 */

import type { OutcomeV1 } from './phone-views-v1';

/** Played as it is: the file has the loudness (-12.3 LUFS in one channel, 20/12/2026), its peaks
 * held by a limiter at -1 dBFS, so nothing distorts. */
const VOTE_URL_V1 = new URL('./vote-sound.mp3', import.meta.url).href;
/** The electric piano the responsável chose in "Sons do Conselho" (18/12/2026): an open chord going
 * up for a student approved, two notes coming down for one rejected. Played as they are: about
 * -15 LUFS, longer than the vote's sound and so as loud to the ear (the responsável's ear,
 * 18/12/2026), their peaks held by the same -1 dBFS limit. */
const RESULT_URLS_V1: Record<OutcomeV1, string> = {
  approved: new URL('./result-approve.mp3', import.meta.url).href,
  rejected: new URL('./result-reject.mp3', import.meta.url).href,
};

const decoded = new Map<string, AudioBuffer>();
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
  source.connect(context.destination);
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

/** With the page: the files fetched and decoded (outside any gesture, so in an offline context,
 * which the browser never holds back), and the audio waiting for the first touch. */
export function preloadSoundsV1() {
  if (
    preloaded ||
    typeof AudioContext === 'undefined' ||
    typeof OfflineAudioContext === 'undefined'
  )
    return;
  preloaded = true;
  soundEvenOnSilentV1();
  wakeOnFirstGestureV1();
  for (const url of [VOTE_URL_V1, ...Object.values(RESULT_URLS_V1)])
    void fetch(url)
      .then((response) => (response.ok ? response.arrayBuffer() : null))
      .then((bytes) =>
        bytes ? new OfflineAudioContext(1, 1, 44_100).decodeAudioData(bytes) : null,
      )
      .then((buffer) => {
        if (buffer) decoded.set(url, buffer);
      })
      .catch(() => undefined);
}

function playV1(url: string) {
  const buffer = decoded.get(url);
  if (!buffer) return;
  try {
    startV1(buffer);
  } catch {
    // No sound, nothing else.
  }
}

/** At the press of Aprovar or Reprovar: the vote's sound, already in memory, now. */
export function playVoteSoundV1() {
  playV1(VOTE_URL_V1);
}

/** The card on screen and its outcome, as last drawn. */
export type DrawnResultV1 = { readonly key: string; readonly outcome: OutcomeV1 | null } | null;

/** The result that has just come on the card on screen (the coordinator showed it): the same
 * student drawn undecided before and decided now. A phone that opens on a card already decided, or
 * a student decided coming back, has none. */
export function resultArrivedV1(before: DrawnResultV1, now: DrawnResultV1): OutcomeV1 | null {
  if (!now?.outcome || before?.key !== now.key || before.outcome !== null) return null;
  return now.outcome;
}

/** The card turning green or red on screen: its result's sound, only while the audio is on (woken
 * by this phone's touches: entering the room, voting). Asleep, a result is not kept to sound later
 * with the next ones at the next touch. */
export function playResultSoundV1(outcome: OutcomeV1) {
  if (output?.state === 'running') playV1(RESULT_URLS_V1[outcome]);
}
