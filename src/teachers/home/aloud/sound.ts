/** A sound that is on: to be stopped, and it tells once that it ended, by itself or not. */
export type Playing = { stop: () => void };

/** The school's sound, as it comes from the server; null when the browser cannot read it. */
export const soundIn = (context: AudioContext, audio: string): Promise<AudioBuffer | null> =>
  context
    .decodeAudioData(Uint8Array.from(atob(audio), (one) => one.codePointAt(0)!).buffer)
    .catch(() => null);
export function play(context: AudioContext, sound: AudioBuffer, done: () => void): Playing {
  const own = context.createBufferSource();
  own.buffer = sound;
  own.connect(context.destination);
  own.onended = done;
  own.start();
  return { stop: () => own.stop() };
}
