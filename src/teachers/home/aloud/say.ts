import {
  ALOUD_CLASS_V1,
  ALOUD_DAYS_V1,
  ALOUD_MOST_V1,
  type AloudV1,
} from '../../../../shared/teachers/aloud-v1';
import { dateOf, isoOf, SCHOOL } from '../../school';
import type { Mood } from '../robot/moods';
import { daysOffIn, isReady, weekendsIn, type Draft } from '../new-work/draft';

/*
 * What is said out loud of what came of a request: how many they are, or that it is on the page. Who they are and what
 * they have is only read there: there are students in the room.
 */
/** What there is on the page after a request. */
export type OnPage = {
  answer: Readonly<{
    kind: 'rest' | 'reading' | 'saved' | 'said' | 'failed';
    line: string;
    mood?: Mood;
    tip?: boolean;
    cards?: readonly Readonly<{ label: string }>[];
    /** The lesson it is about. */
    lesson?: { day: string; id?: string };
    /** Claude understood that it is to speak, or to be quiet. */
    aloud?: boolean;
  }>;
  /** How many students answer it, how many grades wait for the teacher, and how many of them change another. */
  found: number;
  marks: number;
  changed: number;
  /** One that was saved goes from who it was not to whom it is of. */
  isMoved?: boolean;
  /** The new activity that waits. */
  draft: Draft | null;
};
/** "Sétimo bê, amanhã, às nove e quinze"; null when it is of no lesson that can be said. */
function lessonOf({ day, id }: { day: string; id?: string }): AloudV1 | null {
  const lesson = SCHOOL.lessons.find((one) => one.id === id);
  if (!lesson || !ALOUD_CLASS_V1.test(lesson.group.label)) return null;
  const { date } = SCHOOL.today;
  const tomorrow = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  const near = [isoOf(date), isoOf(tomorrow)].indexOf(day);
  // After today and tomorrow they go from Monday on.
  const at = near < 0 ? 2 + ((dateOf(day).getDay() + 6) % 7) : near;
  return {
    say: 'lesson',
    class: lesson.group.label,
    day: ALOUD_DAYS_V1[at]!,
    at: lesson.start,
  };
}
const counted = (say: 'students' | 'grades', many: number): AloudV1 => ({
  say,
  many: Math.min(many, ALOUD_MOST_V1),
});
function ofDraft(draft: Draft): AloudV1 | null {
  // The teacher is writing in it.
  if (draft.isTyped) return null;
  if (!isReady(draft)) return { say: 'lacks' };
  if (weekendsIn(draft).length) return { say: 'weekend' };
  return { say: daysOffIn(draft).length ? 'off' : 'card' };
}
const LINES: Readonly<Record<string, AloudV1>> = {
  'Pronto.': { say: 'done' },
  'De nada!': { say: 'welcome' },
};
function ofAnswer({ answer, found }: OnPage): AloudV1 {
  const { line, mood, cards, lesson } = answer;
  const own = (lesson && lessonOf(lesson)) ?? LINES[line];
  if (own) return own;
  if (cards?.some(({ label }) => /^sim\b/iu.test(label))) return { say: 'confirm' };
  if (cards?.length) return { say: 'choose' };
  if (line.startsWith('Ninguém')) return { say: 'none' };
  if (mood === 'project') return { say: 'booked' };
  if (mood === 'back' && /^Desf(?:iz|eito)\b/u.test(line)) return { say: 'undone' };
  return found > 1 ? counted('students', found) : { say: 'shown' };
}
/** The phrase for it, or nothing to say. */
export function phraseOf(page: OnPage): AloudV1 | null {
  const { answer, marks, changed, isMoved, draft } = page;
  // What the robot tells by itself is for the eyes.
  if (answer.tip || answer.kind === 'reading') return null;
  if (/^Não (?:entendi|ouvi)/u.test(answer.line)) return { say: 'unknown' };
  // Understood, and with no answer: why is on the page.
  if (answer.kind === 'failed') return { say: 'shown' };
  if (answer.kind === 'saved') return { say: 'saved' };
  if (answer.kind === 'said') return ofAnswer(page);
  if (draft) return ofDraft(draft);
  if (marks && (isMoved || (marks === 1 && changed === 1))) return { say: 'change' };
  return marks ? counted('grades', marks) : null;
}
