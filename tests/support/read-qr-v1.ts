import jsQR from 'jsqr';

/** What the QR drawn on screen says, each module painted four pixels wide. */
export function readQrV1(svg: Element) {
  const side = Number(svg.getAttribute('viewBox')!.split(' ')[2]) * 4;
  const pixels = new Uint8ClampedArray(side * side * 4).fill(255);
  for (const [, x, y] of svg
    .querySelector('path')!
    .getAttribute('d')!
    .matchAll(/M(\d+) (\d+)/gu))
    for (let row = 0; row < 4; row++) {
      const start = ((Number(y) * 4 + row) * side + Number(x) * 4) * 4;
      for (let at = start; at < start + 16; at += 4) pixels.fill(0, at, at + 3);
    }
  return jsQR(pixels, side, side)?.data;
}
