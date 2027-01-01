import { Mic, Pause, X } from 'lucide-react';
import type { Live } from './use-live';
import './live.css';

/** What the field says while it is empty. */
export const livePlaceholder = ({ step, isEnding }: Live): string => {
  if (step === 'opening') return 'Abrindo o microfone…';
  if (step === 'paused') return 'Pausado. Toque no microfone para voltar';
  return isEnding ? 'Ainda está aí? Vou parar de ouvir' : 'Ao vivo: pode falar';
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
/** That it listens, seen from across the room; and, once nobody speaks, when what was said goes. */
export function LiveLine({ live: { step, goesIn } }: Readonly<{ live: Live }>) {
  if (step === 'off') return null;
  return (
    <span className="ta-live" data-step={step} aria-hidden="true">
      {goesIn === null ? null : <i key={goesIn} style={{ animationDuration: `${goesIn}ms` }} />}
    </span>
  );
}
