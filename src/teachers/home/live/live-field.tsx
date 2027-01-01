import { Mic, Pause, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { Live } from './use-live';
import './live.css';

/** What the field says while it is empty. */
export const livePlaceholder = ({ step, isEnding }: Live): string => {
  if (step === 'opening') return 'Abrindo…';
  if (step === 'paused') return 'Pausado';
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
        aria-label="Encerrar a voz ao vivo"
        title="Encerrar a voz ao vivo"
        onClick={() => live.stop()}
      >
        <X size={18} strokeWidth={2.6} />
      </button>
    </>
  );
}
/** The field itself shows that it listens, and fills up in the silence after which what was said goes. */
export const liveLook = ({ step, goesIn }: Live) => ({
  'data-live': step,
  'data-goes': goesIn !== null,
  style: { '--goes': `${goesIn ?? 0}ms` } as CSSProperties,
});
