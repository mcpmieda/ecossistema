import { kindOf, LOCKED, NotRead, type Kind } from './file-kind';
import type { Grid } from './lists';
import type { Picture } from './photo';
import { readPictures, type Copied } from './pictures';

/** What a file has: the lists of a document or, of a paper that was photographed, the photos. And itself, to be kept:
 * of a photo, as it was made small. */
export type Opened = { grids: Grid[]; pictures: Picture[]; file: File };
type Reader = (file: File) => Promise<Omit<Opened, 'file'> & Partial<Opened>>;

const BROKEN = 'Não consegui abrir esse arquivo. Ele pode estar com defeito.';
const OFFLINE = 'Sem internet: não consegui abrir o arquivo. Tente de novo daqui a pouco.';
/** What reads each kind of file: it only comes when there is one to read. */
const READERS: Readonly<Record<Kind, () => Promise<Reader>>> = {
  photo: async () => {
    const { fileOf, shrunk } = await import('./photo');
    return async (file) => {
      const picture = await shrunk(file);
      return { grids: [], pictures: [picture], file: fileOf(picture, file.name) };
    };
  },
  pdf: async () => {
    const { pagesOfPdf } = await import('./pdf');
    return async (file) => pagesOfPdf(await file.arrayBuffer());
  },
  word: async () => {
    const { gridsOfWord } = await import('./word');
    return async (file) => ({ grids: await gridsOfWord(await file.arrayBuffer()), pictures: [] });
  },
  excel: async () => {
    const { gridsOfWorkbook } = await import('./workbook');
    return async (file) => ({ grids: gridsOfWorkbook(await file.arrayBuffer()), pictures: [] });
  },
};
/** Opens a file on the device itself: nothing of it leaves. */
export async function openFile(file: File): Promise<Opened> {
  try {
    const kind = await kindOf(file);
    const read = await READERS[kind]().catch(() => {
      throw new NotRead(OFFLINE);
    });
    return { file, ...(await read(file)) };
  } catch (cause) {
    if (cause instanceof NotRead) throw cause;
    // The way the spreadsheet library says it.
    throw new NotRead(/password|encrypt/iu.test((cause as Error).message) ? LOCKED : BROKEN);
  }
}
/** Everything that is written in a file. Only a photo leaves the device, to be copied. */
export async function readFile(
  file: File,
  signal: AbortSignal,
): Promise<Opened & { copied?: Copied }> {
  const opened = await openFile(file);
  if (!opened.pictures.length || signal.aborted) return opened;
  const copied = await readPictures(opened.pictures, signal);
  return { ...opened, grids: [...opened.grids, ...copied.grids], copied };
}
