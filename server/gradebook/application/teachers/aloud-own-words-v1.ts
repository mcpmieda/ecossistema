import {
  ALOUD_CLASS_V1,
  aloudCalledV1,
  aloudClassV1,
  aloudWithWordV1,
  type AloudOwnV1,
} from '../../../../shared/teachers/aloud-v1';
import { plainV1, PRIVATE_V1 } from '../../../../shared/teachers/names-v1';
import { seal, unseal } from '../../../auth/sealed';
import type { PortalPersonV1 } from './portal-v1';

/*
 * What Claude wrote, to be said out loud (BN-DEC-215). Google may have a first name, a grade, a class and the absences,
 * and nothing else of a student. So a sentence goes only when all of it is known to be none of the rest: with any doubt
 * it does not, and the robot says something else.
 */
type PersonV1 = { classId: number; code: string; number: number; name: string };
type KnownV1 = {
  students: readonly PersonV1[];
  /** The classes of the teacher: of any other student nothing is said. */
  own: ReadonlySet<number>;
  /** Takes out the names of everybody in the school, now and in other years. */
  mask: (text: string) => string;
};
/** One breath: what is longer is only read. */
const LONGEST = 140;
/** Of who a student is or lives with, why they were absent, and what they did. */
const NEVER = new RegExp(
  String.raw`\b(?:${[
    'atestad|medic|doen[tc]|hospita|saude|laud[oa]|transtorn|autis|tdah|deficien|gravid|cirurgi|intern(?:ad|ou|ac)|luto|falec|morte|morreu|psicolog|terapi|remedi|alergi|gripe|dengue|febre',
    'motiv|justific|abon[ao]|porque (?:falt|nao v)',
    'ocorrenci|advertenci|suspens|indisciplin|brig(?:a|ou|ar|as)\\b|agress|agredi|violen|ameac|conselho tutelar|polici|droga|bullying|comportament',
    'endereco|telefon|celular|whatsapp|e-?mail|cpf|rg\\b|document|certidao|nasc(?:eu|iment)|idade|matricul|bairro|(?:na|da) rua\\b|cadastr',
    'responsave|ma(?:e|es)\\b|pai(?:s)?\\b|mamae|papai|av[oó]s?\\b|ti[oa]s?\\b|irma(?:o|os|s)?\\b|padrasto|madrasta|famili|religi|igreja|bolsa familia',
  ].join('|')})`,
  'u',
);
/** What is written with a capital in the middle of a sentence, and is of nobody. */
const CAPITALS = new Set(
  `prova simulado paralela caderno atividade trabalho teste recuperacao conselho smecel caed prl nf nc
  portugues matematica ciencias historia geografia arte artes ingles religioso educacao fisica ensino lingua portuguesa inglesa
  sala notas semana hoje calendario nuvem mapa projetor google`.split(/\s+/u),
);
/** A word with a capital that is not the first one of a sentence. */
const INSIDE = /(?<=[\p{L}\d,;:)] )\p{Lu}[\p{L}'’-]*/gu;
/** One student, and not "one of these". */
const ONE = /(?:(?<!\p{L})([oaà]|[dn][oa]|pel[oa]) )?\{(\w+):(\d+)\}/giu;

/** The first sentences that fit in one breath. */
function breathOf(line: string): string {
  let breath = '';
  for (const sentence of line.trim().split(/(?<=[.!?…])\s+/u)) {
    const longer = `${breath} ${sentence}`.trim();
    if (longer.length > LONGEST) break;
    breath = longer;
  }
  return breath;
}
/** The line as it is said, or null when it is not surely free of what may not go. */
export function ownWordsV1(line: string, { students, own, mask }: KnownV1): string | null {
  const breath = breathOf(line.normalize('NFC'));
  const words = breath.replace(/\{\w+:\d+\}/gu, '');
  const isOdd =
    !breath ||
    // A name of more than one, of who only studied here before, or something quoted: of a file, or of an assessment.
    /[{}|“”"«»<>@/\\#*_]|https?:/u.test(words) ||
    /\d{4,}/u.test(words) ||
    new RegExp(PRIVATE_V1.source, 'u').test(words) ||
    NEVER.test(plainV1(words)) ||
    [...words.matchAll(INSIDE)].some(
      ([word]) => !CAPITALS.has(plainV1(word)) && !/^[A-H]$/u.test(word),
    ) ||
    mask(words) !== words;
  if (isOdd) return null;
  let isLost = false;
  const said = breath.replace(ONE, (_, word: string | undefined, code: string, number: string) => {
    const group = students.filter((one) => one.code === code && own.has(one.classId));
    const student = group.find((one) => one.number === Number(number));
    if (!student) {
      isLost = true;
      return '';
    }
    const called = aloudCalledV1({ ...student, sex: null }, group);
    // "A número quatro" is nobody.
    return aloudWithWordV1(called, word);
  });
  if (isLost || said.length > LONGEST) return null;
  return (
    said
      .replace(/\b([6-9])[ºª°]?\s?([A-H])\b/gu, (code, year: string, letter: string) =>
        ALOUD_CLASS_V1.test(year + letter) ? aloudClassV1(year + letter) : code,
      )
      // Alone, "para" tells the robot to be quiet.
      .replace(/\b([Pp])ara o(s?)\b/gu, '$1ro$2')
      .replace(/\b([Pp])ara(?: a(s?)\b)?(?!\p{L})/gu, '$1ra$2')
  );
}

/** To be said once more, and not in another day. */
const LASTS_MS = 30 * 60_000;
type SealedV1 = { text: string; oid: string; until: number };
/** The words with the seal that says they came from here, for this person. */
export const sealWordsV1 = async (
  text: string,
  { oid }: Pick<PortalPersonV1, 'oid'>,
  secret: string,
): Promise<AloudOwnV1> => ({
  say: 'own',
  text,
  seal: await seal(
    { text, oid, until: Date.now() + LASTS_MS } satisfies SealedV1,
    secret,
    'robot-words',
  ),
});
/** What a seal says; null when it is not from here, is of somebody else or is old. */
export async function wordsInV1(
  sealed: string,
  { oid }: Pick<PortalPersonV1, 'oid'>,
  secret: string,
): Promise<string | null> {
  const words = await unseal<SealedV1>(sealed, secret, 'robot-words');
  return words?.oid === oid && words.until > Date.now() ? words.text : null;
}
