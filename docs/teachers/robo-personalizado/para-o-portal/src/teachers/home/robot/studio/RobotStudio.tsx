import { useEffect, useRef } from 'react';
import { reducedMotion } from '../../device';
import { openRobot } from '../awake';
import type { KeptLook } from '../wardrobe/look';
import { mountStudio, type Aside } from './studio';

/** The dressing room of the teacher's robot. Loaded only when it is opened (`lazy`): nothing of it
 * comes with the portal. */
export default function RobotStudio({
  look,
  asides,
  onKeep,
  onKeepAsides,
  onClose,
}: Readonly<{
  look: KeptLook | null;
  asides?: readonly (Aside | null)[];
  onKeep: (look: KeptLook) => void | Promise<void>;
  onKeepAsides?: (asides: readonly (Aside | null)[]) => void;
  onClose: () => void;
}>) {
  const place = useRef<HTMLDivElement>(null);
  // The room is made once: what it is told later is read when it is needed.
  const now = useRef({ look, asides, onKeep, onKeepAsides, onClose });
  useEffect(() => {
    now.current = { look, asides, onKeep, onKeepAsides, onClose };
  });
  useEffect(() => {
    const studio = mountStudio(place.current!, {
      kept: now.current.look,
      ...(now.current.asides && { asides: now.current.asides }),
      open: openRobot,
      still: reducedMotion(),
      keep: (next) => now.current.onKeep(next),
      keepAsides: (next) => now.current.onKeepAsides?.(next),
      close: () => now.current.onClose(),
    });
    return () => studio.close();
  }, []);
  return <div ref={place} className="rs-host" />;
}
