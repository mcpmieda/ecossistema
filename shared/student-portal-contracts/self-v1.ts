import { z } from 'zod';
import { STUDENT_NAME_MAX_LENGTH_V1 } from '../student-identity/student-identity-v1';
import {
  academicLinkV1,
  instantV1,
  periodV1,
  portalIdV1,
  portalYearV1,
  revisionsV1,
} from './core-v1';
import { termClosingSummaryV1, termClosingV1 } from './term-closing-v1';

export const markV1 = z.discriminatedUnion('kind', [
  z
    .object({
      kind: z.literal('score'),
      value: z.number().finite().nonnegative(),
      maximum: z.number().finite().nonnegative().nullable(),
      meetsMinimum: z.boolean().nullable(),
      // The passing mark in points of a trimester, its recovery or the year, from the BN's minimum
      // (never worked out in the browser).
      minimum: z.number().finite().nonnegative().nullable().optional(),
    })
    .strict(),
  z.object({ kind: z.literal('nc') }).strict(),
  z.object({ kind: z.literal('absent') }).strict(),
  z.object({ kind: z.literal('rr') }).strict(),
  z.object({ kind: z.literal('recovery-pending') }).strict(),
]);
export const subjectV1 = z
  .object({
    subjectId: z.number().int().positive(),
    label: z.string().min(1).max(120),
    order: z.number().int().nonnegative(),
    periods: z
      .array(
        z
          .object({
            period: periodV1,
            final: markV1,
            // AV1, AV2, parallel recovery, ten qualitative activities and those of the class the
            // student left are all legitimate.
            partials: z
              .array(
                z
                  .object({
                    assessmentId: z.number().int().positive(),
                    label: z.string().min(1).max(120),
                    mark: markV1,
                    notDone: z.literal(true).optional(),
                    // The parallel exam (slot 3), whatever the teacher named it.
                    parallel: z.literal(true).optional(),
                    // The trimester's two assessments (columns R and S, slots 1 and 2), whatever
                    // names the Banco de Notas settings give them.
                    assessment: z.literal(true).optional(),
                  })
                  .strict()
                  .refine(
                    (value) => !value.notDone || value.mark.kind === 'absent',
                    'Observation/value mismatch',
                  ),
              )
              .max(14)
              .optional(),
          })
          .strict(),
      )
      .max(6)
      .refine((v) => new Set(v.map((p) => p.period)).size === v.length, 'Duplicate period'),
    officialOutcome: z.enum(['approved', 'failed', 'failed-attendance']).optional(),
    // The subject's total for the year (annualTotalV1): the three trimesters before the release
    // after the recoveries, the official U after it.
    annualTotal: markV1.optional(),
    // Official per-subject classification. Before the final disclosure only `recovery-pending`
    // and `approved-direct` may be present, with the T3; the Portal shows a chip only for the first.
    annualSituation: z
      .enum([
        'recovery-pending',
        'approved-direct',
        'approved-after-recovery',
        'not-approved',
        'failed-no-show',
        'failed-repeat',
      ])
      .optional(),
    // Fechamento do trimestre: codes only, one per closed trimester. A closed but not yet
    // released trimester may carry a closing without periods (spec R2).
    closings: z
      .array(termClosingV1)
      .max(3)
      .refine((v) => new Set(v.map((c) => c.period)).size === v.length, 'Duplicate closing')
      .optional(),
  })
  .strict();
const worthV1 = z
  .object({ maximum: z.number().finite().positive(), minimum: z.number().finite().positive() })
  .strict();
export const selfResponseV1 = z
  .object({
    contractVersion: z.literal(1),
    requestId: portalIdV1,
    state: z.enum(['ready', 'no-publication']),
    profile: z
      .object({
        accountId: portalIdV1,
        link: academicLinkV1,
        name: z.string().min(1).max(STUDENT_NAME_MAX_LENGTH_V1),
        classLabel: z.string().min(1).max(80),
        academicState: z.enum(['regular', 'special', 'assisted']),
        result: z.enum([
          'in-progress',
          'approved',
          'failed',
          'failed-attendance',
          'not-applicable',
        ]),
        // Official annual situation with its exact institutional wording. Optional so legacy
        // projections stay valid; before the final disclosure only the result before the
        // recoveries may appear (`in-recovery`, `approved-direct`, `approved-special`).
        annualSituation: z
          .enum([
            'in-recovery',
            'approved-direct',
            'approved-after-recovery',
            'approved-special',
            'approved-by-council',
            'failed-after-recovery',
            'failed-no-show',
            'failed-repeat',
            'failed-by-council',
            'failed-by-absence',
          ])
          .optional(),
        // With `failed-repeat` (reprovado pelo regimento): how many recoveries the year allows.
        regimentLimit: z.number().int().min(1).max(999).optional(),
      })
      .strict(),
    revisions: revisionsV1,
    generatedAt: instantV1,
    // What the year and each trimester are worth, in points, and the mark that passes each: for what
    // no mark on the page says yet (the goal of the year, a trimester without marks). As the edition
    // was made with them; absent in the years of workbooks, whose editions do not carry them.
    points: worthV1.extend({ T1: worthV1, T2: worthV1, T3: worthV1 }).optional(),
    subjects: z.array(subjectV1).max(100),
    // One summary per trimester with closings, oldest first; never two for the same trimester.
    closingSummaries: z
      .array(termClosingSummaryV1)
      .max(3)
      .refine((v) => new Set(v.map((s) => s.period)).size === v.length, 'Duplicate summary')
      .optional(),
    // The school years the student may read, the one that opens first; only when there is more than
    // one, so there is something to choose.
    years: z.array(portalYearV1).min(2).optional(),
    // Política Frequência. Only `true` shows the attendance section;
    // absent (a server before this field) keeps it hidden.
    showFrequency: z.boolean().optional(),
    // Política Horário. Only `true` shows the "Horário" tab.
    showSchedule: z.boolean().optional(),
    // Política Ocorrências. Only `true` shows the "Ocorrências" tab.
    showIncidents: z.boolean().optional(),
  })
  .strict()
  .superRefine((v, ctx) => {
    if (v.state === 'no-publication' && v.subjects.length)
      ctx.addIssue({ code: 'custom', path: ['subjects'], message: 'Unpublished data' });
    if (v.profile.academicState === 'assisted' && v.profile.result !== 'not-applicable')
      ctx.addIssue({
        code: 'custom',
        path: ['profile', 'result'],
        message: 'No global outcome for assisted student',
      });
    if (v.profile.academicState === 'assisted' && v.profile.annualSituation !== undefined)
      ctx.addIssue({
        code: 'custom',
        path: ['profile', 'annualSituation'],
        message: 'No annual situation for assisted student',
      });
  });
export type SelfResponseV1 = z.infer<typeof selfResponseV1>;
/** Enrolled, with the lessons still to begin: who the student is and the first school day, nothing
 * else (the class shows on that day). */
export const selfWaitingV1 = z
  .object({
    contractVersion: z.literal(1),
    requestId: portalIdV1,
    state: z.literal('not-started'),
    profile: z
      .object({ accountId: portalIdV1, name: z.string().min(1).max(STUDENT_NAME_MAX_LENGTH_V1) })
      .strict(),
    startsOn: z.iso.date(),
  })
  .strict();
export type SelfWaitingV1 = z.infer<typeof selfWaitingV1>;

type AnnualSituationV1 = NonNullable<SelfResponseV1['profile']['annualSituation']>;
type SubjectSituationV1 = NonNullable<SelfResponseV1['subjects'][number]['annualSituation']>;
const EARLY_ANNUAL_V1: ReadonlySet<AnnualSituationV1> = new Set([
  'in-recovery',
  'approved-direct',
  'approved-special',
  'failed-repeat',
]);
/**
 * The result as it stands before the recoveries. Every other situation comes from the recoveries
 * or the Council, so the student went to recovery: until the result after it is released they
 * read EM RECUPERAÇÃO, never a "reprovado" while the year can still change (owner, 08/12/2026).
 */
/** Approved before the recoveries: the whole result is already there, "Aprovado" included. */
export const approvedEarlyV1 = (situation: AnnualSituationV1 | undefined) =>
  situation === 'approved-direct' || situation === 'approved-special';
/** The coarse result before the final disclosure: failed by the regimento, approved directly, or
 * still in progress. */
export function earlyResultV1(situation: AnnualSituationV1 | undefined) {
  if (situation === 'failed-repeat') return 'failed' as const;
  return approvedEarlyV1(situation) ? ('approved' as const) : ('in-progress' as const);
}
/** The year's limit goes with the regimento's situation only, for the sentence under it. */
export const regimentLimitOfV1 = (
  situation: AnnualSituationV1 | undefined,
  limit: number | undefined,
) => (situation === 'failed-repeat' && limit !== undefined ? { regimentLimit: limit } : {});
export function earlyAnnualSituationV1(situation: AnnualSituationV1): AnnualSituationV1 {
  return EARLY_ANNUAL_V1.has(situation) ? situation : 'in-recovery';
}
export function earlySubjectSituationV1(situation: SubjectSituationV1): SubjectSituationV1 {
  return situation === 'approved-direct' || situation === 'failed-repeat'
    ? situation
    : 'recovery-pending';
}

type MarkV1 = z.infer<typeof markV1>;
type SubjectPeriodV1 = SelfResponseV1['subjects'][number]['periods'][number];
const YEAR_TERMS_V1 = ['T1', 'T2', 'T3'] as const;
/**
 * The subject's total for the year, on the Boletim's "Ano" tab (owner, 08/12/2026). Before the
 * release after the recoveries, the three trimesters added up (the BN's own total before the
 * recoveries); after it, the official U. Whether it reaches the minimum is the BN's own
 * classification of the subject, never worked out here; unknown without one.
 */
export function annualTotalV1(input: {
  /** The trimesters the student sees. */
  periods: readonly SubjectPeriodV1[];
  /** The official U, with its authority; used only once released. */
  official: MarkV1 | undefined;
  situation: SubjectSituationV1 | undefined;
  released: boolean;
}): MarkV1 | undefined {
  const terms = YEAR_TERMS_V1.map(
    (term) => input.periods.find((period) => period.period === term)?.final,
  );
  const scores = terms.filter(
    (mark): mark is Extract<MarkV1, { kind: 'score' }> => mark?.kind === 'score',
  );
  // The year is its three trimesters added up, in what it is worth and in the mark that passes it.
  // Thousandths, as the BN adds them, so 18.5 + 16.3 never reads 34.800000000000004.
  const year = (of: (mark: (typeof scores)[number]) => number | null | undefined) =>
    scores.length === 3 && scores.every((mark) => of(mark) != null)
      ? scores.reduce((total, mark) => total + Math.round(of(mark)! * 1000), 0) / 1000
      : null;
  const maximum = year((mark) => mark.maximum);
  const passing = year((mark) => mark.minimum);
  const minimum = passing === null ? {} : { minimum: passing };
  let meetsMinimum: boolean | null = null;
  if (input.situation === 'approved-direct' || input.situation === 'approved-after-recovery')
    meetsMinimum = true;
  else if (input.situation !== undefined) meetsMinimum = false;
  if (input.released) {
    const official = input.official;
    return official?.kind === 'score'
      ? { kind: 'score', value: official.value, maximum, meetsMinimum, ...minimum }
      : undefined;
  }
  const value = year((mark) => mark.value);
  return value === null ? undefined : { kind: 'score', value, maximum, meetsMinimum, ...minimum };
}
