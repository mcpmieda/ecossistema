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
};
export type TermIdV1 = 1 | 2 | 3;
export type TermV1 = {
  id: TermIdV1;
  /** 'AAAA-MM-DD': the last day grades are typed. */
  closesOn: string | null;
  /** What the first assessment is worth; the simulado is worth the rest of the two. */
  first: number;
  /** With grades already typed, what each is worth no longer changes. */
  hasGrades: boolean;
};
export type MissingV1 = { classId: string; subject: string; term: TermIdV1; count: number };
/** One class's subject open again after the term closed. */
export type ReleaseV1 = { classId: string; subject: string; term: TermIdV1; until: string };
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
export type AssistantV1 = {
  on: boolean;
  /** What a teacher may ask of it, besides questions about their own classes. */
  grades: boolean;
  bookings: boolean;
  voice: boolean;
  perDay: number;
  monthLimit: number;
  /** In US$, this month. */
  spent: number;
  used: readonly { oid: string; requests: number }[];
};
export type TeachersPanelV1 = {
  year: number;
  /** The teachers' portal opens for whoever has access. */
  open: boolean;
  /** Where the year's grades come from; it no longer changes once there is one. */
  source: 'portal' | 'planilhas';
  sourceLocked: boolean;
  teachers: readonly TeacherV1[];
  smecel: readonly SmecelTeacherV1[];
  classes: readonly SchoolClassV1[];
  terms: readonly TermV1[];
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
  | { operation: 'link'; code: string; oid: string | null }
  | { operation: 'room'; classId: string; room: number | null }
  | { operation: 'source'; source: TeachersPanelV1['source'] }
  | { operation: 'term'; term: TermIdV1; closesOn: string | null; first: number }
  | ({ operation: 'release' } & ReleaseV1)
  | ({ operation: 'unrelease' } & Omit<ReleaseV1, 'until'>)
  | { operation: 'resource'; id: string; active: boolean }
  | { operation: 'unbook'; id: string }
  | { operation: 'notice'; text: string; until: string }
  | { operation: 'unnotice'; id: string }
  | ({ operation: 'assistant' } & Partial<Omit<AssistantV1, 'spent' | 'used'>>);

export const SCHOOL_ROOMS_V1 = [1, 2, 3, 4, 5, 6, 7, 8] as const;
/** The points of a term, and of the first assessment and the simulado together. */
export const TERM_POINTS_V1: Record<TermIdV1, { all: number; both: number }> = {
  1: { all: 30, both: 13.5 },
  2: { all: 30, both: 13.5 },
  3: { all: 40, both: 18 },
};
