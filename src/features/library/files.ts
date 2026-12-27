import { LABEL_URL } from '../../../shared/library/library';
import { scalarTextV1 } from '../../../shared/scalar-text-v1';
import { api, LibraryError } from './api';

/** A photo or picture reduced to WebP (longest side 1000 px), which keeps the storage small. */
export async function toWebp(source: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(source).catch(() => {
    throw new LibraryError('Não foi possível ler esta foto. Tente outra.', 0);
  });
  try {
    const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    // WebP comes at once (only PNG/JPEG encoding is delayed, docs/INTERFACES.md).
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.8),
    );
    if (blob?.type !== 'image/webp')
      throw new LibraryError('Este aparelho não converte a foto.', 0);
    return blob;
  } finally {
    bitmap.close();
  }
}

export const photoUrl = (id: number) => `/api/library/photos/${id}`;

export async function uploadPhoto(
  source: Blob,
  titleId: number,
  options: { cover?: boolean; copyId?: number; loanId?: number } = {},
): Promise<void> {
  const query = new URLSearchParams({ title: String(titleId) });
  if (options.cover) query.set('cover', '1');
  if (options.copyId) query.set('copy', String(options.copyId));
  if (options.loanId) query.set('loan', String(options.loanId));
  await api('photos?' + query.toString(), { bytes: await toWebp(source) });
}

/** A data URL as a Blob, decoded here: the CSP (connect-src 'self') refuses fetch(data:…). */
export function dataUrlBlob(dataUrl: string): Blob {
  const [head = '', base64 = ''] = dataUrl.split(',');
  const type = /^data:([^;,]+)/u.exec(head)?.[1] ?? 'application/octet-stream';
  return new Blob([Uint8Array.from(atob(base64), (char) => char.codePointAt(0) ?? 0)], { type });
}

function download(bytes: Uint8Array | ArrayBuffer, type: string, name: string) {
  const part = bytes instanceof ArrayBuffer ? bytes : new Uint8Array(bytes);
  const url = URL.createObjectURL(new Blob([part], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

const MM = 72 / 25.4;
/**
 * Labels on plain A4, side by side to save paper and ease the cut: each a 4.5 cm square with a
 * 3.2 cm QR, white space around it and the code below (24 a sheet), 0.5 cm from the sheet's edges,
 * thin grey cut lines. A textbook's label comes twice (two places in the book); a literary book's
 * once.
 */
export async function printLabels(codes: string[]): Promise<void> {
  const [{ PDFDocument, StandardFonts, rgb }, QR] = await Promise.all([
    import('pdf-lib'),
    import('qrcode'),
  ]);
  const labels = codes.flatMap((code) => (code.startsWith('LIT-') ? [code] : [code, code]));
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.HelveticaBold);
  const [pageWidth, pageHeight] = [210 * MM, 297 * MM];
  const margin = 5 * MM;
  const side = 45 * MM;
  const qrSide = 32 * MM;
  // 4 mm of white above the QR; below it about 3 mm, the code, 3 mm to the cut line.
  const top = 4 * MM;
  const columns = Math.floor((pageWidth - 2 * margin) / side);
  const rows = Math.floor((pageHeight - 2 * margin) / side);
  const left = (pageWidth - columns * side) / 2;
  const grey = rgb(0.82, 0.82, 0.82);
  for (let start = 0; start < labels.length; start += columns * rows) {
    const page = pdf.addPage([pageWidth, pageHeight]);
    labels.slice(start, start + columns * rows).forEach((code, index) => {
      const x = left + (index % columns) * side;
      const y = pageHeight - margin - (Math.floor(index / columns) + 1) * side;
      page.drawRectangle({
        x,
        y,
        width: side,
        height: side,
        borderColor: grey,
        borderWidth: 0.4,
      });
      const qr = QR.create(LABEL_URL + code, { errorCorrectionLevel: 'M' });
      const size = qr.modules.size;
      let path = '';
      for (let row = 0; row < size; row += 1) {
        let column = 0;
        while (column < size) {
          let end = column;
          while (end < size && qr.modules.get(row, end)) end += 1;
          if (end > column) path += `M${column} ${row}h${end - column}v1h${column - end}z`;
          column = end + 1;
        }
      }
      page.drawSvgPath(path, {
        x: x + (side - qrSide) / 2,
        y: y + side - top,
        scale: qrSide / size,
        color: rgb(0, 0, 0),
      });
      const fontSize = 11;
      const width = font.widthOfTextAtSize(code, fontSize);
      page.drawText(code, {
        x: x + (side - width) / 2,
        y: y + 3 * MM,
        size: fontSize,
        font,
      });
    });
  }
  download(await pdf.save(), 'application/pdf', 'etiquetas.pdf');
}

export type Table = { title: string; rows: Record<string, string | number | null>[] };

const DAY_MS = 86_400_000;
/** The day 0 of Excel's count, in the days since 1970. */
const EXCEL_EPOCH = 25_569;

export async function toExcel(table: Table): Promise<void> {
  const XLSX = await import('xlsx');
  const book = XLSX.utils.book_new();
  const sheet = XLSX.utils.json_to_sheet(table.rows);
  for (const cell of Object.values(sheet) as { t?: string; v?: unknown; z?: string }[]) {
    const date = cell.t === 's' ? /^(\d{2})\/(\d{2})\/(\d{4})$/u.exec(scalarTextV1(cell.v)) : null;
    if (!date) continue;
    // A real date, to sort and filter by; counted in UTC, no time zone moves the day.
    cell.t = 'n';
    cell.v = Date.UTC(+date[3]!, +date[2]! - 1, +date[1]!) / DAY_MS + EXCEL_EPOCH;
    cell.z = 'dd/mm/yyyy';
  }
  XLSX.utils.book_append_sheet(book, sheet, 'Relatório');
  download(
    XLSX.write(book, { type: 'array', bookType: 'xlsx' }),
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    `${table.title}.xlsx`,
  );
}

/** Each column as wide as its content; when they do not all fit, the widest share what is left. */
export function columnWidths(natural: readonly number[], room: number): number[] {
  let left = room;
  let open = natural.length;
  let most = Infinity;
  for (const width of [...natural].sort((x, y) => x - y)) {
    if (width > left / open) {
      most = left / open;
      break;
    }
    left -= width;
    open -= 1;
  }
  return natural.map((width) => Math.min(width, most));
}

/** A compact PDF table: one line per row, columns sized by their content. */
export async function toPdf(table: Table): Promise<void> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const columns = Object.keys(table.rows[0] ?? {});
  const known = new Set(font.getCharacterSet());
  // An accent typed apart joins its letter; what the font does not have becomes a "?".
  const text = (value: unknown) =>
    [...(value === null || value === undefined ? '' : scalarTextV1(value)).normalize('NFC')]
      .map((char) => (known.has(char.codePointAt(0)!) ? char : '?'))
      .join('');
  const size = 8;
  const natural = columns.map((column) =>
    table.rows.reduce(
      (most, row) => Math.max(most, font.widthOfTextAtSize(text(row[column]), size) + 8),
      bold.widthOfTextAtSize(text(column), size) + 8,
    ),
  );
  const margin = 28;
  const landscape = natural.reduce((sum, width) => sum + width, 0) > 595 - 2 * margin;
  const [width, height] = landscape ? [842, 595] : [595, 842];
  const widths = columnWidths(natural, width - 2 * margin);
  const clip = (value: string, max: number) => {
    const fits = (part: string) => font.widthOfTextAtSize(part, size) <= max - 6;
    if (fits(value)) return value;
    let out = value;
    while (out && !fits(out + '…')) out = out.slice(0, -1);
    return out.trimEnd() + '…';
  };
  let page = pdf.addPage([width, height]);
  let y = height - 36;
  const header = () => {
    page.drawText(text(table.title), { x: margin, y, size: 11, font: bold });
    y -= 18;
    let x = margin;
    columns.forEach((column, index) => {
      page.drawText(clip(text(column), widths[index]!), { x, y, size, font: bold });
      x += widths[index]!;
    });
    y -= 12;
  };
  header();
  for (const row of table.rows) {
    if (y < 30) {
      page = pdf.addPage([width, height]);
      y = height - 36;
      header();
    }
    let x = margin;
    columns.forEach((column, index) => {
      page.drawText(clip(text(row[column]), widths[index]!), {
        x,
        y,
        size,
        font,
        color: rgb(0.1, 0.1, 0.1),
      });
      x += widths[index]!;
    });
    y -= 11;
  }
  download(await pdf.save(), 'application/pdf', `${table.title}.pdf`);
}
