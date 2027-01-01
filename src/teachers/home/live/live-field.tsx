import { Mic, Pause, X } from 'lucide-react';
import { useEffect, type CSSProperties, type RefObject } from 'react';
import type { Live } from './use-live';
import './live.css';

/** What the field says while it is empty. */
export const livePlaceholder = ({ step, isEnding }: Live, isSpeaking: boolean): string => {
  if (step === 'opening') return 'Abrindo…';
  if (step === 'paused') return 'Pausado';
  if (isSpeaking) return 'Falando…';
  return isEnding ? 'Ainda está aí?' : 'Pode falar';
};
/** At the end of the field while it is live: to be quiet for a while, and to end it. */
export function LiveEnd({ live }: Readonly<{ live: Live }>) {
  const isPaused = live.step === 'paused';
  return (
    <>
      <button
        type="button"
        className="ta-mic ta-live-hold"
        data-hears={live.step === 'hearing'}
        aria-label={isPaused ? 'Voltar a ouvir' : 'Pausar'}
        title={isPaused ? 'Voltar a ouvir' : 'Pausar'}
        onClick={isPaused ? live.start : live.pause}
      >
        {isPaused ? <Mic size={18} /> : <Pause size={17} fill="currentColor" />}
      </button>
      <button
        type="button"
        className="ta-send ta-live-stop"
        aria-label="Desligar o ao vivo"
        title="Desligar o ao vivo"
        onClick={() => live.stop()}
      >
        <X size={18} strokeWidth={2.6} />
      </button>
    </>
  );
}
/** In the corner, over a file: the microphone, which ends it, and to be quiet for a while. */
export function LiveCorner({ live }: Readonly<{ live: Live }>) {
  const isPaused = live.step === 'paused';
  const [label, act] = isPaused
    ? ['Voltar a ouvir', live.start]
    : ['Desligar o ao vivo', () => live.stop()];
  return (
    <>
      <button
        type="button"
        className="ta-mic ta-live-hold"
        data-on={!isPaused && live.step !== 'opening'}
        data-hears={live.step === 'hearing'}
        aria-label={label}
        title={label}
        onClick={act}
      >
        <Mic size={20} />
      </button>
      {isPaused ? null : (
        <button
          type="button"
          className="ta-send"
          aria-label="Pausar"
          title="Pausar"
          onClick={live.pause}
        >
          <Pause size={18} fill="currentColor" />
        </button>
      )}
    </>
  );
}
/** The field itself shows that it listens, and fills up with red in the silence after which what was said goes. */
export const liveLook = ({ step, goesIn, isGone }: Live) => ({
  'data-live': step,
  'data-goes': isGone ? 'gone' : goesIn !== null,
  style: { '--goes': `${goesIn ?? 0}ms` } as CSSProperties,
});
/** Whether the robot is seen to listen: live, while somebody speaks and, without it, with the field `open`. */
export const isListening = ({ step }: Live, open: boolean) =>
  step === 'off' ? open : step === 'hearing';
/** Of what is being said the last words are the ones to be seen. */
export function useLastWords(field: RefObject<HTMLTextAreaElement | null>, { step, text }: Live) {
  useEffect(() => {
    if (step !== 'off' && field.current) field.current.scrollTop = field.current.scrollHeight;
  }, [text]);
}
