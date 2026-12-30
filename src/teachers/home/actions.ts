import type { ActionV1, AssistantActionV1 } from '../../../shared/teachers/assistant-v1';
import type { SchoolClass } from '../school';
import {
  askWho,
  classesTold,
  groupCalled,
  lessonsTold,
  peopleOf,
  studentsTold,
  studentTold,
  Unanswered,
  type Known,
  type Told,
} from './answers';
import { nameOf } from './measures';
import { NOTHING, partCalled, restOf, type Reading } from './understand';

/** The grades of a request, in the class of whoever they are of: `about` is the one of the request. */
function gradesRead(action: ActionV1<'grade'>, known: Known, about: SchoolClass): Told {
  const { class: name, part: called, when, marks, rest, doubt } = action;
  if (doubt) return { line: '', unread: doubt.trim() };
  const people = peopleOf(
    marks.map(({ who }) => who),
    known,
  );
  // Of two with the same name in a class the teacher touches one, there; of two classes, a card says which.
  const apart = people.find(({ found }) => new Set(found.map(({ group }) => group)).size > 1);
  if (apart) return askWho(apart, action);
  const groups = new Set(people.map(({ found }) => found[0]!.group));
  if (groups.size > 1)
    throw new Unanswered('São alunos de turmas diferentes. Diga as notas de uma turma por vez.');
  const target = [...groups][0] ?? (name ? groupCalled(name, known) : about);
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
  const each = people.map(({ found }, at) => ({
    numbers: found.map(({ student }) => student.number),
    value: marks[at]!.value,
  }));
  const valueIn = (value: (typeof each)[number]['value']) => (value === 'apagar' ? null : value);
  const given = {
    marks: each
      .filter(({ numbers }) => numbers.length === 1)
      .map(({ numbers, value }) => ({ number: numbers[0]!, value: valueIn(value) })),
    doubts: each
      .filter(({ numbers }) => numbers.length > 1)
      .map(({ numbers, value }) => ({ numbers, value: valueIn(value) })),
  };
  const others = rest === null ? [] : restOf(given, 'resto', known.grades[target.id]!, part);
  return {
    line: '',
    target,
    part,
    marks: [...given.marks, ...others.map(({ number }) => ({ number, value: rest }))],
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
function toldOf(action: AssistantActionV1, known: Known, about: SchoolClass): Told {
  switch (action.do) {
    case 'students':
      return studentsTold(action, known);
    case 'student':
      return studentTold(action, known);
    case 'classes':
      return classesTold(action, known);
    case 'lessons':
      return lessonsTold(action, known);
    case 'grade':
      return gradesRead(action, known, about);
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

/** What is to be done with an action, and what the robot says of it; or why nothing can be. `about` is the
 * class the request names or, without it, the one the pages are on. */
export function readAction(
  action: AssistantActionV1,
  known: Known,
  about = known.group,
): Reading | string {
  try {
    return { ...NOTHING, ...toldOf(action, known, about) };
  } catch (cause) {
    if (cause instanceof Unanswered) return cause.message;
    throw cause;
  }
}
