import { z } from 'zod';
import {
  COUNCIL_LIVE_CHAIRS_V1,
  COUNCIL_LIVE_LIMITS_V1,
  COUNCIL_LIVE_ROLES_V1,
  isCouncilLiveCodeV1,
  isCouncilLiveNameV1,
} from './council-live-basics-v1';

export {
  COUNCIL_LIVE_ALPHABET_V1,
  COUNCIL_LIVE_CHAIRS_V1,
  COUNCIL_LIVE_LIMITS_V1,
  councilLiveSameNameV1,
} from './council-live-basics-v1';

/*
 * The Conselho ao vivo (BN-DEC-062): a room for one sitting of the Conselho. The coordinator
 * (signed in to the Centro) shows a code; teachers join from their phones without an account,
 * say who they are (a profile that votes, or only following; the coordinator may change who
 * votes), follow the student on the coordinator's screen and vote. A vote stays in the room; its counts go to the Conselho's own
 * `vote` (relational-council-v3) as they change. Nothing of a teacher is kept after the room
 * ends.
 */

export const councilLiveCodeV1 = z.string().trim().toUpperCase().refine(isCouncilLiveCodeV1);

const label = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .refine((value) => !/[\0<>]/u.test(value));
const id = z.number().int().min(1).max(2_147_483_647);
const voteCount = z.number().int().min(0).max(99);
const participantId = z.string().regex(/^[A-Za-z0-9_-]{16}$/u);
const councilLiveNameV1 = z.string().trim().refine(isCouncilLiveNameV1);
const meetingYear = z.number().int().min(2000).max(2100);
/** A name as the room sends it: the typed limit, or longer in a room opened before it. */
const NAME_SENT_V1 = 60;
/** What the other phones see of a person's name: the first word only. */
const COUNCIL_LIVE_FIRST_NAME_V1 = 16;
export const councilLiveFirstNameV1 = (name: string) =>
  (name.trim().split(/\s+/u)[0] ?? '').slice(0, COUNCIL_LIVE_FIRST_NAME_V1);
/** Which drawn figure a person is (hair, skin, clothes), the same on every screen while in the room. */
const look = z.number().int().min(0).max(COUNCIL_LIVE_LIMITS_V1.participants);
/** The chair a person sits on, the same on every screen; none once the chairs are all taken. */
const chair = z
  .number()
  .int()
  .min(0)
  .max(COUNCIL_LIVE_CHAIRS_V1.length - 1)
  .nullable();

/** A mark as the report card writes it ("24,0"), or none. */
const markText = z.string().max(12).nullable();
/** One trimester of a component: its mark of how much, its recovery, whether it fell short, and
 * each assessment (`value` null: not done, or not marked yet; `items` null: left out of a card
 * too heavy). */
const councilLiveTermSchemaV1 = z
  .object({
    mark: markText,
    max: markText,
    rec: markText,
    low: z.boolean(),
    /** Some assessment was not done: the mark goes with a dot. */
    partial: z.literal(true).optional(),
    items: z
      .array(
        z
          .object({
            label: label(40),
            max: markText,
            value: markText,
            /** Below the year's minimum, in proportion to its maximum. */
            low: z.boolean().optional(),
          })
          .strict(),
      )
      .max(16)
      .nullable(),
  })
  .strict();
export type CouncilLiveTermV1 = z.infer<typeof councilLiveTermSchemaV1>;
/** One character a day from `first` to the year's last school day: o no absence, s missed some
 * lessons, a missed the whole day, j justified, - no class (weekend, holiday, recess), . not yet
 * counted. */
const attendance = z
  .object({
    first: z.string().regex(/^\d{4}-\d{2}-\d{2}$/u),
    days: z
      .string()
      .max(400)
      .regex(/^[osaj.-]*$/u),
  })
  .strict();

/** A disciplinary record: what it was ("Advertência"), when, the days of a suspension and the
 * whole account (`text` null: left out of a card too heavy). */
const incident = z
  .object({
    kind: label(80),
    date: z.iso.date(),
    days: z.number().int().min(0).max(366).nullable(),
    text: label(8000).nullable(),
  })
  .strict();
export type CouncilLiveIncidentV1 = z.infer<typeof incident>;

/** A student's card behind on the coordinator's pile: what the Conselho decided, or null. */
const pileOutcome = z.enum(['approved', 'rejected']).nullable();

/** What the phones see of the student on the coordinator's screen: only this student, only what
 * the Conselho reads (no filiation, address or birth date). */
export const councilLiveCardSchemaV1 = z
  .object({
    studentId: id,
    classId: id,
    year: meetingYear,
    classLabel: label(40),
    name: label(200),
    /** The student's number in the class, when the Ficha could be read. */
    number: z.number().int().min(1).max(32767).nullable(),
    /** The year's result in words, as the Conselho shows it. */
    situation: label(120),
    /** Why the student is shown only for information; absent for one the Conselho votes on. */
    notice: label(160).optional(),
    /** A small photo (data:image/jpeg;base64,…), or none. */
    photo: z
      .string()
      .max(COUNCIL_LIVE_LIMITS_V1.photo)
      .regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/u)
      .nullable(),
    /** Each component's final mark as the report card writes it, and whether it is below the
     * year's minimum. */
    components: z
      .array(
        z
          .object({
            subject: label(80),
            mark: z.string().max(12),
            below: z.boolean(),
            /** Some assessment of the year was not done: the mark goes with a dot. */
            partial: z.literal(true).optional(),
            /** The three trimesters, when the Centro could read them. */
            terms: z.array(councilLiveTermSchemaV1).max(3).optional(),
          })
          .strict(),
      )
      .max(COUNCIL_LIVE_LIMITS_V1.components),
    /** The year's attendance as the Ficha prints it ("92,0%"), or none. */
    presence: z.string().max(12).nullable(),
    /** The year day by day, when the Centro could read it. */
    attendance: attendance.nullable().optional(),
    /** The student's disciplinary records, newest first (none: an empty list); null when the Centro
     * could not read them. */
    incidents: z.array(incident).max(500).nullable().optional(),
    /** The cards behind it on the coordinator's pile (at most four), nearest first: the class's
     * students before it and after it, each by what the Conselho decided (null: not yet). Absent
     * from a card sent before the pile went to the phones. */
    pile: z
      .object({
        before: z.array(pileOutcome).max(4),
        after: z.array(pileOutcome).max(4),
      })
      .strict()
      .refine((pile) => pile.before.length + pile.after.length <= 4)
      .optional(),
  })
  .strict();
export type CouncilLiveCardV1 = z.infer<typeof councilLiveCardSchemaV1>;

export const councilLiveChoiceV1 = z.enum(['approve', 'reject']);
export type CouncilLiveChoiceV1 = z.infer<typeof councilLiveChoiceV1>;
/** Who comes in: the teacher votes and the director breaks a tie (see `COUNCIL_LIVE_ROLES_V1`). */
export const councilLiveRoleV1 = z.enum(COUNCIL_LIVE_ROLES_V1);
export type CouncilLiveRoleV1 = z.infer<typeof councilLiveRoleV1>;

/** lobby: people join; running: the meeting goes on (whoever arrives late joins as well); ended. */
const phase = z.enum(['lobby', 'running', 'ended']);
/** The vote on the student shown: open while the Conselho can decide on that student. */
const ballot = z.enum(['idle', 'open']);
const votes = z.object({ approve: z.number().int().min(0), reject: z.number().int().min(0) });

const participant = z
  .object({
    id: participantId,
    name: label(NAME_SENT_V1),
    role: councilLiveRoleV1,
    look,
    chair,
    online: z.boolean(),
    /** Votes: as the profile chosen on the phone says, unless the coordinator changed it. */
    votes: z.boolean(),
    /** Has voted on the student shown (never what). */
    voted: z.boolean(),
  })
  .strict();
export type CouncilLiveParticipantV1 = z.infer<typeof participant>;
/** A vote given on the Centro for someone without a phone ("Manual"); `n` tells them apart. */
const unknownVote = z.object({ n: id, choice: councilLiveChoiceV1 }).strict();
/** The counts on the student shown as they go: the phones', the Centro's and the director's
 * tie-break added up; `unknown` is each of the Centro's votes, `tiebreak` the director's while it
 * counts. `voted` and `voters` count the Centro's votes too. */
const tally = votes.extend({
  voted: z.number().int().min(0),
  voters: z.number().int().min(0),
  unknown: z.array(unknownVote).max(99),
  tiebreak: councilLiveChoiceV1.nullable(),
  /** The coordinator showed the result: every screen sees it, and the vote is closed until it is
   * cleared. */
  revealed: z.boolean(),
});

/** Votes cleared: a student's, a class's when `studentId` is null, or every class's when `classId` is
 * too. `n` grows with each. */
const clearing = z
  .object({
    n: z.number().int().min(1),
    classId: id.nullable(),
    studentId: id.nullable(),
  })
  .strict();

/** The coordinator's view of the room. */
const revision = z.number().int().min(0);
export const councilLiveRoomSchemaV1 = z
  .object({
    code: councilLiveCodeV1,
    /** Grows with each change: a view older than the one on screen is dropped. */
    revision,
    phase,
    /** The year the coordinator opened the meeting in, for the room drawn on the full screen. */
    year: meetingYear.nullable(),
    participants: z.array(participant).max(COUNCIL_LIVE_LIMITS_V1.participants),
    card: councilLiveCardSchemaV1.nullable(),
    ballot,
    tally,
    /** The last clearing, for the other screens of the Centro to let go of what it took away. */
    cleared: clearing.nullable(),
  })
  .strict();
export type CouncilLiveRoomV1 = z.infer<typeof councilLiveRoomSchemaV1>;

/** A phone's view: its room, itself, the student shown, its own vote, how many voted and, once the
 * coordinator shows it, the counts (the vote then closed). */
export const councilLiveSeatSchemaV1 = z
  .object({
    code: councilLiveCodeV1,
    revision,
    phase,
    me: z
      .object({
        name: label(NAME_SENT_V1),
        role: councilLiveRoleV1,
        look,
        /** This phone votes (the profile, or the coordinator's choice). */
        votes: z.boolean(),
      })
      .strict(),
    card: councilLiveCardSchemaV1.nullable(),
    ballot,
    mine: councilLiveChoiceV1.nullable(),
    voted: z.number().int().min(0),
    voters: z.number().int().min(0),
    /** The year the coordinator opened the meeting in, for the room's screen. */
    year: meetingYear.nullable(),
    /** Everyone in the room in the order they came, the ones who only follow included: first
     * names only, and which one is this phone. */
    people: z
      .array(
        z
          .object({
            name: label(COUNCIL_LIVE_FIRST_NAME_V1),
            role: councilLiveRoleV1,
            look,
            chair,
            me: z.boolean(),
          })
          .strict(),
      )
      .max(COUNCIL_LIVE_LIMITS_V1.participants),
    result: votes.nullable(),
    /** Even votes with a director in the room: the tie-break asked of a director (`ask`), awaited by
     * the others (`wait`), or the director's. */
    tiebreak: z.union([z.literal('ask'), z.literal('wait'), councilLiveChoiceV1]).nullable(),
    /** The tie-break counting is this phone's. */
    tiebreakMine: z.boolean(),
  })
  .strict();
export type CouncilLiveSeatV1 = z.infer<typeof councilLiveSeatSchemaV1>;

/** A student the meeting decided, for the screens of its end: the phones' (with the photo) and the
 * Centro's (which has its own). */
const decided = z
  .object({
    year: meetingYear,
    classId: id,
    studentId: id,
    classLabel: label(40),
    name: label(200),
    photo: councilLiveCardSchemaV1.shape.photo,
    outcome: z.enum(['approved', 'rejected']),
  })
  .strict();
export type CouncilLiveDecidedV1 = z.infer<typeof decided>;
/** What an ended meeting came to: whom it decided and how many people came into the room. */
export const councilLiveSummarySchemaV1 = z
  .object({ people: z.number().int().min(0), decided: z.array(decided) })
  .strict();
export type CouncilLiveSummaryV1 = z.infer<typeof councilLiveSummarySchemaV1>;
/** What a phone still in the room at the end is told: the meeting, itself and whom it decided. */
export type CouncilLiveEndV1 = Pick<CouncilLiveSeatV1, 'code' | 'me'> &
  Pick<CouncilLiveSummaryV1, 'decided'>;

const counts = z.object({ approve: voteCount, reject: voteCount }).strict();
/** The coordinator's commands (signed in, with Desempenho). */
export const councilLiveCommandSchemaV1 = z.discriminatedUnion('operation', [
  // The room this account has open, or a new one: one sitting, one code.
  z.object({ operation: z.literal('open'), year: meetingYear.optional() }).strict(),
  // The room this account has open, if any: the Conselho opened again finds it.
  z.object({ operation: z.literal('mine') }).strict(),
  z.object({ operation: z.literal('state'), code: councilLiveCodeV1 }).strict(),
  z.object({ operation: z.literal('start'), code: councilLiveCodeV1 }).strict(),
  z
    .object({
      operation: z.literal('show'),
      code: councilLiveCodeV1,
      card: councilLiveCardSchemaV1,
      /** The Conselho can decide on this student now: the vote is open. */
      votable: z.boolean(),
      /** The Conselho's counts for the student now: what of them the phones did not give comes
       * back as the Centro's votes. */
      counted: counts,
    })
    .strict(),
  /** A vote of the Centro on the student shown, for someone without a phone. */
  z
    .object({
      operation: z.literal('unknown'),
      code: councilLiveCodeV1,
      classId: id,
      studentId: id,
      choice: councilLiveChoiceV1,
    })
    .strict(),
  /** One of the Centro's votes on the student shown taken away (given by mistake). */
  z
    .object({
      operation: z.literal('unknown-drop'),
      code: councilLiveCodeV1,
      classId: id,
      studentId: id,
      choice: councilLiveChoiceV1,
    })
    .strict(),
  /** The result of the student shown, on every screen: the vote closes until it is cleared. The
   * student the screen shows, when it says it: refused once another screen showed another. */
  z
    .object({
      operation: z.literal('reveal'),
      code: councilLiveCodeV1,
      classId: id.optional(),
      studentId: id.optional(),
    })
    .strict(),
  /** The Conselho cleared these votes (a student's, or the whole class's): the room forgets them. */
  z
    .object({
      operation: z.literal('clear'),
      code: councilLiveCodeV1,
      classId: id,
      studentId: id.optional(),
    })
    .strict(),
  /** The same for every class. */
  z.object({ operation: z.literal('clear-all'), code: councilLiveCodeV1 }).strict(),
  z.object({ operation: z.literal('remove'), code: councilLiveCodeV1, participantId }).strict(),
  /** The coordinator says who votes, over the profile chosen on the phone. */
  z
    .object({
      operation: z.literal('voter'),
      code: councilLiveCodeV1,
      participantId,
      votes: z.boolean(),
    })
    .strict(),
  z.object({ operation: z.literal('end'), code: councilLiveCodeV1 }).strict(),
  /** What the meeting came to, once ended (`councilLiveSummarySchemaV1`). */
  z.object({ operation: z.literal('summary'), code: councilLiveCodeV1 }).strict(),
]);
export type CouncilLiveCommandV1 = z.infer<typeof councilLiveCommandSchemaV1>;

/** A phone's requests, without an account. */
export const councilLiveJoinSchemaV1 = z
  .object({
    code: councilLiveCodeV1,
    name: councilLiveNameV1,
    role: councilLiveRoleV1,
    /** The phone's own mark of this entry: tried again (its answer lost), the room gives back the
     * seat it made instead of a second one (BN-DEC-118). */
    key: z
      .string()
      .regex(/^[\w-]{22,43}$/u)
      .optional(),
    /** The person of this name already in the room is this one (another browser, another phone):
     * its seat comes here (BN-DEC-129). */
    mine: z.literal(true).optional(),
  })
  .strict();
/** Another chair of the waiting room, taken from the phone. */
export const councilLiveChairSchemaV1 = z.object({ chair: chair.unwrap() }).strict();
export const councilLiveVoteSchemaV1 = z
  .object({
    classId: id,
    studentId: id,
    choice: councilLiveChoiceV1,
    /** The director's choice to break a tie: beside the director's own vote, when there is one. */
    tiebreak: z.literal(true).optional(),
  })
  .strict();

/** `director-taken`: another director is in the room; the answer brings that person's first name.
 * `name-taken`: someone of this name is in the room already; the phone asks whether it is the same
 * person (`mine`). */
export type CouncilLiveFailureV1 =
  | 'invalid-request'
  | 'not-found'
  | 'not-authorized'
  | 'full'
  | 'director-taken'
  | 'name-taken'
  | 'ended'
  | 'unavailable';
