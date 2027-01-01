/*
 * Where a voice rests, by how loud the microphone is. A classroom is never silent: whoever speaks to the page is
 * well over the quietest of the last moments and near the loudest of them, and the others are not.
 */
/** How often it is looked at: about as long as one look lasts. */
export const LOOKS_MS = 50;
/** The quietest of this many looks is the room: between two words there is always one without a voice. */
const ROOM = 60;
/** What is left, at each look, of how loud whoever speaks was: half of it after some two seconds. */
const FADES = 0.983;
type Bar = { least: number; overRoom: number; ofVoice: number };
const VOICE: Bar = { least: 0.008, overRoom: 3, ofVoice: 0.2 };
/** After a pause less is enough: to write it down once more is better than to lose the end of it. */
const AGAIN: Bar = { least: 0.004, overRoom: 1.8, ofVoice: 0.04 };
/** Between two words, or in the middle of one, it rests for less than this. */
export const PAUSE_MS = 450;

export type Look = 'voice' | 'pause' | 'quiet';

/** How loud, of 1, what was heard is. */
export const loudness = (wave: Float32Array): number =>
  Math.sqrt(wave.reduce((sum, one) => sum + one * one, 0) / wave.length);

/** Tells, look by look, whether somebody speaks: `pause` once, when whoever spoke has just rested. */
export function pausesIn(): (loud: number) => Look {
  const room: number[] = [];
  let voice = 0;
  let quiet = 0;
  let hasSpoken = false;
  return (loud) => {
    room.push(loud);
    if (room.length > ROOM) room.shift();
    voice = Math.max(loud, voice * FADES);
    const rests = quiet >= PAUSE_MS;
    const { least, overRoom, ofVoice } = rests ? AGAIN : VOICE;
    if (loud > Math.max(least, Math.min(...room) * overRoom, voice * ofVoice)) {
      quiet = 0;
      hasSpoken = true;
      return 'voice';
    }
    quiet += LOOKS_MS;
    return hasSpoken && !rests && quiet >= PAUSE_MS ? 'pause' : 'quiet';
  };
}
