import { z } from 'zod';
import {
  COUNCIL_LIVE_LIMITS_V1,
  isCouncilLiveCodeV1,
  isCouncilLiveNameV1,
} from './council-live-basics-v1';

export { COUNCIL_LIVE_ALPHABET_V1, COUNCIL_LIVE_LIMITS_V1 } from './council-live-basics-v1';

/*
 * The Conselho ao vivo (BN-DEC-062): a room for one sitting of the Conselho. The coordinator
 * (signed in to the Centro) shows a code; teachers join from their phones without an account,
 * say who they are and whether they vote, follow the student on the coordinator's screen and
 * vote. A vote stays in the room; when the coordinator closes it, the counts go to the Conselho's
 * own `vote` (relational-council-v3), as they always did. Nothing of a teacher is kept after the
 * room ends.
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
export const councilLiveNameV1 = z.string().trim().refine(isCouncilLiveNameV1);

/** What the phones see of the student on the coordinator's screen: only this student, only what
 * the Conselho reads (no filiation, address or birth date). */
export const councilLiveCardSchemaV1 = z
  .object({
    studentId: id,
    classId: id,
    year: z.number().int().min(2000).max(2100),
    classLabel: label(40),
    name: label(200),
    /** The student's number in the class, when the Ficha could be read. */
    number: z.number().int().min(1).max(32767).nullable(),
    /** The year's result in words, as the Conselho shows it. */
    situation: label(120),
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
        z.object({ subject: label(80), mark: z.string().max(12), below: z.boolean() }).strict(),
      )
      .max(COUNCIL_LIVE_LIMITS_V1.components),
    /** The year's attendance as the Ficha prints it ("92,0%"), or none. */
    presence: z.string().max(12).nullable(),
    absences: z.number().int().min(0).max(100_000).nullable(),
  })
  .strict();
export type CouncilLiveCardV1 = z.infer<typeof councilLiveCardSchemaV1>;

export const councilLiveChoiceV1 = z.enum(['approve', 'reject']);
export type CouncilLiveChoiceV1 = z.infer<typeof councilLiveChoiceV1>;

/** lobby: people join; running: the meeting goes on (whoever arrives late joins as well); ended. */
const phase = z.enum(['lobby', 'running', 'ended']);
/** The vote on the student shown: not opened yet, open, or closed with its result. */
const ballot = z.enum(['idle', 'open', 'closed']);

const participant = z
  .object({
    id: participantId,
    name: label(COUNCIL_LIVE_LIMITS_V1.name),
    /** Votes on the class on screen (what the teacher said at the door, as the coordinator may
     * change it for each class). */
    votes: z.boolean(),
    online: z.boolean(),
    /** Has voted on the student shown (never what). */
    voted: z.boolean(),
  })
  .strict();
export type CouncilLiveParticipantV1 = z.infer<typeof participant>;
/** The counts on the student shown, the ones counted by hand included: as they go while the
 * ballot is open (everyone sees them live), the result once it is closed. */
const tally = z.object({
  approve: z.number().int().min(0),
  reject: z.number().int().min(0),
  voted: z.number().int().min(0),
  voters: z.number().int().min(0),
});

/** The coordinator's view of the room. */
export const councilLiveRoomSchemaV1 = z
  .object({
    code: councilLiveCodeV1,
    phase,
    participants: z.array(participant).max(COUNCIL_LIVE_LIMITS_V1.participants),
    card: councilLiveCardSchemaV1.nullable(),
    ballot,
    tally,
  })
  .strict();
export type CouncilLiveRoomV1 = z.infer<typeof councilLiveRoomSchemaV1>;

/** A phone's view: itself, the student shown, its own vote and, once the ballot opens, the counts. */
export const councilLiveSeatSchemaV1 = z
  .object({
    phase,
    me: z
      .object({
        name: label(COUNCIL_LIVE_LIMITS_V1.name),
        votes: z.boolean(),
      })
      .strict(),
    card: councilLiveCardSchemaV1.nullable(),
    ballot,
    mine: councilLiveChoiceV1.nullable(),
    tally: tally.nullable(),
  })
  .strict();
export type CouncilLiveSeatV1 = z.infer<typeof councilLiveSeatSchemaV1>;

/** The coordinator's commands (signed in, with Desempenho). */
export const councilLiveCommandSchemaV1 = z.discriminatedUnion('operation', [
  // A new room; a reload of the page goes back to its own with `state` (the code in `?sala=`).
  z.object({ operation: z.literal('open') }).strict(),
  z.object({ operation: z.literal('state'), code: councilLiveCodeV1 }).strict(),
  z.object({ operation: z.literal('start'), code: councilLiveCodeV1 }).strict(),
  z
    .object({
      operation: z.literal('show'),
      code: councilLiveCodeV1,
      card: councilLiveCardSchemaV1,
    })
    .strict(),
  z
    .object({
      operation: z.literal('ballot-open'),
      code: councilLiveCodeV1,
      /** The Conselho's counts for the student now: the phones' votes are added to what of them
       * was counted by hand. */
      counted: z.object({ approve: voteCount, reject: voteCount }).strict(),
    })
    .strict(),
  z.object({ operation: z.literal('ballot-close'), code: councilLiveCodeV1 }).strict(),
  z.object({ operation: z.literal('remove'), code: councilLiveCodeV1, participantId }).strict(),
  z
    .object({
      operation: z.literal('voter'),
      code: councilLiveCodeV1,
      participantId,
      votes: z.boolean(),
    })
    .strict(),
  z.object({ operation: z.literal('end'), code: councilLiveCodeV1 }).strict(),
]);
export type CouncilLiveCommandV1 = z.infer<typeof councilLiveCommandSchemaV1>;

/** A phone's requests, without an account. */
export const councilLiveJoinSchemaV1 = z
  .object({ code: councilLiveCodeV1, name: councilLiveNameV1, votes: z.boolean() })
  .strict();
export const councilLiveVoteSchemaV1 = z
  .object({
    studentId: id,
    choice: councilLiveChoiceV1,
  })
  .strict();

export type CouncilLiveFailureV1 =
  'invalid-request' | 'not-found' | 'not-authorized' | 'full' | 'ended' | 'unavailable';
