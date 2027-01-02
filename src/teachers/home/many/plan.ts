import type { ActionV1 } from '../../../../shared/teachers/assistant-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import {
  isMissing,
  markOf,
  pointsText,
  SCHOOL,
  takesGrades,
  type ClassTerm,
  type Mark,
  type Part,
  type SchoolClass,
} from '../../school';
import { groupsOf, Unanswered, type Known } from '../answers';
import { capital, many, nameOf, together } from '../measures';
import { partIn } from '../named';
import type { Card } from '../reading';

/*
 * One grade for everybody, or for who has none yet, in one class or in several at once: "3 pra todas as minhas turmas na
 * atividade dos jogos" (BN-DEC-214). Each class has its own activity of that name, and all of them wait for one yes.
 */
export type GradeAll = ActionV1<'grade'>;
/** What changes in an activity of a class: each grade as it will be. */
export type Row = { group: SchoolClass; part: Part; values: ReadonlyMap<string, Mark> };
export type Plan = {
  rows: readonly Row[];
  line: string;
  /** The same only for who has no grade, when somebody has one that would change. */
  blanks: GradeAll | null;
};
/** To be asked, or told, before there is anything to save. */
export type Asked = { line: string; cards: readonly Card[]; isOfOne?: boolean };

const wordsOf = (text: string) => plainV1(text).match(/[a-z\d]+/gu) ?? [];
/** An activity is called by a piece of its name too, and "jogo" is of the "Jogos". A word of a letter or two is whole. */
const isCalled = (part: Part, words: readonly string[]) => {
  const own = wordsOf(part.name);
  return words.every((word) =>
    own.some((one) => (word.length > 3 ? one.includes(word) : one === word)),
  );
};
/** What may be meant by it in a class: "jogos" is of the "Jogos" and of the "Jogos Olímpicos". A test is only one. */
export function partsCalled(name: string, term: ClassTerm, isExact = false): readonly Part[] {
  const words = wordsOf(name);
  if (!words.length) return [];
  const same = (part: Part) => wordsOf(part.name).join(' ') === words.join(' ');
  if (isExact) return term.parts.filter(same);
  const activities = term.parts.filter(
    (part) => part.kind === 'atividade' && isCalled(part, words),
  );
  if (activities.length) return activities;
  // "A prova", and nothing else with it.
  const test = partIn(name, term);
  return test && !wordsOf(test.rest).length ? [test.part] : [];
}

/** "O 7C", "o 7C e o 8A". */
const classesTold = (groups: readonly SchoolClass[]) =>
  together.format(groups.map((group) => `o ${nameOf(group)}`));

type Of = { group: SchoolClass; term: ClassTerm; parts: readonly Part[] };
/** Two activities may be the one that was said: which of them, by their whole names. */
function askWhich(action: GradeAll, all: readonly Of[]): Asked | null {
  const names = new Map(
    all.flatMap(({ parts }) => parts.map(({ name }) => [wordsOf(name).join(' '), name] as const)),
  );
  if (names.size < 2) return null;
  return {
    line: `Há mais de uma com esse nome: ${together.format([...names.values()])}. Qual delas?`,
    isOfOne: true,
    cards: [...names.values()].map((name) => ({
      label: name,
      action: { ...action, part: name, exact: true },
    })),
  };
}
/** For everybody, with no class in sight: of which one, or of all that have it. */
function askWhere(action: GradeAll, having: readonly Of[]): Asked {
  const name = having[0]!.parts[0]!.name;
  return {
    line: `${name} está em ${having.length} turmas suas. Em qual delas?`,
    cards: [
      {
        label: 'Em todas',
        action: { ...action, classes: having.map(({ group }) => nameOf(group)) },
      },
      ...having.map(({ group }) => ({
        label: nameOf(group),
        action: { ...action, class: nameOf(group) },
      })),
    ],
  };
}

/** Whether it is of more than the class in sight, or of none that is known yet. */
export const isOfMany = ({ classes, marks, rest, class: name }: GradeAll, { inSight }: Known) =>
  rest !== null && !marks.length && ((classes?.length ?? 0) > 0 || (!inSight && !name));
/** The classes that are said, each with what may be the activity in it. */
function classesOf({ classes, part, exact }: GradeAll, known: Known): Of[] {
  const groups = classes?.length ? groupsOf(classes, known) : SCHOOL.classes;
  return groups.map((group) => {
    const term = known.termOf(group.id);
    return { group, term, parts: partsCalled(part, term, exact) };
  });
}
/** In one class, the one that is said or in sight, what was said may be one of two activities. */
export function askedOfOne(action: GradeAll, known: Known): Asked | null {
  const group = (action.class && groupsOf([action.class], known)[0]) || known.group;
  const term = known.termOf(group.id);
  return askWhich(action, [{ group, term, parts: partsCalled(action.part, term, action.exact) }]);
}

function rowOf({ group, parts }: Of, { rest, all }: GradeAll, { grades }: Known): Row {
  const [part] = parts as [Part];
  const students = grades[group.id]!.filter((one) => all || isMissing(one, part));
  const changed = students.filter((one) => markOf(one, part.id) !== rest);
  return { group, part, values: new Map(changed.map(({ id }) => [id, rest])) };
}
/** As many classes as are told one by one where it does not go. */
const FEW = 4;
/** "O 7C não tem Jogos.", "As outras 8 turmas não têm Jogos." */
function toldOf(groups: readonly Of[], isAll: boolean, one: string, more: string): string {
  if (!groups.length) return '';
  const which = isAll ? 'As' : 'As outras';
  const who =
    groups.length > FEW
      ? `${which} ${groups.length} turmas`
      : capital(classesTold(groups.map(({ group }) => group)));
  return `${who} ${groups.length === 1 ? one : more}.`;
}
/** Where it goes, and why it does not go in each of the others. */
function sortedOf(action: GradeAll, known: Known, said: readonly Of[]) {
  const { rest } = action;
  const having = said.filter(({ parts }) => parts.length);
  const isShut = ({ term, group }: Of) => !takesGrades(term, group);
  const isOver = ({ parts: [part] }: Of) =>
    typeof rest === 'number' && part!.max !== null && rest > part!.max;
  const shut = having.filter(isShut);
  const over = having.filter((one) => !isShut(one) && isOver(one));
  const open = having.filter((one) => !isShut(one) && !isOver(one));
  const rows = open.map((one) => rowOf(one, action, known));
  const done = open.filter((_, at) => !rows[at]!.values.size);
  const told = (some: readonly Of[], one: string, more: string) =>
    toldOf(some, some.length === said.length, one, more);
  const { name } = having[0]!.parts[0]!;
  const worth = together.format([...new Set(over.map(({ parts }) => pointsText(parts[0]!.max!)))]);
  const apart = [
    told(
      said.filter(({ parts }) => !parts.length),
      `não tem ${name}`,
      `não têm ${name}`,
    ),
    told(over, `fica de fora: lá ${name} vale ${worth}`, `ficam de fora: lá ${name} vale ${worth}`),
    told(shut, 'não recebe notas agora', 'não recebem notas agora'),
    told(done, 'já está com tudo lançado', 'já estão com tudo lançado'),
  ].filter(Boolean);
  return { apart, rows: rows.filter(({ values }) => values.size) };
}
/** The line before the yes: what goes where, to how many, and how many grades it changes. */
function lineOf({ rest, all }: GradeAll, rows: readonly Row[], held: number): string {
  const each = rows.map(({ group, values }) => `${nameOf(group)}, ${many(values.size, 'aluno')}`);
  const told = typeof rest === 'number' ? pointsText(rest) : rest;
  const { name, term } = rows[0]!.part;
  const whom = all ? 'todo mundo' : 'quem está sem nota';
  const line = `${told} em ${name}, ${term}º trimestre, para ${whom}: ${each.join('; ')}.`;
  if (!held) return line;
  const changes = held === 1 ? '1 nota que já existe vai' : `${held} notas que já existem vão`;
  return `${line} ${changes} mudar.`;
}
/** Everything that is to be known before the yes: where it goes, to how many, whose grade it changes, and where it does
 * not go. */
export function planOf(action: GradeAll, known: Known): Plan | Asked {
  const { all, part: called, classes = [], except } = action;
  if (except.length)
    throw new Unanswered('Com alguém de fora, lanço uma turma por vez. Abra a turma e diga quem.');
  const said = classesOf(action, known);
  const having = said.filter(({ parts }) => parts.length);
  if (!having.length)
    throw new Unanswered(
      `Não achei “${called}” ${classes.length ? 'nessas turmas' : 'nas suas turmas'}, neste trimestre.`,
    );
  const which = askWhich(action, having);
  if (which) return which;
  // Two of the very same name are told apart only by who sees them.
  const twice = having.find(({ parts }) => parts.length > 1);
  if (twice)
    throw new Unanswered(
      `O ${nameOf(twice.group)} tem duas com o nome ${twice.parts[0]!.name}. Lance na tabela, na coluna certa.`,
    );
  if (!classes.length && having.length > 1) return askWhere(action, having);
  const { apart, rows } = sortedOf(action, known, classes.length ? said : having);
  if (!rows.length) return { line: apart.join(' '), cards: [] };
  const held = rows.flatMap(({ group, part, values }) =>
    known.grades[group.id]!.filter((one) => values.has(one.id) && markOf(one, part.id) !== null),
  ).length;
  const line = [lineOf(action, rows, held), ...apart, 'Gravo?'].join(' ');
  return { rows, line, blanks: all && held ? { ...action, all: false } : null };
}
