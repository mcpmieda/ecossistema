// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  resolveSimplifiedComponentRecoveryV1,
  resolveSimplifiedRegimentV1,
  resolveSimplifiedTermV1,
  roundSimplifiedGradeMilliV1,
  type SimplifiedInstrumentFactV1,
} from '../../../../src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1';

function term1(instruments: readonly SimplifiedInstrumentFactV1[]) {
  return resolveSimplifiedTermV1({ term: 1, instruments });
}

function completeTerm(term: 1 | 2 | 3, roundedMilli: number) {
  const maximum = term === 3 ? 40_000 : 30_000;
  const quantitativeMaximum = (maximum * 45) / 100;
  const qualitativeMaximum = (maximum * 55) / 100;
  const avMaximum = quantitativeMaximum / 2;
  const quantitative = Math.min(roundedMilli, quantitativeMaximum);
  const av1 = Math.min(avMaximum, quantitative);
  const av2 = quantitative - av1;
  const qualitative = Math.max(0, roundedMilli - quantitative);
  return resolveSimplifiedTermV1({
    term,
    instruments: [
      { slot: 1, maximumMilli: avMaximum, valueMilli: av1 },
      { slot: 2, maximumMilli: avMaximum, valueMilli: av2 },
      { slot: 11, maximumMilli: qualitativeMaximum, valueMilli: qualitative },
    ],
  });
}

describe('simplified academic engine v1', () => {
  it('uses the 2026 rounding boundaries homologated against AM', () => {
    expect(roundSimplifiedGradeMilliV1(23_299)).toBe(23_000);
    expect(roundSimplifiedGradeMilliV1(23_300)).toBe(23_500);
    expect(roundSimplifiedGradeMilliV1(23_749)).toBe(23_500);
    expect(roundSimplifiedGradeMilliV1(23_750)).toBe(24_000);
    expect(roundSimplifiedGradeMilliV1(19_255)).toBe(19_000);
  });

  it('replaces Q with a superior parallel grade under BN-DEC-035 with exact integers', () => {
    const outcome = term1([
      { slot: 1, maximumMilli: 6_750, valueMilli: 1_500 },
      { slot: 2, maximumMilli: 6_750, valueMilli: 1_250 },
      { slot: 3, maximumMilli: null, valueMilli: 8_250 },
      { slot: 11, maximumMilli: 16_500, valueMilli: 4_000 },
    ]);

    expect(outcome.quantitativeOriginalMilli).toBe(2_750);
    expect(outcome.parallelApplicable).toBe(true);
    expect(outcome.quantitativeConsideredMilli).toBe(8_250);
    expect(outcome.rawMilli).toBe(12_250);
    expect(outcome.roundedMilli).toBe(12_000);
    expect(outcome.coverage.complete).toBe(true);
  });

  it('keeps above-maximum facts in the calculation', () => {
    const outcome = term1([
      { slot: 1, maximumMilli: 6_750, valueMilli: 6_750 },
      { slot: 2, maximumMilli: 6_750, valueMilli: 6_750 },
      { slot: 11, maximumMilli: 3_000, valueMilli: 3_750 },
      { slot: 12, maximumMilli: 13_500, valueMilli: 10_000 },
    ]);

    expect(outcome.qualitativeOperationalMilli).toBe(13_750);
    expect(outcome.rawMilli).toBe(27_250);
    expect(outcome.roundedMilli).toBe(27_000);
  });

  it('counts a blank configured grade as not done and keeps it listed as missing', () => {
    const outcome = term1([
      { slot: 1, maximumMilli: 6_750, valueMilli: 6_000 },
      { slot: 2, maximumMilli: 6_750, valueMilli: 6_000 },
      { slot: 11, maximumMilli: 8_250, valueMilli: 8_000 },
      { slot: 12, maximumMilli: 8_250, valueMilli: null },
    ]);

    expect(outcome.rawMilli).toBe(20_000);
    expect(outcome.coverage.complete).toBe(true);
    expect(outcome.coverage.missingSlots).toContain(12);
  });

  it('keeps Z optional: empty parallel means no gain while the term remains complete', () => {
    const incomplete = term1([
      { slot: 1, maximumMilli: 6_750, valueMilli: 2_000 },
      { slot: 2, maximumMilli: 6_750, valueMilli: null },
      { slot: 11, maximumMilli: 16_500, valueMilli: 10_000 },
    ]);
    expect(incomplete.parallelApplicable).toBe(true);
    expect(incomplete.coverage.reasons).not.toContain('parallel-applicability-unresolved');
    expect(incomplete.coverage.missingSlots).toContain(2);
    expect(incomplete.coverage.complete).toBe(true);

    const applicableWithoutZ = term1([
      { slot: 1, maximumMilli: 6_750, valueMilli: 2_000 },
      { slot: 2, maximumMilli: 6_750, valueMilli: 2_000 },
      { slot: 11, maximumMilli: 16_500, valueMilli: 10_000 },
    ]);
    expect(applicableWithoutZ.parallelApplicable).toBe(true);
    expect(applicableWithoutZ.parallelMilli).toBeNull();
    expect(applicableWithoutZ.quantitativeOriginalMilli).toBe(4_000);
    expect(applicableWithoutZ.quantitativeConsideredMilli).toBe(4_000);
    expect(applicableWithoutZ.coverage.missingSlots).not.toContain(3);
    expect(applicableWithoutZ.coverage.complete).toBe(true);
  });

  it('resolves direct approval from three complete terms', () => {
    const outcome = resolveSimplifiedComponentRecoveryV1({
      terms: [completeTerm(1, 20_000), completeTerm(2, 20_000), completeTerm(3, 20_000)],
      recovery: { 1: null, 2: null, 3: null },
      minimumApprovalMilli: 60_000,
    });

    expect(outcome.originalTotalMilli).toBe(60_000);
    expect(outcome.recoveryRequired).toBe(false);
    expect(outcome.classification).toBe('approved-direct');
    expect(outcome.postRecoveryTotalMilli).toBe(60_000);
  });

  it('uses final recovery as a replacement only for applicable terms', () => {
    const outcome = resolveSimplifiedComponentRecoveryV1({
      terms: [completeTerm(1, 10_000), completeTerm(2, 20_000), completeTerm(3, 20_000)],
      recovery: { 1: 25_000, 2: null, 3: null },
      minimumApprovalMilli: 60_000,
    });

    expect(outcome.originalTotalMilli).toBe(50_000);
    expect(outcome.recoveryRequired).toBe(true);
    expect(outcome.recoveryTerms[1].applicable).toBe(true);
    expect(outcome.recoveryTerms[2].applicable).toBe(false);
    expect(outcome.recoveryTerms[3].applicable).toBe(true);
    expect(outcome.classification).toBe('recovery-pending');
    // The year as it stands while the 3rd recovery is to come: 25 + 20 + 0, the 3rd left out.
    expect(outcome.provisionalTotalMilli).toBe(45_000);

    const completed = resolveSimplifiedComponentRecoveryV1({
      terms: [completeTerm(1, 10_000), completeTerm(2, 20_000), completeTerm(3, 20_000)],
      recovery: { 1: 25_000, 2: null, 3: 25_000 },
      minimumApprovalMilli: 60_000,
    });
    expect(completed.postRecoveryTotalMilli).toBe(70_000);
    expect(completed.provisionalTotalMilli).toBeNull();
    expect(completed.classification).toBe('approved-after-recovery');
    // None before the first recovery's grade is entered.
    expect(
      resolveSimplifiedComponentRecoveryV1({
        terms: [completeTerm(1, 10_000), completeTerm(2, 20_000), completeTerm(3, 20_000)],
        recovery: { 1: null, 2: null, 3: null },
        minimumApprovalMilli: 60_000,
      }).provisionalTotalMilli,
    ).toBeNull();
  });

  it('treats N/C in an applicable final recovery as automatic no-show failure', () => {
    const outcome = resolveSimplifiedComponentRecoveryV1({
      terms: [completeTerm(1, 10_000), completeTerm(2, 20_000), completeTerm(3, 20_000)],
      recovery: { 1: 'NC', 2: null, 3: 25_000 },
      minimumApprovalMilli: 60_000,
    });

    expect(outcome.classification).toBe('failed-no-show');
    expect(outcome.postRecoveryTotalMilli).toBeNull();
  });

  it('takes a blank recovery the Conselho recorded as N/C only where it applies', () => {
    const terms = [
      completeTerm(1, 10_000),
      completeTerm(2, 20_000),
      completeTerm(3, 20_000),
    ] as const;
    // Terms 1 and 3 need a recovery; term 1's is in the sheet, term 3's is blank.
    const recovery = { 1: 25_000, 2: null, 3: null } as const;
    const missed = resolveSimplifiedComponentRecoveryV1({
      terms,
      recovery,
      minimumApprovalMilli: 60_000,
      missingRecovery: 'NC',
    });
    // The grade in the sheet stays; only the blank recovery that applies becomes N/C.
    expect([1, 2, 3].map((term) => missed.recoveryTerms[term as 1 | 2 | 3].source)).toEqual([
      25_000,
      null,
      'NC',
    ]);
    expect(missed.classification).toBe('failed-no-show');
    // A component approved directly needs no recovery: the record changes nothing there.
    expect(
      resolveSimplifiedComponentRecoveryV1({
        terms: [completeTerm(1, 20_000), completeTerm(2, 20_000), completeTerm(3, 20_000)],
        recovery: { 1: null, 2: null, 3: null },
        minimumApprovalMilli: 60_000,
        missingRecovery: 'NC',
      }).classification,
    ).toBe('approved-direct');
    // With every recovery that applies in the sheet, the record changes nothing either.
    expect(
      resolveSimplifiedComponentRecoveryV1({
        terms,
        recovery: { 1: 25_000, 2: null, 3: 25_000 },
        minimumApprovalMilli: 60_000,
        missingRecovery: 'NC',
      }).classification,
    ).toBe('approved-after-recovery');
  });
});

describe('reprovado pelo regimento', () => {
  // The owner's example: in the components below the minimum, the terms below 60% count.
  const failing = (t1: number, t2: number, t3: number) =>
    resolveSimplifiedComponentRecoveryV1({
      terms: [completeTerm(1, t1), completeTerm(2, t2), completeTerm(3, t3)],
      recovery: { 1: null, 2: null, 3: null },
      minimumApprovalMilli: 60_000,
    });

  it('counts only the terms below 60% of the components that closed the year below the minimum', () => {
    const components = [
      failing(10_500, 9_500, 33_000), // 2: the 3º trimestre reached the minimum
      failing(13_500, 7_500, 18_500), // 3
      failing(18_500, 13_000, 29_000), // passed the year (60,5): none counts
    ];
    expect(resolveSimplifiedRegimentV1(components, { limit: 5, ready: true })).toEqual({
      count: 5,
      fails: true,
    });
    expect(resolveSimplifiedRegimentV1(components, { limit: 6, ready: true }).fails).toBe(false);
    // Before the class has its 3º trimestre, or with the rule off (0), nobody fails by it.
    expect(resolveSimplifiedRegimentV1(components, { limit: 5, ready: false }).fails).toBe(false);
    expect(resolveSimplifiedRegimentV1(components, { limit: 0, ready: true }).fails).toBe(false);
  });

  it('fails the component by the regimento and leaves each recovery as the sheet holds it', () => {
    const outcome = resolveSimplifiedComponentRecoveryV1({
      terms: [completeTerm(1, 10_000), completeTerm(2, 20_000), completeTerm(3, 20_000)],
      recovery: { 1: 25_000, 2: null, 3: null },
      minimumApprovalMilli: 60_000,
      regiment: true,
    });
    // No "R/R" is made up: the grade typed stays, and a blank stays blank.
    expect([1, 2, 3].map((term) => outcome.recoveryTerms[term as 1 | 2 | 3].source)).toEqual([
      25_000,
      null,
      null,
    ]);
    expect(outcome.classification).toBe('failed-repeat');
  });

  it('gives a special student no recovery, even with every term at zero', () => {
    const outcome = resolveSimplifiedComponentRecoveryV1({
      terms: [completeTerm(1, 0), completeTerm(2, 0), completeTerm(3, 0)],
      recovery: { 1: null, 2: 'RR', 3: null },
      minimumApprovalMilli: 60_000,
      special: true,
    });
    expect(outcome.recoveryRequired).toBe(false);
    expect([1, 2, 3].map((term) => outcome.recoveryTerms[term as 1 | 2 | 3].applicable)).toEqual([
      false,
      false,
      false,
    ]);
    expect(outcome.classification).toBe('approved-direct');
  });

  it('takes "R/R" typed in the sheet as text only: a recovery still to come, failing nobody', () => {
    const typed = resolveSimplifiedComponentRecoveryV1({
      terms: [completeTerm(1, 10_000), completeTerm(2, 20_000), completeTerm(3, 20_000)],
      recovery: { 1: 'RR', 2: null, 3: 'RR' },
      minimumApprovalMilli: 60_000,
    });
    expect(typed.recoveryTerms[1].source).toBe('RR');
    expect(typed.recoveryTerms[1].replacementMilli).toBeNull();
    expect(typed.classification).toBe('recovery-pending');
    // Typed where no recovery applies, it changes nothing of the year either.
    const approved = resolveSimplifiedComponentRecoveryV1({
      terms: [completeTerm(1, 25_000), completeTerm(2, 25_000), completeTerm(3, 30_000)],
      recovery: { 1: 'RR', 2: null, 3: null },
      minimumApprovalMilli: 60_000,
    });
    expect(approved.classification).toBe('approved-direct');
  });

  it('takes a recovery with "R/R" typed that the Conselho recorded as missed as N/C, as the Portal does', () => {
    const terms = [
      completeTerm(1, 10_000),
      completeTerm(2, 20_000),
      completeTerm(3, 20_000),
    ] as const;
    const missed = (first: 'RR' | null) =>
      resolveSimplifiedComponentRecoveryV1({
        terms,
        recovery: { 1: first, 2: null, 3: 25_000 },
        minimumApprovalMilli: 60_000,
        missingRecovery: 'NC',
      });
    // The Centro reads "R/R" typed; the Portal, which never receives it, reads the same blank.
    expect(missed('RR').recoveryTerms[1].source).toBe('NC');
    expect(missed('RR').classification).toBe('failed-no-show');
    expect(missed('RR')).toEqual(missed(null));
    // Failed by the regimento: no recovery is to come, and "R/R" reads as the sheet has it.
    const failed = resolveSimplifiedComponentRecoveryV1({
      terms,
      recovery: { 1: 'RR', 2: null, 3: 25_000 },
      minimumApprovalMilli: 60_000,
      missingRecovery: 'NC',
      regiment: true,
    });
    expect(failed.recoveryTerms[1].source).toBe('RR');
    expect(failed.classification).toBe('failed-repeat');
  });
});
