import { PDFDocument, PrintScaling, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import {
  QR_ACCESS_CARD_ART_V1,
  cardQrV1,
  renderQrAccessCardBackgroundV1,
  renderQrAccessCardPrintV1,
} from './qr-access-card-render-v1';
import { QR_CARD_PHOTO_READS_V1, readQrCardPhotoV1 } from './qr-card-photo-v1';
import type { QrShapeV1 } from './qr-shapes-v1';
import { QrArtifactErrorV1, validatePrintCardsV1, type QrArtifactV1 } from './qr-values-v1';

const ptPerMm = 72 / 25.4;
/** Cards keep the art's own proportion (93.5 × 59 mm, what fits the lamination pouch) and touch
 * each other, so one knife stroke separates two neighbours. No cut guide is printed.
 */
export const QR_ACCESS_CARD_PDF_LAYOUT_V1 = {
  pageWidth: 595.28,
  pageHeight: 841.89,
  cardWidth: ((59 * QR_ACCESS_CARD_ART_V1.width) / QR_ACCESS_CARD_ART_V1.height) * ptPerMm,
  cardHeight: 59 * ptPerMm,
  columns: 2,
  rows: 4,
  rulerLength: 50 * ptPerMm,
} as const;
// Production serves photos over HTTP/2: a whole class downloads in about one round trip.
const PHOTO_CONCURRENCY = 32;

const defaultDependencies = { ...QR_CARD_PHOTO_READS_V1, renderCard: renderQrAccessCardPrintV1 };
type CardArtDependenciesV1 = typeof defaultDependencies & {
  /** A portrait did not load, and its card goes without it. */
  photoFailed?: () => void;
};

/** Grid origin (PDF coordinates, bottom-left) centred on the page, away from printer margins. */
export function qrAccessCardSlotV1(slot: number) {
  const layout = QR_ACCESS_CARD_PDF_LAYOUT_V1;
  const gridWidth = layout.columns * layout.cardWidth;
  const gridHeight = layout.rows * layout.cardHeight;
  const left = (layout.pageWidth - gridWidth) / 2;
  const top = layout.pageHeight - (layout.pageHeight - gridHeight) / 2;
  const column = slot % layout.columns;
  const row = Math.floor(slot / layout.columns);
  return {
    x: left + column * layout.cardWidth,
    y: top - (row + 1) * layout.cardHeight,
  };
}

/** A missing or unreadable portrait still prints; only lost access stops. */
async function readPhotoOrNoneV1(
  dependencies: CardArtDependenciesV1,
  accountId: string,
  academicYear: number,
  signal: AbortSignal,
): Promise<Blob | undefined> {
  const photo = await readQrCardPhotoV1(accountId, academicYear, signal, dependencies);
  if (photo === 'unavailable') dependencies.photoFailed?.();
  return photo instanceof Blob ? photo : undefined;
}

type QrCardPhotoSourceV1 = (accountId: string) => Promise<Blob | undefined>;

/** Starts every portrait download at once (bounded), so they overlap the credential request.
 * Blobs stay in memory only for this batch; the signal stops downloads that are still queued.
 */
export function prefetchQrCardPhotosV1(
  accountIds: readonly string[],
  academicYear: number,
  signal: AbortSignal,
  dependencies: CardArtDependenciesV1 = defaultDependencies,
): QrCardPhotoSourceV1 {
  type Entry = {
    accountId: string;
    photo: Promise<Blob | undefined>;
    resolve: (photo: Blob | undefined) => void;
    reject: (error: unknown) => void;
  };
  const pending = new Map<string, Promise<Blob | undefined>>();
  const queue: Entry[] = [];
  for (const accountId of accountIds) {
    const key = accountId.toLowerCase();
    if (pending.has(key)) continue;
    const entry = { accountId } as Entry;
    entry.photo = new Promise((resolve, reject) => Object.assign(entry, { resolve, reject }));
    entry.photo.catch(() => {}); // Awaited in card order; a stopped batch must not leak rejections.
    pending.set(key, entry.photo);
    queue.push(entry);
  }
  let next = 0;
  const worker = async () => {
    while (next < queue.length) {
      const entry = queue[next++]!;
      // Queued portraits still settle after a stop, so no caller waits forever.
      if (signal.aborted) {
        entry.reject(signal.reason);
        continue;
      }
      try {
        entry.resolve(await readPhotoOrNoneV1(dependencies, entry.accountId, academicYear, signal));
      } catch (error) {
        entry.reject(error);
      }
    }
  };
  for (let index = 0; index < Math.min(PHOTO_CONCURRENCY, queue.length); index++) void worker();
  return (accountId) =>
    pending.get(accountId.toLowerCase()) ??
    readPhotoOrNoneV1(dependencies, accountId, academicYear, signal);
}

export type QrCardIdentityV1 = { accountId: string; name: string };
type QrCardArtSourceV1 = (card: QrCardIdentityV1) => Promise<Blob>;

/** Paints card art (portrait and name; the QR is vector) as portraits arrive, so the batch
 * can start at click time, while the server is still issuing the credentials.
 */
export function prepareQrCardArtV1(
  identities: readonly QrCardIdentityV1[],
  academicYear: number,
  signal: AbortSignal,
  own: Partial<CardArtDependenciesV1> = {},
): QrCardArtSourceV1 {
  const dependencies = { ...defaultDependencies, ...own };
  const photoFor = prefetchQrCardPhotosV1(
    identities.map((card) => card.accountId),
    academicYear,
    signal,
    dependencies,
  );
  const paint = async ({ accountId, name }: QrCardIdentityV1) => {
    const photo = await photoFor(accountId);
    signal.throwIfAborted();
    return dependencies.renderCard({ name, photo }, signal);
  };
  const painted = new Map<string, QrCardIdentityV1 & { art: Promise<Blob> }>();
  let queue: Promise<unknown> = Promise.resolve();
  for (const card of identities) {
    const key = card.accountId.toLowerCase();
    if (painted.has(key)) continue;
    const art = queue.then(() => paint(card)); // One canvas at a time, in list order.
    art.catch(() => {}); // Awaited in card order; a stopped batch must not leak rejections.
    queue = art.catch(() => {});
    painted.set(key, { ...card, art });
  }
  return (card) => {
    const entry = painted.get(card.accountId.toLowerCase());
    // The server's name wins: art painted from a stale list row is repainted.
    return entry?.name === card.name ? entry.art : paint(card);
  };
}

function drawCalibrationV1(page: PDFPage, font: PDFFont) {
  const layout = QR_ACCESS_CARD_PDF_LAYOUT_V1;
  const color = rgb(0.45, 0.5, 0.58);
  const center = layout.pageWidth / 2;
  const y = 12 * ptPerMm;
  const start = center - layout.rulerLength / 2;
  const end = center + layout.rulerLength / 2;
  page.drawLine({ start: { x: start, y }, end: { x: end, y }, thickness: 0.5, color });
  for (const x of [start, end])
    page.drawLine({
      start: { x, y: y - 1.5 * ptPerMm },
      end: { x, y: y + 1.5 * ptPerMm },
      thickness: 0.5,
      color,
    });
  const text = 'Imprima em tamanho real (100%). A linha acima deve medir 5 cm.';
  const size = 7;
  page.drawText(text, {
    x: center - font.widthOfTextAtSize(text, size) / 2,
    y: 7 * ptPerMm,
    size,
    font,
    color,
  });
}

const numberV1 = (value: number) => String(Math.round(value * 1000) / 1000);
/** The outline of a shape in PDF operators, in modules and with y growing downwards. A PDF has no
 * quadratic curve: the same corner as a cubic one has its handles at a third of the radius. */
function shapeOperatorsV1({ x, y, width, height, radii: [a, b, c, d] }: QrShapeV1): string {
  const right = x + width;
  const bottom = y + height;
  const to = (...points: number[]) => points.map(numberV1).join(' ');
  const corner = (radius: number, ...points: number[]) => (radius ? `${to(...points)} c\n` : '');
  return (
    `${to(x + a, y)} m\n${to(right - b, y)} l\n` +
    corner(b, right - b / 3, y, right, y + b / 3, right, y + b) +
    `${to(right, bottom - c)} l\n` +
    corner(c, right, bottom - c / 3, right - c / 3, bottom, right - c, bottom) +
    `${to(x + d, bottom)} l\n` +
    corner(d, x + d / 3, bottom, x, bottom - d / 3, x, bottom - d) +
    `${to(x, y + a)} l\n` +
    corner(a, x, y + a / 3, x + a / 3, y, x + a, y) +
    'h\n'
  );
}
/** Vector QR over the art's white QR box: crisp modules at any printer resolution. The card's
 * bottom-left corner is at (x, y). */
function qrOperatorsV1(qr: string, x: number, y: number, unit: number): string {
  const box = QR_ACCESS_CARD_ART_V1.qr;
  const { size, layers } = cardQrV1(qr);
  const scale = (box.size * unit) / size;
  const left = x + box.x * unit;
  const top = y + (QR_ACCESS_CARD_ART_V1.height - box.y) * unit;
  return (
    `q\n${scale} 0 0 ${-scale} ${left} ${top} cm\n1 g\n0 0 ${size} ${size} re\nf\n` +
    layers
      .map(({ dark, shapes }) => `${dark ? 0 : 1} g\n${shapes.map(shapeOperatorsV1).join('')}f\n`)
      .join('') +
    'Q\n'
  );
}
/** Adds operators to a page. The browser compresses them, off the page's own thread. */
async function addOperatorsV1(pdf: PDFDocument, page: PDFPage, operators: string) {
  const compressed = new Blob([operators]).stream().pipeThrough(new CompressionStream('deflate'));
  const contents = new Uint8Array(await new Response(compressed).arrayBuffer());
  page.node.addContentStream(
    pdf.context.register(pdf.context.stream(contents, { Filter: 'FlateDecode' })),
  );
}

/** Print complete cards only after an explicit batch request; private images stay in memory. */
export async function renderQrAccessCardsPdfV1(
  input: unknown,
  artFor: QrCardArtSourceV1,
  signal: AbortSignal,
  progress: (completed: number, total: number) => void = () => {},
  renderBackground = renderQrAccessCardBackgroundV1,
): Promise<QrArtifactV1> {
  signal.throwIfAborted();
  const cards = validatePrintCardsV1(input).map((card) => {
    if (card.mode !== 'qr-name') throw new QrArtifactErrorV1('invalid-cards');
    return card;
  });
  const pdf = await PDFDocument.create();
  pdf.setTitle('Cartões de acesso');
  pdf.setCreator('Centro de Administração');
  // Viewers must not shrink the sheet to "fit": the card size is fixed by the pouch.
  pdf.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const layout = QR_ACCESS_CARD_PDF_LAYOUT_V1;
  const art = QR_ACCESS_CARD_ART_V1;
  const perPage = layout.columns * layout.rows;
  const unit = layout.cardHeight / art.height; // Same scale on both axes: original proportion.
  // One shared background image for every card; each card adds only its student band.
  const background = pdf.embedJpg(await (await renderBackground(signal)).arrayBuffer());
  background.catch(() => {}); // Awaited by the first card; a stopped batch must not leak it.

  const sheets: { page: PDFPage; qr: string }[] = [];
  progress(0, cards.length);
  for (const [index, card] of cards.entries()) {
    signal.throwIfAborted();
    if (index % perPage === 0) {
      sheets.push({ page: pdf.addPage([layout.pageWidth, layout.pageHeight]), qr: '' });
      drawCalibrationV1(sheets.at(-1)!.page, font);
    }
    const sheet = sheets.at(-1)!;
    const artBlob = await artFor(card);
    signal.throwIfAborted();
    const image = await pdf.embedJpg(await artBlob.arrayBuffer());
    signal.throwIfAborted();

    const { x, y } = qrAccessCardSlotV1(index % perPage);
    sheet.page.drawImage(await background, {
      x,
      y,
      width: layout.cardWidth,
      height: layout.cardHeight,
    });
    const band = art.student;
    sheet.page.drawImage(image, {
      x: x + band.x * unit,
      y: y + layout.cardHeight - (band.y + band.height) * unit,
      width: band.width * unit,
      height: band.height * unit,
    });
    sheet.qr += qrOperatorsV1(card.qr, x, y, unit);
    progress(index + 1, cards.length);
  }
  await Promise.all(sheets.map(({ page, qr }) => addOperatorsV1(pdf, page, qr)));
  signal.throwIfAborted();
  const bytes = await pdf.save();
  signal.throwIfAborted();
  const file = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  return { file: () => file };
}
