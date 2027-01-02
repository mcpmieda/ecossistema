import type { AsksLeftV1, AssistantEarsV1, AssistantWayV1 } from './assistant-v1';
import type { YearPointsV1 } from '../gradebook-contracts/settings/year-points-v1';
import type { SchoolBellsDaysV1 } from '../student-portal-contracts/school-bells-v1';
import type { SchoolDayOffV1 } from '../student-portal-contracts/school-calendar-v1';
import type {
  BookingV1,
  NoticeV1,
  PeriodIdV1,
  ReleaseV1,
  ResourceV1,
  ShiftV1,
  TermIdV1,
  WrittenMarkV1,
} from './panel-v1';
import type { RobotVoiceV1 } from './robot-voice-v1';

/** What the teachers' portal shows and saves: the classes of one teacher and what is typed in them. */
export const TEACHERS_PORTAL_PATH_V1 = '/api/gradebook/teachers-portal';
/** Where the teachers open it. */
export const TEACHERS_ADDRESS_V1 = 'https://pro.escolaieda.com';
/** The portal's own page as one of its teachers in a year, for the administration. */
export const teachersPortalOfV1 = (oid: string, year: number) =>
  `/professores?professor=${encodeURIComponent(oid)}&ano=${year}`;
/** The picture of an account of the PROFESSORES group: the person's own, or anyone's for the Centro. */
export const TEACHER_PHOTO_PATH_V1 = '/api/gradebook/teacher-photo';
/** A picture's address has whose it is: the browser keeps it, and the next one to come in on the same
 * computer has another. */
export const teacherPhotoSrcV1 = (oid: string) =>
  `${TEACHER_PHOTO_PATH_V1}?professor=${encodeURIComponent(oid)}`;

/** Blank, "Não fez" or the grade, in points. */
export type MarkV1 = number | 'NF' | null;
export type PartKindV1 = 'atividade' | 'primeira' | 'segunda' | 'paralela';
/** What has a grade in a trimester of a class's subject. */
export type PartV1 = {
  id: string;
  term: TermIdV1;
  kind: PartKindV1;
  name: string;
  /** What it is worth, in points; null for an activity the school left ready without it. */
  max: number | null;
  /** 'AAAA-MM-DD': its period, the same day twice when it is a single one. */
  from: string | null;
  to: string | null;
};
/** A change of class with the lessons going, seen from one of the two sides. */
export type MoveV1 = {
  /** 'AAAA-MM-DD': the day of the change. */
  day: string;
  /** Who teaches the same subject on the other side. */
  teacher: string | null;
} & (
  | {
      way: 'from';
      /** The class the student left; null for who came from outside the school. */
      code: string | null;
    }
  | {
      way: 'to';
      code: string;
      /** The trimester of the change: the only one that still takes a grade here. */
      term: TermIdV1;
    }
);
/** What the subject has of the student in the other class, by part of a trimester: it adds up with
 * what this one has, and stops at what the part is worth. */
export type ElsewhereV1 = {
  term: TermIdV1;
  part: 'activities' | 'first' | 'second' | 'parallel';
  points: number | 'NF';
  /** What the graded ones are worth together. */
  worth: number | null;
};
export type PortalStudentV1 = {
  id: string;
  number: number;
  name: string;
  /** As in the school's register; null when it does not say. */
  sex: 'F' | 'M' | null;
  /** By the part's id; a blank one is not here. */
  marks: Readonly<Record<string, number | 'NF'>>;
  move?: MoveV1;
  elsewhere?: readonly ElsewhereV1[];
};
/** A teacher of the class the school chose for it, by their account. */
export type GodparentV1 = { oid: string; name: string };
export type PortalClassV1 = {
  /** Of the subject in the class: a class with two subjects of the same teacher comes twice. */
  id: string;
  classId: string;
  code: string;
  subject: string;
  shift: ShiftV1;
  room: number | null;
  parts: readonly PartV1[];
  students: readonly PortalStudentV1[];
  /** Who sits where, from the front row; empty while nobody arranged the class. */
  seats: readonly (string | null)[];
  /** The only ones who arrange it; none, and nobody does. */
  godparents: readonly GodparentV1[];
};
export type PortalTermV1 = {
  id: TermIdV1;
  /** Its first and last day of lessons, when the school's calendar says them. */
  from: string | null;
  to: string | null;
  /** The last day its grades are typed. */
  closesOn: string | null;
  state: 'ahead' | 'open' | 'closed';
};
/** The final recovery of the year: it opens once the 3º trimestre closes. */
export type PortalRecoveryV1 = Pick<PortalTermV1, 'closesOn' | 'state'>;
/** A final recovery as typed: blank, missed ("N/C") or its grade, which takes the trimester's place. */
export type RecoveryMarkV1 = number | 'NC' | null;
/** A student whose year ended below the minimum in the subject, by the calculation of the Centro. */
export type RecoveryStudentV1 = {
  id: string;
  number: number;
  name: string;
  /** The first to the third: the trimester's grade and, where it is below the minimum, its recovery. */
  terms: readonly { grade: number; recovery?: RecoveryMarkV1 }[];
  /** The year before the recoveries, and after them once none is still to come. */
  total: number;
  after: number | null;
  /** `regiment`: failed by the school's rules, without taking them. */
  result: 'to-come' | 'passed' | 'failed' | 'missed' | 'regiment';
};
/** Of one class of the teacher (`?recuperacao=<id>`). */
export type ClassRecoveriesV1 = readonly RecoveryStudentV1[];
/** How the year of a student ended in the subject, without a final recovery (`direct`) or after it, with how
 * many points, which are those before it while they are not known after, and with what grade in the recovery
 * of each trimester they took. */
export type FinalV1 = {
  result: RecoveryStudentV1['result'] | 'direct';
  total: number;
  taken?: readonly { term: TermIdV1; mark: RecoveryMarkV1 }[];
};
/** The end of the year in every class of the teacher (`PortalClassV1.id`), by student, once the final
 * recovery begins (`?finais=1`). Whoever is not here has none yet, or has it by their status and not by
 * the grades. */
export type TeachersFinalsV1 = Readonly<Record<string, Readonly<Record<string, FinalV1>>>>;

export type PortalBookingV1 = BookingV1 & { teacher: string; code: string };
type ReminderV1 = { text: string; done: boolean };
export type PortalLessonV1 = { weekday: number; shift: ShiftV1; lesson: number; id: string };
export type TeachersPortalV1 = {
  year: number;
  /** The ones with classes of the teacher that they may look at, the newest first, and the one the portal
   * opens on by itself. */
  years: readonly number[];
  current: number;
  /** The school's day. */
  today: string;
  teacher: { oid: string; name: string };
  /** What the year and each trimester are worth, set in Banco de Notas › Configurações. */
  points: YearPointsV1;
  /** Whether what each assessment is worth is the school's too. Otherwise each teacher says it, in each
   * class, within what the two are worth together. */
  assessmentsBySchool: boolean;
  terms: readonly PortalTermV1[];
  recovery: PortalRecoveryV1;
  classes: readonly PortalClassV1[];
  lessons: readonly PortalLessonV1[];
  /** The ones until each day the grid of a class changed, the oldest first: of a day gone by, the first
   * that goes past it. Null until the first grid was read: what there was before it was not kept. */
  lessonsBefore: readonly { until: string; lessons: readonly PortalLessonV1[] | null }[];
  bells: SchoolBellsDaysV1 | null;
  /** The weekdays without lessons in the school's calendar, each with its reason when it has one. */
  daysOff: readonly { day: string; kind: SchoolDayOffV1['kind']; text: string | null }[];
  /** The Saturdays it has lessons on. */
  saturdays: readonly string[];
  /** The classes of the teacher open again after a trimester closed. */
  releases: readonly ReleaseV1[];
  resources: readonly ResourceV1[];
  /** Of every teacher, from this week on. */
  bookings: readonly PortalBookingV1[];
  notices: readonly NoticeV1[];
  /** The teacher's own notes. */
  reminders: readonly ReminderV1[];
  /** It `keeps` what is asked of it, to be trained with. */
  assistant: {
    on: boolean;
    grades: boolean;
    bookings: boolean;
    voice: boolean;
    keeps: boolean;
    way: AssistantWayV1;
    ears: AssistantEarsV1;
  } & Pick<RobotVoiceV1, 'pace' | 'brief'>;
  /** Whether the teacher has their files here, in the Nuvem. */
  cloud: boolean;
  /** What this person may still ask of Claude; nothing while the assistant is off. */
  asks?: AsksLeftV1;
};

/** What a page that is open is told from time to time: whoever asks is still in, and who understands them by now. */
export type StillInV1 = { state: 'in'; way?: AssistantWayV1 };

/** Who changed something: the name in the account they were in, and as what. Of a teacher, also the
 * account itself, for the picture. */
export type ChangedByV1 = { name: string; as: 'self' | 'teacher' | 'office'; oid: string | null };
/** An activity as it was before or after a change. */
export type ActivityWasV1 = {
  name: string | null;
  max: number | null;
  from: string | null;
  to: string | null;
};
type AssessmentsWereV1 = { first: number | null; second: number | null };
/** What somebody changed in a class, and when (ISO). Before is null for what did not exist, and after for
 * what was taken away. */
export type ClassChangeV1 = {
  id: string;
  at: string;
  by: ChangedByV1;
  /** The trimester or, 4, the final recovery it is of; null for what is of the whole class. */
  term: PeriodIdV1 | null;
} & (
  | {
      kind: 'mark';
      student: string;
      name: string;
      /** What it is the grade of, also once it is gone; null for the final recovery of the trimester. */
      part: string | null;
      partName: string;
      before: WrittenMarkV1;
      after: WrittenMarkV1;
    }
  | { kind: 'activity'; part: string; before: ActivityWasV1 | null; after: ActivityWasV1 | null }
  | { kind: 'assessments'; before: AssessmentsWereV1; after: AssessmentsWereV1 }
  /** Until when the trimester is open again. */
  | { kind: 'release'; before: string | null; after: string | null }
  /** A student who went to another class has no more grade to be typed here or, back, has. */
  | { kind: 'settled'; student: string; name: string; isBack: boolean }
  /** Who sat where before; null while nobody had arranged the class. */
  | { kind: 'seats'; before: readonly (string | null)[] | null }
  | { kind: 'room'; before: number | null; after: number | null }
  /** By their names. */
  | { kind: 'godparents'; before: readonly string[] | null; after: readonly string[] | null }
);
/** Of one class of the teacher in the subject, from the newest (`?historico=<id>`). */
export type ClassHistoryV1 = readonly ClassChangeV1[];

/** The absences of this month in the teacher's subject, by class (`PortalClassV1.id`) and by student. They
 * come after the rest (`?faltas=1`), and whoever is not here is not known yet. */
export type TeachersAbsencesV1 = Readonly<Record<string, ClassAbsencesV1>>;
/** Of one class, by student; those of the year (`?faltas-do-ano=<id>`) in the same way. */
export type ClassAbsencesV1 = Readonly<Record<string, number>>;

export type MarkChangeV1 = { part: string; student: string; from: MarkV1; to: MarkV1 };
export type RecoveryChangeV1 = {
  student: string;
  term: TermIdV1;
  from: RecoveryMarkV1;
  to: RecoveryMarkV1;
};
export type ActivityV1 = {
  term: TermIdV1;
  name: string;
  max: number;
  /** One of them alone is the activity's single day. */
  from: string | null;
  to: string | null;
};
/** The teacher's other classes for the same thing to be done in: in all of them, or in none. */
type AlsoInV1 = { also: readonly string[] };
export type TeachersPortalChangeV1 =
  | { operation: 'marks'; id: string; marks: readonly MarkChangeV1[] }
  /** Only a new one is of other classes too. */
  | ({ operation: 'activity'; id: string; part: string | null } & AlsoInV1 & ActivityV1)
  | { operation: 'drop-activity'; id: string; part: string }
  /** What the 1st assessment is worth, in points; the 2nd is worth the rest of the two. */
  | ({ operation: 'assessments'; id: string; term: TermIdV1; first: number } & AlsoInV1)
  | { operation: 'recoveries'; id: string; marks: readonly RecoveryChangeV1[] }
  /** No grade is left to type for a student who went to another class. */
  | { operation: 'settle'; id: string; student: string }
  /** There is some after all. */
  | { operation: 'unsettle'; id: string; student: string }
  | { operation: 'seats'; id: string; seats: readonly (string | null)[] }
  | { operation: 'book'; id: string; resource: string; day: string; lesson: number }
  | { operation: 'unbook'; booking: string }
  | { operation: 'reminders'; reminders: readonly ReminderV1[] };
/** A grade that stayed as it was: somebody else changed it, and here is what it is now. */
export type MarkConflictV1<Now = MarkV1> = {
  /** Its part or, for a final recovery, its trimester. */
  part: string;
  student: string;
  now: Now;
  /** Who changed it, as what (this same teacher somewhere else, another teacher of the subject or
   * the office in the teacher's place) and when (ISO); null when nobody is written down. */
  by: { name: string; as: 'self' | 'teacher' | 'office'; at: string } | null;
};
/** Why nothing was saved, for the page to say it in plain words. */
export type PortalRefusalV1 =
  | 'closed'
  | 'not-started'
  | 'not-yours'
  /** Only a godparent of the class arranges its Mapa de Sala. */
  | 'not-godparent'
  | 'over-maximum'
  | 'over-balance'
  | 'full'
  | 'has-grades'
  | 'by-school'
  | 'no-recovery'
  | 'taken'
  | 'invalid';
export type TeachersPortalAnswerV1 =
  | {
      state: 'saved';
      conflicts?: readonly MarkConflictV1[];
      /** What has a grade now, by class, of those where it changed. */
      parts?: Readonly<Record<string, readonly PartV1[]>>;
      /** Of the class, with how each year ends now, and the ones that stayed as they were. */
      recoveries?: {
        students: ClassRecoveriesV1;
        conflicts: readonly MarkConflictV1<RecoveryMarkV1>[];
      };
      /** The one just made. */
      booking?: string;
    }
  | {
      state: 'refused';
      reason: PortalRefusalV1;
      /** The class that refused it, when several were asked. */
      at?: string;
    };
