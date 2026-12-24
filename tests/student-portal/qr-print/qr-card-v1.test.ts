// @vitest-environment node
import { describe, expect, it } from 'vitest';
import jsQR from 'jsqr';
import QRCode from 'qrcode';
import sharp from 'sharp';
import { cardQrV1 } from '../../../src/features/student-portal-admin/credentials/qr-access-card-render-v1';
import {
  qrCardFilenameV1,
  qrSheetFilenameV1,
} from '../../../src/features/student-portal-admin/credentials/qr-filename-v1';
import {
  qrLayerPathsV1,
  qrShapePathV1,
  qrShapesV1,
} from '../../../src/features/student-portal-admin/credentials/qr-shapes-v1';
import { validatePrintCardsV1 } from '../../../src/features/student-portal-admin/credentials/qr-values-v1';
import { qrPrintCardsV1, qrPrintUrlV1 } from './fixtures-v1';

/** The QR as it is painted, one path over the other, on white. */
const drawn = (size: number, paths: { path: string; dark: boolean }[], scale: number) =>
  sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size * scale}" height="${size * scale}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="white"/>${paths
        .map(({ path, dark }) => `<path d="${path}" fill="${dark ? 'black' : 'white'}"/>`)
        .join('')}</svg>`,
    ),
  );

describe('the QR and the file of an access card', () => {
  it('paints a QR that reads as the credential, with its quiet zone', async () => {
    const qr = qrPrintUrlV1(37);
    const { size, layers } = cardQrV1(qr);
    const paths = layers.map(({ dark, shapes }) => ({
      dark,
      path: shapes.map(qrShapePathV1).join(''),
    }));
    const { data, info } = await drawn(size, paths, 6)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    expect(jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data).toBe(qr);
    const edges = layers.flatMap(({ shapes }) =>
      shapes.flatMap(({ x, y, width, height }) => [x, y, size - x - width, size - y - height]),
    );
    expect(Math.min(...edges)).toBe(4);
  });
  it('draws the same outline with merged row paths as with one path per module', async () => {
    const matrix = QRCode.create(qrPrintUrlV1(7), { errorCorrectionLevel: 'M' }).modules;
    const size = matrix.size + 8;
    const perModule = qrShapesV1(matrix).map((shape) => ({
      path: qrShapePathV1(shape),
      dark: shape.dark,
    }));
    const merged = qrLayerPathsV1(matrix);
    const [before, after] = await Promise.all(
      [perModule, merged].map((paths) => drawn(size, paths, 12).greyscale().raw().toBuffer()),
    );
    let differing = 0;
    for (let index = 0; index < before!.length; index++)
      if (Math.abs(before![index]! - after![index]!) > 96) differing++;
    // Only anti-aliasing seams between formerly separate module paths may differ.
    expect(differing / before!.length).toBeLessThan(0.002);
    expect(merged.map(({ path }) => path).join('').length).toBeLessThan(
      perModule.map(({ path }) => path).join('').length * 0.9,
    );
  });
  it('refuses a QR that is not of the school', () => {
    expect(() => cardQrV1('https://example.com/access#forged')).toThrow('invalid-cards');
  });
  it('rejects zero, 101, duplicate, mixed-mode and forbidden extra card fields', () => {
    const repeatedQr = qrPrintCardsV1(2);
    repeatedQr[1]!.qr = repeatedQr[0]!.qr;
    for (const cards of [
      [],
      repeatedQr,
      qrPrintCardsV1(101),
      [...qrPrintCardsV1(), ...qrPrintCardsV1()],
      [qrPrintCardsV1()[0], { ...qrPrintCardsV1(2, 'qr-only')[1] }],
      [{ ...qrPrintCardsV1()[0], pin: '0000' }],
    ])
      expect(() => validatePrintCardsV1(cards)).toThrow('invalid-cards');
  });
  it('uses legible safe uppercase filenames without control characters or path separators', () => {
    expect(qrSheetFilenameV1('6º ANO A')).toBe('QR DO 6º ANO A.pdf');
    expect(qrSheetFilenameV1(' . ')).toBe('QR DE ACESSO.pdf');
    expect(qrCardFilenameV1('teste_a/b\\c\u0000.')).toBe('CARTÃO DE ACESSO - TESTE A B C.png');
    expect(qrCardFilenameV1('')).toBe('CARTÃO DE ACESSO.png');
  });
});
