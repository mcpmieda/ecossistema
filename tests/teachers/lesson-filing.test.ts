// @vitest-environment jsdom
import { Blob as NodeBlob } from 'node:buffer';
import { readFileSync } from 'node:fs';
import './invented-school';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LessonPieceV1 } from '../../shared/teachers/lesson-sheet-v1';
import { seePasts } from '../../src/teachers/cloud/past';
import type { Filed, Sheet } from '../../src/teachers/home/lesson/filing';
import { file, takeOut, whyNotFiled } from '../../src/teachers/home/lesson/filing';
import { USUAL } from '../../src/teachers/home/lesson/paper';
import { SCHOOL } from '../../src/teachers/school';
import { NUVEM } from '../support/nuvem-v1';

vi.mock('../../src/teachers/cloud/cloud-server', async (original) =>
  (await import('../support/nuvem-v1')).NUVEM.instead(original as never),
);
vi.stubGlobal('Blob', NodeBlob);
const blank = new Uint8Array(readFileSync('src/teachers/cloud/assets/novo.docx'));
beforeEach(() => {
  NUVEM.clear();
  // The blank document; there is no letterhead.
  vi.stubGlobal('fetch', async (address: string) =>
    String(address).includes('novo') ? new Response(blank) : new Response(null, { status: 404 }),
  );
});

const TITLE = 'I ATIVIDADE DE ARTE DO II TRIMESTRE – 6º ANO';
const NAME = TITLE.replace('–', '-');
const question: LessonPieceV1 = {
  is: 'question',
  text: 'Quais são as cores primárias?',
  options: [],
  lines: 3,
  answer: 'Azul, amarelo e vermelho.',
  why: 'As outras vêm delas.',
};
const sheetOf = (title = TITLE, asks: LessonPieceV1 = question): Sheet => ({
  sheet: [
    { id: 1, piece: { is: 'title', text: title, of: 'activity' } },
    { id: 2, piece: asks },
  ],
  about: SCHOOL.classes[0]!.id,
  year: SCHOOL.year,
  term: 1,
  look: USUAL,
  room: null,
  into: null,
});
const YEAR = `ATIVIDADES ${SCHOOL.year}`;
/** Files it, and gives where. */
async function filed(sheet: Sheet, before: Filed | null = null): Promise<Filed> {
  let now = before;
  await file(sheet, before, (its) => void (now = its));
  return now!;
}

describe('the sheet in the Nuvem', () => {
  it('goes to the folder of the trimester of its title, which is made, with the answers apart', async () => {
    const { place } = await filed(sheetOf());
    expect(place).toBe(`${YEAR} › II TRIMESTRE`);
    expect(NUVEM.all()).toEqual([
      `${YEAR}/II TRIMESTRE/${NAME}.docx`,
      `${YEAR}/II TRIMESTRE/GABARITO - ${NAME}.docx`,
    ]);
  });
  it('goes to the folder that is there, however it is written, and of the trimester in sight without another', async () => {
    const year = NUVEM.add('top', `Atividades ${SCHOOL.year}`);
    NUVEM.add(year, 'i trimestre');
    await filed(sheetOf('Cores do Brasil'));
    expect(NUVEM.asked).not.toContain('folder');
    expect(NUVEM.all()[0]).toBe(`Atividades ${SCHOOL.year}/i trimestre/Cores do Brasil.docx`);
  });
  it('is never put over another of its name, and the answers are called as it is', async () => {
    const year = NUVEM.add('top', YEAR);
    const term = NUVEM.add(year, 'II TRIMESTRE');
    const other = NUVEM.add(term, `${NAME}.docx`, new Blob(['de outra']));
    const its = await filed(sheetOf());
    expect(NUVEM.things.get(other)!.version).toBe(1);
    expect(its.papers.map(({ item }) => item.name)).toEqual([
      `${NAME} 1.docx`,
      `GABARITO - ${NAME} 1.docx`,
    ]);
  });
  it('goes to the folder that was open, whatever the trimester of its title', async () => {
    const id = NUVEM.add('top', 'Provas');
    const into = { at: { from: 'meus', ids: [id] }, place: 'Provas' };
    const first = await filed({ ...sheetOf(), into });
    expect(first.place).toBe('Provas');
    const title = 'II ATIVIDADE DE ARTE DO III TRIMESTRE – 6º ANO';
    await filed({ ...sheetOf(title), into }, first);
    expect(NUVEM.all()).toEqual([
      `Provas/${title.replace('–', '-')}.docx`,
      `Provas/GABARITO - ${title.replace('–', '-')}.docx`,
    ]);
    expect(NUVEM.asked).not.toContain('move');
  });
  it('tells the list of files that is open, as it goes there and as it comes out', async () => {
    const onChanged = vi.fn();
    seePasts({ onThere: () => undefined, onNamed: () => undefined, onChanged });
    const its = await filed(sheetOf());
    expect(onChanged).toHaveBeenCalledTimes(1);
    await takeOut(its);
    expect(onChanged).toHaveBeenCalledTimes(2);
    seePasts(null);
  });
  it('goes over what it wrote, and only in the file that changes', async () => {
    const first = await filed(sheetOf());
    NUVEM.asked.length = 0;
    const same = await filed(sheetOf(), first);
    expect(NUVEM.asked).toEqual([]);
    const wide = { ...sheetOf(), look: { columns: null, space: 'wide' as const } };
    await filed(wide, same);
    expect(NUVEM.asked).toEqual([`write ${NAME}.docx`]);
    expect(NUVEM.all()).toHaveLength(2);
  });
  it('is called and placed by its new title, with the answers', async () => {
    const first = await filed(sheetOf());
    const title = 'II ATIVIDADE DE ARTE DO III TRIMESTRE – 6º ANO';
    await filed(sheetOf(title), first);
    const name = title.replace('–', '-');
    expect(NUVEM.all()).toEqual([
      `${YEAR}/III TRIMESTRE/${name}.docx`,
      `${YEAR}/III TRIMESTRE/GABARITO - ${name}.docx`,
    ]);
  });
  it('leaves what somebody else wrote in the file as it is', async () => {
    const first = await filed(sheetOf());
    const test = NUVEM.things.get(first.papers[0]!.item.id)!;
    test.version = 7;
    const changed = sheetOf(TITLE, { ...question, text: 'Outra?' });
    const cause = await filed(changed, first).catch((error: unknown) => error);
    expect(whyNotFiled(cause)).toEqual({
      line: 'O arquivo mudou na Nuvem, e eu não escrevi por cima.',
      isLost: true,
      isGone: false,
    });
    expect(test.version).toBe(7);
  });
  it('tells how far it went, for the test not to go twice', async () => {
    const seen: Filed[] = [];
    const going = file(sheetOf(), null, (its) => {
      seen.push(its);
      NUVEM.now.isAway = true;
    });
    const cause = await going.catch((error: unknown) => error);
    expect(whyNotFiled(cause)).toEqual({
      line: 'O OneDrive não respondeu. Tente de novo.',
      isLost: false,
      isGone: false,
    });
    NUVEM.now.isAway = false;
    await filed(sheetOf(), seen.at(-1)!);
    expect(NUVEM.all()).toHaveLength(2);
  });
  it('has no file of answers when there are none, and takes the one there was', async () => {
    const first = await filed(sheetOf());
    const text: LessonPieceV1 = { is: 'text', text: 'Só leitura.' };
    const second = await filed(sheetOf(TITLE, text), first);
    expect(second.papers).toHaveLength(1);
    expect(NUVEM.all()).toEqual([`${YEAR}/II TRIMESTRE/${NAME}.docx`]);
  });
  it('goes to the bin with its answers', async () => {
    await takeOut(await filed(sheetOf()));
    expect(NUVEM.all()).toEqual([]);
    expect(NUVEM.all('bin')).toHaveLength(2);
  });
});
