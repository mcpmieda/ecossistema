import type { AssistantActionV1 } from '../../../../shared/teachers/assistant-v1';
import {
  REASONS_V1,
  CASES_MOST_V1,
  CASES_SHOWN_V1,
  HIDDEN_WORD_V1,
  type CaseGroupV1,
  type CaseV1,
  type CaseWordsV1,
  type ReasonV1,
} from '../../../../shared/teachers/improve-v1';
import { AFTER_SECONDS_V1, type MomentV1 } from '../../../../shared/teachers/moment-v1';
import { isCommonV1, maskerV1, plainV1 } from '../../../../shared/teachers/names-v1';
import type { GradebookPostgresTransactionV1 } from '../../persistence/postgres/postgres-database-v1';
import { textOrNullV1 } from './agenda-v1';
import { askedByV1, askedFromV1 } from './asked-v1';
import { maskOfYearV1 } from './assistant-v1';

/*
 * What to make better in the robot, read from what is kept of it (BN-DEC-210). The reason of each request and which ones
 * are the same are found as they are read: what was asked before today has them too, and they get better with no change in
 * what is kept.
 */
const wordsIn = (text: string): string[] => plainV1(text).match(/[a-z\d]+/gu) ?? [];

const setOf = (words: string) => new Set(words.split(/\s+/u));
/** "Não consigo rolar a tela": that it is not possible, and not that it does not know. */
const DENIES = [
  /\b(?:nao|so) (?:consigo|posso|faco|tenho como|e possivel)\b/u,
  /\bnao (?:da (?:para|pra)|tem como|ha como)\b/u,
];
/** What is on the page: "esse três", "isso aqui". Without its accent "esta" may be a verb. */
const POINTS_AT = setOf(
  `esse essa esses essas desse dessa desses dessas nesse nessa nesses nessas este estes deste desta destes destas neste nesta
  nestes nestas aquele aquela aqueles aquelas daquele daquela naquele naquela isso disso nisso isto disto nisto aquilo`,
);
/** "Essa turma", "nessa semana": how everybody says them, whatever is there. */
const OF_ALWAYS = setOf('turma sala semana mes ano tri trimestre dia aula turmas salas aulas');
const pointsAt = (text: string) =>
  wordsIn(text).some((word, at, all) => POINTS_AT.has(word) && !OF_ALWAYS.has(all[at + 1] ?? ''));
/** "Não, era a do Davi", after an answer, and not "não fez". */
const BEFORE_NO = setOf('robo ei opa calma mas');
const WRONG = setOf('errado errou');
const AFTER_NO = setOf(
  'e era eram foi foram sao eu o a os as no na do da quis falei pedi disse isso',
);
const DOES = setOf('fez fizeram tem');
function putsRight(text: string): boolean {
  const said = wordsIn(text);
  const [first = '', second = '', third = ''] = said.slice(
    said.findIndex((word) => !BEFORE_NO.has(word)),
  );
  if (WRONG.has(first)) return true;
  return first === 'nao' && AFTER_NO.has(second) && !DOES.has(third);
}
/** Nobody waits for longer than this without noticing, for the page and for Claude, in ms. */
const SLOW = { page: 2000, claude: 8000, nobody: 8000 } as const;

/** Without who it is of, each as "{7A:12}". */
const nobodyIn = (safe: string) => safe.replace(/\{[^{}]*\}/gu, ' ');
/** What was said of a request, without who and which class: two that say the same have the same ones. */
function gistOf(safe: string): ReadonlySet<string> {
  const plain = wordsIn(nobodyIn(safe).replaceAll(HIDDEN_WORD_V1, ' '));
  const all = plain.filter((word) => word.length > 2 && !/\d/u.test(word));
  const own = all.filter((word) => !isCommonV1(word));
  if (!all.length) return new Set([plain.join(' ')]);
  // "Faltosos" and "faltoso" are the same one.
  return new Set((own.length ? own : all).map((word) => word.slice(0, 5)));
}
const sharedBy = (one: ReadonlySet<string>, other: ReadonlySet<string>): number => {
  const both = [...one].filter((word) => other.has(word)).length;
  return both / Math.max(1, one.size + other.size - both);
};
/** So much of two of them is the same when they are the same request. */
const ALIKE = 0.5;

/** A request with everything its reason is found by. */
type KeptV1 = CaseV1 & { did: AssistantActionV1 | null; solvedAt: string | null };
const DID = String.raw`(?= (?:tirou|fez|ficou|faltou|passou|esta|ta|nao|e \d|\d))`;
/** What may be a name that nobody in the school has: with a capital where none is due, before what somebody did, or whom
 * Claude looked for. Without the words the page does not know, null, it is any that few people say. */
function namesIn(
  text: string,
  unknown: readonly string[] | null,
  did: AssistantActionV1 | null = null,
): string[] {
  const capitals = [...text.matchAll(/(?<=[\p{L}\d,;] ?)\p{Lu}\p{Ll}{2,}/gu)].map(([word]) => word);
  if (!unknown) return capitals.filter((word) => !isCommonV1(word));
  const asked =
    did && 'who' in did ? did.who.filter((who) => !/\w:\d/u.test(who)).flatMap(wordsIn) : [];
  const plain = plainV1(text);
  const isSomebody = (word: string) =>
    asked.includes(word) || new RegExp(String.raw`(?:^|\b[oa] )${word}${DID}`, 'u').test(plain);
  return unknown.filter((word) => capitals.includes(word) || isSomebody(plainV1(word)));
}
const pageOf = ({ moment }: CaseV1) => moment?.at.page ?? '';

/** Why the page did not understand a request by itself, when that is known. */
function causeOf({ did, moment, words, safe }: KeptV1): ReasonV1 | null {
  const { as = null, extra = null } = moment?.read ?? {};
  const isAnswer = !did || did.do === 'say' || did.do === 'ask';
  const answer = plainV1(words.said);
  if (as && isAnswer && DENIES.some((way) => way.test(answer))) return 'denied';
  if (safe.unknown.includes(HIDDEN_WORD_V1)) return 'name';
  if (words.unknown.length) return 'unknown';
  if (pointsAt(words.text)) return 'screen';
  return as && extra ? 'extra' : null;
}
const AND = /^\s*e\s/iu;
/** What the teacher did about the answer, when it was not what was asked for. */
function symptomOf({ moment, words, safe, untilNext }: KeptV1): ReasonV1 | null {
  const isSoon = untilNext !== null && untilNext <= AFTER_SECONDS_V1;
  const next = isSoon && words.next;
  if (next && putsRight(next)) return 'corrected';
  if (moment?.after?.did === 'undid') return 'undone';
  // "E no 7B?" goes on from it.
  const isAgain =
    next && !AND.test(next) && sharedBy(gistOf(safe.text), gistOf(safe.next!)) >= ALIKE;
  return isAgain ? 'repeated' : null;
}
/** Why a request did not go well; null when it did. */
export function reasonOfV1(one: KeptV1): ReasonV1 | null {
  const { by, did, answered } = one;
  if (did?.do === 'note') return 'note';
  const found = (by === 'page' ? null : causeOf(one)) ?? symptomOf(one);
  if (found) return found;
  if (by === 'nobody') return 'nobody';
  // To think over the grades is what Claude is there for.
  if (by === 'claude' && did?.do !== 'study') return 'way';
  return answered > SLOW[by] ? 'slow' : null;
}

/** Word by word, whoever it is of. */
const sayingOf = ({ safe }: KeptV1) => wordsIn(nobodyIn(safe.text)).join(' ');
/** What makes two requests of the same reason the same one, whatever they say. */
const KINDS: Partial<Record<ReasonV1, (one: KeptV1) => string>> = {
  denied: ({ moment }) => moment!.read!.as!,
  screen: pageOf,
  slow: ({ by }) => by,
};
const BY_WORD: ReadonlySet<ReasonV1> = new Set(['name', 'unknown']);
function isSameV1(reason: ReasonV1, one: KeptV1, other: KeptV1): boolean {
  if (BY_WORD.has(reason)) {
    const own = new Set(one.words.unknown.map(plainV1));
    return other.words.unknown.some((word) => own.has(plainV1(word)));
  }
  const kindOf = KINDS[reason];
  if (kindOf && kindOf(one) === kindOf(other)) return true;
  return sharedBy(gistOf(one.safe.text), gistOf(other.safe.text)) >= ALIKE;
}
/** The words that most of them have. */
function mostSaid(cases: readonly KeptV1[]): string[] {
  const many = new Map<string, number>();
  for (const word of cases.flatMap(({ words }) => words.unknown))
    many.set(word.toLowerCase(), (many.get(word.toLowerCase()) ?? 0) + 1);
  const most = Math.max(0, ...many.values());
  return [...many].filter(([, times]) => times === most).map(([word]) => word);
}
const sent = ({ did: _, solvedAt: _solved, ...one }: KeptV1): CaseV1 => one;

/** The requests that did not go well, from the newest, each with the ones that are the same: what happens the most
 * first, after what somebody asked to be told. The same words are one case, of the reason that explains it the most. One
 * that is solved stays so until it happens again. */
export function groupCasesV1(kept: readonly KeptV1[]): CaseGroupV1[] {
  const found = kept.flatMap((one, at) => {
    const reason = reasonOfV1(one);
    return reason ? [{ one, at, reason, saying: sayingOf(one) }] : [];
  });
  found.sort((a, b) => REASONS_V1.indexOf(a.reason) - REASONS_V1.indexOf(b.reason) || a.at - b.at);
  const groups: { reason: ReasonV1; sayings: Set<string>; all: typeof found }[] = [];
  for (const next of found) {
    const same = groups.find(
      ({ reason, sayings, all }) =>
        sayings.has(next.saying) ||
        (reason === next.reason && isSameV1(reason, all[0]!.one, next.one)),
    );
    if (same) {
      same.all.push(next);
      same.sayings.add(next.saying);
    } else groups.push({ reason: next.reason, sayings: new Set([next.saying]), all: [next] });
  }
  return groups
    .map(({ reason, all }): CaseGroupV1 => {
      const cases = [...all].sort((a, b) => a.at - b.at).map(({ one }) => one);
      const open = cases.filter(({ solvedAt }) => solvedAt === null);
      const shown = open.length ? open : cases;
      const solvedAt = cases.find((one) => one.solvedAt !== null)?.solvedAt ?? null;
      return {
        reason,
        words: BY_WORD.has(reason) ? mostSaid(shown) : [],
        as: shown[0]!.moment?.read?.as ?? null,
        many: shown.length,
        people: new Set(shown.map(({ oid }) => oid)).size,
        cost: shown.reduce((sum, { cost }) => sum + cost, 0),
        solvedAt,
        isBack: solvedAt !== null && open.length > 0,
        ids: cases.map(({ id }) => id),
        cases: shown.slice(0, CASES_SHOWN_V1).map(sent),
      };
    })
    .sort(
      (one, other) =>
        Number(other.reason === 'note') - Number(one.reason === 'note') ||
        other.many - one.many ||
        other.cost - one.cost,
    );
}

/** Longer before it than this, what was asked explains nothing of it. */
const BEFORE_SECONDS = 600;
/** What was said, and the same with nobody's name. */
function wordsOfV1(
  row: Record<string, unknown>,
  mask: (text: string) => string,
): Pick<KeptV1, 'words' | 'safe' | 'moment' | 'did'> {
  const [around, done] = [textOrNullV1(row.retrato), textOrNullV1(row.acao)];
  const moment = around === null ? null : (JSON.parse(around) as MomentV1);
  const did = done === null ? null : (JSON.parse(done) as AssistantActionV1);
  // What a new activity is called may be any word.
  const title = did?.do === 'activity' ? wordsIn(did.name) : [];
  const words: CaseWordsV1 = {
    text: String(row.texto),
    said: String(row.resposta),
    before: Number(row.desde_antes) <= BEFORE_SECONDS ? textOrNullV1(row.antes) : null,
    next: textOrNullV1(row.depois),
    others: moment?.voice?.others ?? [],
    unknown: (moment?.read?.unknown ?? []).filter((word) => !title.includes(plainV1(word))),
    extra: moment?.read?.extra ?? null,
    did: done,
  };
  const { text, before, next, others, unknown } = words;
  const names = [
    ...namesIn(mask(text), moment?.read ? unknown : null, did),
    ...[before, next, ...others].flatMap((one) => (one ? namesIn(mask(one), null) : [])),
  ];
  const hidden =
    names.length > 0 &&
    new RegExp(String.raw`(?<!\p{L})(?:${[...new Set(names)].join('|')})(?!\p{L})`, 'giu');
  const safeOf = (one: string) => {
    const masked = mask(one);
    return hidden ? masked.replace(hidden, HIDDEN_WORD_V1) : masked;
  };
  const orNull = (one: string | null) => one && safeOf(one);
  return {
    words,
    safe: {
      text: safeOf(text),
      said: safeOf(words.said),
      before: orNull(before),
      next: orNull(next),
      others: others.map(safeOf),
      unknown: unknown.map(safeOf),
      extra: orNull(words.extra),
      did: orNull(words.did),
    },
    moment,
    did,
  };
}
/** Takes out the names of the students, each for the class and the number, and the ones of the teachers. */
async function maskV1(tx: GradebookPostgresTransactionV1, year: number) {
  const students = await maskOfYearV1(tx, year);
  const accounts = await tx.query<{ nome: string }>(
    'SELECT nome FROM gradebook.professor_conta ORDER BY nome',
    [],
  );
  const teachers = maskerV1([accounts.map(({ nome: name }, number) => ({ number, name }))], {
    // One word for all that a name may be of.
    markOf: () => HIDDEN_WORD_V1,
    refOf: () => HIDDEN_WORD_V1,
    heard: true,
  });
  // What one asked is also what came before and after the others.
  const known = new Map<string, string>();
  return (text: string) => {
    const masked = known.get(text) ?? teachers(students(text));
    known.set(text, masked);
    return masked;
  };
}
const secondsOf = (value: unknown) =>
  value === null ? null : Math.max(0, Math.round(Number(value)));
const ISO = `'YYYY-MM-DD"T"HH24:MI:SS"Z"'`;
/** What is there to make better, of what is kept. Only what was written or said: a card and a file are read whole. */
export async function readImproveV1(
  tx: GradebookPostgresTransactionV1,
  year: number,
): Promise<CaseGroupV1[]> {
  const rows = await tx.query<Record<string, unknown>>(
    `SELECT id::text AS id,oid::text AS oid,to_char(em AT TIME ZONE 'UTC',${ISO}) AS at,origem,entendeu,onde,texto,resposta,
      acao::text AS acao,retrato::text AS retrato,custo_micros,respondeu_ms,antes,depois,desde_antes,ate_depois,
      to_char(resolvido_em AT TIME ZONE 'UTC',${ISO}) AS resolvido
    FROM (SELECT p.*,lag(p.texto) OVER w AS antes,lead(p.texto) OVER w AS depois,
        extract(epoch FROM p.em-lag(p.em) OVER w) AS desde_antes,
        extract(epoch FROM lead(p.em) OVER w-p.em)-lead(p.respondeu_ms+COALESCE(p.falou_ms,0)) OVER w/1000.0 AS ate_depois
      FROM gradebook.assistente_pedido p WINDOW w AS (PARTITION BY p.oid ORDER BY p.id)) line
    WHERE origem IN ('voz','texto') AND (entendeu<>'portal' OR ate_depois<=${AFTER_SECONDS_V1} OR respondeu_ms>${SLOW.page}
      OR retrato->'after'->>'did'='undid')
    ORDER BY line.id DESC LIMIT ${CASES_MOST_V1}`,
    [],
  );
  if (!rows.length) return [];
  const mask = await maskV1(tx, year);
  return groupCasesV1(
    rows.map((row) => ({
      id: String(row.id),
      oid: String(row.oid),
      at: String(row.at),
      from: askedFromV1(row.origem),
      by: askedByV1(row.entendeu),
      where: String(row.onde),
      cost: Number(row.custo_micros),
      answered: Number(row.respondeu_ms),
      sinceBefore: secondsOf(row.desde_antes),
      untilNext: secondsOf(row.ate_depois),
      solvedAt: textOrNullV1(row.resolvido),
      ...wordsOfV1(row, mask),
    })),
  );
}
/** Takes some requests as solved, or not any more. */
export async function solveCasesV1(
  tx: GradebookPostgresTransactionV1,
  { ids, isSolved }: { ids: readonly string[]; isSolved: boolean },
): Promise<void> {
  await tx.executeNative(
    `UPDATE gradebook.assistente_pedido SET resolvido_em=CASE WHEN $2::integer=1 THEN now() END
    WHERE id IN (SELECT jsonb_array_elements_text($1::text::jsonb)::bigint)`,
    [JSON.stringify(ids), Number(isSolved)],
  );
}
