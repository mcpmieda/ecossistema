import type { AsksLeftV1 } from '../../../../shared/teachers/assistant-v1';
import { readPhoto } from '../../server';
import { NotRead } from './file-kind';
import type { Grid } from './lists';
import { inside, type Picture } from './photo';
import { placed } from './where';

const WHY = {
  over: 'Acabaram as leituras de foto por enquanto. Excel, Word e PDF com texto continuam.',
  away: 'Não consegui ler a foto agora. Tente de novo.',
  off: 'A escola desligou a leitura de fotos. Mande Excel, Word ou PDF com texto.',
  offline: 'Sem internet: a foto não foi. Tente de novo daqui a pouco.',
};
/** What Claude copied of a photo, a line for each line of the paper and a bar between the columns, as a grid. A line that
 * begins with a bar has nothing in its first column. */
export function gridOf(text: string): Grid {
  const rows = text
    .split('\n')
    .map((line) => line.trim())
    // The line under the names of the columns, and the fences that may be put around it all.
    .filter((line) => line && !/^[|\s:-]*$|^```/u.test(line))
    .map((line) => line.split('|').map((cell) => cell.replaceAll('**', '').trim()));
  return { name: '', rows };
}
/** What is written in the photos of a paper, each a page of it; what it cost, in millionths of a dollar, and what may
 * still be asked. */
export type Copied = { grids: Grid[]; cost: number; left: AsksLeftV1 };
export async function readPictures(
  pictures: readonly Picture[],
  signal: AbortSignal,
): Promise<Copied> {
  const pages = await Promise.all(
    pictures.map(async ({ whole, small }) => {
      const read = await readPhoto({ photo: inside(whole), small: inside(small) }, signal);
      if (read.state !== 'read') throw new NotRead(WHY[read.state]);
      return read;
    }),
  );
  return {
    grids: pages.map(({ text, places }, page) =>
      placed(gridOf(text), places, pictures[page]!, page),
    ),
    cost: pages.reduce((sum, { cost }) => sum + cost, 0),
    left: pages.at(-1)!.left,
  };
}
