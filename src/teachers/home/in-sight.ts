import type { ActionV1, AssistantActionV1 } from '../../../shared/teachers/assistant-v1';
import { plainV1 } from '../../../shared/teachers/names-v1';
import { setOf } from './wordings';

/*
 * "Deixa eu ver as notas dele", "todas as notas na tela", "a tela do Davi": a student's page, or a piece of it, of
 * whoever is named, was talked about or is there. Every word has to be one of these: "as notas dele na prova" asks for
 * something else.
 */
const PIECES = {
  marks: setOf('nota notas avaliacao avaliacoes atividade atividades'),
  absences: setOf('falta faltas frequencia presenca'),
  year: setOf('ano trimestres'),
};
export type Piece = keyof typeof PIECES;
const LOOKS = setOf('ver veja ve olhar mostra mostrar mostre');
const PAGE = setOf('tela pagina ficha cartao boletim');
const WHOLE = setOf(
  'tudo toda todas todo todos inteira inteiro completa completo cada lista desce descer desca ate',
);
const OF_THEM = setOf('dele dela ele ela desse dessa');
const AROUND = setOf(
  `a o as os um uma na no da do de em e abre abrir abra bota botar coloca colocar coloque poe por deixa deixar quero queria
  preciso pode poderia consegue vai vamos ir me mim eu voce para pra pro ai aqui la isso agora entao robo favor so sobe
  subir rola rolar mais baixo embaixo melhor maior grande aluno aluna`,
);
const NAMED = /\{(\w+:\d+)\}/gu;

/** What is asked to be seen of a student. `there` is the page of one that is in sight, and `talk` what was asked
 * before, from the last one on. "E em Arte", when a subject was said (`isOfSubject`), is the same of that one. */
export function seenIn(
  masked: string,
  there: ActionV1<'student'> | null,
  talk: readonly (AssistantActionV1 | null)[],
  isOfSubject = false,
): { action: ActionV1<'student'>; piece: Piece | null } | null {
  const [name, ...others] = [...masked.matchAll(NAMED)].map(([, who]) => who!);
  const words = plainV1(masked.replace(NAMED, ' ')).match(/[a-z\d|{}:]+/gu) ?? [];
  const has = (some: ReadonlySet<string>) => words.some((word) => some.has(word));
  const pieces = (Object.keys(PIECES) as Piece[]).filter((piece) => has(PIECES[piece]));
  const known = [LOOKS, PAGE, WHOLE, OF_THEM, AROUND, ...Object.values(PIECES)];
  const isAll = words.every((word) => known.some((some) => some.has(word)));
  const isOfPage = has(PAGE);
  const isSeen = isOfPage || has(LOOKS) || has(WHOLE);
  if (!isAll || others.length || pieces.length > 1) return null;
  // Of some side by side, nobody here knows which.
  const students = talk.map((one) =>
    one?.do === 'student' && one.who.length === 1 ? one : null,
  );
  const same = there ?? students[0];
  if (isOfSubject && same && !name) return { action: same, piece: pieces[0] ?? null };
  if (!isSeen || !(pieces.length || isOfPage)) return null;
  // "Todas as notas", with nobody in it, is of who was just told; and "mostra as notas" is of the class.
  const isOfLast = isOfPage || has(WHOLE);
  const before = has(OF_THEM) ? students.find(Boolean) : isOfLast && students[0];
  const who = name ?? (there ?? (before || null))?.who[0]?.replace(/[{}]/gu, '');
  if (!who) return null;
  const isThere = there?.who[0]?.replace(/[{}]/gu, '') === who;
  const [piece = isThere ? 'marks' : null] = pieces;
  const action = { do: 'student', when: '', part: '', of: '', open: true } as const;
  return { action: isThere ? there! : { ...action, who: [who] }, piece };
}
