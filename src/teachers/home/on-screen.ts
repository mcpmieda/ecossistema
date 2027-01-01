import { plainV1 } from '../../../shared/teachers/names-v1';
import {
  classTerm,
  markOf,
  pointsText,
  SCHOOL,
  type ClassTerm,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import { TERM } from './question-text';
import { outlook, standingOf } from './standing';
import { partIn } from './understand';
import { asWords } from './wordings';

/*
 * "Esse três é do terceiro trimestre mesmo?", "de onde saiu esse 21?", "por que tá vermelho?": what is asked of a
 * student's page is of what is seen in it, and is answered from there, at once.
 */
/** The student whose page, or panel, is in sight, in the trimester that is seen in it. */
export type OnScreen = { group: SchoolClass; student: Student; term: ClassTerm };

const POINTS_AT = asWords('ess[ea]s?|est[ea]s?|aquel[ea]s?|isso|isto|esta nota|ai|aqui');
const ASKS_OF_IT = asWords(
  'e|eh|era|de que|do que|o que|pra que|para que|de onde|qual|veio|saiu|vem|foi|sao|mesmo|ne|certo|ano|trimestre|tri|prova',
);
const WHY = asWords('por que|porque|o que (?:quer dizer|significa)');
const COLOURS = asWords('vermelh[oa]|verde|azul|cinza|amarel[oa]');
const YEAR_OR_TERM = asWords(
  '(?:do )?ano ou (?:do |e do )?tri(?:mestre)?|(?:do )?tri(?:mestre)? ou (?:do )?ano',
);
/** "Essas faltas são do mês ou do ano?". */
const ABSENCES = asWords(
  'faltas? (?:e|eh|sao) (?:so )?d[eo]s? (?:mes|ano|trimestre|tri|que|quando)',
);
/** What changes a grade is no question of it. */
const CHANGES = asWords(
  '(?:mud|troc|coloc|bot|lanc|corrig|corrij|apag|alter|aument|diminu|zer)[a-z]*|poe|ponha|tira',
);
const A_NUMBER = /(?<![\d:,.])(\d{1,3}(?:[.,]\d{1,2})?)(?![\d:ºo°ª])/u;
const TERM_WORDS = ['primeiro', 'segundo', 'terceiro'];

/** "7 e meio" is 7,5. */
export const halves = (text: string) => text.replace(/\b(\d+) e mei[oa]\b/gu, '$1,5');
/** A number of the page, and what it is there. */
type Place = { value: number; line: string; term: number | null; part?: string };
const inTerm = (part: Part, { name }: ClassTerm) => `${part.name}, no ${name}`;
function placesIn({ group, student, term }: OnScreen): Place[] {
  const terms = SCHOOL.terms.map((one) => classTerm(one, group.parts));
  // What is seen comes before what is a touch away.
  const inOrder = [...terms].sort(
    (one, other) => Number(other.id === term.id) - Number(one.id === term.id),
  );
  const ofTerms = inOrder.flatMap((one): Place[] => {
    const parts = [...one.parts, ...(one.parallel ? [one.parallel] : [])];
    const marks = parts.flatMap((part): Place[] => {
      const mark = markOf(student, part.id);
      if (typeof mark !== 'number') return [];
      const of = part.max === null ? '' : ` de ${pointsText(part.max)}`;
      const line = `${pointsText(mark)}${of} em ${inTerm(part, one)}`;
      return [{ value: mark, line, term: one.id, part: part.id }];
    });
    const { sum } = standingOf(student, one);
    if (sum === null) return marks;
    const from = marks.map(({ line }) => line.split(', no ')[0]).join('; ');
    const whence = from && `: ${from}`;
    const line = `${pointsText(sum)} de ${pointsText(one.max)} no ${one.name}${whence}`;
    return [...marks, { value: sum, line, term: one.id }];
  });
  const sums = terms.map((one) => standingOf(student, one).sum ?? 0);
  const year = Math.round(sums.reduce((all, sum) => all + sum, 0) * 100) / 100;
  const least = SCHOOL.points.minimumApprovalMilli / 1000;
  const left = Math.round((least - year) * 100) / 100;
  const { absences } = student;
  return [
    ...ofTerms,
    { value: year, line: `${pointsText(year)} no ano, somando os trimestres`, term: null },
    ...(left > 0
      ? [{ value: left, line: `${pointsText(left)} para os ${least} pontos do ano`, term: null }]
      : []),
    ...term.parts.flatMap(({ id, max, name }) =>
      max === null
        ? []
        : [
            {
              value: max,
              line: `${pointsText(max)} é quanto vale ${name}, no ${term.name}`,
              term: term.id,
              part: id,
            },
          ],
    ),
    ...(typeof absences === 'number'
      ? [
          {
            value: absences,
            line: `${absences} ${absences === 1 ? 'falta' : 'faltas'} no mês`,
            term: null,
          },
        ]
      : []),
  ];
}
/** What has no grade yet in the trimester that is seen. */
function blanksIn({ student, term }: OnScreen): string {
  const blanks = term.parts
    .filter((part) => markOf(student, part.id) === null)
    .map(({ name }) => name);
  return blanks.length && term.state !== 'closed' ? ` Ainda sem nota: ${blanks.join(', ')}.` : '';
}
/** What is answered of the page in sight; null when it is asked of something else. */
export function toldOnScreen(said: string, seen: OnScreen): string | null {
  const plain = halves(plainV1(said).replace(/[^a-z\d,.\s]/gu, ' '));
  const { student, term } = seen;
  if (ABSENCES.test(plain)) return 'As faltas são as do mês.';
  if (YEAR_OR_TERM.test(plain)) {
    const { sum } = standingOf(student, term);
    return sum === null
      ? outlook(standingOf(student, term), term)
      : `É do ${term.name}: ${pointsText(sum)} de ${pointsText(term.max)}.`;
  }
  if (WHY.test(plain) && COLOURS.test(plain)) {
    const standing = standingOf(student, term);
    const least = `O mínimo do ${term.name} é ${pointsText(term.min)}.`;
    const colour =
      standing.level === 'below'
        ? 'Vermelho é abaixo de 60% do que já foi lançado'
        : 'Verde é 60% ou mais do que já foi lançado';
    return `${colour}. ${least} ${outlook(standing, term)}`;
  }
  const number = CHANGES.test(plain) ? null : A_NUMBER.exec(plain);
  if (!number || !POINTS_AT.test(plain) || !ASKS_OF_IT.test(plain)) return null;
  const value = Number(number[1]!.replace(',', '.'));
  const places = placesIn(seen).filter((place) => Math.abs(place.value - value) < 0.005);
  if (!places.length) return null;
  // "É do terceiro trimestre?", "é da prova?": where the teacher thinks that it is from.
  const rest = plain.replace(number[0], ' ');
  const [, digit, word] = TERM.exec(rest) ?? [];
  const wanted = digit || word ? Number(digit) || TERM_WORDS.indexOf(word!) + 1 : null;
  const part = partIn(rest, term)?.part.id;
  const isThere = (place: Place) =>
    (!wanted || place.term === wanted) && (!part || place.part === part);
  const there = places.find(isThere);
  const isGuessed = wanted !== null || part !== undefined;
  const begins = (isGuessed && (there ? 'É, sim: ' : 'Não: é ')) || '';
  return `${begins}${(there ?? places[0]!).line}.${blanksIn(seen)}`;
}
