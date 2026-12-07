import { useCallback, useEffect, useRef, useState } from 'react';
import {
  councilLiveCodeV1,
  type CouncilLiveCommandV1,
  type CouncilLiveFailureV1,
  type CouncilLiveRoomV1,
} from '../../../../../shared/gradebook-contracts/council/council-live-v1';
import { commandLiveV1, followRoomV1 } from './council-live-client-v1';

/** The room's code in the page's address (`?sala=`), so that a reload goes back to it: nothing is
 * kept in the browser's storage, and who is in the room stays in the room. */
const CODE_PARAM_V1 = 'sala';
function keepCodeV1(code: string | null) {
  const url = new URL(location.href);
  if (url.searchParams.get(CODE_PARAM_V1) === code) return;
  if (code) url.searchParams.set(CODE_PARAM_V1, code);
  else url.searchParams.delete(CODE_PARAM_V1);
  history.replaceState(history.state, '', url);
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
  const take = useCallback(
    (result: Awaited<ReturnType<typeof commandLiveV1>>) => {
      if (result.state === 'ready') {
        setFailure(null);
        if (result.room.phase === 'ended') forget();
        else {
          keepCodeV1(result.room.code);
          setRoom(result.room);
        }
        return result.room;
      }
      // A room that ended or is gone (past its hours) is simply no longer there.
      if (result.state === 'ended' || result.state === 'not-found') forget();
      else setFailure(result.state);
      return null;
    },
    [forget],
  );

  // A reload goes back to the room left open in this tab.
  useEffect(() => {
    const kept = councilLiveCodeV1.safeParse(
      new URLSearchParams(location.search).get(CODE_PARAM_V1),
    );
    if (kept.success) void commandLiveV1({ operation: 'state', code: kept.data }).then(take);
    else keepCodeV1(null);
  }, [take]);

  useEffect(() => {
    if (!code) return;
    const line = followRoomV1(code, {
      room: (next) => {
        if (next.code === codeRef.current) setRoom(next);
      },
      ended: forget,
      connected: setConnected,
      poll: () =>
        commandLiveV1({ operation: 'state', code }).then((result) => take(result) !== null),
    });
    return line.close;
  }, [code, forget, take]);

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
    open: () => run({ operation: 'open' }),
    send,
  };
}
export type CouncilLiveV1 = ReturnType<typeof useCouncilLiveV1>;
