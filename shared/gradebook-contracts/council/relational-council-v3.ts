import { z } from 'zod';
import { isCouncilLiveCodeV1 } from './council-live-basics-v1';
import {
  GRADEBOOK_ACADEMIC_YEAR_MAX_V2,
  GRADEBOOK_ACADEMIC_YEAR_MIN_V2,
} from '../academic-year-v2';
export const RELATIONAL_COUNCIL_LIMITS_V3 = Object.freeze({
  classes: 100,
  students: 150,
  offers: 40,
  /** The characters the classes of a year may bring whole in one answer (the screen refuses an
   * answer of 4,000,000): past it the classes after come with their count alone and are read when
   * chosen. */
  listedChars: 2_500_000,
});

const id = z.number().int().min(1).max(2_147_483_647);
const count = z.number().int().min(0).max(100_000);
const milli = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const year = z
  .number()
  .int()
  .min(GRADEBOOK_ACADEMIC_YEAR_MIN_V2)
  .max(GRADEBOOK_ACADEMIC_YEAR_MAX_V2);
const label = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine((value) => !value.includes('\0'));
// 1 approved, 2 rejected, 3 rejected for absence: the decisions. 4 is what the Conselho recorded
// for the recoveries the sheet left blank: missed (N/C).
const decisionCode = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);
// How many of the Conselho voted for and against the student.
const voteCount = z.number().int().min(0).max(99);
const votes = z.object({ approve: voteCount, reject: voteCount }).strict();
/** A command on one class, carrying nothing else. */
const classCommandV3 = <T extends string>(operation: T) =>
  z
    .object({ contractVersion: z.literal(3), operation: z.literal(operation), year, classId: id })
    .strict();
/** What the coordinator types to clear the whole school: the server refuses it without. */
export const COUNCIL_RESET_SCHOOL_PHRASE_V3 = 'ZERAR ESCOLA';
export const relationalCouncilRequestSchemaV3 = z.discriminatedUnion('operation', [
  // Every class of the year, each with where it stands: one whole reading for each class. With
  // `whole`, each class comes with that reading too, for it to open at once (asked for by the
  // screen that keeps them; a page loaded before it knew of them goes on getting the counts alone).
  // With `recorded`, each class says whether the Conselho recorded anything in it, also when it
  // does not come whole (a page loaded before it knew of it goes on without).
  z
    .object({
      contractVersion: z.literal(3),
      operation: z.literal('classes'),
      year,
      whole: z.literal(true).optional(),
      recorded: z.literal(true).optional(),
    })
    .strict(),
  classCommandV3('workspace'),
  // The meeting of a class opens (the Centro opens each class its vote shows, BN-DEC-066); nothing
  // is recorded before it opens.
  classCommandV3('open'),
  // The Conselho of the class from nothing: every vote, decision and reason of its students goes,
  // and its meeting with them, as if it had never started (BN-DEC-061).
  classCommandV3('reset'),
  // The same for every class of the year at once, all of it or nothing.
  z
    .object({
      contractVersion: z.literal(3),
      operation: z.literal('reset-school'),
      year,
      confirmation: z.literal(COUNCIL_RESET_SCHOOL_PHRASE_V3),
    })
    .strict(),
  // With the meeting open: the votes for and against a student, which decide by majority (a tie
  // decides nothing), and replace whatever was recorded for the student before.
  z
    .object({
      contractVersion: z.literal(3),
      operation: z.literal('vote'),
      year,
      classId: id,
      studentId: id,
      approve: voteCount,
      reject: voteCount,
      /** A result shown in the live room (its code): recorded only while the room still holds it
       * and never over a reason (BN-DEC-118). */
      live: z
        .object({ code: z.string().refine(isCouncilLiveCodeV1) })
        .strict()
        .optional(),
    })
    .strict(),
  // With the meeting open: rejected for absence, or a blank recovery missed (N/C), in place of the
  // votes; none clears what was recorded.
  z
    .object({
      contractVersion: z.literal(3),
      operation: z.literal('reason'),
      year,
      classId: id,
      studentId: id,
      reason: z.enum(['absence', 'no-show']).nullable(),
    })
    .strict(),
]);
export type RelationalCouncilRequestV3 = z.infer<typeof relationalCouncilRequestSchemaV3>;

const reference = z.object({ id, label }).strict();
const grade = z
  .object({
    valueMilli: milli.nullable(),
    state: z.enum([
      'complete',
      'partial',
      'not-recorded',
      'unavailable',
      'not-applicable',
      'recovery-pending',
      'no-show',
      'repeat-failure',
    ]),
    // Whether the mark reaches the year's minimum, in proportion to its own maximum.
    level: z.enum(['at-or-above', 'below', 'not-classified']),
  })
  .strict();
const component = z
  .object({
    offerId: id,
    subject: label,
    terms: z.tuple([grade, grade, grade]),
    // The REC of each term, the year's total before recovery and the total after it.
    termRecoveries: z.tuple([grade, grade, grade]),
    annual: grade,
    recovery: grade,
    result: z.enum([
      'in-progress',
      'approved-direct',
      'recovery-pending',
      'approved-after-recovery',
      'not-approved',
      'failed-no-show',
      'failed-repeat',
      'unavailable',
    ]),
  })
  .strict();
const eligibility = z
  .object({
    eligible: z.boolean(),
    // Why the student is before the Conselho; the other students of the class are not sent.
    code: z.enum([
      'eligible',
      'recovery-pending',
      'failed-no-show',
      'failed-repeat',
      'above-limit',
      'previous-council',
    ]),
    failedComponentCount: count,
    // With `failed-repeat` (reprovado pelo regimento): the year's recoveries and its limit.
    regiment: z.object({ count, limit: count }).strict().optional(),
    // With `above-limit`: the components below the minimum and the year's limit.
    aboveLimit: z.object({ count, limit: count }).strict().optional(),
    // With `recovery-pending`: approved by the previous year's Conselho, so the first component
    // lost fails the year. The vote goes on all the same.
    previousCouncil: z.literal(true).optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if ((value.regiment !== undefined) !== (value.code === 'failed-repeat'))
      ctx.addIssue({ code: 'custom', message: 'regiment only with failed-repeat' });
    if ((value.aboveLimit !== undefined) !== (value.code === 'above-limit'))
      ctx.addIssue({ code: 'custom', message: 'aboveLimit only with above-limit' });
    if (value.previousCouncil && value.code !== 'recovery-pending')
      ctx.addIssue({ code: 'custom', message: 'previousCouncil only with recovery-pending' });
  });
type EligibilityOfV3 = {
  readonly eligibility: { readonly eligible: boolean; readonly code: string };
};
/** Students the Conselho deliberates on: the eligible ones and the ones whose recovery is still
 * to be recorded, since the sheet cannot always say they missed it and the Conselho then does. */
export const relationalCouncilVotableV3 = (student: EligibilityOfV3): boolean =>
  student.eligibility.eligible || student.eligibility.code === 'recovery-pending';
/** Students the Conselho only takes notice of: the ones already failed, for missing a recovery
 * (N/C), by the regimento (R/R), above the year's limit of components below the minimum, or with
 * one lost after the previous year's Conselho approved them (BN-DEC-070). The Conselho sees their
 * year to confirm it; they are not deliberated on and do not enter the counts of the class. */
export const relationalCouncilInformedV3 = (student: EligibilityOfV3): boolean =>
  student.eligibility.code === 'failed-no-show' ||
  student.eligibility.code === 'failed-repeat' ||
  student.eligibility.code === 'above-limit' ||
  student.eligibility.code === 'previous-council';
/** Students whose blank recovery the Conselho may mark as missed (N/C), or has marked. */
export const relationalCouncilBlankRecoveryV3 = (student: {
  readonly eligibility: { readonly code: string };
  readonly decision: { readonly code: number } | null;
}): boolean => student.eligibility.code === 'recovery-pending' || student.decision?.code === 4;

const student = z
  .object({
    id,
    name: label,
    eligibility,
    // What the Conselho recorded that is in force for the student, if anything: a decision for a
    // student it deliberates on, a blank recovery missed or failed by the rules for one it takes
    // notice of.
    decision: z.object({ code: decisionCode }).strict().nullable(),
    // The votes counted for the student, while they are what is recorded.
    votes: votes.nullable(),
    components: z.array(component).max(RELATIONAL_COUNCIL_LIMITS_V3.offers),
  })
  .strict();
// `total` counts the whole class; `students` brings only who is before the Conselho. The other
// counts are of the students it deliberates on, except `forInformation`.
const summary = z
  .object({
    total: count,
    decided: count,
    pending: count,
    approved: count,
    rejected: count,
    absence: count,
    forInformation: count,
  })
  .strict();
const workspace = z
  .object({
    context: z.object({ year }).strict(),
    // The full name ("6º ANO A") is shown under the student.
    classGroup: reference.extend({ name: label }),
    session: z.object({ state: z.enum(['not-opened', 'open', 'closed']) }).strict(),
    summary,
    students: z.array(student).max(RELATIONAL_COUNCIL_LIMITS_V3.students),
  })
  .strict()
  .superRefine((value, ctx) => {
    const votable = value.students.filter(relationalCouncilVotableV3);
    if (
      value.summary.total < value.students.length ||
      value.students.some(
        (item) => !relationalCouncilVotableV3(item) && !relationalCouncilInformedV3(item),
      ) ||
      value.summary.decided !== votable.filter((item) => item.decision !== null).length ||
      value.summary.pending !== votable.filter((item) => item.decision === null).length ||
      value.summary.forInformation !== value.students.filter(relationalCouncilInformedV3).length
    ) {
      ctx.addIssue({ code: 'custom', message: 'workspace summary mismatch' });
    }
  });
export type RelationalCouncilWorkspaceV3 = z.infer<typeof workspace>;
export type RelationalCouncilStudentV3 = RelationalCouncilWorkspaceV3['students'][number];

const failureState = z.enum([
  'invalid-request',
  'not-authorized',
  'not-found',
  'unavailable',
  'scope-too-large',
  // A result of the live room it no longer holds (cleared, changed since) or of a student with a
  // reason: nothing to record, and nothing wrong (BN-DEC-118).
  'superseded',
]);
export type RelationalCouncilFailureV3 = z.infer<typeof failureState>;
/** Where a class stands: the students it deliberates on, approved, rejected (by the Conselho or
 * for absence) and still without a decision, and the students it only takes notice of. */
const tally = z
  .object({ approved: count, rejected: count, pending: count, forInformation: count })
  .strict();
export type RelationalCouncilTallyV3 = z.infer<typeof tally>;
export const relationalCouncilTallyV3 = (
  summary: RelationalCouncilWorkspaceV3['summary'],
): RelationalCouncilTallyV3 => ({
  approved: summary.approved,
  rejected: summary.rejected + summary.absence,
  pending: summary.pending,
  forInformation: summary.forInformation,
});

export const relationalCouncilResponseSchemaV3 = z.union([
  z.object({ contractVersion: z.literal(3), state: failureState }).strict(),
  z
    .object({
      contractVersion: z.literal(3),
      state: z.literal('ready'),
      operation: z.literal('classes'),
      year,
      classes: z
        // `tally` is absent only when the class could not be read. `workspace` is the class whole,
        // as its own reading gives it, when asked for; absent past `listedChars`. `recorded`, when
        // asked for, goes with every class read (see `relationalCouncilRecordedV3`).
        .array(
          reference.extend({
            tally: tally.optional(),
            workspace: workspace.optional(),
            recorded: z.boolean().optional(),
          }),
        )
        .max(RELATIONAL_COUNCIL_LIMITS_V3.classes),
    })
    .strict(),
  z
    .object({
      contractVersion: z.literal(3),
      state: z.literal('ready'),
      operation: z.enum(['workspace', 'open', 'reset', 'vote', 'reason']),
      workspace,
    })
    .strict(),
  // The classes are read again after it.
  z
    .object({
      contractVersion: z.literal(3),
      state: z.literal('ready'),
      operation: z.literal('reset-school'),
      year,
    })
    .strict(),
]);
export type RelationalCouncilResponseV3 = z.infer<typeof relationalCouncilResponseSchemaV3>;
/** A component's year as the Conselho reads it; the Ficha shows the same. */
export { component as relationalCouncilComponentSchemaV3 };

/** Whether the Conselho recorded anything for the students of a class: a decision, votes (a tie
 * included) or a reason. */
export const relationalCouncilRecordedV3 = (workspace: RelationalCouncilWorkspaceV3) =>
  workspace.students.some((student) => student.decision !== null || student.votes !== null);

export function relationalCouncilResponseMatchesV3(
  request: RelationalCouncilRequestV3,
  response: RelationalCouncilResponseV3,
): boolean {
  if (response.state !== 'ready') return true;
  if (response.operation !== request.operation) return false;
  if (request.operation === 'classes')
    return (
      response.operation === 'classes' &&
      response.year === request.year &&
      response.classes.every(
        (item) =>
          (!item.workspace ||
            (item.workspace.context.year === request.year &&
              item.workspace.classGroup.id === item.id)) &&
          (request.recorded === true
            ? (item.tally === undefined) === (item.recorded === undefined)
            : item.recorded === undefined),
      )
    );
  if (request.operation === 'reset-school')
    return response.operation === 'reset-school' && response.year === request.year;
  return (
    'workspace' in response &&
    response.workspace.context.year === request.year &&
    response.workspace.classGroup.id === request.classId
  );
}
