// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createQrOperationV1,
  type QrCommandV1,
  type QrDrawingV1,
  type QrOperationStateV1,
} from '../../../../src/features/student-portal-admin/credentials/qr-operation-v1';
import { QR_META_V1, qrJsonV1, qrMockV1, syntheticQrDrawingV1 } from './fixtures-v1';
import { qrPrintCardsV1, qrPrintIdV1 } from '../../qr-print/fixtures-v1';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const command = (overrides: Partial<QrCommandV1> = {}): QrCommandV1 =>
  ({
    contractVersion: 1,
    operation: 'qr-batch',
    academicYear: 2026,
    classId: 755001,
    expectedVersion: 755,
    accountIds: [qrPrintIdV1(1)],
    mode: 'qr-name',
    confirmed: true,
    idempotencyKey: qrPrintIdV1(9900),
    ...overrides,
  }) as QrCommandV1;
const reprint: QrCommandV1 = {
  contractVersion: 1,
  operation: 'qr-reprint',
  academicYear: 2026,
  accountId: qrPrintIdV1(1),
  expectedVersion: 7,
  idempotencyKey: qrPrintIdV1(9988),
};
function setup(mock = qrMockV1(), now = Date.now) {
  const states: QrOperationStateV1[] = [];
  const lost = vi.fn();
  const op = createQrOperationV1({
    client: mock.client,
    publish: (state) => states.push(state),
    onAuthorizationLost: lost,
    now,
  });
  return { mock, states, op, lost };
}
describe('private credential operation lifecycle', () => {
  it('retries the exact command after a lost response and validates fresh receipt cards', async () => {
    let count = 0;
    const mock = qrMockV1({
      write: () =>
        ++count <= 2 ? Promise.reject(new Error('lost synthetic response')) : undefined,
    });
    const { op, states } = setup(mock);
    const input = command();
    await op.submit(input, syntheticQrDrawingV1);
    if (input.operation === 'qr-batch') input.accountIds = [qrPrintIdV1(2)];
    expect(states.at(-1)).toMatchObject({ state: 'error', stage: 'request', retryable: true });
    await op.retry();
    expect(mock.bodies).toHaveLength(3);
    expect(new Set(mock.bodies).size).toBe(1);
    expect(mock.receipts.size).toBe(1);
    expect(states.at(-1)).toMatchObject({ state: 'ready', version: 755 });
    expect(JSON.stringify(states)).not.toContain('SYNTHETIC');
    expect(JSON.stringify(states)).not.toContain('/access#');
    op.clear();
  });
  it('starts drawing with the request, and ends what it started when the request fails', async () => {
    const started: AbortSignal[] = [];
    const drawing: QrDrawingV1 = (signal) => {
      started.push(signal);
      return syntheticQrDrawingV1(signal);
    };
    const mock = qrMockV1({
      write: () => {
        // The portraits and the art are already on their way when the command leaves.
        expect(started).toHaveLength(1);
        expect(started[0]!.aborted).toBe(false);
        return Promise.resolve(qrJsonV1({ ...QR_META_V1, state: 'conflict' }, 409));
      },
    });
    const { op, states } = setup(mock);
    await op.submit(command(), drawing);
    expect(states.at(-1)).toMatchObject({ state: 'error', stage: 'request', retryable: false });
    expect(started[0]!.aborted).toBe(true);
    op.clear();
  });
  it('retries only the drawing after the server has committed', async () => {
    let draws = 0;
    const { op, states, mock } = setup();
    await op.submit(command(), (signal) => async (...args) => {
      if (++draws === 1) throw new Error('synthetic raster failure');
      return syntheticQrDrawingV1(signal)(...args);
    });
    expect(states.at(-1)).toMatchObject({ state: 'error', stage: 'render', retryable: true });
    await op.retry();
    expect(mock.writes).toHaveLength(1);
    expect(draws).toBe(2);
    expect(states.at(-1)).toMatchObject({ state: 'ready' });
    op.clear();
  });
  it('draws the same cards again on demand, keeping the image before until the new one', async () => {
    const { op, states, mock } = setup();
    let release!: () => void;
    let draws = 0;
    await op.submit(reprint, (signal) => async (cards, progress) => {
      const drawn = await syntheticQrDrawingV1(signal)(cards, progress);
      if (++draws > 1) await new Promise<void>((done) => (release = done));
      return { ...drawn, imageUrl: 'data:image/jpeg;base64,' + draws };
    });
    expect(op.imageUrl()).toBe('data:image/jpeg;base64,1');
    const again = op.redraw();
    await vi.waitFor(() => expect(draws).toBe(2));
    expect(states.at(-1)?.state).toBe('rendering');
    expect(op.imageUrl()).toBe('data:image/jpeg;base64,1');
    release();
    await again;
    expect(op.imageUrl()).toBe('data:image/jpeg;base64,2');
    expect(states.at(-1)).toMatchObject({ state: 'ready' });
    expect(mock.writes).toHaveLength(1);
    op.clear();
  });
  it('honors Retry-After and refuses an expired 23h receipt rather than creating a new intent', async () => {
    let time = 1000;
    const mock = qrMockV1({
      write: () =>
        Promise.resolve(
          qrJsonV1({ ...QR_META_V1, state: 'rate-limited', retryAfterSeconds: 30 }, 429, {
            'Retry-After': '30',
          }),
        ),
    });
    const { op, states } = setup(mock, () => time);
    await op.submit(command(), syntheticQrDrawingV1);
    await op.retry();
    expect(mock.writes).toHaveLength(1);
    time += 30_000;
    await op.retry();
    expect(mock.writes).toHaveLength(2);
    expect(mock.bodies[0]).toBe(mock.bodies[1]);
    time += 23 * 3600_000;
    await op.retry();
    expect(states.at(-1)).toEqual({ state: 'expired' });
    expect(mock.writes).toHaveLength(2);
    op.clear();
  });
  it.each(['conflict', 'forbidden', 'unauthenticated'] as const)(
    'does not retry %s or reveal response credentials',
    async (state) => {
      const status = state === 'conflict' ? 409 : state === 'forbidden' ? 403 : 401;
      const mock = qrMockV1({
        write: () => Promise.resolve(qrJsonV1({ ...QR_META_V1, state }, status)),
      });
      const { op, states, lost } = setup(mock);
      await op.submit(command(), syntheticQrDrawingV1);
      await op.retry();
      expect(states.at(-1)).toMatchObject({ state: 'error', retryable: false });
      expect(mock.writes).toHaveLength(1);
      expect(lost).toHaveBeenCalledTimes(state === 'conflict' ? 0 : 1);
      op.clear();
    },
  );
  it.each([
    ['another account', command(), qrPrintCardsV1(2).slice(1)],
    ['another mode', command(), qrPrintCardsV1(1, 'qr-only')],
    ['a name nobody asked for', reprint, qrPrintCardsV1(1)],
  ])('rejects cards from %s before drawing them', async (_case, input, cards) => {
    const finish = vi.fn();
    const mock = qrMockV1({
      write: () =>
        Promise.resolve(
          qrJsonV1({ ...QR_META_V1, state: 'qr', version: input.expectedVersion, cards }),
        ),
    });
    const { op, states } = setup(mock);
    await op.submit(input, () => finish);
    expect(states.at(-1)).toMatchObject({ state: 'error', error: { state: 'invalid-response' } });
    expect(finish).not.toHaveBeenCalled();
    op.clear();
  });
  it('clearing drops requests and late drawings, and can be reused after StrictMode cleanup', async () => {
    let release: (() => void) | undefined;
    const drawing: QrDrawingV1 = (signal) => async (cards, progress) => {
      const drawn = await syntheticQrDrawingV1(signal)(cards, progress);
      await new Promise<void>((resolve) => {
        release = resolve;
      });
      return drawn;
    };
    const { op, states, mock } = setup();
    const pending = op.submit(command(), drawing);
    await vi.waitFor(() => expect(release).toBeTypeOf('function'));
    op.clear();
    release!();
    await pending;
    expect(states.at(-1)).toEqual({ state: 'idle' });
    expect(states.some((s) => s.state === 'ready')).toBe(false);
    op.clear();
    release = undefined;
    const again = op.submit(command({ idempotencyKey: qrPrintIdV1(9901) }), drawing);
    await vi.waitFor(() => expect(release).toBeTypeOf('function'));
    expect(mock.writes).toHaveLength(2);
    release!();
    await again;
    expect(states.at(-1)?.state).toBe('ready');
    op.clear();
  });
  it('keeps the current card until cleared, as a CSP-compatible data URL', async () => {
    vi.useFakeTimers();
    const createObjectURL = vi.spyOn(URL, 'createObjectURL');
    const { op, states, mock } = setup();
    await op.submit(reprint, syntheticQrDrawingV1);
    const retained = op.imageUrl();
    expect(retained).toMatch(/^data:image\/jpeg;base64,/u);
    await vi.advanceTimersByTimeAsync(6 * 60_000);
    expect(states.at(-1)).toMatchObject({ state: 'ready' });
    expect(op.imageUrl()).toBe(retained);
    expect(createObjectURL).not.toHaveBeenCalled();
    expect(mock.writes).toHaveLength(1);
    op.clear();
    expect(op.imageUrl()).toBeNull();
  });
});
