import type { ActionV1, AssistantActionV1 } from '../../../shared/teachers/assistant-v1';
import type { SchoolClass } from '../school';
import {
  askWho,
  classesTold,
  groupCalled,
  groupsCalled,
  lessonsTold,
  peopleOf,
  studentsTold,
  studentTold,
  Unanswered,
  type Known,
  type Told,
} from './answers';
import { nameOf } from './measures';
import { classIn, NOTHING, partCalled, restOf, type Reading } from './understand';

/** The grades of a request, in the class that was said or, without it, the one of whoever they are of. */
function gradesRead(action: ActionV1<'grade'>, known: Known, named: SchoolClass | null): Told {
  const { class: name, part: called, when, marks, rest, all, except, doubt } = action;
  if (doubt) return { line: '', unread: doubt.trim() };
  const said = name ? groupCalled(name, known) : named;
  const near = said ? { ...known, group: said } : known;
  const people = peopleOf(
    marks.map(({ who }) => who),
    near,
  ).map(({ name: who, found }) => ({
    name: who,
    found: said ? found.filter(({ group }) => group === said) : found,
  }));
  if (people.some(({ found }) => !found.length))
    throw new Unanswered(`Esse aluno não é do ${nameOf(said!)}, então não lancei nada.`);
  // Of two with the same name in a class the teacher touches one, there; of two classes, a card says which.
  const apart = people.find(({ found }) => new Set(found.map(({ group }) => group)).size > 1);
  if (apart) return askWho(apart, action);
  const groups = new Set(people.map(({ found }) => found[0]!.group));
  if (groups.size > 1)
    throw new Unanswered('São alunos de turmas diferentes. Diga as notas de uma turma por vez.');
  const target = said ?? [...groups][0] ?? known.group;
  // Of a class with two subjects of theirs, and none said nor in sight, the teacher says which.
  const isOne = named || (name ? classIn(name, known.group).isOfSubject : !people.length);
  const both = isOne ? [target] : groupsCalled(target.label, known);
  if (both.length > 1)
    return {
      line: 'De qual matéria?',
      cards: both.map((one) => ({ label: nameOf(one), action: { ...action, class: nameOf(one) } })),
    };
  const term = known.termOf(target.id);
  if (Number(when) && when !== String(term.id))
    return {
      line: `As notas vão no trimestre que está na tela, o ${term.id}º. Abra o ${when}º e repita.`,
      cards: [
        {
          label: `Abrir o ${when}º trimestre`,
          action: { do: 'open', page: '', class: '', term: Number(when), lens: '' },
        },
      ],
    };
  const part = called ? partCalled(called, term) : known.partOf(target);
  if (called && !part)
    throw new Unanswered(`Não achei “${called}” no ${term.name} do ${nameOf(target)}.`);
  const numbersOf = ({ found }: (typeof people)[number]) =>
    found.map(({ student }) => student.number);
  const each = people.map((one, at) => {
    const { value } = marks[at]!;
    return { numbers: numbersOf(one), value: value === 'apagar' ? null : value };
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
  };
}
function openRead({ page, class: name, term, lens }: ActionV1<'open'>, known: Known): Told {
  const target = name ? groupCalled(name, known) : undefined;
  const isOpened = target !== undefined || term > 0;
  return {
    line: '',
    target,
    page: page || null,
    lens: lens || null,
    open: isOpened ? { class: target?.id ?? null, student: null, term: term || null } : null,
  };
}
const bookRead = ({ wish, day, class: name, gives }: ActionV1<'book'>, known: Known): Told => ({
  line: '',
  booking: {
    wish: wish.trim() || 'projetor',
    weekday: day || null,
    class: name ? groupCalled(name, known).id : null,
    gives,
  },
});
function toldOf(action: AssistantActionV1, known: Known, named: SchoolClass | null): Told {
  switch (action.do) {
    case 'students':
      return studentsTold(action, known);
    case 'student':
      return studentTold(action, named ? { ...known, group: named, inSight: true } : known);
    case 'classes':
      return classesTold(action, known);
    case 'lessons':
      return lessonsTold(action, known);
    case 'grade':
      return gradesRead(action, known, named);
    case 'open':
      return openRead(action, known);
    case 'book':
      return bookRead(action, known);
    case 'ask':
      return { line: action.line, cards: action.choices.map((label) => ({ label, action: null })) };
    case 'say':
      return { line: action.line };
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
