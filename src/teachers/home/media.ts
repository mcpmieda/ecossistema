import { useMemo, useSyncExternalStore } from 'react';

/** Whether the screen is as `media` says, also when it turns. */
export function useMedia(media: string): boolean {
  const { hear, read } = useMemo(() => {
    const list = matchMedia(media);
    return {
      hear: (changed: () => void) => {
        list.addEventListener('change', changed);
        return () => list.removeEventListener('change', changed);
      },
      read: () => list.matches,
    };
  }, [media]);
  return useSyncExternalStore(hear, read);
}
