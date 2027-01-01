import type { AssistantActionV1, MeasureV1, WhenV1 } from '../../../shared/teachers/assistant-v1';
import { plainV1 } from '../../../shared/teachers/names-v1';
import { SCHOOL, type ClassTerm } from '../school';
import { ALL } from './answers';
import { begun } from './measures';
import { partIn } from './understand';
import { asWords, plainly } from './wordings';

/*
 * How a question is read: the classes and the period it is of, and its pieces, taken one by one. What is
 * left has to be known.
 */
export const setOf = (words: string) => new Set(words.split(/\s+/u));
/** What may be said around a question without changing it. */
export const AROUND = setOf(
  `quem quais qual que quanto quantos quantas o a os as um uma e eh eu me mim foi foram sao esta estao ta tao tem
  tenho teve tiveram tirou tiraram ficou ficaram com de do da dos das no nu na nos nas em pra pro para agora
  ainda aqui daqui cade diga diz fala fale mostra mostre mostrar lista liste listar ver ve veja quero queria
  saber sera meu minha meus minhas aluno alunos alguem aqueles turma gente ai la entao se robo voce pode
  poderia consegue gostaria preciso dizer falar nome nomes mas ha algum alguns existe existem ali anda andam
  muito muita muitos muitas bastante demais`,
);
/** And around what goes on from the question before: "eu falo da nota do ano". */
export const AGAIN = setOf(
  `e mas eu quis dizer falo falei digo assim em relacao a o as os nota notas seria era sobre agora entao
  quero queria de do da dos das no na nos nas so com mesmo quanto qual quais como fica ficou sao`,
);

const YEAR = asWords('(?:(?:n?[do]|n?es[st]e|de) )?ano(?: (?:todo|inteiro|letivo))?|anual|direto');
/** "Em 2026", in 2026. */
const thisYear = () => new RegExp(String.raw`\b(?:em |de )?${SCHOOL.year}\b`, 'u');
/** "1º", "segundo", and what of. */
const NTH = String.raw`(?:([123])(?:\s?[ºo°])?|(primeiro|segundo|terceiro))`;
const UNIT = '(?: (?:tri(?:mestre)?|unidade))';
export const TERM = new RegExp(String.raw`\b(?:n?d?o )?${NTH}${UNIT}\b`, 'u');
/** "No terceiro", with nothing after it. "O terceiro", alone, may be who comes third. */
export const NTH_ALONE = /\b[dn]?o (?:([123])[ºo°]|(primeiro|segundo|terceiro))(?=[\s.?!]*$)/u;
const IN_NTH = /\b[dn]o (?:([123])[ºo°]|(primeiro|segundo|terceiro))(?=[\s.?!]*$)/u;
const THIS_TERM = /\b(?:n?d?[eo]s[st]e|n?d?o) tri(?:mestre)?(?: atual)?\b/u;
const LAST_TERM = /\b(?:tri(?:mestre)?|unidade) (?:passad[oa]|anterior)\b/u;
/** The one in sight, as when none is said. */
const THIS_CLASS = /\b[nd]?es[st]a turma\b/u;
export const THIS_CLASS_SAID = /\b[nd]?es[st]a (?:turma|sala)\b/iu;
/** "Na turma A do sexto e do sétimo" is of one class of each. */
const LETTER_OF = [
  /\b(?:turma|sala) [a-h] d[eo]s? /u,
  /\b(?:turmas|salas|tod[oa]s [oa]s) [a-dfgh](?=[\s?.!]*$| n[ao] )/u,
];
/** The ones that were just told: "quem tá abaixo nessas duas?". */
const THESE_CLASSES =
  /\b[dn]?es[st]as (?:(?:duas|tres|quatro|cinco|\d) (?:turmas|salas)|duas|tres|quatro|cinco|turmas|salas)\b/u;
/** Each apart from the others. */
export const EACH = /\b(?:por|(?:em |de |na )?cada) turma\b/u;
const EVERYWHERE = asWords(
  '(?:todas )?(?:as )?minhas turmas(?: todas)?|todas as turmas|em alguma turma|[nd]as turmas|em todas(?: elas)?(?=[ ?.!]*$)',
);
/** Where who was just told is: "quem mais faltou lá?". */
const THERE = /\bla[\s?.!]*$/u;
const SCHOOL_YEARS = ['sexto', 'setimo', 'oitavo', 'nono'];
const NTH_YEAR = `(?:${SCHOOL_YEARS.join('|')})`;
const OF_YEAR = '(?:(?:(?:de|em) )?tod[oa]s )?(?:(?:[dn]?[oa]s?|de|em) )?';
/** "Os sextos", "o sétimo ano", with nothing of what goes before. */
export const WHOLE_YEAR = `(?:[6-9][ºo°]?|${NTH_YEAR}s?) anos?|${NTH_YEAR}s`;
const EACH_YEAR = new RegExp(`[6-9]|${NTH_YEAR}`, 'gu');
/** Beside another one it does not have to say that it is a year: "o sexto e o sétimo ano". */
const YEAR_BESIDE = `(?:[6-9](?:[ºo°](?: anos?)?| anos?)|${NTH_YEAR}s?(?: anos?)?)`;
const AND_YEAR = `e (?:[oa]s? )?${OF_YEAR}`;
/** One of them, or "os sextos, os sétimos e os oitavos". */
const SCHOOL_YEAR = asWords(
  `(${OF_YEAR}(?:${YEAR_BESIDE} (?:${AND_YEAR})?)*(?:[6-9][ºo°]? anos?|${NTH_YEAR}(?:s? anos?|s))(?: ${AND_YEAR}${YEAR_BESIDE})*|(?:${OF_YEAR}${NTH_YEAR} )+${AND_YEAR}${NTH_YEAR})`,
);
/** "Do 1º pro 2º trimestre": what changed in the second of them. */
const SPAN = new RegExp(
  String.raw`\b(?:d?o )?${NTH}${UNIT}? (?:para|pra|pro|ao)(?: o)? ${NTH}${UNIT}?\b`,
  'u',
);
/** What changed is from the one before, when nothing else is said. */
const SINCE_BEFORE = /\bdesde antes\b/u;
/** From the first of them until now it is the change of the whole year. */
const SINCE_FIRST = new RegExp(
  String.raw`\b(?:desde o|do) (?:primeiro|1[ºo°]?)${UNIT}(?: (?:pra|para) (?:ca|agora))\b`,
  'u',
);
const ORDER = ['primeiro', 'segundo', 'terceiro'];
/** The final recovery, which is "a final" too. */
export const FINAL = '(?:recuperac(?:ao|oes)(?: fina(?:l|is))?|(?:[nd]?a|pra|prova) final)';
export const RECOVERY = asWords(`(?:prova d[ae] )?${FINAL}`);
/** Each thing that is asked has its own, and "quem é que" is one. */
export const ASKS = /\b(?:quem|quant[oa]s|qua(?:l|is))\b(?! (?:e )?que)/u;
/** Out loud "e" is often heard as "é". And "os 2 reprovados", "o aprovado", "quantos passaram", are of the
 * ones that were just told. */
export const GOES_ON = /^\s*(?:(?:t[aá]|a[ií]|ok|ent[aã]o|certo)[\s,]+)?[eé]\s/iu;
export const COUNTED = [
  /\b(?:quem|qua(?:l|is)) (?:(?:[eé]|foi|foram|s[aã]o) )?[oa]s?\s/iu,
  /\b[oa]s \d{1,2}\b/iu,
  /^\s*(?:quantos|quais) (?!(?:alun|estudant|turm|por\b|os\b))/iu,
];
export const isSaid = (said: string, ways: readonly RegExp[]) =>
  ways.some((words) => words.test(said));

/** Who is ill, gave something or went on to another year passed nothing of this one. */
const NOT_PASSED = asWords(
  'pass(?:ou|aram|ando) (?:mal|aqui|a lista)(?! nes)|(?:pass(?:ou|aram|ando)|aprovad[oa]s?) (?:pr[ao]|para)(?! (?:a )?(?:recup|final))',
);
/** A text that gives its pieces one by one: what is left has to be known. */
export function pieces(said: string) {
  let text = ` ${plainly(
    plainV1(said)
      // "Fala direto quem tá abaixo" is of no year.
      .replace(/\b(fal[ae]|di[zg]a?|respond[ae]|mostr[ae]) direto\b/gu, '$1')
      .replace(/\bnum (?=f[ei]z|fo[ir]|pass|ve[im]|apar)/gu, 'nao ')
      .replace(/\b(primeir|segund|terceir)a (?=unidade\b)/gu, '$1o ')
      // The commas, but the one of a number.
      .replace(/[,;:](?=\s|$)/gu, ''),
  )} `;
  const isOther = NOT_PASSED.test(text);
  /** The whole of it, word after word, without what goes before a class or a piece that was taken. */
  const whole = () =>
    (
      text.replace(/\s(?:[dn]?[oa]s?|de|em|pr[oa])(?=\s{2,})/gu, ' ').match(/[a-z\d]+/gu) ?? []
    ).join(' ');
  return {
    /** What was found, and `mark` in its place. */
    take: (words: RegExp, mark = '') => {
      const found = words.exec(text);
      // Said again it is the same, unless it is with another number.
      const isSame = (again: readonly unknown[]) =>
        found!.slice(1).every((value, at) => again[at + 1] === value);
      if (found)
        text = text.replace(new RegExp(words, 'gu'), (...again) =>
          isSame(again) ? ` ${mark} ` : String(again[0]),
        );
      return found;
    },
    /** An assessment of the trimester, by its name. */
    part: (term: ClassTerm) => {
      const found = partIn(text, term);
      if (found) text = found.rest;
      return found?.part.name ?? '';
    },
    // "Diz os nomes", and "no nome", which is how the microphone writes "no nono".
    knows: (...known: readonly ReadonlySet<string>[]) =>
      !isOther &&
      !/\b[nd][ao] nome\b/u.test(text) &&
      (text.match(/[a-z\d]+/gu) ?? []).every((word) => known.some((words) => words.has(word))),
    has: (words: RegExp) => words.test(text),
    is: (ways: RegExp) => !isOther && ways.test(whole()),
    whole,
    many: (words: RegExp) => [...text.matchAll(new RegExp(words, 'gu'))].length,
  };
}
export type Pieces = ReturnType<typeof pieces>;
/** What a request is asked with. */
export type At = {
  /** The class it names. */
  named: string;
  /** Of several, "o 7A, o 7B e o 8C", every one of them. */
  all?: readonly string[];
  /** Of several, and not only in such a list: "o 7A em vez do 7B". */
  isOfSeveral?: boolean;
  /** Only the subject was said of it, and it is the one in sight. */
  isOfSubject?: boolean;
  /** A class is in sight, and not a page of all of them. */
  inSight: boolean;
  shown: ClassTerm;
  /** What was done for the question before. */
  last: AssistantActionV1 | null;
  /** Its answer is still on the page. */
  isGoingOn?: boolean;
  /** And there was nobody in it. */
  isNobody?: boolean;
};
export const termOf = (number: string | undefined, word: string | undefined) =>
  word ? ORDER.indexOf(word) + 1 : Number(number);
/** The period that is said or, without one, the `usual` one. */
export function whenIn(text: Pieces, shown: ClassTerm, usual: WhenV1 = ''): WhenV1 {
  // "No ano de 2026" says it twice.
  if ([YEAR, thisYear()].filter((words) => text.take(words)).length) return 'year';
  const said = text.take(TERM) ?? text.take(IN_NTH);
  if (said) return String(termOf(said[1], said[2])) as WhenV1;
  if (shown.id > 1 && text.take(LAST_TERM)) return String(shown.id - 1) as WhenV1;
  return text.take(THIS_TERM) ? (String(shown.id) as WhenV1) : usual;
}
/** When something changed: in a trimester, from the one before. Of others, or of the year, Claude reads it. */
export function changedIn(text: Pieces, shown: ClassTerm): WhenV1 | null {
  text.take(SINCE_BEFORE);
  const said = text.take(SPAN);
  const isSinceFirst = !said && text.take(SINCE_FIRST) !== null;
  const when = whenIn(text, shown);
  if (isSinceFirst) return when ? null : 'year';
  if (!said) return when === 'year' ? null : when;
  const [first, last] = [termOf(said[1], said[2]), termOf(said[3], said[4])];
  if (when) return null;
  if (last === first + 1) return String(last) as WhenV1;
  return first === 1 && last === begun().at(-1)!.id ? 'year' : null;
}
/** The classes of a question: with none, the one in sight or all of them. Null when "nessa turma" is of
 * nobody's. With a class that was said, "todas as turmas" stays there, and nobody here knows it. "No nono
 * ano" is every class of theirs of that year or, with none, a class they do not have. It is taken before the
 * period: "ano" would be the whole of this one. */
export function placesIn(text: Pieces, { named, all, inSight, last }: At): string[] | null {
  if (named) return [...(all ?? [named])];
  if (text.take(THIS_CLASS)) return inSight ? [] : spokenOf(last);
  if (text.take(THESE_CLASSES)) return severalOf(last);
  if (last && text.take(THERE)) return spokenOf(last);
  if (LETTER_OF.some(text.has)) return null;
  const isAll = text.take(EVERYWHERE) !== null;
  const said = text.take(SCHOOL_YEAR);
  if (!said) return isAll ? [ALL] : [];
  const labels = [...new Set(SCHOOL.classes.map(({ label }) => label))];
  const years = Array.from(said[1]!.matchAll(EACH_YEAR), ([one]) => one);
  return [...new Set(years)].flatMap((one) => {
    const year = Number(one) || SCHOOL_YEARS.indexOf(one) + 6;
    const ofYear = labels.filter((label) => label.startsWith(String(year)));
    return ofYear.length ? ofYear : [`${year}º ano`];
  });
}
/** The period of the question before, when this one goes on from it: "e a média?", after the 2nd trimester. */
export function sameWhen(said: string, { last }: At, of?: MeasureV1['of']): WhenV1 {
  const isOfPeriod = (last?.do === 'students' || last?.do === 'classes') && of !== 'absences';
  return isOfPeriod && GOES_ON.test(said) ? last.when : '';
}
/** The classes that were just talked about. */
function talkedOf(last: AssistantActionV1 | null): string[] {
  if (last?.do === 'lessons') return last.class ? [last.class] : [];
  const isOfClasses = last?.do === 'students' || last?.do === 'classes' || last?.do === 'rooms';
  return isOfClasses ? last.classes : [];
}
/** The one class that was just talked about, and null when there was none or more than one. */
export function spokenOf(last: AssistantActionV1 | null): string[] | null {
  const classes = talkedOf(last);
  return classes.length === 1 && classes[0] !== ALL ? classes : null;
}
/** The classes that were just talked about, when they are some of theirs. */
export function severalOf(last: AssistantActionV1 | null): string[] | null {
  const classes = talkedOf(last);
  return classes.length > 1 ? classes : null;
}
/** "E quem passou?", "quem são os reprovados", are of the class the question before is of. On a page of all
 * of them so is any other, while that answer is there, and so it is after several classes. */
export function samePlaces(
  said: string,
  places: string[],
  { inSight, last, isGoingOn }: At,
  ways: readonly RegExp[] = [GOES_ON, ...COUNTED],
): string[] {
  const isHere = inSight && (THIS_CLASS_SAID.test(said) || /\baqui\b/iu.test(said));
  const isThere = isGoingOn && (!inSight || severalOf(last) !== null);
  const isSame = !isHere && (isThere || isSaid(said, ways));
  return isSame && !places.length ? talkedOf(last) : places;
}
