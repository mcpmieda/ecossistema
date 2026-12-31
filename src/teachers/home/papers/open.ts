import { kindOf, LOCKED, NotRead, type Kind } from './file-kind';
import type { Grid } from './lists';

const BROKEN = 'Não consegui abrir esse arquivo. Ele pode estar com defeito.';
const OFFLINE = 'Sem internet: não consegui abrir o arquivo. Tente de novo daqui a pouco.';
/** What reads each kind of file: it only comes when there is one to read. */
type Reader = (bytes: ArrayBuffer) => Grid[] | Promise<Grid[]>;
const READERS: Readonly<Record<Kind, () => Promise<Reader>>> = {
  pdf: async () => (await import('./pdf')).gridsOfPdf,
  word: async () => (await import('./word')).gridsOfWord,
  excel: async () => (await import('./workbook')).gridsOfWorkbook,
};
/** The sheets, the tables or the pages of a file, opened on the device itself: nothing of it leaves. */
export async function openFile(file: File): Promise<Grid[]> {
  try {
    const kind = await kindOf(file);
    const read = await READERS[kind]().catch(() => {
      throw new NotRead(OFFLINE);
    });
    return await read(await file.arrayBuffer());
  } catch (cause) {
    if (cause instanceof NotRead) throw cause;
    // The way the spreadsheet library says it.
    throw new NotRead(/password|encrypt/iu.test((cause as Error).message) ? LOCKED : BROKEN);
  }
}
