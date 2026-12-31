import type { AsksLeftV1 } from '../../../../shared/teachers/assistant-v1';
import { readPhoto } from '../../server';
import { NotRead } from './file-kind';
import type { Grid } from './lists';
import type { Opened } from './open';
import { gridOf } from './written';

/** A class has one or two pages; of more than this somebody sent a book. */
const PAGES = 6;
const MANY = 'Esse PDF tem páginas demais em foto. Mande só as da lista.';
const WHY = {
  over: 'Acabaram as leituras de foto por enquanto. Excel, Word e PDF com texto continuam.',
  away: 'Não consegui ler a foto agora. Tente de novo.',
  off: 'A escola desligou a leitura de fotos. Mande Excel, Word ou PDF com texto.',
  offline: 'Sem internet: a foto não foi. Tente de novo daqui a pouco.',
};
/** What a paper says, once for each reader: of a document, which is only opened, there is one reading. */
export type Papers = {
  readings: readonly (readonly Grid[])[];
  pictures: readonly string[];
  left?: AsksLeftV1;
};
export async function readPictures(
  { grids, pictures }: Opened,
  signal: AbortSignal,
): Promise<Papers> {
  if (!pictures.length) return { readings: [grids], pictures };
  if (pictures.length > PAGES) throw new NotRead(MANY);
  const pages = await Promise.all(
    pictures.map(async (picture) => {
      const read = await readPhoto(picture.slice(picture.indexOf(',') + 1), signal);
      if (read.state !== 'read') throw new NotRead(WHY[read.state]);
      return read;
    }),
  );
  const readings = pages[0]!.readings.map((_, reader) => [
    ...grids,
    ...pages.map((page) => gridOf(page.readings[reader]!)),
  ]);
  return { readings, pictures, left: pages.at(-1)!.left };
}
