import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { SCREEN_SIZES_V1, type LeversV1, type ScreenMovesV1, type ScreenShapeV1 } from '../../../shared/teachers/board-v1';
import type { Box } from '../../../src/teachers/home/box/box';
import { Screen } from '../../../src/teachers/home/box/screen';
import './gallery.css';

const SCREENS = import.meta.glob<string>('./screens/*.html', { eager: true, query: '?raw', import: 'default' });
const asked = new URLSearchParams(location.search);
type Shown = { drawn: string; moves: ScreenMovesV1; levers?: LeversV1; figures?: Record<string, Blob>; letters?: Record<string, Blob> };
const shapeOf = (drawn: string): ScreenShapeV1 => (drawn.includes('viewBox="0 0 900') ? 'tall' : 'wide');

/** One screen, as the portal shows it; the proof changes what is in it by `window.tela`. */
function Gallery() {
  const [shown, setShown] = useState<Shown>({
    drawn: SCREENS[`./screens/${asked.get('tela') ?? 'rampa'}.html`]!,
    moves: (asked.get('movimento') as ScreenMovesV1 | null) ?? 'moving',
  });
  const box = useRef<Pick<Box, 'check' | 'picture'>>(null);
  const heard = useRef<unknown[]>([]);
  useEffect(() => {
    Object.assign(window, { tela: { SCREENS, box, heard: heard.current, show: (next: Partial<Shown>) => setShown((now) => ({ ...now, ...next })) } });
  }, []);
  const hear = (is: string) => (what?: unknown) => void heard.current.push([is, what, performance.now()]);
  const shape = shapeOf(shown.drawn);
  const { width, height } = SCREEN_SIZES_V1[shape];
  return (
    <main className={shape} data-ratio={width / height}>
      <Screen ref={box} title="Tela" shape={shape} {...shown} onReady={hear('ready')} onLevers={hear('levers')} onBroken={hear('broken')} onTired={hear('tired')} />
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<Gallery />);
