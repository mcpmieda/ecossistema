import { plainV1 as plain } from '../../../../shared/teachers/names-v1';
import {
  personName,
  pointsText,
  SCHOOL,
  type ClassTerm,
  type Mark,
  type Part,
  type SchoolClass,
  type Student,
} from '../../school';
import type { Known } from '../answers';
import { many, nameOf } from '../measures';
import { classIn, partCalled } from '../understand';
import { cellOf, type Cell } from './cells';
import { listsIn, type Grid, type Line, type List } from './lists';
import { finderOf, type Finder, type Found } from './who';

/*
 * What the grades of a paper are: of which class, of which assessment and of whom. Whatever may be two things is
 * asked, and no grade goes to somebody, or is worth something, only because it seems so.
 */
/** What the teacher answered about it so far. */
export type Choices = {
  group?: string;
  /** It is of the trimester in sight, whatever is written in it. */
  isHere?: boolean;
  list?: number;
  column?: number;
  part?: string;
};
export type Ask = {
  is: 'ask';
  line: string;
  cards: readonly { label: string; choice: Choices }[];
};
/** What is written, and the grades it may be. */
export type Unsure = { student: Student; text: string; marks: readonly Mark[] };
type Given = { student: Student; value: Mark };
type Doubt = { name: string; students: readonly Student[]; value: Mark };
/** The grades of one assessment, each of whom it is of for sure, and what is left for the teacher to say. */
export type Sheet = {
  is: 'grades';
  target: SchoolClass;
  part: Part;
  marks: readonly Given[];
  /** Of one of these: the name may be of any of them. */
  doubts: readonly Doubt[];
  /** Of this one, and it is not clear how much. */
  unsure: readonly Unsure[];
  /** As written, of nobody in the class. */
  lost: readonly string[];
};
/** `isForeign` is without anybody of the teacher's classes. */
type Refused = { is: 'refused'; line: string; isForeign: boolean };
export type Paper = Refused | Ask | Sheet;

const refused = (line: string, isForeign = false): Paper => ({ is: 'refused', line, isForeign });
const ask = (line: string, cards: Ask['cards']): Paper => ({ is: 'ask', line, cards });
const NO_LIST = 'Não achei uma lista com notas de uma turma sua.';

/** The finder of each class of the teacher, by its label: the same people in every subject. */
type Classes = ReadonlyMap<string, Finder>;
const classesOf = ({ grades }: Known): Classes =>
  new Map(SCHOOL.classes.map(({ id, label }) => [label, finderOf(grades[id]!)]));

/** With less of its names in a class than the first a list is not of it, and with less than the other it is asked. */
const [LEAST, ENOUGH] = [0.4, 0.7];
type OfClass = { list: List; label: string; own: number };
/** The class of a list: the one with the most of its names and, of two alike, the one written over it or in sight. */
function ofClass(list: List, classes: Classes, near: SchoolClass): OfClass | null {
  const said = classIn(list.title, near);
  const [best] = [...classes]
    .map(([label, finder]) => {
      const own = list.lines.filter(({ name }) => finder.has(name)).length;
      const isSaid = said.isSaid && said.label === label;
      const share = own / list.lines.length;
      return {
        label,
        own,
        share,
        rank: share + Number(isSaid) / 5 + Number(label === near.label) / 10,
      };
    })
    .sort((a, b) => b.rank - a.rank);
  return best && best.share >= LEAST ? { list, label: best.label, own: best.own } : null;
}

const ORDER: Readonly<Record<string, number>> = {
  ...{ 1: 1, 2: 2, 3: 3, i: 1, ii: 2, iii: 3 },
  ...{ primeiro: 1, primeira: 1, segundo: 2, segunda: 2, terceiro: 3, terceira: 3 },
};
/** The trimesters some words say, which other schools call by other names. */
const termsIn = (text: string): number[] =>
  [...plain(text).matchAll(/\b([123]|[a-z]+)[ºª°oa]? ?(?:tri|unidade|etapa)/gu)].flatMap(
    ([, said]) => ORDER[said!] ?? [],
  );
/** They say a trimester, only one, and not this one. */
const isOfAnother = (texts: readonly string[], term: ClassTerm) => {
  const said = new Set(texts.flatMap(termsIn));
  return said.size === 1 && !said.has(term.id);
};

/** One list after the other, when they are the same one: a page of it, or half of it. */
function joined(lists: readonly List[], finder: Finder): List[] {
  const all: { list: List; names: Set<string> }[] = [];
  const nameOfLine = ({ name }: Line) => {
    const { students, isSure } = finder.find(name);
    return isSure ? students[0]!.id : plain(name);
  };
  for (const list of lists) {
    const names = new Set(list.lines.map(nameOfLine));
    const same = all.find(
      (one) =>
        one.list.heads.length === list.heads.length &&
        ![...names].some((name) => one.names.has(name)),
    );
    if (!same) {
      all.push({ list, names });
      continue;
    }
    const heads = same.list.heads.map((head, at) => (head.length ? head : list.heads[at]!));
    same.list = { ...same.list, heads, lines: [...same.list.lines, ...list.lines] };
    for (const name of names) same.names.add(name);
  }
  return all.map(({ list }) => list);
}

/** What has numbers and no grade, by what is over it, and what never has one, at any height over it. */
const ASIDE = new Set(
  `idade nasc nascimento data tel telefone celular matr matricula cod codigo inep cpf rg ordem chamada numero serie
  ano`.split(/\s+/u),
);
const ABSENCES = new Set('falta faltas freq frequencia presenca presencas'.split(' '));
const says = (head: string, words: ReadonlySet<string>) =>
  (plain(head).match(/[a-z]+/gu) ?? []).some((word) => words.has(word));
type Column = { at: number; heads: readonly string[] };
/** The columns of a list with grades in them. */
function columnsOf({ heads, lines }: List): Column[] {
  return heads.flatMap((own, at) => {
    const cells = lines.map(({ cells: all }) => cellOf(all[at]!));
    const marks = cells.flatMap((cell) => (cell.is === 'mark' ? cell.value : []));
    const odd = cells.filter(({ is }) => is === 'odd').length;
    // With only "F" in it, it is a list of who came.
    const isOfGrades = marks.some((mark) => mark !== 'NF') && marks.length >= odd;
    const isAside = says(own[0] ?? '', ASIDE) || own.some((head) => says(head, ABSENCES));
    return isOfGrades && !isAside ? [{ at, heads: own }] : [];
  });
}

/** How the assessments are shortened over a column. */
const SHORT: readonly (readonly [written: RegExp, whole: string])[] = [
  [/\b(?:av|aval|avaliacao|prova|p) ?\.? ?([12])\b/u, 'avaliacao $1'],
  [/\b([12]) ?[ªaº°]? ?(?:av|aval|avaliacao|prova)\b/u, 'avaliacao $1'],
  [/\bav(?:al)?\b\.?/u, 'avaliacao'],
  [/\bsim(?:ul)?\b\.?/u, 'simulado'],
  [/\bparal\b\.?/u, 'paralela'],
];
const calledIn = (head: string, term: ClassTerm) =>
  partCalled(
    SHORT.reduce((text, [written, whole]) => text.replace(written, whole), plain(head)),
    term,
  );
/** It says only that there are grades there. */
const PLAIN_HEAD = /^(?:n|notas?|valor|pontos?|pts|resultado)?[\s:.]*$/u;

type OfLine = Found & { line: Line };
/** The lines of a list with whom each is of. The number in the call says which of two it is only when it is right
 * in every other line. */
function peopleIn(lines: readonly Line[], finder: Finder): OfLine[] {
  const found = lines.map((line): OfLine => ({ line, ...finder.find(line.name) }));
  const counted = found.filter(({ line, isSure }) => isSure && line.number !== null);
  const isInStep =
    counted.length > 2 && counted.every(({ line, students: [one] }) => line.number === one!.number);
  const taken = new Set(found.flatMap(({ students, isSure }) => (isSure ? students : [])));
  return found.map((one) => {
    const { line, students, isSure, isFirst } = one;
    if (isSure) return one;
    const called = students.filter(({ number }) => number === line.number);
    if (isInStep && called.length === 1) return { line, students: called, isSure: true };
    const [first, ...others] = students;
    const isLeft = isFirst && !taken.has(first!) && others.every((other) => taken.has(other));
    return isLeft ? { line, students: [first!], isSure: true } : one;
  });
}

/** What is written in a cell, as the page writes it, and the grades it may be: nothing of a blank one. */
function told(cell: Cell): string | [] {
  if (cell.is === 'blank') return [];
  if (cell.is === 'odd') return cell.text;
  return typeof cell.value === 'number' ? pointsText(cell.value) : cell.value;
}
function marksOf(cell: Cell): readonly Mark[] {
  if (cell.is === 'blank') return [];
  return cell.is === 'odd' ? cell.marks : [cell.value];
}
/** The grades whose lines are each of somebody. Two of the same student have to be the same. */
function settled(own: ReadonlyMap<Student, readonly Cell[]>): Pick<Sheet, 'marks' | 'unsure'> {
  const marks: Given[] = [];
  const unsure: Unsure[] = [];
  for (const [student, cells] of own) {
    const texts = [...new Set(cells.flatMap(told))];
    const may = [...new Set(cells.flatMap(marksOf))];
    const isClear = texts.length === 1 && cells.every(({ is }) => is !== 'odd');
    if (isClear) marks.push({ student, value: may[0]! });
    else if (texts.length) unsure.push({ student, text: texts.join(' ou '), marks: may });
  }
  return { marks, unsure };
}
/** The grades of a column, each of whom it is of. */
function gradesOf({ lines }: List, at: number, finder: Finder) {
  const people = peopleIn(lines, finder).map((one) => ({
    ...one,
    cell: cellOf(one.line.cells[at]!),
  }));
  const own = new Map<Student, Cell[]>();
  for (const { students, isSure, cell } of people)
    if (isSure) own.set(students[0]!, [...(own.get(students[0]!) ?? []), cell]);
  const doubts: Doubt[] = [];
  const lost: string[] = [];
  for (const { line, students, cell } of people.filter((one) => !one.isSure)) {
    // Whoever has a line of their own is not whoever this one is of.
    const left = students.filter((student) => !own.has(student));
    const name = personName(line.name);
    if (cell.is === 'mark' && left.length) doubts.push({ name, students: left, value: cell.value });
    else if (cell.is !== 'blank') lost.push(name);
  }
  return { ...settled(own), doubts, lost };
}

const LONG = 28;
const short = (text: string) =>
  text.length > LONG ? `${text.slice(0, LONG - 1).trimEnd()}…` : text;
const headOf = ({ heads, at }: Column) => heads[0] ?? `Coluna ${at + 1}`;
const isPaper = (one: object): one is Paper => 'is' in one;

/** Which of the teacher's classes it is of, or what to ask for it. */
function classOfPaper(
  found: readonly OfClass[],
  { group, inSight }: Known,
  choice: string | undefined,
): SchoolClass | Paper {
  const chosen = SCHOOL.classes.find(({ id }) => id === choice);
  if (chosen) return chosen;
  const labels = [...new Set(found.map(({ label }) => label))];
  const isHere = inSight && labels.includes(group.label);
  const options = isHere ? [group] : SCHOOL.classes.filter(({ label }) => labels.includes(label));
  const cards = options.map((one) => ({ label: nameOf(one), choice: { group: one.id } }));
  const [only, ...others] = options;
  if (new Set(options.map(({ label }) => label)).size > 1)
    return ask('De qual turma é para lançar?', cards);
  const { label } = only!;
  if (inSight && !isHere)
    return ask(`Essa lista é do ${label}, e não do ${group.label}. Lançar lá?`, cards);
  if (others.length) return ask(`De qual matéria do ${label} são as notas?`, cards);
  const lists = found.filter((one) => one.label === label);
  const own = lists.reduce((sum, one) => sum + one.own, 0);
  const all = lists.reduce((sum, { list }) => sum + list.lines.length, 0);
  return own / all < ENOUGH
    ? ask(`Só ${own} dos ${all} nomes dessa lista são do ${label}. É essa turma mesmo?`, cards)
    : only!;
}

type Read = { list: List; columns: Column[] };
/** The list to be read, with the columns of its grades, or what to ask for it. */
function listOfPaper(
  lists: readonly List[],
  term: ClassTerm,
  label: string,
  { isHere = false, list: choice }: Choices,
): Read | Paper {
  const graded = lists
    .map((list): Read => ({ list, columns: columnsOf(list) }))
    .filter(({ columns }) => columns.length > 0);
  if (!graded.length) {
    const count = lists.reduce((sum, { lines }) => sum + lines.length, 0);
    return refused(`Achei ${many(count, 'aluno')} do ${label}, mas nenhuma nota ao lado.`);
  }
  const ofTerm = graded.flatMap(({ list, columns }): Read[] => {
    const own = columns.filter(({ heads }) => !isOfAnother(heads, term));
    return own.length && !isOfAnother([list.title], term) ? [{ list, columns: own }] : [];
  });
  if (!ofTerm.length && !isHere)
    return ask(`Essa lista é de outro trimestre. Lançar no ${term.name}, que está na tela?`, [
      { label: `Lançar no ${term.name}`, choice: { isHere: true } },
    ]);
  const here = ofTerm.length ? ofTerm : graded;
  const only = here[choice ?? (here.length > 1 ? -1 : 0)];
  return (
    only ??
    ask(
      `Achei ${here.length} listas do ${label}. Qual delas?`,
      here.map(({ list }, index) => ({
        label: short(list.title) || `Lista ${index + 1}`,
        choice: { list: index },
      })),
    )
  );
}

/** The assessment of a column, by what is over it or, when that says nothing, the one the page is at. */
function partOfPaper(
  { heads: [head = ''] }: Column,
  target: SchoolClass,
  known: Known,
  choice: string | undefined,
): Part | Paper {
  const term = known.termOf(target.id);
  const all = term.parallel ? [...term.parts, term.parallel] : term.parts;
  if (!all.length) return refused(`O ${term.name} do ${target.label} ainda não tem avaliação.`);
  const usual = PLAIN_HEAD.test(plain(head)) ? known.partOf(target) : undefined;
  return (
    all.find(({ id }) => id === choice) ??
    calledIn(head, term) ??
    usual ??
    ask(
      `De qual avaliação são as notas de “${short(head)}”?`,
      all.map(({ id, name }) => ({ label: name, choice: { part: id } })),
    )
  );
}

/** The grades of every column of a paper that is of a class, for another reading of it to be compared with. */
export function columnsFor(
  grids: readonly Grid[],
  known: Known,
  { id, label }: SchoolClass,
): Pick<Sheet, 'marks' | 'doubts' | 'unsure' | 'lost'>[] {
  const finder = finderOf(known.grades[id]!);
  const lists = grids
    .flatMap((grid) => listsIn(grid, finder))
    .filter((list) => ofClass(list, new Map([[label, finder]]), known.group));
  return joined(lists, finder).flatMap((list) =>
    columnsOf(list).map(({ at }) => gradesOf(list, at, finder)),
  );
}

/** Reads the grades of a paper, with what was already answered about it. */
export function readPaper(grids: readonly Grid[], known: Known, choices: Choices = {}): Paper {
  const classes = classesOf(known);
  const everyone = finderOf(SCHOOL.classes.flatMap(({ id }) => known.grades[id]!));
  const found = grids
    .flatMap((grid) => listsIn(grid, everyone))
    .flatMap((list) => ofClass(list, classes, known.group) ?? []);
  if (!found.length) return refused(NO_LIST, true);
  const target = classOfPaper(found, known, choices.group);
  if (isPaper(target)) return target;
  const finder = classes.get(target.label)!;
  const own = found.flatMap(({ list, label }) => (label === target.label ? [list] : []));
  const read = listOfPaper(joined(own, finder), known.termOf(target.id), target.label, choices);
  if (isPaper(read)) return read;
  const { list, columns } = read;
  const column = columns.length > 1 ? columns.find(({ at }) => at === choices.column) : columns[0];
  if (!column)
    return ask(
      'Qual coluna eu lanço?',
      columns.map((one) => ({ label: short(headOf(one)), choice: { column: one.at } })),
    );
  const part = partOfPaper(column, target, known, choices.part);
  if (isPaper(part)) return part;
  const grades = gradesOf(list, column.at, finder);
  const isNone = !(grades.marks.length + grades.doubts.length + grades.unsure.length);
  if (isNone) return refused(`Nenhuma nota dessa coluna é de um aluno do ${target.label}.`);
  return { is: 'grades', target, part, ...grades };
}
