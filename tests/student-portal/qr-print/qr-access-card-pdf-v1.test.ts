// @vitest-environment node
import { inflateSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import jsQR from 'jsqr';
import { PDFArray, PDFDocument, PDFRawStream, type PDFPage } from 'pdf-lib';
import sharp from 'sharp';
import { PhotoAdminClientErrorV1 } from '../../../src/features/student-photos/admin-client-v1';
import { readCurrentPhotoV1 } from '../../../src/features/student-photos/catalog-client-v1';
import type { PhotoAdminSubjectV1 } from '../../../shared/student-photos/admin-http-v1';
import type { QrAccessCardInputV1 } from '../../../src/features/student-portal-admin/credentials/qr-access-card-render-v1';
import {
  QR_ACCESS_CARD_PDF_LAYOUT_V1,
  prefetchQrCardPhotosV1,
  prepareQrCardArtV1,
  qrAccessCardSlotV1,
  renderQrAccessCardsPdfV1,
} from '../../../src/features/student-portal-admin/credentials/qr-access-card-pdf-v1';
import { qrPrintCardsV1 } from './fixtures-v1';

const mm = (points: number) => (points * 25.4) / 72;
const cardFixtures = (count: number) =>
  qrPrintCardsV1(count).map((card) => {
    if (card.mode !== 'qr-name') throw new Error('complete cards need a name');
    return card;
  });

async function syntheticDependencies() {
  const jpeg = await sharp({
    create: { width: 1284, height: 810, channels: 3, background: '#ffffff' },
  })
    .jpeg()
    .toBuffer();
  const photo = new Blob([new Uint8Array(jpeg)], { type: 'image/webp' });
  return {
    photo,
    readPhoto: vi.fn(
      async (
        _subject: PhotoAdminSubjectV1,
        _revision: string | null,
        _signal: AbortSignal,
      ): Promise<Blob | undefined> => undefined,
    ),
    renderCard: vi.fn(
      async (_input: QrAccessCardInputV1, _signal: AbortSignal) =>
        new Blob([new Uint8Array(jpeg)], { type: 'image/jpeg' }),
    ),
    renderBackground: vi.fn(
      async (_signal: AbortSignal) => new Blob([new Uint8Array(jpeg)], { type: 'image/jpeg' }),
    ),
    wait: vi.fn(async (_milliseconds: number, _signal: AbortSignal) => {}),
  };
}
type DependenciesV1 = Awaited<ReturnType<typeof syntheticDependencies>>;
/** The class's PDF as the page asks for it: the art from the list, then the cards of the answer. */
function classPdf(
  cards: ReturnType<typeof cardFixtures>,
  dependencies: DependenciesV1,
  {
    signal = new AbortController().signal,
    progress,
    art = prepareQrCardArtV1(cards, 2026, signal, dependencies),
  }: {
    signal?: AbortSignal;
    progress?: (completed: number) => void;
    art?: ReturnType<typeof prepareQrCardArtV1>;
  } = {},
) {
  return renderQrAccessCardsPdfV1(cards, art, signal, progress, dependencies.renderBackground);
}

/** What a page draws, as text. */
function operatorsOf(pdf: PDFDocument, page: PDFPage) {
  const contents = page.node.Contents();
  const streams =
    contents instanceof PDFArray
      ? contents.asArray().map((ref) => pdf.context.lookup(ref))
      : [contents];
  return streams.map((stream) => {
    const { contents: bytes } = stream as PDFRawStream;
    return inflateSync(bytes).toString('latin1');
  });
}
/** The QR layer of a page, drawn by the same operators a printer reads. */
async function printedQrs(operators: string, slots: number) {
  const { pageWidth, pageHeight, cardWidth, cardHeight } = QR_ACCESS_CARD_PDF_LAYOUT_V1;
  let svg = '';
  let path = '';
  let fill = 'black';
  for (const line of operators.trim().split('\n')) {
    const parts = line.split(' ');
    const operator = parts.pop();
    const values = parts.join(' ');
    if (operator === 'q') svg += '<g';
    else if (operator === 'cm') svg += ` transform="matrix(${values})">`;
    else if (operator === 'g') fill = values === '1' ? 'white' : 'black';
    else if (operator === 're') {
      const [x, y, width, height] = parts;
      path += `M${x} ${y}h${width}v${height}h-${width}z`;
    } else if (operator === 'm') path += `M${values}`;
    else if (operator === 'l') path += `L${values}`;
    else if (operator === 'c') path += `C${values}`;
    else if (operator === 'h') path += 'Z';
    else if (operator === 'f') {
      svg += `<path d="${path}" fill="${fill}"/>`;
      path = '';
    } else if (operator === 'Q') svg += '</g>';
    else throw new Error('operator not expected: ' + line);
  }
  const scale = 4;
  const page = await sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${pageWidth * scale}" height="${pageHeight * scale}" viewBox="0 0 ${pageWidth} ${pageHeight}"><rect width="100%" height="100%" fill="#88a"/><g transform="matrix(1 0 0 -1 0 ${pageHeight})">${svg}</g></svg>`,
    ),
  )
    .png()
    .toBuffer();
  return Promise.all(
    Array.from({ length: slots }, async (_, slot) => {
      const { x, y } = qrAccessCardSlotV1(slot);
      const { data, info } = await sharp(page)
        .extract({
          left: Math.round(x * scale),
          top: Math.round((pageHeight - y - cardHeight) * scale),
          width: Math.floor(cardWidth * scale),
          height: Math.floor(cardHeight * scale),
        })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      return jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data;
    }),
  );
}

describe('complete QR access card PDF', () => {
  it('keeps the art proportion (93.5 × 59 mm) and makes a new A4 page after eight cards', async () => {
    const dependencies = await syntheticDependencies();
    const progress: number[] = [];
    const result = await classPdf(cardFixtures(9), dependencies, {
      progress: (completed) => progress.push(completed),
    });
    expect(result.file().type).toBe('application/pdf');
    const pdf = await PDFDocument.load(await result.file().arrayBuffer());
    expect(pdf.getPageCount()).toBe(2);
    expect(
      pdf
        .getPages()
        .every(
          (page) =>
            page.getWidth() === QR_ACCESS_CARD_PDF_LAYOUT_V1.pageWidth &&
            page.getHeight() === QR_ACCESS_CARD_PDF_LAYOUT_V1.pageHeight,
        ),
    ).toBe(true);
    expect(mm(QR_ACCESS_CARD_PDF_LAYOUT_V1.cardWidth)).toBeCloseTo((59 * 856) / 540, 6);
    expect(mm(QR_ACCESS_CARD_PDF_LAYOUT_V1.cardHeight)).toBeCloseTo(59, 6);
    expect(dependencies.readPhoto).toHaveBeenCalledTimes(9);
    expect(dependencies.readPhoto.mock.calls[0]?.[0]).toMatchObject({
      source: 'portal',
      academicYear: 2026,
    });
    expect(dependencies.renderCard).toHaveBeenCalledTimes(9);
    expect(dependencies.renderBackground).toHaveBeenCalledOnce();
    expect(progress).toEqual(Array.from({ length: 10 }, (_, index) => index));
  });

  it('prints each QR in its own card, readable, and never as text in the file', async () => {
    const cards = cardFixtures(9);
    const { file } = await classPdf(cards, await syntheticDependencies());
    const bytes = await file().arrayBuffer();
    const pdf = await PDFDocument.load(bytes);
    const pages = pdf.getPages().map((page) => operatorsOf(pdf, page));
    // The QR of a page are one stream of their own, over the art.
    expect(await printedQrs(pages[0]!.at(-1)!, 8)).toEqual(cards.slice(0, 8).map(({ qr }) => qr));
    expect(await printedQrs(pages[1]!.at(-1)!, 2)).toEqual([cards[8]!.qr, undefined]);
    for (const text of [new TextDecoder('latin1').decode(bytes), ...pages.flat()])
      expect(text).not.toContain('aluno.escolaieda.com');
  });

  it('prints without a photo after a missing or repeatedly unavailable portrait', async () => {
    const dependencies = await syntheticDependencies();
    const cards = cardFixtures(2);
    let firstAttempts = 0;
    dependencies.readPhoto.mockImplementation(async (subject) => {
      if (
        'accountIds' in subject &&
        subject.accountIds[0] === cards[0]!.accountId &&
        ++firstAttempts > 1
      )
        return dependencies.photo;
      throw new PhotoAdminClientErrorV1('unavailable');
    });
    const { file } = await classPdf(cards, dependencies);
    expect((await PDFDocument.load(await file().arrayBuffer())).getPageCount()).toBe(1);
    expect(dependencies.renderCard.mock.calls[0]?.[0].photo).toBe(dependencies.photo);
    expect(dependencies.renderCard.mock.calls[1]?.[0].photo).toBeUndefined();
    // One retry for the first card, then two retries before the second gives up.
    expect(dependencies.readPhoto).toHaveBeenCalledTimes(5);
    expect(dependencies.wait).toHaveBeenCalledTimes(3);
  });

  it('downloads a few portraits ahead without flooding the photo service', async () => {
    const dependencies = await syntheticDependencies();
    let active = 0,
      peak = 0;
    dependencies.readPhoto.mockImplementation(async () => {
      peak = Math.max(peak, ++active);
      await new Promise((resolve) => setTimeout(resolve, 5));
      active--;
      return undefined;
    });
    await classPdf(cardFixtures(40), dependencies);
    expect(peak).toBeGreaterThan(1);
    expect(peak).toBeLessThanOrEqual(32);
    expect(dependencies.readPhoto).toHaveBeenCalledTimes(40);
  });

  it('paints card art at click time and reuses it once the credentials arrive', async () => {
    const dependencies = await syntheticDependencies();
    dependencies.readPhoto.mockResolvedValue(dependencies.photo);
    const cards = cardFixtures(3);
    // The batch starts from the list rows, before the server returns the cards.
    const art = prepareQrCardArtV1(
      cards.map(({ accountId, name }) => ({ accountId: accountId.toUpperCase(), name })),
      2026,
      new AbortController().signal,
      dependencies,
    );
    await vi.waitFor(() => expect(dependencies.renderCard).toHaveBeenCalledTimes(3));
    await classPdf(cards, dependencies, { art });
    expect(dependencies.readPhoto).toHaveBeenCalledTimes(3);
    expect(dependencies.renderCard).toHaveBeenCalledTimes(3);
    for (const [input] of dependencies.renderCard.mock.calls)
      expect(input.photo).toBe(dependencies.photo);
  });

  it('repaints a card when the server name differs from the list row', async () => {
    const dependencies = await syntheticDependencies();
    const cards = cardFixtures(2);
    const art = prepareQrCardArtV1(
      cards.map(({ accountId }) => ({ accountId, name: 'OLD NAME' })),
      2026,
      new AbortController().signal,
      dependencies,
    );
    await classPdf(cards, dependencies, { art });
    const names = dependencies.renderCard.mock.calls.map(([input]) => input.name);
    expect(names.filter((name) => name === 'OLD NAME')).toHaveLength(2);
    expect(names.filter((name) => name !== 'OLD NAME')).toEqual(cards.map((card) => card.name));
  });

  it('settles queued portraits after a stop so no card waits forever', async () => {
    const dependencies = await syntheticDependencies();
    dependencies.readPhoto.mockImplementation(
      (_subject, _revision, signal) =>
        new Promise((_, reject) =>
          signal.addEventListener('abort', () => reject(signal.reason), { once: true }),
        ),
    );
    const controller = new AbortController();
    const photoFor = prefetchQrCardPhotosV1(
      qrPrintCardsV1(36).map((card) => card.accountId),
      2026,
      controller.signal,
      dependencies,
    );
    expect(dependencies.readPhoto).toHaveBeenCalledTimes(32);
    controller.abort();
    const results = await Promise.allSettled(
      qrPrintCardsV1(36).map((card) => photoFor(card.accountId)),
    );
    expect(results.every((result) => result.status === 'rejected')).toBe(true);
    expect(dependencies.readPhoto).toHaveBeenCalledTimes(32);
  });

  it('refuses a card without the name instead of printing half of it', async () => {
    const art = vi.fn(async () => new Blob());
    await expect(
      renderQrAccessCardsPdfV1(qrPrintCardsV1(1, 'qr-only'), art, new AbortController().signal),
    ).rejects.toThrow('invalid-cards');
    expect(art).not.toHaveBeenCalled();
  });

  it('stops on cancellation without returning a partial PDF', async () => {
    const dependencies = await syntheticDependencies();
    const controller = new AbortController();
    let paintedAtAbort = 0;
    await expect(
      classPdf(cardFixtures(9), dependencies, {
        signal: controller.signal,
        progress: (completed) => {
          if (completed !== 2) return;
          paintedAtAbort = dependencies.renderCard.mock.calls.length;
          controller.abort();
        },
      }),
    ).rejects.toThrow();
    await new Promise((resolve) => setTimeout(resolve, 20));
    // Art paints ahead of the PDF, but nothing new starts once the batch is stopped.
    expect(dependencies.renderCard.mock.calls.length).toBeLessThanOrEqual(paintedAtAbort + 1);
    expect(dependencies.renderCard.mock.calls.length).toBeLessThan(9);
  });

  it('propagates photo authorization loss to the QR operation', async () => {
    const dependencies = await syntheticDependencies();
    dependencies.readPhoto.mockRejectedValueOnce(new PhotoAdminClientErrorV1('forbidden'));
    await expect(classPdf(cardFixtures(1), dependencies)).rejects.toMatchObject({
      state: 'forbidden',
    });
    expect(dependencies.renderCard).not.toHaveBeenCalled();
    expect(dependencies.wait).not.toHaveBeenCalled();
  });

  it.each([401, 403])('keeps photo HTTP %i as an authorization error', async (status) => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status }));
    try {
      await expect(
        readCurrentPhotoV1(
          { source: 'portal', academicYear: 2026, accountIds: [qrPrintCardsV1(1)[0]!.accountId] },
          null,
          new AbortController().signal,
        ),
      ).rejects.toMatchObject({ code: status === 401 ? 'unauthenticated' : 'forbidden' });
    } finally {
      fetchMock.mockRestore();
    }
  });
});
