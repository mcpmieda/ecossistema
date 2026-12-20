/** How often the line asks the room whether it still hears, and how long it waits for the answer:
 * a dead line is noticed within 20 s, and a slow one (seconds to answer) is not taken for dead. */
const PING_MS_V1 = 10_000;
const PONG_MS_V1 = 10_000;

/**
 * A room's live line: reconnects at 1 s, 2 s, 4 s… up to 15 s, and while it stays down for 10 s
 * (a Wi-Fi that blocks WebSockets, or the local preview, which has none) asks `poll` every 3 s
 * instead; then it is connected while the polls are answered. A 'ping' the room does not answer is
 * a line down as well: a Wi-Fi without internet keeps a dead socket open for minutes. A line the
 * room replaced with a newer one (the same phone in another tab) asks by request until `reopen`
 * (the tab shown again): two tabs taking the line from each other would both keep "reconnecting".
 * Used by the phones and by the coordinator's screen.
 */
export function connectLiveV1(
  path: string,
  on: {
    readonly message: (data: unknown) => void;
    readonly connected: (connected: boolean) => void;
    readonly poll: () => Promise<boolean>;
    /** A hidden tab does not reconnect on its own, only on `reopen`. */
    readonly hiddenWaits?: boolean;
  },
): { reopen: () => void; close: () => void; send: (text: string) => boolean } {
  let socket: WebSocket | null = null;
  let delay = 1_000;
  let closed = false;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let fallback: ReturnType<typeof setTimeout> | undefined;
  let ping: ReturnType<typeof setInterval> | undefined;
  let pong: ReturnType<typeof setTimeout> | undefined;
  let poll: ReturnType<typeof setInterval> | undefined;

  const armFallback = () => {
    // A socket that neither opens nor fails (some Wi-Fi hold the upgrade) is down as well.
    fallback ??= setTimeout(() => {
      // Connected or not, the first poll says it at once; an answer that comes after the socket
      // opened again says nothing (a request that hung on a Wi-Fi without internet).
      const ask = () =>
        void on.poll().then((connected) => {
          if (poll) on.connected(connected);
        });
      ask();
      poll ??= setInterval(ask, 3_000);
    }, 10_000);
  };
  const disarmFallback = () => {
    clearTimeout(fallback);
    clearInterval(poll);
    fallback = poll = undefined;
  };
  const stop = () => {
    clearTimeout(retry);
    clearInterval(ping);
    clearTimeout(pong);
    pong = undefined;
    if (socket) socket.onclose = socket.onmessage = null;
    socket?.close();
    socket = null;
  };
  /** The line is down: say so, ask by request meanwhile, and open it again a while later. */
  const down = () => {
    // While the polls answer, a socket that fails again changes nothing on screen.
    if (!poll) on.connected(false);
    armFallback();
    retry = setTimeout(() => {
      if (!on.hiddenWaits || document.visibilityState !== 'hidden') open();
    }, delay);
    delay = Math.min(delay * 2, 15_000);
  };
  const open = () => {
    stop();
    armFallback();
    const scheme = location.protocol === 'https:' ? 'wss' : 'ws';
    let current: WebSocket;
    try {
      current = new WebSocket(`${scheme}://${location.host}${path}`);
    } catch {
      // A browser that refuses the socket outright (some throw instead of failing it): down.
      return down();
    }
    socket = current;
    current.onopen = () => {
      disarmFallback();
      on.connected(true);
      ping = setInterval(() => {
        current.send('ping');
        pong ??= setTimeout(() => {
          stop();
          down();
        }, PONG_MS_V1);
      }, PING_MS_V1);
    };
    current.onmessage = (event) => {
      // Whatever the room says shows the line alive; only then the next drop retries at 1 s again
      // (a network that takes the socket and drops it at once would retry every second).
      clearTimeout(pong);
      pong = undefined;
      delay = 1_000;
      if (event.data === 'pong') return;
      try {
        on.message(JSON.parse(String(event.data)));
      } catch {
        // Not a message of the room.
      }
    };
    current.onclose = (event) => {
      clearInterval(ping);
      clearTimeout(pong);
      pong = undefined;
      if (event.reason === 'replaced') {
        // Another tab of this phone has the line (or a reconnection that reached the room late):
        // this one asks by request until it is shown again, without taking the line back.
        socket = null;
        armFallback();
        return;
      }
      down();
    };
  };
  const close = () => {
    closed = true;
    stop();
    disarmFallback();
  };

  open();
  return {
    reopen: () => {
      if (closed) return;
      delay = 1_000;
      open();
    },
    close,
    /** Sends on the open socket; false while there is none (the caller asks by request). */
    send: (text) => {
      if (socket?.readyState !== WebSocket.OPEN) return false;
      try {
        socket.send(text);
        return true;
      } catch {
        return false;
      }
    },
  };
}
