import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type CouncilLiveCommandV1,
  type CouncilLiveFailureV1,
  type CouncilLiveRoomV1,
} from '../../../../../shared/gradebook-contracts/council/council-live-v1';
import { commandLiveV1, followRoomV1 } from './council-live-client-v1';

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
  /** The room asked for and not answered yet: its screen shows at once, the QR when it comes. */
  const [opening, setOpening] = useState(false);
  const [connected, setConnected] = useState(true);
  // The room's QR on the screen again, for someone arriving late.
  const [showingCode, setShowingCode] = useState(false);
  /** This screen chose what the phones see (it opened or started the vote, or a class or a student
   * was chosen on it); until then it follows the room and sends it nothing, so another screen
   * opening the Conselho during the meeting never takes the phones. */
  const [leads, setLeads] = useState(false);
  const lead = useCallback(() => setLeads(true), []);
  /** Someone in the room votes by phone. */
  const phones = room?.participants.some((person) => person.votes) ?? false;
  /** The Centro's own votes beside the phones': hidden until asked for, or left open when the first
   * phone arrives in the middle of a count. With no phone they are the only way to vote. */
  const [manual, setManual] = useState({ phones, open: false });
  if (manual.phones !== phones)
    setManual({
      phones,
      open: phones && room?.tally.revealed === false && room.tally.unknown.length > 0,
    });
  const code = room?.code ?? null;
  const codeRef = useRef(code);
  codeRef.current = code;

  // A room gone takes this screen's lead with it: the next meeting, opened on another, is followed.
  const forget = useCallback(() => {
    setRoom(null);
    setShowingCode(false);
    setLeads(false);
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
        else show(result.room);
        return result.room;
      }
      // A room that ended or is gone (past its hours) is simply no longer there.
      if (result.state === 'ended' || result.state === 'not-found') forget();
      else setFailure(result.state);
      return null;
    },
    [forget, show],
  );

  // Coming back to the Conselho (a reload, the menu, another computer, another account) goes back
  // to the school's room: the server keeps which one (BN-DEC-073).
  useEffect(() => {
    void commandLiveV1({ operation: 'mine' }).then((result) => {
      if (result.state === 'ready') take(result);
    });
  }, [take]);

  useEffect(() => {
    if (!code) return;
    const line = followRoomV1(code, {
      room: (next) => {
        if (next.code !== codeRef.current) return;
        show(next);
        // The room heard again: its silence is over.
        setFailure((current) => (current === 'unavailable' ? null : current));
      },
      ended: forget,
      connected: setConnected,
      poll: () =>
        commandLiveV1({ operation: 'state', code }).then((result) => take(result) !== null),
    });
    return line.close;
  }, [code, forget, take, show]);

  // One command after the other, in the order given: a + sent right after another student reaches
  // the room after that student.
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const run = useCallback(
    (command: CouncilLiveCommandV1) => {
      const turn = queue.current.then(async () => {
        setBusy(true);
        try {
          return take(await commandLiveV1(command));
        } finally {
          setBusy(false);
        }
      });
      queue.current = turn.catch(() => undefined);
      return turn;
    },
    [take],
  );
  const send = useCallback(
    (command: CommandOfV1) => {
      if (command.operation === 'start') lead();
      return codeRef.current
        ? run({ ...command, code: codeRef.current } as CouncilLiveCommandV1)
        : Promise.resolve(null);
    },
    [run, lead],
  );
  /** The school's room, looked for again by a screen that has none (opened before the meeting):
   * null when there is none, undefined when it did not answer. */
  const find = useCallback(async () => {
    const result = await commandLiveV1({ operation: 'mine' });
    if (result.state !== 'ready' && result.state !== 'not-found' && result.state !== 'ended') {
      setFailure(result.state);
      return undefined;
    }
    const found = take(result);
    // For the command that follows, before React has drawn the room.
    codeRef.current = found?.code ?? null;
    return found;
  }, [take]);
  return {
    room,
    find,
    failure,
    busy,
    opening,
    connected,
    showingCode,
    setShowingCode,
    phones,
    manual: !phones || manual.open,
    toggleManual: () => setManual((current) => ({ ...current, open: !current.open })),
    leads,
    lead,
    // The school's room still open is given again instead of a second one, whoever opens it; a new
    // one shows the year the Conselho is looking at.
    open: (year: number | null) => {
      lead();
      setOpening(true);
      return run(year ? { operation: 'open', year } : { operation: 'open' }).finally(() =>
        setOpening(false),
      );
    },
    send,
  };
}
export type CouncilLiveV1 = ReturnType<typeof useCouncilLiveV1>;
