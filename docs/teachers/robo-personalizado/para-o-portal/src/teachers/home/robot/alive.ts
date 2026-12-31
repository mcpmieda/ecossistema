import type { News, OneRobot, RobotScene } from './scene';

/*
 * Who looks after the robot. A device may take its drawing away when memory is short or the page was put
 * aside, stop asking for its pictures, or end the worker where it lives; and the page would go on showing
 * its last picture, as if nothing were wrong. Here it is asked whether it is there, its pictures are seen
 * to arrive, and when they do not another robot takes its place, as the one before it was.
 */

/** Where it is drawn: apart from the page, or along with it. */
type Where = 'apart' | 'here';
export type FromRobot = News | { is: 'awake' } | { is: 'here'; ask: number; drawn: number };
/** A robot on a canvas of its own, wherever it lives. */
export type Body = RobotScene & {
  readonly canvas: HTMLCanvasElement;
  /** Asks whether it is there: it answers `here`. */
  readonly ask: (ask: number) => void;
  readonly end: OneRobot['end'];
};
export type Trouble = {
  /** It stopped, it is back, or it does not come back. A slip is one thing that failed, with the robot going on. */
  is: 'away' | 'back' | 'gone' | 'slip';
  /** In a few letters, for whoever has to find out: why, how many times and where it was. */
  code: string;
  what: string;
};
export type LiveRobot = RobotScene & {
  /** What it is drawn on now, which goes with it from page to page; another takes its place there. */
  readonly canvas: HTMLCanvasElement;
  /** Whoever wants to know when it stops, and when it is back. */
  readonly hear: (told: (trouble: Trouble) => void) => void;
  /** One more time, when it was given up. */
  readonly again: () => void;
  readonly end: () => void;
};

/** G: the drawing was taken. P: it does not answer. Q: no new pictures. T: they do not reach the page. E: an error. */
type Cause = 'G' | 'P' | 'Q' | 'T' | 'E' | 'R';

const EVERY = 1000;
/** How long without a new picture, without an answer (it may only be busy), and the same while it gets ready. */
const LATE = 4000;
const SILENT = 8000;
const LATE_AT_FIRST = 14_000;
/** How long a drawing that was taken has to be given back. */
const GIVEN_BACK = 900;
/** After this long without trouble, what happened before does not count. */
const FORGIVEN = 45_000;
const MOST = 5;
/** The first changes are seen to arrive; later only one of them now and then. */
const SEEN_FIRST = 3;
const SEEN_EACH = 20_000;

const pause = (time: number) => new Promise<void>((done) => setTimeout(done, time));

let small: HTMLCanvasElement | undefined;
/** What there is on a canvas of the page now, as one number; none when it cannot be known. */
function print(canvas: HTMLCanvasElement): number | null {
  const [wide, tall] = [40, 54];
  small ??= Object.assign(document.createElement('canvas'), { width: wide, height: tall });
  try {
    const pen = small.getContext('2d', { willReadFrequently: true })!;
    pen.clearRect(0, 0, wide, tall);
    pen.drawImage(canvas, 0, 0, wide, tall);
    return pen.getImageData(0, 0, wide, tall).data.reduce((sum, dot) => (Math.imul(sum, 31) + dot) | 0, 7);
  } catch {
    return null;
  }
}

export async function steady(
  make: (where: Where, hear: (news: FromRobot) => void) => Promise<Body>,
  still: boolean,
): Promise<LiveRobot> {
  const listeners: ((trouble: Trouble) => void)[] = [];
  /** What it was asked last, to ask it of another. */
  const asked: { [Call in 'fit' | 'show' | 'wear' | 'feel' | 'live']?: Parameters<RobotScene[Call]> } = {};
  let body: Body;
  let where: Where;
  let made = 0;
  let isReady = false;
  let isRemaking = false;
  /** One has gone and the other is not here yet: what is asked waits. */
  let isBetween = false;
  let isGone = false;
  let isEnded = false;
  let wrong: { cause: Cause; what: string } | null = null;
  let dressed: (() => void) | undefined;
  let tries = 0;
  let since = 0;
  let [heard, moved, looked, taken] = [0, 0, 0, 0];
  let drawn = -1;
  let asks = 0;
  let checks = 0;
  let checked = 0;
  let later: ReturnType<typeof setTimeout> | undefined;

  const isSeen = () => asked.live?.[0] === true;
  /** With nothing to put on, it is ready as it comes. */
  const isDressed = () => isReady || !asked.wear;
  const tell = (is: Trouble['is'], code: string, what = '') => {
    for (const told of listeners) told({ is, code, what });
  };
  /** A device that took it twice gets one with fewer dots, which asks less of it. */
  const spare = ([wide, tall, dense]: Parameters<RobotScene['fit']>): Parameters<RobotScene['fit']> => [
    wide,
    tall,
    tries > 1 ? Math.min(dense, 1) : dense,
  ];
  const start = () => {
    heard = moved = looked = since = performance.now();
    drawn = -1;
  };

  /** What a robot tells; one that is no longer here is not listened to. */
  const listen = (mine: number) => (news: FromRobot) => {
    if (mine !== made || isEnded) return;
    const now = performance.now();
    heard = now;
    if (news.is === 'here' && news.drawn !== drawn) {
      drawn = news.drawn;
      moved = now;
    }
    if (news.is === 'worn') {
      isReady = true;
      dressed?.();
    }
    if (news.is === 'failed') tell('slip', `E0${where === 'apart' ? 'a' : 'b'}`, news.what);
    if (news.is === 'lost') taken = now;
    if (news.is === 'back') {
      taken = 0;
      tell('back', 'G0');
    }
    if (news.is === 'broken') {
      wrong = { cause: 'E', what: news.what };
      if (isSeen()) void remake();
    }
  };
  /** One more, in the first place where it can be. */
  async function one(places: readonly Where[]): Promise<Body> {
    let why: unknown;
    for (const place of places) {
      made += 1;
      try {
        const next = await make(place, listen(made));
        where = place;
        return next;
      } catch (error) {
        why = error;
      }
    }
    throw why;
  }

  async function remake() {
    if (isRemaking || isEnded || isGone || !wrong) return;
    isRemaking = true;
    const { cause, what } = wrong;
    wrong = null;
    if (performance.now() - since > FORGIVEN) tries = 0;
    tries += 1;
    const code = `${cause}${tries}${where === 'apart' ? 'a' : 'b'}`;
    tell('away', code, what);
    const old = body;
    isBetween = true;
    made += 1;
    old.end();
    clearTimeout(later);
    // Where its pictures do not arrive, or after a few times, it is drawn along with the page.
    const places: readonly Where[] = cause === 'T' || tries > 2 || where === 'here' ? ['here'] : ['apart', 'here'];
    try {
      if (tries > MOST) throw new Error(what || cause);
      const next = await one(places);
      if (isEnded) return next.end();
      body = next;
      isBetween = isReady = false;
      taken = 0;
      start();
      if (asked.fit) next.fit(...spare(asked.fit));
      if (asked.show) next.show(...asked.show);
      if (asked.feel) next.feel(...asked.feel);
      if (asked.wear) {
        const ready = new Promise<void>((done) => (dressed = done));
        next.wear(...asked.wear);
        // It comes already dressed, in the place of the picture of the other.
        await Promise.race([ready, pause(5000)]);
      }
      old.canvas.replaceWith(next.canvas);
      next.live(isSeen());
      start();
      isRemaking = false;
      checks = 0;
      tell('back', code, what);
      if (wrong) void remake();
      else check();
    } catch (error) {
      isRemaking = false;
      isGone = isBetween = true;
      tell('gone', code, what || String(error));
    }
  }

  const look = () => {
    const now = performance.now();
    const isLate = now - looked > EVERY * 2.5;
    looked = now;
    if (isRemaking || isGone) return;
    if (wrong && isSeen()) return void remake();
    if (taken) {
      if (!isSeen()) taken = now;
      else if (now - taken > GIVEN_BACK) {
        taken = 0;
        wrong = { cause: 'G', what: '' };
        void remake();
      }
      return;
    }
    body.ask((asks += 1));
    // Nobody sees it, or it was the page that stopped for a while: nothing is known of it.
    if (!isSeen() || still || isLate) return void (heard = moved = now);
    const late = (most: number) => (isDressed() ? most : LATE_AT_FIRST);
    if (now - heard > late(SILENT)) wrong = { cause: 'P', what: '' };
    else if (now - moved > late(LATE) && now - heard < EVERY * 2) wrong = { cause: 'Q', what: '' };
    if (wrong) void remake();
  };

  /** Whether its pictures reach the page: it hardly ever stands so still that two of them are the same. */
  function check() {
    clearTimeout(later);
    if (still || where !== 'apart') return;
    later = setTimeout(async () => {
      const now = performance.now();
      if (checks >= SEEN_FIRST && now - checked < SEEN_EACH) return;
      const mine = made;
      const isFit = () => mine === made && isDressed() && !isRemaking && !taken && isSeen() && !document.hidden && asked.feel?.[0] !== 'nap' && body.canvas.isConnected;
      if (!isFit()) return;
      checks += 1;
      checked = now;
      const from = drawn;
      const first = print(body.canvas);
      if (first === null) return;
      for (let time = 0; time < 5; time += 1) {
        await pause(500);
        if (!isFit() || print(body.canvas) !== first) return;
      }
      body.ask((asks += 1));
      await pause(300);
      if (!isFit() || drawn - from < 20 || print(body.canvas) !== first) return;
      // It may only be standing still. Turned a little, its picture has to change.
      const view = asked.show?.[0];
      if (view) {
        body.show({ ...view, turn: view.turn + 0.2 });
        await pause(700);
        const isTheSame = print(body.canvas) === first;
        if (mine === made) body.show(...asked.show!);
        if (!isFit() || !isTheSame) return;
      }
      wrong = { cause: 'T', what: '' };
      void remake();
    }, 900);
  }

  body = await one(['apart', 'here']);
  start();
  const clock = setInterval(look, EVERY);

  /** Kept, and asked of whoever is here now. */
  const keep =
    <Call extends keyof typeof asked>(call: Call) =>
    (...said: Parameters<RobotScene[Call]>) => {
      asked[call] = said as never;
      if (!isBetween) (body[call] as (...all: typeof said) => void)(...said);
    };
  return {
    get canvas() {
      return body.canvas;
    },
    fit: (...said) => {
      if (!said[0] || !said[1]) return;
      asked.fit = said;
      if (!isBetween) body.fit(...spare(said));
    },
    show: (...said) => {
      keep('show')(...said);
      check();
    },
    wear: (...said) => {
      keep('wear')(...said);
      check();
    },
    feel: keep('feel'),
    live: (isOn) => {
      const wasOn = isSeen();
      keep('live')(isOn);
      if (!isOn || wasOn) return;
      heard = moved = performance.now();
      if (taken) taken = heard;
      if (isGone) again();
      else if (wrong) void remake();
    },
    touch: () => isBetween || body.touch(),
    tick: () => isBetween || body.tick(),
    look: (to) => isBetween || body.look(to),
    hello: (id) => isBetween || body.hello(id),
    hear: (told) => void listeners.push(told),
    again,
    end: () => {
      isEnded = true;
      clearInterval(clock);
      clearTimeout(later);
      body.end();
    },
  };
  function again() {
    if (!isGone) return;
    isGone = false;
    tries = 1;
    since = performance.now();
    wrong = { cause: 'R', what: '' };
    void remake();
  }
}
