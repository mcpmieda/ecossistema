import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
} from 'react';
import type {
  LeversV1,
  ScreenMovesV1,
  ScreenShapeV1,
} from '../../../../shared/teachers/board-v1';
import { talkToBox, type Box } from './box';
import type { FromBox, PulledLever } from './talk';
import './screen.css';

const NONE: Readonly<Record<string, Blob>> = {};

/**
 * A screen of a board, in the closed box (docs/teachers/LOUSA-E-LABORATORIO.md, 5.4). The same frame shows one drawing
 * after the other: only a new `drawn`, `shape`, `figures` or `letters` opens it again, by identity.
 */
export function Screen({
  title,
  drawn,
  shape,
  moves,
  figures = NONE,
  letters = NONE,
  levers,
  onLevers,
  onReady,
  onBroken,
  onTired,
  ref,
}: Readonly<{
  title: string;
  drawn: string;
  shape: ScreenShapeV1;
  moves: ScreenMovesV1;
  /** By the mark of their place in the drawing. */
  figures?: Readonly<Record<string, Blob>>;
  /** Letters that the device may not have, by the name of the family. */
  letters?: Readonly<Record<string, Blob>>;
  /** Where they go. The ones that `onLevers` gave may come back here as they are. */
  levers?: LeversV1;
  onLevers?: (levers: LeversV1) => void;
  onReady?: (levers: readonly PulledLever[]) => void;
  /** It does not open, in words for whoever draws it again. */
  onBroken?: (why: string) => void;
  /** The machine does not keep up: the movement is slower, or has stopped. */
  onTired?: (stopped: boolean) => void;
  ref?: Ref<Pick<Box, 'check' | 'picture'>>;
}>) {
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<Box | null>(null);
  const given = useRef(new WeakSet<LeversV1>());
  const [hung, setHung] = useState<string | null>(null);
  const isHung = hung === drawn;

  const hear = useEffectEvent((said: FromBox) => {
    if (said.is === 'ready') onReady?.(said.levers);
    else if (said.is === 'broken') onBroken?.(said.why);
    else if (said.is === 'tired') onTired?.(said.stopped);
    else {
      given.current.add(said.levers);
      onLevers?.(said.levers);
    }
  });
  const silent = useEffectEvent(() => {
    setHung(drawn);
    onBroken?.('A tela não respondeu');
  });
  // Before the browser reads the page of the box, which speaks first.
  useLayoutEffect(() => {
    if (isHung) return undefined;
    const open = talkToBox(
      frame.current!,
      (said) => hear(said),
      () => silent(),
    );
    box.current = open;
    return () => open.close();
  }, [isHung]);
  const open = useEffectEvent(() =>
    box.current?.open({ drawn, shape, moves, levers: levers ?? {}, figures, letters }),
  );
  useEffect(() => {
    if (!isHung) open();
  }, [isHung, drawn, shape, figures, letters]);
  useEffect(() => box.current?.set({ moves }), [moves]);
  useEffect(() => {
    if (levers && !given.current.has(levers)) box.current?.set({ levers });
  }, [levers]);
  useImperativeHandle(ref, () => ({
    check: async () => (await box.current?.check()) ?? null,
    picture: async (...how) => (await box.current?.picture(...how)) ?? null,
  }));

  return isHung ? null : (
    <iframe ref={frame} className="tr-box" title={title} src="/tela" sandbox="allow-scripts" />
  );
}
