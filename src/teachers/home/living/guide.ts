import { plainV1, REFS_V1 } from '../../../../shared/teachers/names-v1';
import { capital } from '../measures';
import { asWords, setOf } from '../wordings';
import type { PieceId } from './pieces';

/*
 * What Claude wrote of the answer in sight goes to where it belongs on the page: of one student to them, of a thing that
 * has a piece to that piece, also when it names several, and what is left under the title. So does "fale sobre eles", which needs nobody to answer it.
 */
export type Guide = {
  /** Under the title. */
  lead: string;
  /** Of each student, by "9A 23". */
  people: Readonly<Record<string, string>>;
  pieces: Readonly<Partial<Record<PieceId, string>>>;
};
export const NO_GUIDE: Guide = { lead: '', people: {}, pieces: {} };
/** What a sentence is of, by its words, and the pieces it may go to. */
const OF: readonly (readonly [RegExp, readonly PieceId[]])[] = [
  [
    asWords('falta(?:s|ram|ou)? (?:no|do|neste|nesse|este|esse) mes|faltas|faltaram|presenca'),
    ['absences'],
  ],
  [
    asWords(
      String.raw`trimestres?|subi[ru]\w*|cai[ru]\w*|melhor(?:ou|aram)|piorou|pioraram|evolu\w+`,
    ),
    ['terms'],
  ],
  [
    asWords('provas?|avaliac(?:ao|oes)|atividades?|simulados?|cadernos?|trabalhos?'),
    ['parts', 'blank'],
  ],
  [asWords('turmas?'), ['places', 'classes', 'against']],
  [asWords('media|minimo|abaixo|acima'), ['spread', 'below', 'against']],
];
/** The piece for a sentence: of what it says first, of those that are there. */
function pieceFor(text: string, shown: readonly PieceId[]): PieceId | undefined {
  const plain = plainV1(text);
  return OF.map(([words, ids]) => ({ at: plain.search(words), ids }))
    .filter(({ at }) => at >= 0)
    .sort((one, other) => one.at - other.at)
    .flatMap(({ ids }) => ids)
    .find((id) => shown.includes(id));
}
const LEAD = 'lead';
const ENDED = /[.!?…:]$/u;
const LISTED = /^(?:[-•*]|\d{1,3}[.)])\s/u;
/** The sentences, each where it is of. `shown` are the students and the pieces that are there. */
export function guideOf(
  line: string,
  shown: { people: readonly string[]; pieces: readonly PieceId[] },
  /** Puts the names in. */
  named: (text: string) => string = (text) => text,
): Guide {
  /** What is told under the title, in each piece and of each student. */
  const texts = new Map<string, string[]>();
  let last = LEAD;
  const placeOf = (text: string, goesOn: boolean): string => {
    const who = [...text.matchAll(REFS_V1)].map(([, label, number]) => `${label} ${number}`);
    const [one] = new Set(who);
    if (one && new Set(who).size === 1 && shown.people.includes(one)) return one;
    const piece = pieceFor(text, shown.pieces);
    // After a semicolon, with nobody named, it goes on about whoever came before.
    if (!one && goesOn && (shown.people.includes(last) || !piece)) return last;
    // What comes first is of the whole answer.
    return piece && texts.size ? piece : LEAD;
  };
  const parts = line
    .split('\n')
    .flatMap((one) =>
      one
        .trim()
        .replace(LISTED, '')
        .split(/(?<=[.!?])\s+/u),
    )
    .flatMap((sentence) =>
      sentence.split(/;\s+/u).map((text, at) => [text.trim(), at > 0] as const),
    )
    .filter(([text]) => text);
  for (const [text, goesOn] of parts) {
    const place = placeOf(text, goesOn);
    const there = texts.get(place) ?? [];
    if (goesOn && place === last) there.push(`${there.pop()}; ${text}`);
    else there.push(capital(text));
    texts.set(place, there);
    last = place;
  }
  const told = <Key extends string>(places: readonly Key[]) =>
    Object.fromEntries(
      places.flatMap((place) => {
        const all = texts.get(place)?.map((text) => (ENDED.test(text) ? text : `${text}.`));
        return all ? [[place, named(all.join(' '))]] : [];
      }),
    ) as Record<Key, string>;
  return { lead: told([LEAD])[LEAD] ?? '', people: told(shown.people), pieces: told(shown.pieces) };
}

const ASKS = asWords(
  String.raw`detalh\w*|(?:mais|outras) (?:coisas?|informac\w+|dados)|sobre (?:el[ea]s?|cada|iss[oa]|ess[ea]s?|est[ea]s?)|del[ea]s|cada um(?:a)?|(?:n[ao]|ness[ae]|nest[ae]) (?:pagina|tela|painel)|explic\w+|aprofund\w+`,
);
const KNOWN = setOf(`
  me robo por favor agora ai aqui entao e eu a o as os um uma de do da dos das no na nos nas em pra para mim com que quero queria gostaria pode
  poderia fale fala falar falando conte conta contar diga diz dizer explique explica explicar detalhe detalha detalhar detalhes detalhado
  detalhada mostre mostra mostrar abre abra abrir traz traga ponha poe coloca coloque ver saber veja mais outras outra coisa coisas
  informacao informacoes dados sobre ele ela eles elas dele dela deles delas cada um uma isso isto esse essa esses essas este esta estes estas
  aluno alunos aluna alunas turma turmas pagina tela painel nessa nesse nesta neste tudo melhor bem aprofunda aprofundar aprofunde
`);
/** Whether something that was written is of the answer in sight: of students that are all in it or, with none named, when
 * it was asked of what is there. */
export function isOfIt(line: string, asked: string, shown: readonly string[]): boolean {
  const named = [...line.matchAll(REFS_V1)].map(([ref]) => `{${ref}}`);
  return named.length ? named.every((one) => shown.includes(one)) : POINTS_AT.test(plainV1(asked));
}
const POINTS_AT = asWords(
  'el[ea]s?|del[ea]s?|nel[ea]s?|iss[oa]|diss[oa]|ess[ea]s?|dess[ea]s?|ness[ea]s?|est[ea]s?|aqui|pagina|tela',
);
/** "Fale sobre eles", "mais detalhes", "mostra isso na página": of whoever is in the answer, and nothing else. */
export function wantsMore(said: string): boolean {
  const plain = plainV1(said)
    .replace(/[^a-z\d]+/gu, ' ')
    .trim();
  return ASKS.test(plain) && plain.split(' ').every((word) => KNOWN.has(word));
}
