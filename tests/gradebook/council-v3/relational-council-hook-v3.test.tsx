// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useRelationalCouncilV3 } from '../../../src/features/gradebook/council/use-relational-council-v3';
import { requestRelationalCouncilV3 } from '../../../src/features/gradebook/council/relational-council-client-v3';
import { LiveRefreshScopeV1 } from '../../../src/shared/live-data/live-refresh-scope-v1';
import { notifyLiveChangeV1 } from '../../../src/shared/live-data/live-refresh-v1';
import { readStampV1 } from '../../../src/features/gradebook/records/student-records-read-v1';
import { mockSecureJitterV1 } from '../../live-data/secure-jitter-fixture';

// The hook keeps the classes of each year while its module lives: every test reads a year of its own.
const shared = vi.hoisted(() => ({ year: 2100 as number | null }));
vi.mock('../../../src/platform/gradebook-year-context', () => ({
  useGradebookYear: () => ({ year: shared.year }),
}));
vi.mock('../../../src/features/gradebook/council/relational-council-client-v3');

type Answer = Awaited<ReturnType<typeof requestRelationalCouncilV3>>;
type Request = Parameters<typeof requestRelationalCouncilV3>[0];
const UNAVAILABLE: Answer = { contractVersion: 3, state: 'unavailable' };
const IDLE = { classes: false, workspace: false, command: false };
const LABELS: Record<number, string> = { 10: '6A', 11: '6B' };
const tally = (pending: number) => ({ approved: 0, rejected: 0, pending, forInformation: 0 });
let year = 2100;
/** The classes of the year, each with one student still to be deliberated on. */
const catalog = (...ids: number[]): Answer => ({
  contractVersion: 3,
  state: 'ready',
  operation: 'classes',
  year,
  classes: ids.map((id) => ({ id, label: LABELS[id]!, tally: tally(1) })),
});
/** The hook reads only the summary of a class: one student to deliberate on, still pending. */
const workspaceOf = (id: number, state: 'not-opened' | 'open' = 'not-opened') => ({
  context: { year },
  classGroup: { id, label: LABELS[id]!, name: `${LABELS[id]!} SINTETICA` },
  session: { state },
  summary: {
    total: 1,
    decided: 0,
    pending: 1,
    approved: 0,
    rejected: 0,
    absence: 0,
    forInformation: 0,
  },
  students: [],
});
const read = (id: number): Answer => ({
  contractVersion: 3,
  state: 'ready',
  operation: 'workspace',
  workspace: workspaceOf(id),
});
/** An answer that only comes when the test gives it. */
function held() {
  let give!: (answer: Answer) => void;
  const answer = new Promise<Answer>((done) => {
    give = done;
  });
  return { answer, give };
}

let active = true;
const wrapper = ({ children }: { children: ReactNode }) => (
  <LiveRefreshScopeV1 active={active}>{children}</LiveRefreshScopeV1>
);
const send = vi.mocked(requestRelationalCouncilV3);
/** What the Conselho answers to each kind of request, until a test says otherwise. */
function answering(
  answers: Partial<Record<Request['operation'], (request: Request) => Answer | Promise<Answer>>>,
) {
  send.mockImplementation(async (request) => {
    const answer = answers[request.operation];
    if (!answer) throw new Error(`unexpected-council-request:${request.operation}`);
    return answer(request);
  });
}
const classId = (request: Request) => ('classId' in request ? request.classId : 0);
const asked = () => send.mock.calls.map(([request]) => request.operation);
const advance = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
const windowReturns = async () => {
  await act(async () => {
    window.dispatchEvent(new Event('focus'));
  });
  await advance(250);
};
/** Mounts the Conselho and waits for its classes. */
async function enter() {
  const hook = renderHook(() => useRelationalCouncilV3(), { wrapper });
  await act(async () => {});
  return hook;
}
type Hook = Awaited<ReturnType<typeof enter>>;
async function choose(hook: Hook, id: number | null) {
  await act(async () => {
    await hook.result.current.selectClass(id);
  });
}
/** The tab of the Conselho is left and shown again. */
async function comeBack(hook: Hook) {
  active = false;
  hook.rerender();
  active = true;
  hook.rerender();
  await act(async () => {});
}

beforeEach(() => {
  active = true;
  year += 1;
  shared.year = year;
  sessionStorage.clear();
  vi.useFakeTimers();
  vi.resetAllMocks();
  mockSecureJitterV1(0);
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
/** The stamp of the Banco's data as the server tells it; returns how often it was asked for. */
function stamped(stamp: { value: string }) {
  const fetcher = vi.fn(async () =>
    Response.json({ contractVersion: 1, state: 'stamp', stamp: stamp.value, grades: stamp.value }),
  );
  vi.stubGlobal('fetch', fetcher);
  return () => fetcher.mock.calls.length;
}

describe('relational Council V3 hook: coming back to the tab', () => {
  it('reads the classes again quietly, and not more often than every 30 s', async () => {
    answering({ classes: () => catalog(10) });
    const hook = await enter();
    expect(asked()).toEqual(['classes']);
    // Back too soon after the reading: the classes on screen are still good.
    await advance(29_000);
    await comeBack(hook);
    expect(asked()).toEqual(['classes']);
    await advance(1_000);
    const again = held();
    answering({ classes: () => again.answer });
    await comeBack(hook);
    expect(send.mock.calls.map(([request]) => request)).toEqual([
      { contractVersion: 3, operation: 'classes', year, whole: true, recorded: true },
      { contractVersion: 3, operation: 'classes', year, whole: true, recorded: true },
    ]);
    // Nothing says it is reading, and the classes read before stay meanwhile.
    expect(hook.result.current.busy).toEqual(IDLE);
    expect(hook.result.current.classes.map((item) => item.id)).toEqual([10]);
    await act(async () => again.give(catalog(10, 11)));
    expect(hook.result.current.classes.map((item) => item.id)).toEqual([10, 11]);
    expect(hook.result.current.stale).toBe(false);
    expect(hook.result.current.failure).toBeNull();
    // The 30 s count again from the reading that just arrived.
    await advance(29_000);
    await comeBack(hook);
    expect(asked()).toEqual(['classes', 'classes']);
    await advance(1_000);
    await comeBack(hook);
    expect(asked()).toEqual(['classes', 'classes', 'classes']);
  });

  it('checks only the stamp on coming back, and reads the classes again when the data changed', async () => {
    const stamp = { value: '7' };
    const stamps = stamped(stamp);
    answering({ classes: () => catalog(10) });
    const hook = await enter();
    expect(asked()).toEqual(['classes']);
    // The same data: the classes on screen are what the database has.
    await advance(30_000);
    await comeBack(hook);
    expect(asked()).toEqual(['classes']);
    expect(stamps()).toBe(2);
    expect(hook.result.current.busy).toEqual(IDLE);
    expect(hook.result.current.stale).toBe(false);
    // A check is not a reading: the next return checks again, however soon.
    await comeBack(hook);
    expect(asked()).toEqual(['classes']);
    expect(stamps()).toBe(3);
    // A grade imported meanwhile, by whoever: the stamp is another.
    stamp.value = '8';
    answering({ classes: () => catalog(10, 11) });
    await comeBack(hook);
    expect(asked()).toEqual(['classes', 'classes']);
    expect(hook.result.current.classes.map((item) => item.id)).toEqual([10, 11]);
  });

  it('enters again with the classes it had, the open one too, reading only the stamp', async () => {
    stamped({ value: '7' });
    answering({ classes: () => catalog(10), workspace: () => read(10) });
    const first = await enter();
    await choose(first, 10);
    first.unmount();
    send.mockClear();
    const hook = await enter();
    expect(hook.result.current.classes.map((item) => item.id)).toEqual([10]);
    expect(hook.result.current.busy).toEqual(IDLE);
    expect(hook.result.current.failure).toBeNull();
    // The class open before is read again, as ever; the classes are not.
    expect(asked()).toEqual(['workspace']);
    expect(hook.result.current.workspace?.classGroup.id).toBe(10);
  });

  it('reads again classes that came with one it could not read, whatever the stamp', async () => {
    stamped({ value: '7' });
    answering({
      classes: () => ({
        contractVersion: 3,
        state: 'ready',
        operation: 'classes',
        year,
        classes: [
          { id: 10, label: '6A', tally: tally(1) },
          { id: 11, label: '6B' },
        ],
      }),
    });
    const hook = await enter();
    await advance(30_000);
    await comeBack(hook);
    expect(asked()).toEqual(['classes', 'classes']);
  });

  it('does not keep as current classes whose open one was read with another count', async () => {
    const stamp = { value: '7' };
    stamped(stamp);
    answering({ classes: () => catalog(10, 11), workspace: (request) => read(classId(request)) });
    const hook = await enter();
    await choose(hook, 10);
    // Somebody else changed the open class: the classes read again bring another count for it.
    stamp.value = '8';
    answering({
      classes: () => ({
        contractVersion: 3,
        state: 'ready',
        operation: 'classes',
        year,
        classes: [
          { id: 10, label: '6A', tally: tally(3) },
          { id: 11, label: '6B', tally: tally(1) },
        ],
      }),
      workspace: (request) => read(classId(request)),
    });
    await advance(30_000);
    await comeBack(hook);
    send.mockClear();
    // The same stamp from now on, and still the classes are read again at the next return.
    await advance(30_000);
    await comeBack(hook);
    expect(asked()).toContain('classes');
  });

  it('reads the classes again after this browser changed the Banco, whatever the stamp', async () => {
    stamped({ value: '7' });
    answering({ classes: () => catalog(10) });
    const hook = await enter();
    // A decision just recorded: the stamp only tells it seconds later.
    notifyLiveChangeV1('gradebook');
    await advance(30_000);
    await comeBack(hook);
    expect(asked()).toEqual(['classes', 'classes']);
    // Read after the change: the next check needs only the stamp.
    await advance(30_000);
    await comeBack(hook);
    expect(asked()).toEqual(['classes', 'classes']);
  });

  it('reads the classes again when the stamp cannot be read', async () => {
    const stamp = { value: '7' };
    stamped(stamp);
    answering({ classes: () => catalog(10) });
    const hook = await enter();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await advance(30_000);
    await comeBack(hook);
    expect(asked()).toEqual(['classes', 'classes']);
  });

  it('does not read again while the tab only stays hidden or stays shown', async () => {
    answering({ classes: () => catalog(10) });
    const hook = await enter();
    await advance(60_000);
    hook.rerender();
    active = false;
    hook.rerender();
    await advance(60_000);
    expect(asked()).toEqual(['classes']);
  });

  it('only marks the classes stale when that reading fails, and tries them first in the background', async () => {
    answering({ classes: () => catalog(10), workspace: () => read(10) });
    const hook = await enter();
    await choose(hook, 10);
    await advance(30_000);
    send.mockClear();
    answering({ classes: () => UNAVAILABLE, workspace: () => read(10) });
    await comeBack(hook);
    await advance(3_000);
    // No alert and no progress: the classes and the open class stay as they were, marked old.
    expect(hook.result.current.stale).toBe(true);
    expect(hook.result.current.failure).toBeNull();
    expect(hook.result.current.busy).toEqual(IDLE);
    expect(hook.result.current.classes.map((item) => item.id)).toEqual([10]);
    expect(hook.result.current.workspace).toEqual(workspaceOf(10));
    // While the list is old the background tries it first, and leaves the open class for later.
    expect(asked().length).toBeGreaterThan(0);
    expect(asked()).not.toContain('workspace');

    // Reading the open class again, on request, does not make the old list new.
    await act(async () => {
      await hook.result.current.retry();
    });
    expect(asked().at(-1)).toBe('workspace');
    expect(hook.result.current.workspace).toEqual(workspaceOf(10));
    expect(hook.result.current.stale).toBe(true);

    // Once the classes can be read, they are read before the open class, and only once.
    send.mockClear();
    answering({ classes: () => catalog(10, 11), workspace: () => read(10) });
    for (let cycle = 0; cycle < 4; cycle++) await advance(30_000);
    expect(asked()).toEqual(['classes', 'workspace']);
    await windowReturns();
    expect(asked()).toEqual(['classes', 'workspace', 'workspace']);
    expect(hook.result.current.stale).toBe(false);
    expect(hook.result.current.classes.map((item) => item.id)).toEqual([10, 11]);
  });

  it('keeps the class on screen when reading it again on request fails', async () => {
    answering({ classes: () => catalog(10), workspace: () => read(10) });
    const hook = await enter();
    await choose(hook, 10);
    // The PC's network is down: "Tentar novamente" says so and the class stays where it was.
    answering({ classes: () => catalog(10), workspace: () => UNAVAILABLE });
    await act(async () => {
      await hook.result.current.retry();
    });
    expect(hook.result.current.failure).toBe('unavailable');
    expect(hook.result.current.workspace).toEqual(workspaceOf(10));
    // Back, the same request reads it and the alert goes.
    answering({ classes: () => catalog(10), workspace: () => read(10) });
    await act(async () => {
      await hook.result.current.retry();
    });
    expect(hook.result.current.failure).toBeNull();
    expect(hook.result.current.workspace).toEqual(workspaceOf(10));
  });

  it('closes a class that left the list, and a late answer of its reading shows nothing', async () => {
    answering({ classes: () => catalog(10, 11), workspace: () => read(10) });
    const hook = await enter();
    await choose(hook, 10);
    await advance(30_000);
    // The class is being read again when the tab comes back and the classes no longer have it.
    const late = held();
    answering({ classes: () => catalog(11), workspace: () => late.answer });
    act(() => {
      void hook.result.current.retry();
    });
    await act(async () => {});
    expect(hook.result.current.busy.workspace).toBe(true);
    await comeBack(hook);
    expect(hook.result.current.classes.map((item) => item.id)).toEqual([11]);
    expect(hook.result.current.classId).toBeNull();
    expect(hook.result.current.workspace).toBeNull();
    await act(async () => late.give(read(10)));
    expect(hook.result.current.classId).toBeNull();
    expect(hook.result.current.workspace).toBeNull();
    expect(hook.result.current.busy).toEqual(IDLE);
    expect(hook.result.current.failure).toBeNull();
  });

  it('does not read the classes twice when the tab comes back during the first reading', async () => {
    const first = held();
    answering({ classes: () => first.answer });
    const hook = await enter();
    expect(hook.result.current.busy.classes).toBe(true);
    await comeBack(hook);
    expect(asked()).toEqual(['classes']);
    await act(async () => {
      first.give(catalog(10));
    });
    expect(hook.result.current.classes.map((item) => item.id)).toEqual([10]);
    expect(hook.result.current.busy).toEqual(IDLE);
  });

  it('drops the failure of the first reading once the classes are read on coming back', async () => {
    answering({ classes: () => UNAVAILABLE });
    const hook = await enter();
    expect(hook.result.current.failure).toBe('unavailable');
    answering({ classes: () => catalog(10) });
    await comeBack(hook);
    expect(hook.result.current.classes.map((item) => item.id)).toEqual([10]);
    expect(hook.result.current.failure).toBeNull();
    expect(hook.result.current.busy).toEqual(IDLE);
  });
});

describe('relational Council V3 hook: the open class', () => {
  it('clears the failure of its reading once a later reading of it succeeds', async () => {
    answering({ classes: () => catalog(10), workspace: () => UNAVAILABLE });
    const hook = await enter();
    await choose(hook, 10);
    expect(hook.result.current.failure).toBe('unavailable');
    expect(hook.result.current.workspace).toBeNull();
    expect(hook.result.current.classId).toBe(10);
    send.mockClear();
    answering({ workspace: () => read(10) });
    await windowReturns();
    expect(asked()).toEqual(['workspace']);
    expect(hook.result.current.workspace).toEqual(workspaceOf(10));
    expect(hook.result.current.failure).toBeNull();
    expect(hook.result.current.stale).toBe(false);
  });

  it('leaves nothing in progress when the class is closed while it is being read', async () => {
    send.mockImplementation(async (request, signal) => {
      if (request.operation === 'classes') return catalog(10);
      // As the browser does: this reading ends only when it is cancelled.
      return new Promise<Answer>((_done, cancel) => {
        signal?.addEventListener('abort', () => cancel(new DOMException('Aborted', 'AbortError')));
      });
    });
    const hook = await enter();
    act(() => {
      void hook.result.current.selectClass(10);
    });
    await act(async () => {});
    expect(hook.result.current.classId).toBe(10);
    expect(hook.result.current.busy.workspace).toBe(true);
    await choose(hook, null);
    expect(hook.result.current.classId).toBeNull();
    expect(hook.result.current.workspace).toBeNull();
    expect(hook.result.current.busy).toEqual(IDLE);
    expect(hook.result.current.failure).toBeNull();
  });

  it('ignores the answer to opening its meeting once another class was chosen', async () => {
    const opening = held();
    answering({
      classes: () => catalog(10, 11),
      workspace: (request) => read(classId(request)),
      open: () => opening.answer,
    });
    const hook = await enter();
    await choose(hook, 10);
    let opened: Promise<boolean> | undefined;
    act(() => {
      opened = hook.result.current.openSession();
    });
    await act(async () => {});
    expect(hook.result.current.busy.command).toBe(true);
    await choose(hook, 11);
    expect(hook.result.current.workspace).toEqual(workspaceOf(11));
    // The meeting of the first class opens after the second one is on screen.
    await act(async () =>
      opening.give({
        contractVersion: 3,
        state: 'ready',
        operation: 'open',
        workspace: workspaceOf(10, 'open'),
      }),
    );
    expect(await opened).toBe(false);
    expect(hook.result.current.classId).toBe(11);
    expect(hook.result.current.workspace).toEqual(workspaceOf(11));
    expect(hook.result.current.failure).toBeNull();
    expect(hook.result.current.busy).toEqual(IDLE);
  });

  it('says nothing of a meeting that could not be opened once another class was chosen', async () => {
    answering({ classes: () => catalog(10, 11) });
    const hook = await enter();
    // Refused by the server the first time, lost on its way the second.
    for (const lost of [false, true]) {
      const opening = held();
      answering({
        workspace: (request) => read(classId(request)),
        open: () =>
          opening.answer.then((answer) => {
            if (lost) throw new Error('synthetic-network-failure');
            return answer;
          }),
      });
      await choose(hook, 10);
      let opened: Promise<boolean> | undefined;
      act(() => {
        opened = hook.result.current.openSession();
      });
      await act(async () => {});
      await choose(hook, 11);
      await act(async () => opening.give(UNAVAILABLE));
      expect(await opened).toBe(false);
      expect(hook.result.current.failure).toBeNull();
      expect(hook.result.current.workspace).toEqual(workspaceOf(11));
      expect(hook.result.current.busy).toEqual(IDLE);
    }
  });

  it('shows the failure of opening its meeting while the class is still the one on screen', async () => {
    answering({
      classes: () => catalog(10),
      workspace: () => read(10),
      open: () => ({ contractVersion: 3, state: 'scope-too-large' }),
    });
    const hook = await enter();
    await choose(hook, 10);
    let opened = true;
    await act(async () => {
      opened = await hook.result.current.openSession();
    });
    expect(opened).toBe(false);
    expect(hook.result.current.failure).toBe('scope-too-large');
    expect(hook.result.current.workspace).toEqual(workspaceOf(10));
    expect(hook.result.current.busy).toEqual(IDLE);
  });
});

describe('relational Council V3 hook: entering', () => {
  it('waits for nothing while there is no academic year', async () => {
    shared.year = null;
    const hook = await enter();
    expect(send).not.toHaveBeenCalled();
    expect(hook.result.current.busy).toEqual(IDLE);
    expect(hook.result.current.classes).toEqual([]);
    expect(hook.result.current.failure).toBeNull();
  });

  it('reads the remembered class even when React runs the entering effect twice', async () => {
    answering({ classes: () => catalog(10), workspace: () => read(10) });
    // The classes are already known from an earlier visit, and the tab remembers the open class.
    (await enter()).unmount();
    sessionStorage.setItem(
      'ecossistema-view-v1:gradebook-council-view',
      JSON.stringify({ year, classId: 10 }),
    );
    const hook = renderHook(() => useRelationalCouncilV3(), { wrapper, reactStrictMode: true });
    await act(async () => {});
    expect(hook.result.current.classId).toBe(10);
    expect(hook.result.current.workspace).toEqual(workspaceOf(10));
    expect(hook.result.current.busy).toEqual(IDLE);
    expect(hook.result.current.failure).toBeNull();
  });
});

describe('relational Council V3 hook: classes that come whole', () => {
  /** The classes of the year, each with its whole reading. */
  const whole = (...ids: number[]): Answer => ({
    contractVersion: 3,
    state: 'ready',
    operation: 'classes',
    year,
    classes: ids.map((id) => ({
      id,
      label: LABELS[id]!,
      tally: tally(1),
      recorded: false,
      workspace: workspaceOf(id),
    })),
  });
  const remember = (id: number) =>
    sessionStorage.setItem(
      'ecossistema-view-v1:gradebook-council-view',
      JSON.stringify({ year, classId: id }),
    );

  it('opens a class at once when chosen, and reads it again quietly', async () => {
    const again = held();
    answering({ classes: () => whole(10, 11), workspace: () => again.answer });
    const hook = await enter();
    // The list itself carries no reading: only the class, its label and its count.
    expect(hook.result.current.classes).toEqual([
      { id: 10, label: '6A', tally: tally(1), recorded: false },
      { id: 11, label: '6B', tally: tally(1), recorded: false },
    ]);
    await act(async () => {
      void hook.result.current.selectClass(11);
    });
    expect(hook.result.current.workspace).toEqual(workspaceOf(11));
    expect(hook.result.current.loading).toBe(false);
    expect(hook.result.current.busy).toEqual(IDLE);
    expect(asked()).toEqual(['classes', 'workspace']);
    // What the class's own reading brings replaces what came with the classes.
    await act(async () =>
      again.give({
        contractVersion: 3,
        state: 'ready',
        operation: 'workspace',
        workspace: workspaceOf(11, 'open'),
      }),
    );
    expect(hook.result.current.workspace?.session.state).toBe('open');
  });

  const own = (id: number, state: 'not-opened' | 'open'): Answer => ({
    contractVersion: 3,
    state: 'ready',
    operation: 'workspace',
    workspace: workspaceOf(id, state),
  });

  it('reopens the class it had with the classes just read, and reads it again quietly', async () => {
    remember(10);
    const again = held();
    answering({ classes: () => whole(10, 11), workspace: () => again.answer });
    const hook = await enter();
    expect(hook.result.current.classId).toBe(10);
    expect(hook.result.current.workspace).toEqual(workspaceOf(10));
    expect(hook.result.current.busy).toEqual(IDLE);
    expect(asked()).toEqual(['classes', 'workspace']);
    // Its groups are taken again from its reading of now, and only then.
    const before = hook.result.current.opened;
    await act(async () => again.give(own(10, 'open')));
    expect(hook.result.current.workspace?.session.state).toBe('open');
    expect(hook.result.current.opened).toBe(before + 1);
    await windowReturns();
    expect(hook.result.current.opened).toBe(before + 1);
  });

  it('keeps the reading a class had of its own when the classes asked for before it arrive', async () => {
    const classes = held();
    answering({ classes: () => classes.answer, workspace: () => own(10, 'open') });
    const hook = await enter();
    // The class is read by itself while the classes are still on their way, and then left.
    await choose(hook, 10);
    await choose(hook, null);
    await act(async () => classes.give(whole(10, 11)));
    const waiting = held();
    answering({ workspace: () => waiting.answer });
    await act(async () => {
      void hook.result.current.selectClass(10);
    });
    expect(hook.result.current.workspace?.session.state).toBe('open');
  });

  it('keeps what a write brought of a class when the classes asked for before it arrive', async () => {
    const classes = held();
    answering({
      classes: () => classes.answer,
      vote: () => ({
        contractVersion: 3,
        state: 'ready',
        operation: 'vote',
        workspace: workspaceOf(11, 'open'),
      }),
    });
    const hook = await enter();
    await act(async () => {
      await hook.result.current.vote(1, 1, 0, { year, classId: 11 });
    });
    await act(async () => classes.give(whole(10, 11)));
    const waiting = held();
    answering({ workspace: () => waiting.answer });
    await act(async () => {
      void hook.result.current.selectClass(11);
    });
    expect(hook.result.current.workspace?.session.state).toBe('open');
  });

  it('does not replace the class on screen with what the classes bring of it', async () => {
    answering({ classes: () => whole(10, 11), workspace: () => own(10, 'open') });
    const hook = await enter();
    await choose(hook, 10);
    // The classes are read again while the class stays open, and then it is left and chosen again.
    stamped({ value: '7' });
    await advance(30_000);
    await comeBack(hook);
    await choose(hook, null);
    const waiting = held();
    answering({ workspace: () => waiting.answer });
    await act(async () => {
      void hook.result.current.selectClass(10);
    });
    expect(hook.result.current.workspace?.session.state).toBe('open');
  });

  it('keeps nothing of the classes once the Ficha refuses a reading', async () => {
    answering({ classes: () => whole(10, 11) });
    const hook = await enter();
    // The Ficha's route refuses its stamp: the session ended or lost the area.
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 403 })),
    );
    await act(async () => {
      await readStampV1(year);
    });
    const waiting = held();
    answering({ workspace: () => waiting.answer });
    await act(async () => {
      void hook.result.current.selectClass(11);
    });
    expect(hook.result.current.workspace).toBeNull();
  });

  it('keeps nothing of the classes once the Conselho refuses a reading', async () => {
    answering({
      classes: () => whole(10, 11),
      workspace: () => ({ contractVersion: 3, state: 'not-authorized' }),
    });
    const hook = await enter();
    await choose(hook, 10);
    expect(hook.result.current.failure).toBe('not-authorized');
    hook.unmount();
    // Entering again shows none of the classes it had, nor one of them at once.
    const waiting = held();
    answering({
      classes: () => new Promise<Answer>(() => undefined),
      workspace: () => waiting.answer,
    });
    const next = await enter();
    expect(next.result.current.classes).toEqual([]);
    await act(async () => {
      void next.result.current.selectClass(11);
    });
    expect(next.result.current.workspace).toBeNull();
  });

  it('reads a class that came with its count alone when it is chosen', async () => {
    answering({ classes: () => catalog(10), workspace: () => read(10) });
    const hook = await enter();
    await choose(hook, 10);
    expect(asked()).toEqual(['classes', 'workspace']);
    expect(hook.result.current.workspace).toEqual(workspaceOf(10));
  });
});

describe('relational Council V3 hook: votes and reasons', () => {
  /** What the Conselho answers to a vote or a reason: the class, with the meeting open. */
  const recorded = (request: Request): Answer => ({
    contractVersion: 3,
    state: 'ready',
    operation: request.operation === 'reason' ? 'reason' : 'vote',
    workspace: workspaceOf(classId(request), 'open'),
  });
  const OPEN_10: Answer = {
    contractVersion: 3,
    state: 'ready',
    operation: 'vote',
    workspace: workspaceOf(10, 'open'),
  };
  /** The votes and reasons sent, in order, with the class each was made on. */
  const written = () =>
    send.mock.calls.flatMap(([request]) => {
      if (request.operation === 'vote')
        return [
          `${request.classId} vote ${request.studentId}: ${request.approve}-${request.reject}`,
        ];
      if (request.operation === 'reason')
        return [`${request.classId} reason ${request.studentId}: ${request.reason}`];
      return [];
    });
  async function settle() {
    for (let turn = 0; turn < 10; turn += 1) await act(async () => {});
  }

  it('records every click in order, the last count of a student replacing the one waiting', async () => {
    const first = held();
    let votes = 0;
    answering({
      classes: () => catalog(10),
      workspace: () => read(10),
      vote: (request) => (votes++ === 0 ? first.answer : recorded(request)),
      reason: recorded,
    });
    const hook = await enter();
    await choose(hook, 10);
    act(() => {
      const council = hook.result.current;
      council.vote(1, 1, 0);
      council.vote(1, 2, 0);
      council.vote(1, 3, 0);
      council.vote(2, 1, 0);
      void council.setReason(1, 'absence');
      council.vote(1, 0, 1);
    });
    await act(async () => {});
    expect(hook.result.current.busy.command).toBe(true);
    await act(async () => first.give(OPEN_10));
    await settle();
    expect(written()).toEqual([
      '10 vote 1: 1-0',
      '10 vote 1: 3-0',
      '10 vote 2: 1-0',
      '10 reason 1: absence',
      '10 vote 1: 0-1',
    ]);
    expect(hook.result.current.busy).toEqual(IDLE);
    expect(hook.result.current.failure).toBeNull();
  });

  it('records a vote made on another class while one of the class before is being saved', async () => {
    const first = held();
    let votes = 0;
    answering({
      classes: () => catalog(10, 11),
      workspace: (request) => read(classId(request)),
      vote: (request) => (votes++ === 0 ? first.answer : recorded(request)),
    });
    const hook = await enter();
    await choose(hook, 10);
    act(() => {
      void hook.result.current.vote(1, 1, 0);
    });
    await act(async () => {});
    // The phone's back button changes the class while the vote is on its way.
    await choose(hook, 11);
    act(() => {
      void hook.result.current.vote(2, 0, 1);
    });
    await act(async () => first.give(OPEN_10));
    await settle();
    expect(written()).toEqual(['10 vote 1: 1-0', '11 vote 2: 0-1']);
    expect(hook.result.current.workspace).toEqual(workspaceOf(11, 'open'));
    expect(hook.result.current.busy).toEqual(IDLE);
  });

  it('says a reason landed when it was recorded after another class was chosen', async () => {
    const first = held();
    answering({
      classes: () => catalog(10, 11),
      workspace: (request) => read(classId(request)),
      reason: () => first.answer,
    });
    const hook = await enter();
    await choose(hook, 10);
    let landed: Promise<boolean> | undefined;
    act(() => {
      landed = hook.result.current.setReason(1, 'absence', { year, classId: 10 });
    });
    await act(async () => {});
    // The phone's back button changes the class while the reason is on its way.
    await choose(hook, 11);
    await act(async () => first.give({ ...OPEN_10, operation: 'reason' }));
    await settle();
    expect(await landed).toBe(true);
    expect(written()).toEqual(['10 reason 1: absence']);
  });

  it('clears the whole school after what was being written, and reads the classes again', async () => {
    const first = held();
    const decided = { approved: 1, rejected: 1, pending: 1, forInformation: 2 };
    let cleared = false;
    const counts = () => (cleared ? { ...decided, approved: 0, rejected: 0, pending: 3 } : decided);
    answering({
      classes: () => ({
        contractVersion: 3,
        state: 'ready',
        operation: 'classes',
        year,
        classes: [10, 11].map((id) => ({ id, label: LABELS[id]!, tally: counts() })),
      }),
      workspace: (request) => read(classId(request)),
      vote: () => first.answer,
      'reset-school': () => {
        cleared = true;
        return { contractVersion: 3, state: 'ready', operation: 'reset-school', year };
      },
    });
    const hook = await enter();
    await choose(hook, 10);
    expect(hook.result.current.classes[1]).toMatchObject({ tally: decided, recorded: true });
    let done: Promise<boolean> | undefined;
    act(() => {
      void hook.result.current.vote(1, 1, 0);
      done = hook.result.current.resetSchool();
    });
    await act(async () => {});
    // The vote on its way first.
    expect(asked()).not.toContain('reset-school');
    await act(async () => first.give(OPEN_10));
    await settle();
    expect(await done).toBe(true);
    expect(asked().slice(-4)).toEqual(['vote', 'reset-school', 'workspace', 'classes']);
    expect(hook.result.current.classes[1]).toMatchObject({
      tally: { approved: 0, rejected: 0, pending: 3, forInformation: 2 },
    });
    expect(hook.result.current.busy).toEqual(IDLE);
  });

  it('shows the failure when the clearing of the school has no answer, and keeps nothing of before', async () => {
    // It may have been done: what was kept of the classes could bring the votes back.
    answering({
      classes: () => catalog(10, 11),
      workspace: (request) => read(classId(request)),
      'reset-school': () => {
        throw new TypeError('network');
      },
    });
    const hook = await enter();
    await choose(hook, 11);
    await choose(hook, 10);
    const before = hook.result.current.classes;
    let done: Promise<boolean> | undefined;
    act(() => {
      done = hook.result.current.resetSchool();
    });
    await settle();
    expect(await done).toBe(false);
    expect(hook.result.current.classes.map((item) => item.tally)).toEqual(
      before.map((item) => item.tally),
    );
    expect(hook.result.current.failure).toBe('unavailable');
    expect(hook.result.current.busy).toEqual(IDLE);
    // The other class is read before it is shown again.
    const reading = held();
    answering({ workspace: () => reading.answer });
    act(() => void hook.result.current.selectClass(11));
    await act(async () => {});
    expect(hook.result.current.workspace?.classGroup.id).toBe(10);
    await act(async () => reading.give(read(11)));
    expect(hook.result.current.workspace?.classGroup.id).toBe(11);
  });

  it('takes the class off the screen when it cannot be read after the school was cleared', async () => {
    let cleared = false;
    answering({
      classes: () => catalog(10),
      workspace: () => (cleared ? UNAVAILABLE : read(10)),
      'reset-school': () => {
        cleared = true;
        return { contractVersion: 3, state: 'ready', operation: 'reset-school', year };
      },
    });
    const hook = await enter();
    await choose(hook, 10);
    let done: Promise<boolean> | undefined;
    act(() => {
      done = hook.result.current.resetSchool();
    });
    await settle();
    expect(await done).toBe(true);
    // Never with the votes of before under it.
    expect(hook.result.current.workspace).toBeNull();
    expect(hook.result.current.failure).toBe('unavailable');
  });

  it('leaves the year chosen meanwhile as it is when the clearing of another one is answered', async () => {
    const first = held();
    answering({
      classes: (request) => ({
        contractVersion: 3,
        state: 'ready',
        operation: 'classes',
        year: request.year,
        classes: request.year === year ? [{ id: 10, label: '6A', tally: tally(1) }] : [],
      }),
      'reset-school': () => first.answer,
    });
    const hook = await enter();
    act(() => void hook.result.current.resetSchool());
    await act(async () => {});
    shared.year = year + 50;
    hook.rerender();
    await act(async () => {});
    expect(hook.result.current.classes).toEqual([]);
    await act(async () =>
      first.give({ contractVersion: 3, state: 'ready', operation: 'reset-school', year }),
    );
    await settle();
    expect(hook.result.current.classes).toEqual([]);
    expect(hook.result.current.busy).toEqual(IDLE);
  });

  it('drops what waits on a class whose write failed, and shows the failure', async () => {
    const first = held();
    answering({
      classes: () => catalog(10),
      workspace: () => read(10),
      vote: () => first.answer,
    });
    const hook = await enter();
    await choose(hook, 10);
    let waiting: Promise<boolean> | undefined;
    act(() => {
      hook.result.current.vote(1, 1, 0);
      waiting = hook.result.current.setReason(2, 'absence');
    });
    await act(async () => first.give(UNAVAILABLE));
    await settle();
    expect(await waiting).toBe(false);
    expect(written()).toEqual(['10 vote 1: 1-0']);
    expect(hook.result.current.failure).toBe('unavailable');
    expect(hook.result.current.busy).toEqual(IDLE);
  });
});
