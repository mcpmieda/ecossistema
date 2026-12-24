import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  renderQrAccessCardPrintV1,
  renderQrAccessCardV1,
} from '../../../src/features/student-portal-admin/credentials/qr-access-card-render-v1';
import { qrPrintUrlV1 } from './fixtures-v1';

/** A canvas that only notes what is drawn on it: jsdom has none. */
type DrawingV1 = { method: string; canvas: HTMLCanvasElement; args: unknown[] };
const drawings: DrawingV1[] = [];
const drawn = (method: string) => drawings.filter((drawing) => drawing.method === method);
const portrait = { width: 300, height: 400, close: vi.fn() };

beforeEach(() => {
  drawings.length = 0;
  vi.stubGlobal('Path2D', class {});
  vi.stubGlobal(
    'Image',
    class {
      onload?: () => void;
      set src(_url: string) {
        queueMicrotask(() => this.onload?.());
      }
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (
    this: HTMLCanvasElement,
  ) {
    const answers: Record<string, unknown> = {
      canvas: this,
      measureText: (text: string) => ({ width: text.length * 10 }),
      createLinearGradient: () => ({ addColorStop: () => undefined }),
    };
    return new Proxy(answers, {
      get: (target, method: string) =>
        target[method] ??
        ((...args: unknown[]) => void drawings.push({ method, canvas: this, args })),
      set: () => true,
    }) as unknown as CanvasRenderingContext2D;
  } as unknown as typeof HTMLCanvasElement.prototype.getContext);
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(
    (type = 'image/png') => `data:${type};base64,QVJU`,
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const photo = new Blob(['SYNTHETIC PHOTO'], { type: 'image/webp' });
const signal = () => new AbortController().signal;

describe('drawing an access card', () => {
  it('leaves out a portrait that cannot be read instead of losing the card', async () => {
    const decode = vi.fn(async (_photo: Blob): Promise<unknown> => portrait);
    vi.stubGlobal('createImageBitmap', decode);
    await renderQrAccessCardPrintV1({ name: 'SYNTHETIC ONE', photo }, signal());
    expect(drawn('drawImage').some(({ args }) => args[0] === portrait)).toBe(true);
    expect(portrait.close).toHaveBeenCalledOnce();
    // The two outlines of who has no photo: the head and the shoulders.
    expect(drawn('ellipse')).toHaveLength(0);
    decode.mockRejectedValueOnce(new DOMException('not an image', 'InvalidStateError'));
    const card = await renderQrAccessCardPrintV1({ name: 'SYNTHETIC ONE', photo }, signal());
    expect(card.type).toBe('image/jpeg');
    expect(drawn('ellipse')).toHaveLength(1);
  });

  it('draws what every card shares once, and the student before the QR is known', async () => {
    const first = await renderQrAccessCardV1({ name: 'SYNTHETIC ONE' }, signal());
    const shared = drawn('drawImage').filter(({ args }) => args.length === 5).length;
    expect(shared).toBeGreaterThan(0);
    expect(drawn('fillText').some(({ args }) => args[0] === 'SYNTHETIC ONE')).toBe(true);
    expect(first.imageUrl()).toBe('data:image/jpeg;base64,QVJU');
    expect(drawn('translate').some(({ args }) => args[0] === 542)).toBe(false);
    const card = first.withQr(qrPrintUrlV1(1));
    expect(drawn('translate').some(({ args }) => args[0] === 542)).toBe(true);
    // The screen takes the fast image; the file a person keeps is the exact one.
    expect(card.imageUrl).toBe('data:image/jpeg;base64,QVJU');
    expect(card.file().type).toBe('image/png');
    await renderQrAccessCardV1({ name: 'SYNTHETIC TWO' }, signal());
    expect(drawn('drawImage').filter(({ args }) => args.length === 5)).toHaveLength(shared);
  });

  it('draws nothing for a request already given up', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      renderQrAccessCardV1({ name: 'SYNTHETIC ONE' }, controller.signal),
    ).rejects.toThrow();
    expect(drawings).toHaveLength(0);
  });
});
