import {
  ALOUD_CLASS_V1,
  ALOUD_FEW_V1,
  ALOUD_MOST_V1,
  type AloudGradeV1,
  type AloudLineV1,
  type AloudPeriodV1,
  type AloudV1,
} from '../../../../shared/teachers/aloud-v1';
import { REFS_V1 } from '../../../../shared/teachers/names-v1';
import { firstWord, SCHOOL, type Student } from '../../school';
import { orderIn } from '../live/orders';
import type { Mood } from '../robot/moods';
import { daysOffIn, isReady, weekendsIn, type Draft } from '../new-work/draft';
import { aloudOrderIn } from './orders';
import { counted, dayOf } from './told';

/*
 * What is said out loud of what came of a request: the answer itself, when the page counted it (`told.ts`), what is asked
 * or, with neither, that it is on the page. Whatever somebody wrote, Claude too, is only read there.
 */
/** What there is on the page after a request. */
export type OnPage = {
  answer: Readonly<{
    kind: 'rest' | 'reading' | 'saved' | 'said' | 'failed';
    line: string;
    mood?: Mood;
    tip?: boolean;
    cards?: readonly Readonly<{ label: string; who?: string }>[];
    /** The answer, in the words of the robot. */
    says?: AloudV1;
    /** The lesson it is about. */
    lesson?: { day: string; id?: string };
    /** Claude understood that it is to speak, or to be quiet. */
    aloud?: boolean;
  }>;
  /** How many students answer it, and how many grades wait for the teacher. */
  found: number;
  marks: number;
  /** The only one that waits: whose it is, what it is now and what it will be. */
  mark?: { student: string; from: AloudGradeV1; to: AloudGradeV1 } | null;
  /** Who a name that was said may be of, while that is asked. */
  doubt?: readonly Student[];
  /** One that was saved goes from who it was not to whom it is of. */
  isMoved?: boolean;
  /** The new activity that waits. */
  draft: Draft | null;
};
/** "Sétimo bê, amanhã, às nove e quinze"; null when it is of no lesson that can be said. */
function lessonOf({ day, id }: { day: string; id?: string }): AloudV1 | null {
  const lesson = SCHOOL.lessons.find((one) => one.id === id);
  if (!lesson || !ALOUD_CLASS_V1.test(lesson.group.label)) return null;
  return { say: 'lesson', class: lesson.group.label, day: dayOf(day), at: lesson.start };
}
function ofDraft(draft: Draft): AloudV1 | null {
  // The teacher is writing in it.
  if (draft.isTyped) return null;
  if (!isReady(draft)) return { say: 'lacks' };
  if (weekendsIn(draft).length) return { say: 'weekend' };
  return { say: daysOffIn(draft).length ? 'off' : 'card' };
}
const PERIODS: Readonly<Record<string, AloudPeriodV1>> = {
  '1º trimestre': 'term1',
  '2º trimestre': 'term2',
  '3º trimestre': 'term3',
  'Ano todo': 'year',
};
/** Who is meant, of the ones who are called so: each first name once. */
function whoOf(students: readonly Student[]): AloudV1 {
  const each = new Map(students.map(({ id, name }) => [firstWord(name), id]));
  return each.size && each.size <= ALOUD_FEW_V1
    ? { say: 'who', who: [...each.values()] }
    : { say: 'whom' };
}
/** What is asked with these to choose from. */
function askedOf(cards: NonNullable<OnPage['answer']['cards']>): AloudV1 {
  const sure = cards.find(({ label }) => /^sim\b/iu.test(label));
  if (sure) return { say: /^sim, reservar$/iu.test(sure.label) ? 'free' : 'confirm' };
  const people = cards.flatMap(({ who = '' }) =>
    [...who.matchAll(REFS_V1)].flatMap(([, label, number]) => {
      const group = SCHOOL.classes.find((one) => one.label === label);
      const student = group?.students.find((one) => one.number === Number(number));
      return student ? [{ student, label: group!.label }] : [];
    }),
  );
  const names = new Set(people.map(({ student }) => firstWord(student.name)));
  const classes = new Set(people.map(({ label }) => label));
  // Of one name, one in each class, the class says which.
  const isOfClass = names.size === 1 && classes.size > 1 && classes.size === people.length;
  if (people.length && !isOfClass) return whoOf(people.map(({ student }) => student));
  const among = isOfClass
    ? [...classes]
    : cards
        .filter(({ label }) => label !== 'Outra coisa')
        .map(({ label }) => (ALOUD_CLASS_V1.test(label) ? label : PERIODS[label]));
  const isSaid = among.length > 1 && among.length <= ALOUD_FEW_V1;
  return isSaid && among.every((one) => one !== undefined)
    ? { say: 'which', among }
    : { say: 'choose' };
}
/** What the robot says in so many words: each by how its line begins. */
const LINES: readonly (readonly [RegExp, AloudLineV1])[] = [
  [/^Pronto\b/u, 'done'],
  [/^De nada!$/u, 'welcome'],
  [/^Ninguém\b/u, 'none'],
  [/^(?:\d+ notas? descartadas?|Ficou como estava)\.$/u, 'dropped'],
];
function ofAnswer({ answer, found }: OnPage): AloudV1 {
  const { line, mood, cards, lesson, says } = answer;
  const own = says ?? (lesson && lessonOf(lesson));
  if (own && !isHushing(own)) return own;
  if (cards?.length && (mood === 'ask' || line.endsWith('?'))) return askedOf(cards);
  const known = LINES.find(([begins]) => begins.test(line));
  if (known) return { say: known[1] };
  if (mood === 'project') return { say: 'booked' };
  if (mood === 'back' && /^Desf(?:iz|eito)\b/u.test(line)) return { say: 'undone' };
  return found > 1 ? counted('students', found) : { say: 'shown' };
}
/** Whether a piece of what Claude wrote is an order that the robot obeys while it speaks: it would hush itself. */
function isHushing(phrase: AloudV1): boolean {
  if (phrase.say !== 'own') return false;
  const words = phrase.text.split(/\s+/u);
  const pieces = words.flatMap((_, from) =>
    words.slice(from).map((__, more) => words.slice(from, from + more + 1).join(' ')),
  );
  return pieces.some((one) => aloudOrderIn(one, 'speaking', true) || orderIn(one) === 'end');
}
/** How many were saved, when it says so. */
function savedOf(line: string): AloudV1 {
  const many = Number(/^(\d+) notas? lançadas?$/u.exec(line)?.[1]);
  return many ? { say: 'saved-grades', many: Math.min(many, ALOUD_MOST_V1) } : { say: 'saved' };
}
/** The phrase for it, or nothing to say. */
export function phraseOf(page: OnPage): AloudV1 | null {
  const { answer, marks, mark, isMoved, doubt, draft } = page;
  if (answer.line.startsWith('Oi, ')) return { say: 'hello' };
  // What the robot tells by itself is for the eyes.
  if (answer.tip || answer.kind === 'reading') return null;
  if (/^Não (?:entendi|ouvi)/u.test(answer.line)) return { say: 'unknown' };
  // Understood, and with no answer: why is on the page.
  if (answer.kind === 'failed') return { say: 'failed' };
  if (answer.kind === 'saved') return savedOf(answer.line);
  if (answer.kind === 'said') return ofAnswer(page);
  if (draft) return ofDraft(draft);
  if (doubt?.length) return whoOf(doubt);
  if (marks && isMoved) return { say: 'change' };
  if (mark) return { say: 'mark', who: [mark.student], from: mark.from, to: mark.to };
  // The answer is a page of its own, and the robot only says it.
  if (marks) return counted('grades', marks);
  return answer.says && isHushing(answer.says) ? { say: 'shown' } : (answer.says ?? null);
}
