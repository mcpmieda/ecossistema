import type {
  AssistantEarsV1,
  AssistantModelV1,
  AssistantWayV1,
  EarsTriedV1,
  FreeWeekV1,
} from './assistant-v1';
import type { RobotVoiceV1 } from './robot-voice-v1';
import type { MarkChangeV1, MarkV1 } from './portal-v1';

/** What the Painel dos Professores shows and changes: who teaches, where, until when the grades are
 * typed, and what the teachers' portal lends and answers. */
export const TEACHERS_PANEL_PATH_V1 = '/api/gradebook/teachers-panel';

export type TeacherV1 = {
  /** Of the account in the Entra. */
  oid: string;
  name: string;
  email: string;
  access: boolean;
  /** ISO; null while they never came in. */
  lastSeen: string | null;
};
/** A teacher as the Smecel writes them, and the account they were linked to. */
export type SmecelTeacherV1 = { code: string; name: string; oid: string | null };
export type OfferV1 = { subject: string; teachers: readonly string[] };
export type ShiftV1 = 'M' | 'T';
export type SchoolClassV1 = {
  id: string;
  code: string;
  shift: ShiftV1;
  room: number | null;
  offers: readonly OfferV1[];
  /** Of its teachers, by their accounts, the ones who arrange its Mapa de Sala; none, and nobody does. */
  godparents: readonly string[];
};
/** A class has no more than these. */
export const GODPARENTS_MOST_V1 = 3;
export type TermIdV1 = 1 | 2 | 3;
/** A trimester or, after them, the final recovery (4). */
export type PeriodIdV1 = TermIdV1 | 4;
export type TermV1 = {
  id: TermIdV1;
  /** 'AAAA-MM-DD': the last day its grades are typed. */
  closesOn: string | null;
  /** Its first day came: it may already have closed. */
  begun: boolean;
  /** The points of the trimester and of each of its parts, set in Banco de Notas › Configurações: the
   * assessments' are where each teacher begins, when they say theirs (`assessmentsBySchool`). */
  total: number;
  activities: number;
  first: number;
  second: number;
  /** What the school calls the second assessment, such as "Simulado". */
  secondName: string;
};
/** The second assessment is one test for the whole school: the Centro gives the list of who takes it,
 * and saves it filled in, for every class at once. */
export type SecondAssessmentStudentV1 = {
  id: string;
  number: number | null;
  name: string;
  /** The grades there are, by part; with a `code`, of the class the student left, where it stays. */
  marks: Record<string, { mark: MarkV1; code?: string }>;
};
export type SecondAssessmentClassV1 = {
  code: string;
  subjects: readonly { part: string; name: string; max: number }[];
  students: readonly SecondAssessmentStudentV1[];
};
export type MissingV1 = { classId: string; subject: string; term: TermIdV1; count: number };
/** One class's subject open again after the term, or the final recovery, closed. */
export type ReleaseV1 = { classId: string; subject: string; term: PeriodIdV1; until: string };
export type ResourceV1 = { id: string; name: string; kind: 'projetor' | 'sala'; active: boolean };
export type BookingV1 = {
  id: string;
  resource: string;
  day: string;
  shift: ShiftV1;
  lesson: number;
  classId: string;
  oid: string;
};
export type NoticeV1 = { id: string; text: string; until: string };
type AssistantV1 = RobotVoiceV1 & {
  /** Whether the server has the key of Claude: without it the robot only knows what it knows alone. */
  ready?: boolean;
  on: boolean;
  /** What a teacher may ask of it, besides questions about their own classes. */
  grades: boolean;
  bookings: boolean;
  voice: boolean;
  /** What is asked of it is kept for a while, to be trained with. */
  keeps: boolean;
  way: AssistantWayV1;
  ears: AssistantEarsV1;
  model: AssistantModelV1;
  /** What the school teaches it, a rule in each line. */
  lessons: string;
  /** Whether the server has Google's key: without it the robot has the browser's voice. */
  sounds?: boolean;
  /** Said by Google this month. */
  letters: number;
  perDay: number;
  monthLimit: number;
  /** In US$, this month, with what was asked in the year of test: the key is the same. */
  spent: number;
  /** Of what is kept, who wrote it down. */
  tried: readonly EarsTriedV1[];
  /** The last weeks, this one the last of them. */
  weeks: readonly FreeWeekV1[];
  /** By each person: how many requests the page understood by itself, how many went to Claude and how many
   * neither did. Without a name, they were never a teacher: somebody of the administration, in the place of one. */
  used: readonly {
    oid: string;
    name: string | null;
    free: number;
    claude: number;
    nobody: number;
    spent: number;
  }[];
};
export type TeachersPanelV1 = {
  year: number;
  /** The teachers' portal opens for whoever has access. */
  open: boolean;
  /** Every year, the newest first, with the day ('AAAA-MM-DD') from which that portal opens on it. */
  portalYears: readonly { year: number; since: string }[];
  /** Whether the teachers still look at the years before the one it opens on. */
  pastYears: boolean;
  /** Where the year's grades come from; it no longer changes once there is one. */
  source: 'portal' | 'planilhas';
  sourceLocked: boolean;
  teachers: readonly TeacherV1[];
  smecel: readonly SmecelTeacherV1[];
  classes: readonly SchoolClassV1[];
  terms: readonly TermV1[];
  /** The last day the final recoveries are typed. They open once the 3º trimestre closes. */
  recoveryClosesOn: string | null;
  /** Otherwise each teacher says what the two assessments are worth, within what they are together. */
  assessmentsBySchool: boolean;
  missing: readonly MissingV1[];
  releases: readonly ReleaseV1[];
  resources: readonly ResourceV1[];
  bookings: readonly BookingV1[];
  notices: readonly NoticeV1[];
  assistant: AssistantV1;
};
export type TeachersPanelChangeV1 =
  | { operation: 'open'; open: boolean }
  | { operation: 'access'; oid: string; access: boolean }
  | { operation: 'past-years'; on: boolean }
  | { operation: 'since'; year: number; since: string }
  | { operation: 'link'; code: string; oid: string | null }
  | { operation: 'room'; classId: string; room: number }
  /** All of them, in place of the ones there were: with others there by now, it is refused. */
  | {
      operation: 'godparents';
      classId: string;
      before: readonly string[];
      oids: readonly string[];
    }
  | { operation: 'source'; source: TeachersPanelV1['source'] }
  | { operation: 'term'; term: PeriodIdV1; closesOn: string | null }
  | ({ operation: 'release' } & ReleaseV1)
  | ({ operation: 'unrelease' } & Omit<ReleaseV1, 'until'>)
  | { operation: 'second-assessment'; term: TermIdV1; marks: readonly MarkChangeV1[] }
  | { operation: 'resource'; id: string; active: boolean }
  | { operation: 'unbook'; id: string }
  | { operation: 'notice'; text: string; until: string }
  | { operation: 'unnotice'; id: string }
  /** All the rules, in place of the ones there were: with others there by now, it is refused. */
  | { operation: 'lessons'; before: string; lessons: string }
  /** Some of what was asked of the robot, by their numbers, as solved or not any more. */
  | { operation: 'solved'; ids: readonly string[]; isSolved: boolean }
  | ({ operation: 'assistant' } & Partial<
      Omit<
        AssistantV1,
        'ready' | 'sounds' | 'letters' | 'lessons' | 'spent' | 'tried' | 'weeks' | 'used'
      >
    >);

/** A grade as it was or became: blank, "Não fez", missed the recovery, or its points. */
export type WrittenMarkV1 = number | 'NF' | 'NC' | null;
/** A grade typed, changed or taken away in the teachers' portal. */
export type MarkHistoryV1 = {
  id: string;
  /** ISO. */
  at: string;
  by: string;
  /** By the administration, in the teacher's place. */
  office: boolean;
  code: string;
  subject: string;
  term: TermIdV1;
  part: string;
  student: string;
  before: WrittenMarkV1;
  after: WrittenMarkV1;
};
/** As many as come at once, from the newest. */
export const MARK_HISTORY_PAGE_V1 = 100;

export const SCHOOL_ROOMS_V1 = [1, 2, 3, 4, 5, 6, 7, 8] as const;
