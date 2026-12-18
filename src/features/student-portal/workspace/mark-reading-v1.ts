import type { SelfResponseV1 } from '../../../../shared/student-portal-contracts/self-v1';
import { isBrilliantMarkV1 } from '../../../../shared/student-portal-contracts/brilliant-seal-v1';

/*
 * How a mark reads on the Portal: its band (Brilhante … Precisa melhorar) and the 60% line. Shared
 * by a discipline's trimesters and its year, so both screens read a mark the same way.
 */
type SubjectV1 = SelfResponseV1['subjects'][number];
type PeriodV1 = SubjectV1['periods'][number];
type PartialV1 = NonNullable<PeriodV1['partials']>[number];

/**
 * A subject lost by a student the Council approved, or whose recovery the Council did not wait
 * for: it reads as the Council's decision and not as "Não aprovado" or "Em recuperação final",
 * which would contradict the result above it (owner, 18/12/2026). Its marks stay as the Banco
 * sends them.
 */
export const approvedByCouncilV1 = (
  subject: SubjectV1,
  profile: Pick<SelfResponseV1['profile'], 'annualSituation'>,
) =>
  profile.annualSituation === 'approved-by-council' &&
  (subject.annualSituation === 'not-approved' || subject.annualSituation === 'recovery-pending');

export type RecoveryV1 = { term: 'T1' | 'T2' | 'T3'; final: PeriodV1['final'] };
const RECOVERY_OF_V1 = { T1: 'REC1', T2: 'REC2', T3: 'REC3' } as const;
/**
 * The recoveries the student sat, by trimester: the server sends one only for a trimester that went
 * to recovery, and only once the result after the recoveries is released.
 */
export function recoveriesOfV1(subject: SubjectV1): RecoveryV1[] {
  return (['T1', 'T2', 'T3'] as const).flatMap((term) => {
    const recovery = subject.periods.find((period) => period.period === RECOVERY_OF_V1[term]);
    return recovery ? [{ term, final: recovery.final }] : [];
  });
}

/** The minimum line of the meter: 60% (the server's meetsMinimum decides the colours). */
export const METER_MINIMUM_PERCENT_V1 = 60;
/**
 * The school's minimum is the server's (`meetsMinimum`), not a constant here. The 60% line is only
 * stated while the published marks agree with it; one that does not (a school with another
 * minimum) hides it rather than give a wrong passing mark.
 */
export function agreesWithSixtyPercentV1(final: PeriodV1['final'] | undefined): boolean {
  if (final?.kind !== 'score' || !final.maximum || final.meetsMinimum === null) return true;
  const reaches = final.value * 100 >= final.maximum * METER_MINIMUM_PERCENT_V1 - 1e-9;
  return reaches === final.meetsMinimum;
}

export type PartialBandV1 = 'needs-work' | 'below' | 'good' | 'excellent' | 'brilliant';
export const PARTIAL_BANDS_V1: Record<PartialBandV1, { label: string }> = {
  'needs-work': { label: 'Precisa melhorar' },
  below: { label: 'Não foi muito bem' },
  good: { label: 'Foi bem' },
  excellent: { label: 'Excelente' },
  brilliant: { label: 'Brilhante' },
};
/** The band of any score: an activity, a trimester or a recovery. None without a classification. */
export function markBandV1(
  mark: PeriodV1['final'],
  brilliantAllowed = false,
): PartialBandV1 | null {
  if (mark.kind !== 'score') return null;
  const { value, maximum, meetsMinimum } = mark;
  if (meetsMinimum === null || !maximum) return null;
  const milli = (amount: number) => Math.round(amount * 1000);
  // Brilhante is the seal's own rule; ≥ 80% ⇔ 5·value ≥ 4·maximum; < 40% ⇔ 5·value < 2·maximum.
  if (brilliantAllowed && isBrilliantMarkV1(mark)) return 'brilliant';
  if (meetsMinimum) return milli(value) * 5 >= milli(maximum) * 4 ? 'excellent' : 'good';
  return milli(value) * 5 < milli(maximum) * 2 ? 'needs-work' : 'below';
}
export function partialBandV1(partial: PartialV1): PartialBandV1 | null {
  if (partial.notDone || (partial.mark.kind === 'score' && partial.mark.value === 0)) return null;
  return markBandV1(partial.mark, partial.assessment === true);
}
