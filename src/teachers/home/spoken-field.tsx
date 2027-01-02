import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { onVolume } from './recording';
import type { SpokenLook } from './spoken';
import './spoken.css';

/** It is being heard, or waits for its answer with nothing else to be seen of it yet. */
export const isSpoken = ({ step }: SpokenLook, isTold: boolean): boolean =>
  step === 'opening' || step === 'hearing' || step === 'writing' || (step === 'said' && !isTold);
const HINTS: Partial<Record<SpokenLook['step'], string>> = {
  opening: 'Abrindo…',
  ready: 'Pode falar',
  hearing: 'Ouvindo…',
  writing: 'Escrevendo…',
  paused: 'Pausado',
};
/** What the field says with no words in it; nothing while nobody is listened to. */
export const hintOf = ({ step }: SpokenLook): string | undefined => HINTS[step];
/** Of what is being said the last words are the ones to be seen. */
export function useLastWords(field: RefObject<HTMLTextAreaElement | null>, { text }: SpokenLook) {
  useEffect(() => {
    if (text && field.current) field.current.scrollTop = field.current.scrollHeight;
  }, [text]);
}

/** Under the red and the words: how high each of the lines is, as of a recording that goes by. */
const LINES = [5, 9, 15, 8, 18, 12, 6, 14, 20, 11, 7, 16, 10, 19, 13, 6];
const APART = 6;
const ROUND = LINES.length * APART;
/** As many times as fill the widest field, and once more for it to go round. */
const TIMES = 6;
const WAVE = Array.from({ length: LINES.length * TIMES }, (_, at) => {
  const high = LINES[at % LINES.length]!;
  return `M${at * APART + 2} ${12 - high / 2}v${high}`;
}).join('');
/** A voice of this loudness, of 1, is the whole height of it; and how much of what changed is seen at each look. */
const LOUD = 0.2;
const FOLLOWS = 0.35;
/** The voice itself, where there is no word to be seen yet. Only its size changes, and nothing is drawn again. */
function Wave() {
  const wave = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let high = 0;
    return onVolume((loud) => {
      high += (Math.min(1, Math.sqrt(loud / LOUD)) - high) * FOLLOWS;
      wave.current!.style.transform = `scaleY(${(0.12 + 0.88 * high).toFixed(2)})`;
    });
  }, []);
  return (
    <span ref={wave} className="ta-wave" aria-hidden="true">
      <svg width={ROUND * TIMES} height="24">
        <path d={WAVE} />
      </svg>
    </span>
  );
}
/** What is around the field: edged in red while it listens, and filled up with it in the silence after which what was said
 * goes. */
export function SpokenField({
  look: { step, text, fillsIn, isVoice },
  children,
}: Readonly<{ look: SpokenLook; children: ReactNode }>) {
  return (
    <div
      className="ta-field"
      data-look={step}
      data-voice={isVoice}
      data-words={text !== ''}
      style={{ '--fills': `${fillsIn}ms` } as CSSProperties}
    >
      <i aria-hidden="true" />
      {isVoice ? <Wave /> : null}
      {children}
    </div>
  );
}
