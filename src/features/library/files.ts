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
    // WebP comes at once (only PNG/JPEG encoding is delayed, AGENTS.md).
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
 * Labels on plain A4, side by side to save paper and ease the cut: a 3.5 cm QR with white space
 * around it and the code below, 0.5 cm from the sheet's edges, thin grey cut lines. A textbook's
 * label comes twice (two places in the book); a literary book's once.
 */
export async function printLabels(codes: string[]): Promise<void> {
  const [{ PDFDocument, StandardFonts, rgb }, QR] = await Promise.all([
    import('pdf-lib'),
    import('qrcode'),
  ]);
  const { LABEL_URL } = await import('../../../shared/library/library');
  const labels = codes.flatMap((code) => (code.startsWith('LIT-') ? [code] : [code, code]));
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.HelveticaBold);
  const [pageWidth, pageHeight] = [210 * MM, 297 * MM];
  const margin = 5 * MM;
  const qrSide = 35 * MM;
  const pad = 5 * MM;
  const cellWidth = qrSide + 2 * pad;
  // Below the QR: 3 mm of white, the code, 3 mm to the cut line.
  const cellHeight = qrSide + pad + 10 * MM;
  const columns = Math.floor((pageWidth - 2 * margin) / cellWidth);
  const rows = Math.floor((pageHeight - 2 * margin) / cellHeight);
  const left = (pageWidth - columns * cellWidth) / 2;
  const grey = rgb(0.82, 0.82, 0.82);
  for (let start = 0; start < labels.length; start += columns * rows) {
    const page = pdf.addPage([pageWidth, pageHeight]);
    labels.slice(start, start + columns * rows).forEach((code, index) => {
      const x = left + (index % columns) * cellWidth;
      const y = pageHeight - margin - (Math.floor(index / columns) + 1) * cellHeight;
      page.drawRectangle({
        x,
        y,
        width: cellWidth,
        height: cellHeight,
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
        x: x + pad,
        y: y + cellHeight - pad,
        scale: qrSide / size,
        color: rgb(0, 0, 0),
      });
      const fontSize = 11;
      const width = font.widthOfTextAtSize(code, fontSize);
      page.drawText(code, {
        x: x + (cellWidth - width) / 2,
        y: y + 3.5 * MM,
        size: fontSize,
        font,
      });
    });
  }
  download(await pdf.save(), 'application/pdf', 'etiquetas.pdf');
}

export type Table = { title: string; rows: Record<string, string | number | null>[] };

export async function toExcel(table: Table): Promise<void> {
  const XLSX = await import('xlsx');
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(table.rows), 'Relatório');
  download(
    XLSX.write(book, { type: 'array', bookType: 'xlsx' }),
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    `${table.title}.xlsx`,
  );
}

/** A compact PDF table: one line per row, columns sized by their content. */
export async function toPdf(table: Table): Promise<void> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const columns = Object.keys(table.rows[0] ?? {});
  const text = (value: unknown) =>
    value === null || value === undefined ? '' : scalarTextV1(value);
  const size = 8;
  const widths = columns.map((column) =>
    Math.min(
      220,
      Math.max(
        bold.widthOfTextAtSize(column, size),
        ...table.rows.map((row) => font.widthOfTextAtSize(text(row[column]), size)),
      ) + 8,
    ),
  );
  const landscape = widths.reduce((sum, width) => sum + width, 0) > 520;
  const [width, height] = landscape ? [842, 595] : [595, 842];
  const clip = (value: string, max: number) => {
    let out = value;
    while (out && font.widthOfTextAtSize(out, size) > max - 6) out = out.slice(0, -1);
    return out;
  };
  let page = pdf.addPage([width, height]);
  let y = height - 36;
  const header = () => {
    page.drawText(table.title, { x: 28, y, size: 11, font: bold });
    y -= 18;
    let x = 28;
    columns.forEach((column, index) => {
      page.drawText(clip(column, widths[index]!), { x, y, size, font: bold });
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
    let x = 28;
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
