import QRCode from 'qrcode';

/** The QR of a link as one SVG path of its dark modules, with the margin the readers need. */
export function qrPathV1(link: string): { size: number; path: string } {
  const modules = QRCode.create(link, { errorCorrectionLevel: 'M' }).modules;
  const quiet = 4;
  let path = '';
  for (let row = 0; row < modules.size; row++)
    for (let column = 0; column < modules.size; column++)
      if (modules.get(row, column)) path += `M${column + quiet} ${row + quiet}h1v1h-1z`;
  return { size: modules.size + quiet * 2, path };
}
