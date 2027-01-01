import { Button } from '@heroui/react';
import { Volume2 } from 'lucide-react';
import type { Aloud } from './use-aloud';

/** In the field while the robot answers out loud: a touch, and it is quiet. */
export function AloudButton({ aloud: { voice, quiet } }: Readonly<{ aloud: Aloud }>) {
  if (voice === 'off') return null;
  return (
    <Button
      isIconOnly
      variant="ghost"
      className="ta-clip"
      aria-label="Calar o robô"
      onPress={quiet}
    >
      <Volume2 size={18} />
    </Button>
  );
}
