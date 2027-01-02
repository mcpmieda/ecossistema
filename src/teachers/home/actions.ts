import type { ActionV1, AssistantActionV1 } from '../../../shared/teachers/assistant-v1';
import { isMissing, type Part, type SchoolClass, type Student } from '../school';
import {
  askWho,
  classesTold,
  groupCalled,
  groupsCalled,
  lessonsTold,
  roomsTold,
  peopleOf,
  studentsTold,
  studentTold,
  Unanswered,
  type Known,
  type Told,
} from './answers';
import { toldSaid } from './aloud/told';
import { nameOf } from './measures';
import { seatsTold } from './seats/plan';
import { askedOfOne, isOfMany, partsCalled, planOf } from './many/plan';
import { classIn, isOfStranger, partCalled } from './named';
import { NOTHING, type Reading } from './reading';

type Graded = { target: SchoolClass; people: ReturnType<typeof peopleOf>; doubt?: Told };
/** Whoever each grade is of, all in one class: the one that was said or, without it, theirs. What only the
 * teacher knows is asked (`doubt`). */
function gradedIn(action: ActionV1<'grade'>, known: Known, named: SchoolClass | null): Graded {
  const { class: name, marks } = action;
  const said = name ? groupCalled(name, known) : named;
  const people = peopleOf(
    marks.map(({ who }) => who),
    said ? { ...known, group: said } : known,
  ).map((one) => ({ ...one, found: one.found.filter(({ group }) => !said || group === said) }));
  if (people.some(({ found }) => !found.length))
    throw new Unanswered(`Esse aluno não é do ${nameOf(said!)}, então não lancei nada.`);
  const target = said ?? people[0]?.found[0]!.group ?? known.group;
  // Of two with the same name in a class the teacher touches one, there; of two classes, a card says which.
  const apart = people.find(({ found }) => new Set(found.map(({ group }) => group)).size > 1);
  if (apart) return { target, people, doubt: askWho(apart, action) };
  if (people.some(({ found }) => found[0]!.group !== target))
    throw new Unanswered('São alunos de turmas diferentes. Diga as notas de uma turma por vez.');
  // Of a class with two subjects of theirs, and none said nor in sight, the teacher says which.
  const isOne = named || (name ? classIn(name, known.group).isOfSubject : !people.length);
  const both = isOne ? [target] : groupsCalled(target.label, known);
  if (both.length === 1) return { target, people };
  const cards = both.map((one) => ({
    label: nameOf(one),
    action: { ...action, class: nameOf(one) },
  }));
  return { target, people, doubt: { line: 'De qual matéria?', cards, isOfOne: true } };
}
/** One grade for everybody, when it is of several classes, or when what it is for may be one of two; null when it is of one
 * class and nothing is to be asked. */
function gradeOfAll(
  action: ActionV1<'grade'>,
  known: Known,
  named: SchoolClass | null,
): Told | null {
  const { part, when, marks, rest, class: label, classes = [] } = action;
  const isNow = !Number(when) || when === String(known.termOf(known.group.id).id);
  if (rest === null || marks.length || !isNow) return null;
  // Everybody, in a class that nobody said nor sees, is nobody yet.
  if (!part && !known.inSight && !named && !label && !classes.length)
    throw new Unanswered('Diga a atividade e a turma: “3 para todo mundo em Jogos, no 6A”.');
  if (!part) return null;
  const isOfNamed = named !== null && !label && !classes.length;
  const all = isOfNamed ? { ...action, class: nameOf(named) } : action;
  const plan = isOfMany(all, known) ? planOf(all, known) : askedOfOne(all, known);
  if (!plan) return null;
  return 'rows' in plan ? { line: plan.line, many: plan } : plan;
}
type Given = Pick<Reading, 'marks' | 'doubts'>;
/** Who "o resto" is: nobody already named and, unless the whole class has one or all are said, nobody
 * who already has a grade. */
function restOf(
  { marks, doubts }: Given,
  rest: string,
  students: readonly Student[],
  part: Part | undefined,
): readonly Student[] {
  const named = new Set([
    ...marks.map(({ number }) => number),
    ...doubts.flatMap(({ numbers }) => numbers),
  ]);
  const others = students.filter(({ number }) => !named.has(number));
  const waiting = part ? others.filter((one) => isMissing(one, part)) : [];
  return waiting.length && rest !== 'todos' ? waiting : others;
}
/** The grades of a request, each in its place of the trimester in sight. */
function gradesRead(action: ActionV1<'grade'>, known: Known, named: SchoolClass | null): Told {
  const { part: called, when, marks, rest, all, except, doubt } = action;
  if (doubt) return { line: '', unread: doubt.trim() };
  const ofAll = gradeOfAll(action, known, named);
  if (ofAll) return ofAll;
  const { target, people, doubt: asked } = gradedIn(action, known, named);
  if (asked) return asked;
  const term = known.termOf(target.id);
  if (Number(when) && when !== String(term.id))
    throw new Unanswered(
      `As notas vão no trimestre que está na tela, o ${term.id}º, e estas são do ${when}º. Nada foi lançado.`,
    );
  const [exact] = action.exact ? partsCalled(called, term, true) : [];
  const part = exact ?? (called ? partCalled(called, term) : known.partOf(target));
  if (called && !part)
    throw new Unanswered(`Não achei “${called}” no ${term.name} do ${nameOf(target)}.`);
  const numbersOf = ({ found }: (typeof people)[number]) =>
    found.map(({ student }) => student.number);
  const outs = people.filter((_, at) => marks[at]!.value === 'tirar').map(numbersOf);
  const each = people.flatMap((one, at) => {
    const { value } = marks[at]!;
    if (value === 'tirar') return [];
    return [{ numbers: numbersOf(one), value: value === 'apagar' ? null : value }];
  });
  const given = {
    marks: each
      .filter(({ numbers }) => numbers.length === 1)
      .map(({ numbers, value }) => ({ number: numbers[0]!, value })),
    doubts: each.filter(({ numbers }) => numbers.length > 1),
  };
  const out = peopleOf(except, { ...known, group: target }).map(numbersOf);
  if (out.some(({ length }) => length > 1))
    throw new Unanswered('Diga o nome inteiro, ou o número, de quem fica de fora.');
  const whom = all ? 'todos' : 'resto';
  const others = rest === null ? [] : restOf(given, whom, known.grades[target.id]!, part);
  return {
    line: '',
    target,
    part,
    marks: [
      ...given.marks,
      ...others
        .filter(({ number }) => !out.flat().includes(number))
        .map(({ number }) => ({ number, value: rest })),
    ],
    doubts: given.doubts,
    outs,
  };
}
const A_DAY = /^\d{4}-\d\d-\d\d$/u;
function openRead({ page, class: name, term, lens, day }: ActionV1<'open'>, known: Known): Told {
  const target = name ? groupCalled(name, known) : undefined;
  const isOpened = target !== undefined || term > 0;
  const lessons = A_DAY.test(day) ? { day } : undefined;
  return {
    line: '',
    target,
    page: page || (lessons ? 'semana' : null),
    lessons,
    lens: lens || null,
    open: isOpened ? { class: target?.id ?? null, student: null, term: term || null } : null,
  };
}
const bookRead = (
  { wish, day, date, class: name, gives }: ActionV1<'book'>,
  known: Known,
): Told => ({
  line: '',
  booking: {
    wish: wish.trim() || 'projetor',
    weekday: date ? null : day || null,
    ...(date && { date }),
    class: name ? groupCalled(name, known).id : null,
    gives,
  },
});
/** The class that was said, as if it were the one in sight: in the sheet it is only when it is that one. */
const seenIn = (group: SchoolClass, known: Known): Known => ({
  ...known,
  group,
  inSight: true,
  inSheet: known.inSheet && group.label === known.group.label,
});
function toldOf(action: AssistantActionV1, known: Known, named: SchoolClass | null): Told {
  switch (action.do) {
    case 'students':
      return studentsTold(action, known);
    case 'student':
      return studentTold(action, named ? seenIn(named, known) : known);
    case 'classes':
      return classesTold(action, known);
    case 'lessons':
      return lessonsTold(action, known);
    case 'rooms':
      return roomsTold(action, known);
    case 'grade':
      return gradesRead(action, known, named);
    case 'open':
      return openRead(action, known);
    case 'activity':
      return { line: '', work: action };
    // What is done to the page itself, what is written in it and what waits there (`obeyed`, in `assistant.tsx`).
    case 'move':
    case 'show':
    case 'press':
    case 'lesson':
    case 'sheet':
    case 'choose':
    case 'files':
    case 'save':
    case 'drop':
    case 'undo':
    case 'touch':
    case 'look':
    case 'note':
      return { line: '' };
    case 'aloud':
      return { line: '', aloud: action.on };
    case 'seat':
      return seatsTold(action, named ? { ...known, group: named, inSight: true } : known);
    case 'book':
      return bookRead(action, known);
    case 'ask':
      // A class that is not of this teacher is nothing to choose.
      return {
        line: action.line,
        cards: action.choices
          .filter((label) => !isOfStranger(label, known.group))
          .map((label) => ({ label, action: null })),
      };
    case 'say':
      return { line: action.line, says: toldSaid(action.line) };
    case 'study':
      throw new Unanswered('Não consegui ler essas notas agora. Tente de novo.');
  }
}

/** What is to be done with an action, and what the robot says of it; or why nothing can be. `named` is the
 * class the request says. */
export function readAction(
  action: AssistantActionV1,
  known: Known,
  named: SchoolClass | null = null,
): Reading | string {
  try {
    return { ...NOTHING, ...toldOf(action, known, named) };
  } catch (cause) {
    if (cause instanceof Unanswered) return cause.message;
    throw cause;
  }
}
