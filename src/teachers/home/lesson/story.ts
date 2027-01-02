import {
  blocksV1,
  type LessonPieceV1,
  type LessonSheetV1,
} from '../../../../shared/teachers/lesson-sheet-v1';
import type { Look } from './paper';
import { pointsOf } from './worth';

/*
 * What was done to a sheet, each thing in plain words, for the teacher to see and to go back to (BN-DEC-230). It is read of
 * the sheet before and after: nobody has to say what they did.
 */
export type Told = { readonly sheet: LessonSheetV1; readonly look: Look };
const BEGINNING = 32;
const beginsWith = (text: string) => {
  const line = text.replace(/\s+/gu, ' ').trim();
  return line.length > BEGINNING ? `${line.slice(0, BEGINNING).trimEnd()}…` : line;
};
const NAMES = { section: 'a parte', text: 'o texto', item: 'o item' } as const;
/** A piece that is in the question of that `number` or, without it, in none. */
function called(piece: LessonPieceV1, number: number | null): string {
  if (piece.is === 'question') return `a questão ${number}`;
  if (piece.is === 'title') return 'o título';
  if (piece.is !== 'figure') return `${NAMES[piece.is]} “${beginsWith(piece.text)}”`;
  if (number) return `a figura da questão ${number}`;
  return piece.text ? `a figura “${beginsWith(piece.text)}”` : 'a figura';
}
/** "Questão 3", by the number it has in this sheet. */
export function calledIn(sheet: LessonSheetV1): Map<number, string> {
  let questions = 0;
  return new Map(
    blocksV1(sheet).flatMap((block) => {
      const isAsked = block.some(({ piece }) => piece.is === 'question');
      if (isAsked) questions += 1;
      const number = isAsked ? questions : null;
      return block.map(({ id, piece }) => [id, called(piece, number)] as const);
    }),
  );
}
/** What of a question, or of a figure, is another now. */
function partsOf(was: LessonPieceV1, now: LessonPieceV1): (string | false)[] {
  if (was.is === 'figure' && now.is === 'figure')
    return [
      was.mark !== now.mark && 'imagem',
      was.wide !== now.wide && 'tamanho',
      was.at !== now.at && 'lugar',
      was.text !== now.text && 'legenda',
      was.alt !== now.alt && 'descrição',
      was.source?.isHidden !== now.source?.isHidden && 'fonte',
    ];
  if (was.is !== 'question' || now.is !== 'question') return [];
  return [
    was.text !== now.text && 'enunciado',
    was.options.join('\n') !== now.options.join('\n') && 'alternativas',
    was.lines !== now.lines && 'linhas',
    (was.answer !== now.answer || was.why !== now.why) && 'resposta',
    was.worth !== now.worth && 'valor',
  ];
}
const changedOf = (was: LessonPieceV1, now: LessonPieceV1): string | null =>
  partsOf(was, now).filter(Boolean).join(', ') || null;
const COLUMNS = { 1: 'uma coluna', 2: 'duas colunas' } as const;
const SPACES = { tight: 'menos espaço', usual: 'espaço normal', wide: 'mais espaço' } as const;
function lookTold(was: Look, now: Look): string[] {
  return [
    was.columns !== now.columns &&
      (now.columns ? COLUMNS[now.columns] : 'colunas conforme o tamanho'),
    was.space !== now.space && SPACES[now.space],
  ].filter((one) => one !== false);
}
const capital = (text: string) => text.charAt(0).toLocaleUpperCase('pt-BR') + text.slice(1);
/** As many as are told one by one. */
const FEW = 3;
const many = (names: readonly string[], what: string, all: string) =>
  names.length > FEW ? [`${all}: ${names.length}`] : names.map((name) => `${what} ${name}`);

function worthTold(was: LessonPieceV1 | undefined, now: LessonPieceV1 | undefined): string[] {
  if (was?.is !== 'title' || now?.is !== 'title' || was.worth === now.worth) return [];
  return [now.worth ? `vale ${pointsOf(now.worth)}` : 'ficou sem valor'];
}
type Changed = { readonly name: string; readonly parts: string | null };
/** What is the same in all of them is said once: "mudou valor em 5 questões". */
function changedTold(all: readonly Changed[]): string[] {
  const [first] = all;
  if (all.length > FEW && first!.parts && all.every(({ parts }) => parts === first!.parts))
    return [`mudou ${first!.parts} em ${all.length} questões`];
  const names = all.map(({ name, parts }) => (parts ? `${name} (${parts})` : name));
  return many(names, 'mudou', 'peças mudadas');
}
/** What is another in it, in a line; nothing when it is the same. */
export function storyOf(was: Told, now: Told): string | null {
  const [before, after] = [calledIn(was.sheet), calledIn(now.sheet)];
  const old = new Map(was.sheet.map(({ id, piece }) => [id, piece]));
  const gone = was.sheet.flatMap(({ id }) => (after.has(id) ? [] : [before.get(id)!]));
  const fresh = now.sheet.flatMap(({ id }) => (before.has(id) ? [] : [after.get(id)!]));
  const title = now.sheet[0]?.piece;
  const wasTitle = was.sheet[0]?.piece;
  const changed = now.sheet.flatMap(({ id, piece }) => {
    const own = old.get(id);
    if (!own || piece.is === 'title' || JSON.stringify(own) === JSON.stringify(piece)) return [];
    return [{ name: after.get(id)!, parts: changedOf(own, piece) }];
  });
  const stays = (sheet: LessonSheetV1, other: ReadonlyMap<number, string>) =>
    sheet.flatMap(({ id }) => (other.has(id) ? [id] : [])).join();
  const isMoved = stays(was.sheet, after) !== stays(now.sheet, before);
  const lines = [
    ...(title && wasTitle && title.text !== wasTitle.text ? [`título “${title.text}”`] : []),
    ...worthTold(wasTitle, title),
    ...many(fresh, 'entrou', 'peças novas'),
    ...many(gone, 'saiu', 'peças que saíram'),
    ...changedTold(changed),
    ...(isMoved ? ['mudou a ordem'] : []),
    ...lookTold(was.look, now.look),
  ];
  return lines.length ? capital(lines.join('; ')) : null;
}
