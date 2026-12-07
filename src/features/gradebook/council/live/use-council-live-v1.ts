import { useCallback, useEffect, useRef, useState } from 'react';
import {
  councilLiveCodeV1,
  type CouncilLiveCommandV1,
  type CouncilLiveFailureV1,
  type CouncilLiveRoomV1,
} from '../../../../../shared/gradebook-contracts/council/council-live-v1';
import { commandLiveV1, followRoomV1 } from './council-live-client-v1';

/** The room's code kept in this browser while the room lasts, so that a reload, the menu or
 * another class always goes back to the same room: one meeting, one code. Only the code is kept;
 * who is in the room stays in the room. */
const CODE_KEY_V1 = 'gradebook-council-live-room';
function keptCodeV1(): string | null {
  try {
    const kept = councilLiveCodeV1.safeParse(localStorage.getItem(CODE_KEY_V1));
    return kept.success ? kept.data : null;
  } catch {
    return null;
  }
}
function keepCodeV1(code: string | null) {
  try {
    if (code) localStorage.setItem(CODE_KEY_V1, code);
    else localStorage.removeItem(CODE_KEY_V1);
  } catch {
    // Storage refused: a reload asks for a new room.
  }
}
type CommandOfV1 = CouncilLiveCommandV1 extends infer C
  ? C extends { code: string }
    ? Omit<C, 'code'>
    : never
  : never;

/** The coordinator's room: opening it, every command on it and its live line. */
export function useCouncilLiveV1() {
  const [room, setRoom] = useState<CouncilLiveRoomV1 | null>(null);
  const [failure, setFailure] = useState<CouncilLiveFailureV1 | null>(null);
  const [busy, setBusy] = useState(false);
  const [connected, setConnected] = useState(true);
  // The room's QR on the screen again, for someone arriving late.
  const [showingCode, setShowingCode] = useState(false);
  const code = room?.code ?? null;
  const codeRef = useRef(code);
  codeRef.current = code;

  const forget = useCallback(() => {
    keepCodeV1(null);
    setRoom(null);
    setShowingCode(false);
  }, []);
  // A view older than the one on screen (an answer a later broadcast overtook) is dropped.
  const show = useCallback(
    (next: CouncilLiveRoomV1) =>
      setRoom((current) =>
        current?.code === next.code && current.revision > next.revision ? current : next,
      ),
    [],
  );
  const take = useCallback(
    (result: Awaited<ReturnType<typeof commandLiveV1>>) => {
      if (result.state === 'ready') {
        setFailure(null);
        if (result.room.phase === 'ended') forget();
        else {
          keepCodeV1(result.room.code);
          show(result.room);
        }
        return result.room;
      }
      // A room that ended or is gone (past its hours) is simply no longer there.
      if (result.state === 'ended' || result.state === 'not-found') forget();
      else setFailure(result.state);
      return null;
    },
    [forget, show],
  );

  // Coming back to the Conselho goes back to the room left open.
  useEffect(() => {
    const kept = keptCodeV1();
    // Another person's room (a shared computer) is simply not this one's.
    if (kept)
      void commandLiveV1({ operation: 'state', code: kept }).then((result) =>
        result.state === 'not-authorized' ? keepCodeV1(null) : take(result),
      );
  }, [take]);

  useEffect(() => {
    if (!code) return;
    const line = followRoomV1(code, {
      room: (next) => {
        if (next.code === codeRef.current) show(next);
      },
      ended: forget,
      connected: setConnected,
      poll: () =>
        commandLiveV1({ operation: 'state', code }).then((result) => take(result) !== null),
    });
    return line.close;
  }, [code, forget, take, show]);

  const run = useCallback(
    async (command: CouncilLiveCommandV1) => {
      setBusy(true);
      try {
        return take(await commandLiveV1(command));
      } finally {
        setBusy(false);
      }
    },
    [take],
  );
  const send = useCallback(
    (command: CommandOfV1) =>
      codeRef.current
        ? run({ ...command, code: codeRef.current } as CouncilLiveCommandV1)
        : Promise.resolve(null),
    [run],
  );
  return {
    room,
    failure,
    busy,
    connected,
    showingCode,
    setShowingCode,
    // A room still open in this browser (another tab, a page that lost it) is taken again
    // instead of a second code.
    open: async () => {
      const kept = keptCodeV1();
      const again = kept ? await commandLiveV1({ operation: 'state', code: kept }) : null;
      if (again?.state === 'ready' && again.room.phase !== 'ended') return take(again);
      return run({ operation: 'open' });
    },
    send,
  };
}
export type CouncilLiveV1 = ReturnType<typeof useCouncilLiveV1>;
