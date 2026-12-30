import { z } from 'zod';
import { PT_BR_UP_TO_3_DECIMALS_V1 } from '../../locale-format-v1';

const milli = z.number().int().positive().max(1_000_000);
const term = z
  .object({ maximumMilli: milli, qualitativeMilli: milli, firstAssessmentMilli: milli })
  .strict();
/**
 * What a school year is graded with, in thousandths of a point, as the school sets it in Banco de Notas
 * › Configurações: what the year is worth, the minimum that approves and, by trimester, what it is
 * worth, how much of it is of the activities and of the 1st assessment; the 2nd is worth the rest.
 * Every calculation, reading and screen takes them from here: no grade's worth is written in the code.
 */
export const yearPointsSchemaV1 = z
  .object({
    annualMaximumMilli: milli,
    minimumApprovalMilli: milli,
    terms: z.tuple([term, term, term]),
  })
  .strict();
export type YearPointsV1 = z.infer<typeof yearPointsSchemaV1>;
/** The year's line: the minimum in proportion to the whole, for any mark against its own maximum. */
export type YearMinimumV1 = Pick<YearPointsV1, 'annualMaximumMilli' | 'minimumApprovalMilli'>;

/** What the two assessments of a trimester are worth together, and the parallel test that takes their
 * place. */
export const quantitativeMilliV1 = ({
  maximumMilli,
  qualitativeMilli,
}: Pick<YearPointsV1['terms'][number], 'maximumMilli' | 'qualitativeMilli'>) =>
  maximumMilli - qualitativeMilli;

/** The places the activities of a trimester have. */
export const MOST_ACTIVITIES_V1 = 10;
/** An activity the school leaves ready for the teachers, in its place among the trimester's. */
export type ReadyActivityV1 = {
  term: 1 | 2 | 3;
  position: number;
  name: string | null;
  maximumMilli: number | null;
};

/** What the school may type, so that a slip of the finger is not saved. */
const LIMITS_V1 = { annual: [10, 1000], percent: [30, 90] } as const;
export const pointsTextV1 = (valueMilli: number) =>
  PT_BR_UP_TO_3_DECIMALS_V1.format(valueMilli / 1000);
/** What does not add up in the points the school typed, by trimester (0, the year), in the words the
 * screen shows; the server saves only what has none. */
export function yearPointsProblemsV1(
  { annualMaximumMilli: annual, minimumApprovalMilli: minimum, terms }: YearPointsV1,
  activities: readonly ReadyActivityV1[],
): { term: 0 | 1 | 2 | 3; message: string }[] {
  const problems: ReturnType<typeof yearPointsProblemsV1> = [];
  const [least, most] = LIMITS_V1.annual;
  if (annual < least * 1000 || annual > most * 1000)
    problems.push({ term: 0, message: `O ano vale de ${least} a ${most} pontos.` });
  const [low, high] = LIMITS_V1.percent;
  if (minimum * 100 < annual * low || minimum * 100 > annual * high)
    problems.push({ term: 0, message: `A aprovação fica entre ${low}% e ${high}%.` });
  const sum = terms.reduce((total, { maximumMilli }) => total + maximumMilli, 0);
  if (sum !== annual)
    problems.push({
      term: 0,
      message: `Os trimestres somam ${pointsTextV1(sum)}, mas o ano vale ${pointsTextV1(annual)}.`,
    });
  terms.forEach(({ maximumMilli, qualitativeMilli, firstAssessmentMilli }, index) => {
    const at = (index + 1) as 1 | 2 | 3;
    if (qualitativeMilli + firstAssessmentMilli >= maximumMilli)
      problems.push({ term: at, message: 'As partes passam do que o trimestre vale.' });
    // The year's minimum is its trimesters' added up (annualTotalV1), so each has to be exact.
    if ((maximumMilli * minimum) % annual !== 0)
      problems.push({
        term: at,
        message: 'Com esse percentual, o mínimo do trimestre não dá um valor exato.',
      });
    const given = activities.reduce(
      (total, activity) => total + (activity.term === at ? (activity.maximumMilli ?? 0) : 0),
      0,
    );
    if (given > qualitativeMilli)
      problems.push({
        term: at,
        message: `As atividades somam ${pointsTextV1(given)}, mas o qualitativo vale ${pointsTextV1(qualitativeMilli)}.`,
      });
  });
  return problems;
}
