/*
 * The one sound of the live voice: it is on. The microphone opens when it is over, for it not to be heard, and it is
 * shorter than anything that is taken for a voice (`LEAST_VOICE_MS`, in `recorded-ears.ts`).
 */
const LASTS_S = 0.16;
const PITCH_HZ = 784;
const LOUDNESS = 0.16;
/** A browser that takes longer than this goes without it, and listens all the same. */
const PATIENCE_MS = 600;

const play = async (context: AudioContext) => {
  await context.resume();
  const tone = context.createOscillator();
  const level = context.createGain();
  const from = context.currentTime;
  tone.frequency.value = PITCH_HZ;
  // It comes and goes softly: cut, it would click.
  level.gain.setValueAtTime(0, from);
  level.gain.linearRampToValueAtTime(LOUDNESS, from + 0.01);
  level.gain.exponentialRampToValueAtTime(0.0001, from + LASTS_S);
  tone.connect(level).connect(context.destination);
  await new Promise((done) => {
    tone.onended = done;
    tone.start(from);
    tone.stop(from + LASTS_S);
  });
};
/** Plays it, and is done when it is over. */
export async function chime(): Promise<void> {
  try {
    const context = new AudioContext();
    const late = new Promise((done) => setTimeout(done, PATIENCE_MS));
    await Promise.race([play(context), late]).finally(() => void context.close());
  } catch {
    // It only tells that the microphone opens, which it does.
  }
}
