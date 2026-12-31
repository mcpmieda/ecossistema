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
import { subjectName } from '../../subjects';
import type { Known } from '../answers';
import { many, nameOf } from '../measures';
import { classIn, partIn } from '../understand';
import { cellOf, type Cell } from './cells';
import { listsIn, type Grid, type Line, type List } from './lists';
import type { Place } from './where';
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
  isForeign?: boolean;
};
/** What is written, and the grades it may be. */
export type Unsure = { student: Student; text: string; marks: readonly Mark[] };
type Given = { student: Student; value: Mark };
type Doubt = {
  name: string;
  students: readonly Student[];
  value: Mark;
  place: Place | undefined;
};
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
  /** Of a photo, where the line of each student is, also of whoever has no grade there. */
  places: ReadonlyMap<string, Place>;
};
type Refused = { is: 'refused'; line: string; isForeign: boolean };
/** It `isForeign` with nobody of the teacher's classes or, until the teacher says of which it is, with only some: it may
 * be something else, and private. */
export type Paper = Refused | Ask | Sheet;

const refused = (line: string, isForeign = false): Paper => ({ is: 'refused', line, isForeign });
const ask = (line: string, cards: Ask['cards']): Ask => ({ is: 'ask', line, cards });
const NO_LIST = 'Não achei uma lista com notas de uma turma sua.';
const TWO_NAMES = 'Cada linha dessa lista tem dois nomes. Deixe só o do aluno ao lado da nota.';
const APART = 'As notas dessa lista não estão na linha dos nomes. Confira o arquivo.';

/** The finder of each class of the teacher, by its label: the same people in every subject. */
type Classes = ReadonlyMap<string, Finder>;
const classesOf = ({ grades }: Known): Classes =>
  new Map(SCHOOL.classes.map(({ id, label }) => [label, finderOf(grades[id]!)]));

/** With less of its names in a class than the first a list is not of it, and with less than the other it is asked. */
const [LEAST, ENOUGH] = [0.4, 0.7];
/** `subject` when it says so. */
type OfClass = { list: List; label: string; own: number; all: number; subject?: string };
/** "6º ANO A" as anybody else writes it: the letter of a class is the only one that is a capital by itself. */
const calm = (text: string) => text.replace(/\p{Lu}{2,}/gu, (word) => word.toLowerCase());
/** The class of a list: the one with the most of its names and, of two alike, the one written over it or in sight. */
function ofClass(list: List, classes: Classes, near: SchoolClass): OfClass | null {
  const said = classIn(calm(list.title), near);
  const names = list.lines.flatMap(({ name }) => name || []);
  const rankOf = (isOwn: (finder: Finder, name: string) => boolean) =>
    [...classes]
      .map(([label, finder]) => {
        const own = names.filter((name) => isOwn(finder, name)).length;
        const isSaid = said.isSaid && said.label.startsWith(label);
        const share = own / names.length;
        const rank = share + Number(isSaid) / 5 + Number(label === near.label) / 10;
        return { label, own, share, rank };
      })
      .sort((a, b) => b.rank - a.rank)[0]!;
  let best = rankOf((finder, name) => finder.has(name));
  // The side of a photo, or of a column, may have cut where the names begin.
  if (best.share < LEAST) best = rankOf((finder, name) => finder.find(name).students.length > 0);
  if (best.share < LEAST) return null;
  const { label, own } = best;
  return {
    list,
    label,
    own,
    all: names.length,
    subject: said.isOfSubject ? said.group?.subject : undefined,
  };
}

const ORDER: Readonly<Record<string, number>> = {
  1: 1,
  2: 2,
  3: 3,
  i: 1,
  ii: 2,
  iii: 3,
  primeir: 1,
  segund: 2,
  terceir: 3,
};
/** How a trimester is said, which other schools call by other names. */
const TERMS = [
  /\b([123]|i{1,3}|primeir|segund|terceir)[ºª°oa.]{0,2} ?(?:tri|trimestre|unidade|etapa)\b/gu,
  /\b(?:trimestre|unidade|etapa)[ :.-]{0,3}([123]|i{1,3})(?![a-z\d])/gu,
];
const termsIn = (text: string): number[] =>
  TERMS.flatMap((way) => [...plain(text).matchAll(way)].flatMap(([, said]) => ORDER[said!] ?? []));
/** They say a trimester, only one, and not this one. */
const isOfAnother = (texts: readonly string[], term: ClassTerm) => {
  const said = new Set(texts.flatMap(termsIn));
  return said.size === 1 && !said.has(term.id);
};

/** Where the columns of a list are in another one: by what is over each or, when nothing is, one after the other. */
function placesIn(into: List, from: List): number[] | null {
  const [mine, theirs] = [into, from].map(({ heads }) =>
    heads.map(([head = '']) => plain(head)),
  ) as [string[], string[]];
  const isSame = theirs.every((head, at) => !head || !mine[at] || head === mine[at]);
  if (mine.length === theirs.length && isSame) return [...theirs.keys()];
  let last = -1;
  const places = theirs.map((head) => {
    last = head ? mine.indexOf(head, last + 1) : -1;
    return last;
  });
  return places.includes(-1) ? null : places;
}
/** Two lists as the same one, when they are a page of it, or half of it, each. */
function asOne(one: List, other: List): List | null {
  const put = (into: List, from: List, places: readonly number[]): List => {
    const lines = from.lines.map(({ cells, ...line }) => ({
      ...line,
      cells: into.heads.map((_, at) => cells[places.indexOf(at)] ?? ''),
    }));
    const heads = into.heads.map((head, at) =>
      head.length ? head : (from.heads[places.indexOf(at)] ?? []),
    );
    return { ...into, title: one.title, heads, lines: [...into.lines, ...lines] };
  };
  const places = placesIn(one, other);
  if (places) return put(one, other, places);
  const back = placesIn(other, one);
  return back && put(other, one, back);
}
/** One list after the other, as one when nobody is in both. */
function joined(lists: readonly List[], finder: Finder): List[] {
  const all: { list: List; names: Set<string> }[] = [];
  const nameOfLine = ({ name }: Line) => {
    if (!name) return [];
    const { students, isSure } = finder.find(name);
    return isSure ? students[0]!.id : plain(name);
  };
  for (const list of lists) {
    const names = new Set(list.lines.flatMap(nameOfLine));
    const same = all.find(
      (one) => ![...names].some((name) => one.names.has(name)) && asOne(one.list, list),
    );
    if (!same) {
      all.push({ list, names });
      continue;
    }
    same.list = asOne(same.list, list)!;
    for (const name of names) same.names.add(name);
  }
  return all.map(({ list }) => list);
}

const setOf = (words: string) => new Set(words.split(/\s+/u));
/** What has numbers and no grade, by what is right over it, and what never has one, at any height over it. */
const ASIDE =
  setOf(`idade nasc nascimento data tel telefone celular matr matricula cod codigo inep cpf rg ordem chamada
  numero serie ano`);
const ABSENCES = setOf('falta faltas freq frequencia presenca presencas');
/** Unless it also says that they are grades: "PROVA - DATA 12/03", "2ª chamada". */
const GRADED = setOf(
  `nota notas prova provas avaliacao avaliacoes aval av simulado trabalho teste media paralela`,
);
const AGAIN = /\b(?:2|segunda)[ºª°a]? chamada\b/u;
function says(head: string, words: ReadonlySet<string>): boolean {
  const said = plain(head).match(/[a-z]+/gu) ?? [];
  return said.some((word) => words.has(word)) && !said.some((word) => GRADED.has(word));
}
/** The number in the call, or of the line. */
const COUNT = /^n[º°.]/u;
const isAside = ([own = '', ...above]: readonly string[]) =>
  (says(own, ASIDE) && !AGAIN.test(plain(own))) ||
  COUNT.test(plain(own)) ||
  [own, ...above].some((head) => says(head, ABSENCES));
type Column = { at: number; heads: readonly string[] };
/** The columns of a list with grades in them. */
function columnsOf({ heads, lines }: List): Column[] {
  return heads.flatMap((own, at) => {
    const cells = lines.map(({ cells: all }) => cellOf(all[at]!));
    const marks = cells.flatMap((cell) => (cell.is === 'mark' ? cell.value : []));
    const odd = cells.filter(({ is }) => is === 'odd').length;
    // With only "F" in it, it is a list of who came.
    const isOfGrades = marks.some((mark) => mark !== 'NF') && marks.length >= odd;
    // A cell over two columns of the sheet is seen in both.
    const isAgain =
      own.join() === heads[at - 1]?.join() &&
      lines.every(({ cells: all }) => all[at] === all[at - 1]);
    return isOfGrades && !isAside(own) && !isAgain ? [{ at, heads: own }] : [];
  });
}
/** It says only that there are grades there. */
const PLAIN_HEAD = /^(?:n|notas?|valor|pontos?|pts|resultado)?[\s:.]*$/u;
/** What each column is called: by the nearest thing over it that says something and, with two of the same name, also by
 * what comes over it. */
function labelsOf(columns: readonly Column[]): string[] {
  const names = columns.map(({ heads, at }) => {
    const own = heads.filter((head) => !PLAIN_HEAD.test(plain(head)));
    return own.length ? own : [heads[0] ?? `Coluna ${at + 1}`];
  });
  return names.map(([first, next], index) => {
    const isOnly = !names.some(([other], at) => at !== index && other === first);
    const which = next ?? `${index + 1}ª coluna`;
    return short(isOnly ? first! : `${first} (${which})`);
  });
}

/** How the assessments are shortened over a column. */
const SHORT: readonly (readonly [written: RegExp, whole: string])[] = [
  [/\b(?:prova|avaliacao|recuperacao|rec\.?) (?:da )?paralela\b/gu, 'paralela'],
  [/\b(?:av|aval|avaliacao|prova|p) ?\.? ?([12])\b/gu, 'avaliacao $1'],
  [/\b([12]) ?[ªaº°]? ?(?:av|aval|avaliacao|prova)\b/gu, 'avaliacao $1'],
  [/\bav(?:al)?\b\.?/gu, 'avaliacao'],
  [/\bsim(?:ul)?\b\.?/gu, 'simulado'],
  [/\bparal\b\.?/gu, 'paralela'],
];
/** What is with the name of an assessment and is not of it: the trimester, the day and what it is worth. */
const WITH = [
  ...TERMS,
  /\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/gu,
  /\( ?\d{1,3}(?:[.,]\d+)? ?(?:pts?|pontos?)?\.? ?\)/gu,
  /\b(?:vale|valor|peso):? ?\d{1,3}\b/gu,
  /[.,]?\b\d{1,3}[.,]\d+/gu,
];
const FILLER = /\b(?:n|notas?|d[aeo]s?|em|data|resultado|valor|vale|peso|pts?|pontos?)\b/gu;
/** Some words without the class, the subject and what goes with any assessment, each of them said in full. */
const bareOf = (text: string, target: SchoolClass) =>
  [...WITH.map((way) => [way, ' '] as const), ...SHORT].reduce(
    (said, [written, whole]) => said.replace(written, whole),
    plain(classIn(calm(text), target).rest),
  );
const wordsOf = (some: string) => some.replace(FILLER, ' ').match(/[a-z\d]+/gu) ?? [];
/** The assessment a head says, and nothing else: "Prova", "AV1 (10,0)", and not "REC. da prova". */
function calledIn(head: string, target: SchoolClass, term: ClassTerm): Part | undefined {
  const text = bareOf(head, target);
  const named = partIn(text, term);
  if (named) return wordsOf(named.rest).length ? undefined : named.part;
  // A piece of its name, when it is of one alone.
  const words = wordsOf(text);
  const isIn = ({ name }: Part) =>
    words.every(
      (word) =>
        word.length > 2 &&
        (plain(name).match(/[a-z\d]+/gu) ?? []).some((own) => own.startsWith(word)),
    );
  const found = partsOf(term).filter(isIn);
  return words.length && found.length === 1 ? found[0] : undefined;
}
const partsOf = ({ parts, parallel }: ClassTerm) => (parallel ? [...parts, parallel] : parts);
/** What is no assessment of the trimester by itself, and says that these are not the grades of just any. */
const OTHER =
  /\b(?:recuperacao|rec|chamada|trabalho|atividade|teste|seminario|projeto|pesquisa|final)\b/u;
/** The assessments that a title names. "Avaliação", alone, is any of them. */
function namedIn(title: string, target: SchoolClass, term: ClassTerm): Part[] | null {
  const found = new Set<Part>();
  let left = bareOf(title, target).replace(/\bavaliac(?:ao|oes)\b(?! [12])/gu, ' ');
  for (let named = partIn(left, term); named; named = partIn(left, term)) {
    found.add(named.part);
    left = named.rest;
  }
  return !found.size && OTHER.test(left) ? null : [...found];
}

type OfLine = Found & { line: Line };
/** The lines of a list with whom each is of. The number in the call says which of two it is only when it is right in every
 * other line, one of them after it, with nobody else in between: from somebody who left to somebody who came, everybody
 * may have the number of another. */
function peopleIn(lines: readonly Line[], finder: Finder): OfLine[] {
  const found = lines.map((line): OfLine => ({ line, ...finder.find(line.name) }));
  const counted = found.flatMap(({ line, students: [one], isSure }, index) =>
    isSure && line.number !== null ? { index, isRight: line.number === one!.number } : [],
  );
  const isInStep = counted.length > 2 && counted.every(({ isRight }) => isRight);
  const isCounted = (index: number) => {
    const at = counted.findIndex((one) => one.index > index);
    if (!isInStep || at < 0) return false;
    const between = found.slice(counted[at - 1]?.index ?? 0, counted[at]!.index);
    return between.every(({ students }) => students.length > 0);
  };
  const taken = new Set(found.flatMap(({ students, isSure }) => (isSure ? students : [])));
  return found.map((one, index) => {
    const { line, students, isSure, isFirst } = one;
    if (isSure) return one;
    const called = students.filter(({ number }) => number === line.number);
    if (called.length === 1 && isCounted(index)) return { line, students: called, isSure: true };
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
  const places = new Map(
    people.flatMap(({ line: { place }, students: [one], isSure }) =>
      isSure && place ? [[one!.id, place] as const] : [],
    ),
  );
  const doubts: Doubt[] = [];
  const lost: string[] = [];
  for (const { line, students, cell } of people.filter((one) => !one.isSure)) {
    // Whoever has a line of their own is not whoever this one is of.
    const may = students.length ? students : finder.like(line.name);
    const left = may.filter((student) => !own.has(student));
    const name = line.name ? personName(line.name) : `Linha sem nome (${told(cell)})`;
    if (cell.is === 'mark' && left.length)
      doubts.push({ name, students: left, value: cell.value, place: line.place });
    else if (cell.is !== 'blank') lost.push(name);
  }
  return { ...settled(own), doubts, lost, places };
}

const LONG = 28;
const short = (text: string) =>
  text.length > LONG ? `${text.slice(0, LONG - 1).trimEnd()}…` : text;
const isPaper = (one: object): one is Paper => 'is' in one;

/** How many names of a paper are of a class, and how many there are in its lists. */
function manyOf(found: readonly OfClass[], label: string) {
  const lists = found.filter((one) => one.label === label);
  const sum = (of: 'own' | 'all') => lists.reduce((before, one) => before + one[of], 0);
  const [own, all] = [sum('own'), sum('all')];
  return { own, all, isEnough: own / all >= ENOUGH };
}
/** Which of the teacher's classes it is of, or what to ask for it. */
function classOfPaper(
  found: readonly OfClass[],
  { group, inSight }: Known,
  choice: string | undefined,
): SchoolClass | Ask {
  const chosen = SCHOOL.classes.find(({ id }) => id === choice);
  if (chosen) return chosen;
  const isOf = ({ label, subject }: SchoolClass) =>
    found.some((one) => one.label === label && (one.subject ?? subject) === subject);
  const isHere = inSight && isOf(group);
  const options = isHere ? [group] : SCHOOL.classes.filter(isOf);
  const cards = options.map((one) => ({ label: nameOf(one), choice: { group: one.id } }));
  const [only, ...others] = options;
  if (new Set(options.map(({ label }) => label)).size > 1)
    return ask('De qual turma é para lançar?', cards);
  const { label, subject } = only!;
  if (inSight && !isHere) {
    const isOfSubject = label === group.label;
    const [theirs, ours] = isOfSubject
      ? [`de ${subjectName(subject)}`, `de ${subjectName(group.subject)}`]
      : [`do ${label}`, `do ${group.label}`];
    return ask(`Essa lista é ${theirs}, e não ${ours}. Lançar lá?`, cards);
  }
  if (others.length) return ask(`De qual matéria do ${label} são as notas?`, cards);
  const { own, all, isEnough } = manyOf(found, label);
  return isEnough
    ? only!
    : ask(`Só ${own} dos ${all} nomes dessa lista são do ${label}. É essa turma mesmo?`, cards);
}

type Read = { list: List; columns: Column[] };
/** The list to be read, with the columns of its grades, or what to ask for it. */
function listOfPaper(
  lists: readonly List[],
  term: ClassTerm,
  label: string,
  { isHere = false, list: choice }: Choices,
): Read | Paper {
  if (lists.some(({ isOfTwo }) => isOfTwo)) return refused(TWO_NAMES);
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

/** The assessment of a column: what is over it or over the list says it or, when neither does, it is the one the page
 * is at. */
function partOfPaper(
  { heads: [head = '', ...above] }: Column,
  title: string,
  target: SchoolClass,
  known: Known,
  choice: string | undefined,
): Part | Paper {
  const term = known.termOf(target.id);
  const all = partsOf(term);
  if (!all.length) return refused(`O ${term.name} do ${target.label} ainda não tem avaliação.`);
  const chosen = all.find(({ id }) => id === choice);
  if (chosen) return chosen;
  const which = (line: string) =>
    ask(
      line,
      all.map(({ id, name }) => ({ label: name, choice: { part: id } })),
    );
  if (wordsOf(bareOf(head, target)).length)
    return (
      calledIn(head, target, term) ?? which(`De qual avaliação são as notas de “${short(head)}”?`)
    );
  const over = above.map((one) => calledIn(one, target, term)).find((part) => part !== undefined);
  if (over) return over;
  const named = namedIn([...above, title].join(' '), target, term);
  const [only, ...others] = named ?? [];
  const usual = named?.length ? only : named && known.partOf(target);
  return (!others.length && usual) || which('De qual avaliação são essas notas?');
}

/** Lines without a name and with a grade, up to which only they are not read. */
const NAMELESS = 2;
/** Reads the grades of a paper, with what was already answered about it. */
export function readPaper(grids: readonly Grid[], known: Known, choices: Choices = {}): Paper {
  const classes = classesOf(known);
  const everyone = finderOf(SCHOOL.classes.flatMap(({ id }) => known.grades[id]!));
  const found = grids
    .flatMap((grid) => listsIn(grid, everyone))
    .flatMap((list) => ofClass(list, classes, known.group) ?? []);
  if (!found.length) return refused(NO_LIST, true);
  const target = classOfPaper(found, known, choices.group);
  if (isPaper(target))
    return { ...target, isForeign: !found.some(({ label }) => manyOf(found, label).isEnough) };
  const finder = classes.get(target.label)!;
  const own = found.flatMap(({ list, label }) => (label === target.label ? [list] : []));
  const read = listOfPaper(joined(own, finder), known.termOf(target.id), target.label, choices);
  if (isPaper(read)) return read;
  const { list, columns } = read;
  const column = columns.length > 1 ? columns.find(({ at }) => at === choices.column) : columns[0];
  if (!column) {
    const labels = labelsOf(columns);
    return ask(
      'Qual coluna eu lanço?',
      columns.map(({ at }, index) => ({ label: labels[index]!, choice: { column: at } })),
    );
  }
  const part = partOfPaper(column, list.title, target, known, choices.part);
  if (isPaper(part)) return part;
  const nameless = list.lines.filter(({ name, cells }) => !name && cells[column.at]);
  if (nameless.length > NAMELESS) return refused(APART);
  const grades = gradesOf(list, column.at, finder);
  const isNone = !(grades.marks.length + grades.doubts.length + grades.unsure.length);
  if (isNone) return refused(`Nenhuma nota dessa coluna é de um aluno do ${target.label}.`);
  const fits = (mark: Mark) => typeof mark !== 'number' || mark <= (part.max ?? mark);
  const unsure = grades.unsure.map((one) => ({ ...one, marks: one.marks.filter(fits) }));
  return { is: 'grades', target, part, ...grades, unsure };
}
