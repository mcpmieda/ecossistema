// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  councilRecordV1,
  councilTotalMilliV1,
  effectiveCouncilDecisionV1,
  resolveSimplifiedAnnualOutcomeV1,
  type SimplifiedEnrollmentStatusV1,
} from '../../../../src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1';
import type { SimplifiedComponentRecoveryOutcomeV1 } from '../../../../src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1';

function component(
  classification: SimplifiedComponentRecoveryOutcomeV1['classification'],
): SimplifiedComponentRecoveryOutcomeV1 {
  return {
    originalTotalMilli: 0,
    recoveryRequired: classification !== 'approved-direct',
    recoveryTerms: {
      1: { term: 1, applicable: false, source: null, replacementMilli: 0 },
      2: { term: 2, applicable: false, source: null, replacementMilli: 0 },
      3: { term: 3, applicable: false, source: null, replacementMilli: 0 },
    },
    postRecoveryTotalMilli:
      classification === 'recovery-pending' ||
      classification === 'failed-no-show' ||
      classification === 'failed-repeat'
        ? null
        : 0,
    provisionalTotalMilli: null,
    classification,
  };
}

function resolve(input: {
  readonly status?: SimplifiedEnrollmentStatusV1;
  readonly components?: readonly SimplifiedComponentRecoveryOutcomeV1[];
  readonly maxCouncilComponents?: number;
  readonly previousCouncilApproval?: boolean;
}) {
  return resolveSimplifiedAnnualOutcomeV1({
    status: input.status ?? null,
    components: input.components ?? [],
    maxCouncilComponents: input.maxCouncilComponents ?? 2,
    previousCouncilApproval: input.previousCouncilApproval ?? false,
  });
}

describe('simplified annual outcome v1', () => {
  it('applies the approved special-status precedence before academic calculations', () => {
    expect(resolve({ status: 2 }).visibleResult).toBeNull();
    expect(resolve({ status: 5 }).visibleResult).toBe('FALECIDO');
    expect(resolve({ status: 4 }).visibleResult).toBe('TRANSFERIDO');
    expect(resolve({ status: 3 }).visibleResult).toBe('DESISTENTE');
    expect(resolve({ status: 1 }).visibleResult).toBe('APROVADO');
  });

  it('keeps regular students in progress until component facts are ready', () => {
    expect(resolve({ components: [] })).toMatchObject({
      state: 'in-progress',
      visibleResult: 'EM CURSO',
      reasons: ['components:not-yet-available'],
    });
  });

  it('returns EM RECUPERAÇÃO while any component still awaits final recovery', () => {
    expect(
      resolve({ components: [component('approved-direct'), component('recovery-pending')] }),
    ).toMatchObject({
      state: 'recovery',
      visibleResult: 'EM RECUPERAÇÃO',
    });
  });

  it('distinguishes direct approval from approval after recovery', () => {
    expect(
      resolve({ components: [component('approved-direct'), component('approved-direct')] })
        .visibleResult,
    ).toBe('APROVADO DIRETO');
    expect(
      resolve({ components: [component('approved-direct'), component('approved-after-recovery')] })
        .visibleResult,
    ).toBe('APROVADO PELA RECUPERAÇÃO');
  });

  it('makes a required REC N/C final and ineligible for Council', () => {
    expect(
      resolve({ components: [component('failed-no-show'), component('approved-direct')] }),
    ).toMatchObject({
      state: 'final',
      visibleResult: 'REPROVADO POR NÃO COMPARECIMENTO',
      councilEligibility: 'not-eligible',
    });
  });

  it('makes the regimento (R/R) REPROVADO PELO REGIMENTO and ineligible even while another recovery is pending', () => {
    expect(
      resolve({ components: [component('recovery-pending'), component('failed-repeat')] }),
    ).toMatchObject({
      state: 'final',
      visibleResult: 'REPROVADO PELO REGIMENTO',
      councilEligibility: 'not-eligible',
      reasons: ['regiment'],
    });
  });

  it('enforces the configured failed-component Council limit', () => {
    expect(
      resolve({
        components: [
          component('not-approved'),
          component('not-approved'),
          component('not-approved'),
        ],
        maxCouncilComponents: 2,
      }),
    ).toMatchObject({
      state: 'final',
      visibleResult: 'REPROVADO APÓS RECUPERAÇÃO',
      councilEligibility: 'not-eligible',
      failedComponentCount: 3,
    });
  });

  it('exposes Council eligibility from the selected annual result only', () => {
    expect(
      resolve({ components: [component('not-approved')], maxCouncilComponents: 2 }),
    ).toMatchObject({
      state: 'council-eligible',
      visibleResult: null,
      councilEligibility: 'eligible',
    });
  });

  it('treats ESTAVA_NO as a current regular binding and rejects historical FOI_PARA', () => {
    expect(resolve({ status: 7, components: [component('approved-direct')] }).visibleResult).toBe(
      'APROVADO DIRETO',
    );
    expect(() => resolve({ status: 6, components: [component('approved-direct')] })).toThrow(
      /FOI_PARA/u,
    );
  });

  it('keeps a Council decision only while the student is still sent to the Council', () => {
    const decided = 2; // REPROVADO PELO CONSELHO, recorded earlier
    const eligible = resolve({
      components: [component('not-approved'), component('approved-direct')],
    });
    expect(eligible.councilEligibility).toBe('eligible');
    expect(effectiveCouncilDecisionV1(null, eligible, decided)).toBe(2);
    // A corrected grade approves the student: the old decision no longer applies.
    const approved = resolve({
      components: [component('approved-after-recovery'), component('approved-direct')],
    });
    expect(effectiveCouncilDecisionV1(null, approved, decided)).toBeNull();
    // Failing more components than the limit, R/R and terminal statuses also leave it out.
    const aboveLimit = resolve({
      components: [component('not-approved'), component('not-approved'), component('not-approved')],
    });
    expect(effectiveCouncilDecisionV1(null, aboveLimit, 1)).toBeNull();
    expect(
      effectiveCouncilDecisionV1(null, resolve({ components: [component('failed-repeat')] }), 1),
    ).toBeNull();
    expect(
      effectiveCouncilDecisionV1(
        4,
        resolve({ status: 4, components: [component('not-approved')] }),
        1,
      ),
    ).toBeNull();
    expect(effectiveCouncilDecisionV1(null, null, 1)).toBeNull();
  });

  it('keeps a failure for absence until the Council changes it, whatever the grades', () => {
    // BN-DEC-108: the absences do not change with a grade that comes later.
    const approved = resolve({
      components: [component('approved-after-recovery'), component('approved-direct')],
    });
    expect(effectiveCouncilDecisionV1(null, approved, 3)).toBe(3);
    expect(effectiveCouncilDecisionV1(null, approved, 2)).toBeNull();
    const regiment = resolve({ status: 7, components: [component('failed-repeat')] });
    expect(effectiveCouncilDecisionV1(7, regiment, 3)).toBe(3);
    expect(effectiveCouncilDecisionV1(null, null, 3)).toBe(3);
    // Who left, the special and the assisted have their year by their status.
    for (const status of [1, 2, 3, 4, 5] as const)
      expect(effectiveCouncilDecisionV1(status, resolve({ status }), 3)).toBeNull();
  });

  it('keeps a Council decision for a student whose recovery is still to be recorded', () => {
    const pending = resolve({
      components: [component('recovery-pending'), component('approved-direct')],
    });
    expect(pending.state).toBe('recovery');
    expect(effectiveCouncilDecisionV1(null, pending, 1)).toBe(1);
    // A recovery still to come takes back no N/C.
    const settled = resolve({
      components: [component('recovery-pending'), component('failed-no-show')],
    });
    expect(settled).toMatchObject({ state: 'final', councilEligibility: 'not-eligible' });
    expect(effectiveCouncilDecisionV1(null, settled, 1)).toBeNull();
  });

  it('splits what the Council recorded into a decision or a blank recovery for the calculation', () => {
    expect([null, 1, 2, 3, 4, 5].map(councilRecordV1)).toEqual([
      { decision: null, missingRecovery: undefined },
      { decision: 1, missingRecovery: undefined },
      { decision: 2, missingRecovery: undefined },
      { decision: 3, missingRecovery: undefined },
      { decision: null, missingRecovery: 'NC' },
      { decision: null, missingRecovery: undefined },
    ]);
  });

  // BN-DEC-070, as BN-DEC-099 changed it: the decision table, row by row (invented data).
  describe('council rules decision table (BN-DEC-070/099)', () => {
    const nap = () => component('not-approved');
    const pend = () => component('recovery-pending');
    const nc = () => component('failed-no-show');
    const rr = () => component('failed-repeat');
    const dir = () => component('approved-direct');
    const rec = () => component('approved-after-recovery');
    const aboveLimit = {
      state: 'final',
      visibleResult: 'REPROVADO APÓS RECUPERAÇÃO',
      councilEligibility: 'not-eligible',
      councilBlock: 'above-limit',
    } as const;
    const previousFinal = {
      state: 'final',
      visibleResult: 'REPROVADO APÓS RECUPERAÇÃO',
      councilEligibility: 'not-eligible',
      councilBlock: 'previous-council',
    } as const;
    const previousPending = {
      state: 'recovery',
      visibleResult: 'EM RECUPERAÇÃO',
      councilEligibility: 'not-applicable',
      councilBlock: 'previous-council',
    } as const;

    const missed = {
      state: 'final',
      visibleResult: 'REPROVADO POR NÃO COMPARECIMENTO',
      councilEligibility: 'not-eligible',
    } as const;

    it('1: above the limit with a recovery still blank fails at once', () => {
      expect(resolve({ components: [nap(), nap(), nap(), pend()] })).toMatchObject(aboveLimit);
    });
    it('2: above the limit fails', () => {
      expect(resolve({ components: [nap(), nap(), nap()] })).toMatchObject(aboveLimit);
    });
    it('3: one N/C fails at once, above the limit or with a recovery still blank', () => {
      const annual = resolve({ components: [nap(), nap(), nap(), pend(), nc()] });
      expect(annual).toMatchObject(missed);
      expect(resolve({ components: [dir(), pend(), nc()] })).toMatchObject(missed);
      expect(annual.councilBlock).toBeUndefined();
    });
    it('4: limit 0 sends any number of failed components to the Council', () => {
      const annual = resolve({
        components: Array.from({ length: 5 }, nap),
        maxCouncilComponents: 0,
      });
      expect(annual).toMatchObject({
        state: 'council-eligible',
        visibleResult: null,
        councilEligibility: 'eligible',
        reasons: ['failed-components:5:council-limit-off'],
      });
      expect(annual.councilBlock).toBeUndefined();
    });
    it('5: limit 0 with a recovery still blank waits for it', () => {
      const annual = resolve({ components: [nap(), pend()], maxCouncilComponents: 0 });
      expect(annual).toMatchObject({
        state: 'recovery',
        visibleResult: 'EM RECUPERAÇÃO',
        councilEligibility: 'not-applicable',
      });
      expect(annual.councilBlock).toBeUndefined();
    });
    it('6: within the limit goes to the Council', () => {
      const annual = resolve({ components: [nap(), nap()] });
      expect(annual).toMatchObject({
        state: 'council-eligible',
        visibleResult: null,
        councilEligibility: 'eligible',
        reasons: ['failed-components:2:within-council-limit:2'],
      });
      expect(annual.councilBlock).toBeUndefined();
    });
    it('7: approved by the previous Council, within the limit, fails', () => {
      expect(resolve({ components: [nap(), nap()], previousCouncilApproval: true })).toMatchObject({
        ...previousFinal,
        reasons: ['previous-council'],
      });
    });
    it('8: approved by the previous Council and one component lost fails, whatever is blank', () => {
      expect(resolve({ components: [nap(), pend()], previousCouncilApproval: true })).toMatchObject(
        previousFinal,
      );
    });
    it('9: an N/C prevails over the previous Council', () => {
      const annual = resolve({
        components: [nap(), pend(), nc()],
        previousCouncilApproval: true,
      });
      expect(annual).toMatchObject(missed);
      expect(annual.councilBlock).toBeUndefined();
    });
    it('10: approved by the previous Council can still pass the recovery', () => {
      const annual = resolve({ components: [rec(), dir()], previousCouncilApproval: true });
      expect(annual).toMatchObject({
        state: 'final',
        visibleResult: 'APROVADO PELA RECUPERAÇÃO',
        councilEligibility: 'not-applicable',
      });
      expect(annual.councilBlock).toBeUndefined();
    });
    it('11: the previous Council stays the reason when more components are lost', () => {
      expect(
        resolve({ components: [nap(), nap(), nap()], previousCouncilApproval: true }),
      ).toMatchObject(previousFinal);
    });
    it('12: the regimento comes first, whatever the limit', () => {
      for (const maxCouncilComponents of [0, 2]) {
        const annual = resolve({
          components: [rr(), nap()],
          maxCouncilComponents,
          previousCouncilApproval: true,
        });
        expect(annual).toMatchObject({
          state: 'final',
          visibleResult: 'REPROVADO PELO REGIMENTO',
          councilEligibility: 'not-eligible',
        });
        expect(annual.councilBlock).toBeUndefined();
      }
    });
    it('13: the enrolment status comes first, whatever the limit', () => {
      for (const maxCouncilComponents of [0, 2]) {
        const annual = resolve({
          status: 3,
          components: [nap()],
          maxCouncilComponents,
          previousCouncilApproval: true,
        });
        expect(annual).toMatchObject({
          state: 'final',
          visibleResult: 'DESISTENTE',
          councilEligibility: 'not-applicable',
        });
        expect(annual.councilBlock).toBeUndefined();
      }
    });
    it('14: limit 0 and approved by the previous Council fails', () => {
      expect(
        resolve({
          components: [nap(), nap()],
          maxCouncilComponents: 0,
          previousCouncilApproval: true,
        }),
      ).toMatchObject(previousFinal);
    });
    it('15: approved by the previous Council with only a blank recovery goes to the vote', () => {
      expect(resolve({ components: [dir(), pend()], previousCouncilApproval: true })).toMatchObject(
        previousPending,
      );
    });
    it('follows the hierarchy the owner gave in every combination of results (BN-DEC-099)', () => {
      // His words, in order: the regimento; one N/C; three or more lost; approved by the previous
      // Conselho and one lost; a recovery still to come, the vote, also for who that Conselho
      // approved (BN-DEC-100); all passed; one or two lost, the vote.
      const expected = (
        count: { rr: number; nc: number; nap: number; pend: number; rec: number },
        marked: boolean,
      ): readonly [string | null, boolean] => {
        if (count.rr > 0) return ['REPROVADO PELO REGIMENTO', false];
        if (count.nc > 0) return ['REPROVADO POR NÃO COMPARECIMENTO', false];
        if (count.nap >= 3) return ['REPROVADO APÓS RECUPERAÇÃO', false];
        if (marked && count.nap > 0) return ['REPROVADO APÓS RECUPERAÇÃO', false];
        if (count.pend > 0) return ['EM RECUPERAÇÃO', true];
        if (count.nap > 0) return [null, true];
        return [count.rec > 0 ? 'APROVADO PELA RECUPERAÇÃO' : 'APROVADO DIRETO', false];
      };
      const made = { rr, nc, nap, pend, rec };
      const kinds = ['rr', 'nc', 'nap', 'pend', 'rec'] as const;
      let checked = 0;
      for (const marked of [false, true])
        for (let code = 0; code < 5 ** kinds.length; code += 1) {
          // Zero to four components of each kind, with at least one approved without recovery.
          const amounts = kinds.map((_, index) => Math.floor(code / 5 ** index) % 5);
          const count = Object.fromEntries(
            kinds.map((kind, index) => [kind, amounts[index]!]),
          ) as Record<(typeof kinds)[number], number>;
          const annual = resolve({
            components: [
              dir(),
              ...kinds.flatMap((kind) => Array.from(Array(count[kind]), made[kind])),
            ],
            previousCouncilApproval: marked,
          });
          const votes = effectiveCouncilDecisionV1(null, annual, 1) === 1;
          expect([annual.visibleResult, votes], JSON.stringify({ ...count, marked })).toEqual(
            expected(count, marked),
          );
          checked += 1;
        }
      expect(checked).toBe(2 * 5 ** 5);
    });
    it('honours a recorded decision only where the Council still deliberates', () => {
      const row = (components: SimplifiedComponentRecoveryOutcomeV1[], previous: boolean) =>
        resolve({ components, previousCouncilApproval: previous });
      expect(effectiveCouncilDecisionV1(null, row([nap(), nap()], true), 1)).toBeNull();
      expect(effectiveCouncilDecisionV1(null, row([nap(), pend()], true), 1)).toBeNull();
      expect(effectiveCouncilDecisionV1(null, row([dir(), pend()], true), 1)).toBe(1);
      expect(effectiveCouncilDecisionV1(null, row([nap(), nap()], false), 1)).toBe(1);
    });
  });

  it('raises to the minimum the total of a component the Council approved below it', () => {
    const below = { originalTotalMilli: 41_000, postRecoveryTotalMilli: 52_000 };
    expect(councilTotalMilliV1(1, below, 60_000)).toBe(60_000);
    // No recovery taken: the total of the marks as they are.
    expect(
      councilTotalMilliV1(1, { originalTotalMilli: 41_000, postRecoveryTotalMilli: null }, 60_000),
    ).toBe(60_000);
    // The Council changes nothing: no approval, or the component already at the minimum.
    expect([null, 2, 3].map((decision) => councilTotalMilliV1(decision, below, 60_000))).toEqual([
      null,
      null,
      null,
    ]);
    expect(
      councilTotalMilliV1(
        1,
        { originalTotalMilli: 41_000, postRecoveryTotalMilli: 60_000 },
        60_000,
      ),
    ).toBeNull();
  });
});
