import { Volume2, VolumeX } from 'lucide-react';
import type { Aloud } from './use-aloud';

/** In the field while the robot answers out loud: a touch, and it is quiet. */
export function AloudButton({ aloud: { voice, quiet } }: Readonly<{ aloud: Aloud }>) {
  if (voice === 'off') return null;
  const isSpeaking = voice === 'speaking';
  return (
    <button
      type="button"
      className="ta-mic ta-aloud"
      data-hears={isSpeaking}
      aria-label="Calar o robô"
      title="Calar o robô"
      onClick={quiet}
    >
      {isSpeaking ? <Volume2 size={18} /> : <VolumeX size={18} />}
    </button>
  );
}
