import QRCode from 'qrcode';
import { qrUrlV1 } from '../../../../shared/student-portal-contracts/auth-v1';
import { SCHOOL_CARD_NAME_LINES_V1 } from '../../../shared/brand/school-name-v1';
import { canvasBlobSyncV1, canvasDataUrlV1 } from './canvas-encode-v1';
import { qrLayersV1, qrShapePathV1 } from './qr-shapes-v1';
import { QrArtifactErrorV1, type QrArtifactV1 } from './qr-values-v1';

const crestUrl = new URL('./assets/school-crest.png', import.meta.url).href;
const emblemUrl = new URL('./assets/school-emblem-outline.png', import.meta.url).href;
const WIDTH = 856;
const HEIGHT = 540;
const SCALE = 2;
const SCREEN_JPEG_QUALITY = 0.92;
/** Batch print art: vector QR is drawn by the PDF, so the bitmap only needs text/photo detail. */
const PRINT_SCALE = 1.5;
const PRINT_JPEG_QUALITY = 0.9;
const QUIET_MODULES = 4;
/** Card art geometry in its own 856 × 540 units; the QR box includes its quiet zone. */
export const QR_ACCESS_CARD_ART_V1 = {
  width: WIDTH,
  height: HEIGHT,
  qr: { x: 542, y: 142, size: 304 },
  /** Band that holds portrait and name; its edges sit on the card's own colour edges. */
  student: { x: 0, y: 132, width: 542, height: 324 },
} as const;
type ArtRegionV1 = { x: number; y: number; width: number; height: number };
const FULL_CARD: ArtRegionV1 = { x: 0, y: 0, width: WIDTH, height: HEIGHT };

/** The card lasts for all the student's years in the school, so it never has a class. */
export type QrAccessCardInputV1 = { name: string; photo?: Blob | Promise<Blob | undefined> };

/** The QR of a card, in the units of its modules and with its quiet zone. */
export function cardQrV1(qr: string) {
  if (!qrUrlV1.safeParse(qr).success) throw new QrArtifactErrorV1('invalid-cards');
  const matrix = QRCode.create(qr, { errorCorrectionLevel: 'M' }).modules;
  return { size: matrix.size + 2 * QUIET_MODULES, layers: qrLayersV1(matrix, QUIET_MODULES) };
}

let cardAssets: Promise<[HTMLImageElement, HTMLImageElement]> | undefined;
// Crest and emblem are static bundle assets; decode them once per page, not once per card.
function cardAssetsV1() {
  cardAssets ??= Promise.all([imageFromUrl(crestUrl), imageFromUrl(emblemUrl)]).catch(
    (error: unknown) => {
      cardAssets = undefined;
      throw error;
    },
  );
  return cardAssets;
}

function imageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new QrArtifactErrorV1('render-unavailable'));
    image.src = url;
  });
}

function canvasV1(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  const context = canvas.getContext('2d');
  if (!context) throw new QrArtifactErrorV1('render-unavailable');
  return { canvas, context };
}

const staticLayers = new Map<number, Promise<HTMLCanvasElement>>();
// The shared layer is painted once per scale and page; a batch then paints only student content.
function staticLayerV1(scale: number): Promise<HTMLCanvasElement> {
  let layer = staticLayers.get(scale);
  if (!layer) {
    layer = (async () => {
      const [crest, emblem] = await cardAssetsV1();
      // Cached text must not freeze a fallback font picked before Inter finished loading.
      await Promise.all(
        ['800 15px', '850 20px', '700 18px', '850 29px'].map((font) =>
          document.fonts?.load(`${font} Inter`).catch(() => []),
        ),
      );
      const { canvas, context } = canvasV1(WIDTH * scale, HEIGHT * scale);
      context.scale(scale, scale);
      paintStaticLayer(context, crest, emblem);
      return canvas;
    })();
    layer.catch(() => staticLayers.delete(scale));
    staticLayers.set(scale, layer);
  }
  return layer;
}

function fillRoundRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  context.fill();
}

function paintPattern(
  context: CanvasRenderingContext2D,
  emblem: HTMLImageElement,
  top: number,
  height: number,
  rows: number,
) {
  const size = 20;
  const stepX = (WIDTH - size) / 28;
  const stepY = (height - size) / (rows - 1);
  context.save();
  context.globalAlpha = 0.38;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column <= 28; column++) {
      context.drawImage(emblem, column * stepX, top + row * stepY, size, size);
    }
  }
  context.restore();
}

function paintPhoto(context: CanvasRenderingContext2D, photo?: ImageBitmap) {
  const x = 28;
  const y = 185;
  const width = 164;
  const height = 218;
  context.save();
  context.shadowColor = '#15386626';
  context.shadowBlur = 24;
  context.shadowOffsetY = 12;
  context.fillStyle = '#ffffff';
  fillRoundRect(context, x, y, width, height, 16);
  context.restore();
  context.save();
  context.beginPath();
  context.roundRect(x + 4, y + 4, width - 8, height - 8, 12);
  context.clip();
  if (photo) {
    const innerWidth = width - 8;
    const innerHeight = height - 8;
    const scale = Math.max(innerWidth / photo.width, innerHeight / photo.height);
    const cropWidth = innerWidth / scale;
    const cropHeight = innerHeight / scale;
    const cropX = (photo.width - cropWidth) / 2;
    const cropY = (photo.height - cropHeight) * 0.34;
    context.drawImage(
      photo,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      x + 4,
      y + 4,
      innerWidth,
      innerHeight,
    );
  } else {
    const fallback = context.createLinearGradient(x, y, x + width, y + height);
    fallback.addColorStop(0, '#d9e5f4');
    fallback.addColorStop(1, '#aebfd7');
    context.fillStyle = fallback;
    context.fillRect(x + 4, y + 4, width - 8, height - 8);
    context.fillStyle = '#829cbf';
    context.beginPath();
    context.arc(x + width / 2, y + 76, 31, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.ellipse(x + width / 2, y + 193, 70, 68, 0, Math.PI, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function wrappedName(context: CanvasRenderingContext2D, name: string, size: number) {
  context.font = `850 ${size}px Inter, Arial, sans-serif`;
  const words = name.normalize('NFC').trim().split(/\s+/u);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (context.measureText(candidate).width <= 292) {
      line = candidate;
      continue;
    }
    if (line) lines.push(line);
    line = '';
    for (const character of word) {
      if (line && context.measureText(line + character).width > 292) {
        lines.push(line);
        line = '';
      }
      line += character;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function paintName(context: CanvasRenderingContext2D, name: string) {
  let size: 24 | 29 | 32;
  if (name.length > 42) {
    size = 24;
  } else if (name.length > 25) {
    size = 29;
  } else {
    size = 32;
  }
  let lines = wrappedName(context, name, size);
  while (lines.length > 5 && size > 16) lines = wrappedName(context, name, --size);
  if (lines.length > 5) {
    lines = lines.slice(0, 5);
    const last = lines[4]!;
    lines[4] = last.slice(0, Math.max(0, last.length - 1)) + '…';
  }
  const lineHeight = Math.round(size * 1.1);
  const groupHeight = lines.length * lineHeight + 21 + 3;
  let y = 132 + (324 - groupHeight) / 2;
  context.textBaseline = 'top';
  context.fillStyle = '#102a60';
  context.font = `850 ${size}px Inter, Arial, sans-serif`;
  for (const line of lines) {
    context.fillText(line, 220, y);
    y += lineHeight;
  }
  context.fillStyle = '#bb293a';
  fillRoundRect(context, 220, y + 21, 42, 3, 2);
}

/** Everything identical on every card: background, patterns, crest and titles. */
function paintStaticLayer(
  context: CanvasRenderingContext2D,
  crest: HTMLImageElement,
  emblem: HTMLImageElement,
) {
  context.save();
  context.beginPath();
  context.roundRect(0, 0, WIDTH, HEIGHT, 28);
  context.clip();

  const navy = context.createLinearGradient(0, 0, WIDTH, 0);
  navy.addColorStop(0, '#061632');
  navy.addColorStop(0.48, '#0d2c63');
  navy.addColorStop(1, '#1c4c82');
  context.fillStyle = navy;
  context.fillRect(0, 0, WIDTH, 132);
  context.fillRect(0, 456, WIDTH, 84);
  paintPattern(context, emblem, 0, 132, 5);
  paintPattern(context, emblem, 456, 84, 4);

  const red = context.createLinearGradient(509, 0, 856, 0);
  red.addColorStop(0, '#ed5b5b');
  red.addColorStop(0.53, '#bc2b40');
  red.addColorStop(1, '#7c1429');
  context.fillStyle = red;
  context.beginPath();
  context.moveTo(535, 0);
  context.lineTo(856, 0);
  context.lineTo(856, 132);
  context.lineTo(509, 132);
  context.closePath();
  context.fill();

  const center = context.createLinearGradient(0, 132, 600, 132);
  center.addColorStop(0, '#e8f2ff');
  center.addColorStop(0.7, '#f6faff');
  center.addColorStop(1, '#ffffff');
  context.fillStyle = center;
  context.fillRect(0, 132, WIDTH, 324);
  context.strokeStyle = '#1e40af';
  context.lineWidth = 1;
  for (let x = 0; x <= 568; x += 20) {
    context.globalAlpha = 0.08 * Math.min(1, (568 - x) / 140);
    context.beginPath();
    context.moveTo(x + 0.5, 132);
    context.lineTo(x + 0.5, 456);
    context.stroke();
  }
  for (let y = 132; y <= 456; y += 20) {
    context.globalAlpha = 0.08;
    context.beginPath();
    context.moveTo(0, y + 0.5);
    context.lineTo(568, y + 0.5);
    context.stroke();
  }
  context.globalAlpha = 1;

  const qrJoin = context.createLinearGradient(400, 0, 542, 0);
  qrJoin.addColorStop(0, 'rgba(255, 255, 255, 0)');
  qrJoin.addColorStop(1, '#ffffff');
  context.fillStyle = qrJoin;
  context.fillRect(400, 132, 142, 324);
  context.fillStyle = '#ffffff';
  context.fillRect(542, 132, WIDTH - 542, 324);

  context.fillStyle = '#ffffff';
  context.beginPath();
  context.arc(66, 66, 50, 0, Math.PI * 2);
  context.fill();
  context.save();
  context.beginPath();
  context.arc(66, 66, 48, 0, Math.PI * 2);
  context.clip();
  context.drawImage(crest, 18, 18, 96, 96);
  context.restore();
  context.textBaseline = 'top';
  context.fillStyle = '#ffffff';
  const [schoolFirst, schoolSecond] = SCHOOL_CARD_NAME_LINES_V1;
  context.font = '800 15px Inter, Arial, sans-serif';
  context.fillText(schoolFirst, 134, 49);
  // The full official name must stay clear of the red panel that starts near x = 505.
  let schoolSize = 23;
  context.font = `850 ${schoolSize}px Inter, Arial, sans-serif`;
  while (context.measureText(schoolSecond).width > 366 && schoolSize > 14)
    context.font = `850 ${--schoolSize}px Inter, Arial, sans-serif`;
  context.fillText(schoolSecond, 134, 68);

  context.fillStyle = '#ffffff';
  context.font = '700 18px Inter, Arial, sans-serif';
  context.fillText('Portal do Aluno', 552, 43);
  let titleSize = 29;
  context.font = `850 ${titleSize}px Inter, Arial, sans-serif`;
  while (context.measureText('Cartão de acesso').width > 272 && titleSize > 22)
    context.font = `850 ${--titleSize}px Inter, Arial, sans-serif`;
  context.fillText('Cartão de acesso', 552, 67);
  context.restore();
}

/** The QR over the art's white box, each layer in one fill: no seam shows between its modules. */
function paintQr(context: CanvasRenderingContext2D, qr: string) {
  const { size, layers } = cardQrV1(qr);
  const box = QR_ACCESS_CARD_ART_V1.qr;
  context.save();
  context.translate(box.x, box.y);
  context.scale(box.size / size, box.size / size);
  for (const { dark, shapes } of layers) {
    context.fillStyle = dark ? '#000000' : '#ffffff';
    context.fill(new Path2D(shapes.map(qrShapePathV1).join('')));
  }
  context.restore();
}

/** A portrait that cannot be decoded leaves the card as one without a portrait. */
async function portraitV1(photo: QrAccessCardInputV1['photo']) {
  const blob = await photo;
  return blob && createImageBitmap(blob).catch(() => undefined);
}

/** The card, or one region of it: the shared layer and, over it, the portrait and the name, which
 * never touch the header. `opaque`: on white, for a JPEG has no transparency for the corners. */
async function paintCard(
  student: QrAccessCardInputV1 | undefined,
  signal: AbortSignal,
  scale: number,
  { region = FULL_CARD, opaque = false }: { region?: ArtRegionV1; opaque?: boolean } = {},
) {
  signal.throwIfAborted();
  const [layer, photo] = await Promise.all([staticLayerV1(scale), portraitV1(student?.photo)]);
  try {
    signal.throwIfAborted();
    const { canvas, context } = canvasV1(region.width * scale, region.height * scale);
    const { width, height } = canvas;
    if (opaque) {
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, width, height);
    }
    const [left, top] = [Math.round(region.x * scale), Math.round(region.y * scale)];
    context.drawImage(layer, left, top, width, height, 0, 0, width, height);
    context.scale(scale, scale);
    context.translate(-region.x, -region.y);
    if (student) {
      paintPhoto(context, photo);
      paintName(context, student.name);
    }
    return { canvas, context };
  } finally {
    photo?.close();
  }
}

/** What the screen shows: JPEG, three times faster to encode than PNG, with the corners white. */
function screenImage(card: HTMLCanvasElement) {
  const { canvas, context } = canvasV1(card.width, card.height);
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(card, 0, 0);
  return canvasDataUrlV1(canvas, 'image/jpeg', SCREEN_JPEG_QUALITY);
}

/** One card for the screen, drawn while its QR is still on its way and finished when it comes. The
 * PNG a person keeps is made only when asked for. */
export async function renderQrAccessCardV1(input: QrAccessCardInputV1, signal: AbortSignal) {
  const { canvas, context } = await paintCard(input, signal, SCALE);
  return {
    imageUrl: () => screenImage(canvas),
    withQr(qr: string): QrArtifactV1 {
      paintQr(context, qr);
      return { imageUrl: screenImage(canvas), file: () => canvasBlobSyncV1(canvas, 'image/png') };
    },
  };
}

async function printedArt(
  student: QrAccessCardInputV1 | undefined,
  signal: AbortSignal,
  region?: ArtRegionV1,
): Promise<Blob> {
  const { canvas } = await paintCard(student, signal, PRINT_SCALE, { region, opaque: true });
  try {
    return canvasBlobSyncV1(canvas, 'image/jpeg', PRINT_JPEG_QUALITY);
  } finally {
    canvas.width = canvas.height = 1;
  }
}

/** The part shared by every card (no student data), as JPEG, embedded once per batch PDF. */
export const renderQrAccessCardBackgroundV1 = (signal: AbortSignal) =>
  printedArt(undefined, signal);

/** Only the student band (portrait and name) as JPEG; the PDF lays it over the shared background and
 * draws the QR as vector.
 */
export const renderQrAccessCardPrintV1 = (input: QrAccessCardInputV1, signal: AbortSignal) =>
  printedArt(input, signal, QR_ACCESS_CARD_ART_V1.student);
