import { Mic, Pause, X } from 'lucide-react';
import { useRef, type MouseEvent } from 'react';
import type { Live } from './use-live';
import './live.css';

/** At the end of the field while it is live: to be quiet for a while, and to end it. */
export function LiveEnd({ live }: Readonly<{ live: Live }>) {
  const isPaused = live.step === 'paused';
  return (
    <>
      <button
        type="button"
        className="ta-mic ta-live-hold"
        data-hears={live.look.step === 'hearing'}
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
  /** It comes under the finger that turned it on, and the end of that touch is not for it. From a keyboard there is none. */
  const isTouched = useRef(false);
  const click = ({ detail }: MouseEvent) => {
    if (detail === 0 || isTouched.current) act();
  };
  return (
    <>
      <button
        type="button"
        className="ta-mic ta-live-hold"
        data-on={!isPaused && live.step !== 'opening'}
        data-hears={live.look.step === 'hearing'}
        aria-label={label}
        title={label}
        onPointerDown={() => {
          isTouched.current = true;
        }}
        onClick={click}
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
/** Whether the robot is seen to listen: live, while somebody speaks and, without it, with the field `open`. */
export const isListening = ({ step }: Live, open: boolean) =>
  step === 'off' ? open : step === 'hearing';
