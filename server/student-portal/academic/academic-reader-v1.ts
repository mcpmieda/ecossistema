import { z } from 'zod';
import {
  assessmentLabelV1,
  assessmentNamesSchemaV1,
} from '../../../shared/gradebook-contracts/settings/assessment-names-v1';
import {
  yearPointsSchemaV1,
  type YearPointsV1,
} from '../../../shared/gradebook-contracts/settings/year-points-v1';
import {
  academicLabelV1,
  academicStudentSchemaV1,
  type AcademicStudentV1,
  type academicMarkSchemaV1,
} from '../../../shared/gradebook-contracts/student-portal/academic-student-reader-v1';
import {
  academicVersionSchemaV1,
  portalAcademicLinkSchemaV1,
  type PortalAcademicLinkV1,
} from '../../../shared/gradebook-contracts/student-portal/academic-revision-v1';
import { resolveEligibilityV1 } from '../../../shared/gradebook-contracts/student-portal/eligibility-v1';
import { compareSourceSubjectPresentationV1 } from '../../../shared/gradebook-contracts/source/subject-abbreviations-v1';
import { portalYearV1 } from '../../../shared/student-portal-contracts/core-v1';
import {
  selfResponseV1,
  type SelfResponseV1,
} from '../../../shared/student-portal-contracts/self-v1';
import { withBroughtMarksV1 } from '../../../src/gradebook-domain/calculations/simplified/brought-marks-v1';
import {
  resolveSimplifiedTermV1,
  resolveSimplifiedComponentRecoveryV1,
  gradesDecideYearV1,
  specialStudentV1,
  resolveSimplifiedRegimentV1,
  type SimplifiedAcademicTermV1,
  type SimplifiedInstrumentSlotV1,
  type SimplifiedTermOutcomeV1,
} from '../../../src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1';
import {
  councilRecordV1,
  effectiveCouncilDecisionV1,
  resolveSimplifiedAnnualOutcomeV1,
} from '../../../src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1';
import {
  passingMarkMilliV1,
  resolveStudentMarkPresentationV1,
} from '../../../src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1';
import {
  evaluateTermClosingV1,
  evaluateTermProgressV1,
  type TermClosingEvaluationV1,
} from './term-closing-v1';

const milli = z.number().int().safe().nonnegative();
const id = z.number().int().safe().positive();
const instrumentSchema = z.object({
  id,
  term: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  slot: id,
  maximum: milli.positive().nullable(),
  value: milli.nullable(),
  label: z.string().nullable(),
  observed: z.boolean().default(false),
});
const closureSchema = z.object({
  am1: milli.nullable(),
  am2: milli.nullable(),
  am3: milli.nullable(),
  rec1: milli.nullable(),
  rec2: milli.nullable(),
  rec3: milli.nullable(),
  nc: z.number().int().min(0).max(7),
  annual: milli.nullable(),
});
/** What a student who changed class brings of a trimester (gradebook.nota_trazida_v1). */
const broughtSchema = instrumentSchema
  .pick({ term: true, slot: true, maximum: true, value: true })
  .extend({ from: z.string().min(1).max(80) });
const offerSchema = z.object({
  offerId: id,
  subjectId: id,
  label: z.string().min(1).max(120),
  instruments: z.array(instrumentSchema).max(39),
  closure: closureSchema.nullable(),
  brought: z.array(broughtSchema).max(12).default([]),
});
type OfferV1 = z.infer<typeof offerSchema>;
/** Built once, not on every Portal read. */
const bindingsSchema = z.array(
  z.object({
    academicYear: portalYearV1,
    studentId: id,
    classId: id,
    status: z.union([
      z.null(),
      z.literal(1),
      z.literal(2),
      z.literal(3),
      z.literal(4),
      z.literal(5),
      z.literal(7),
    ]),
    classLabel: z.string().min(1).max(80),
  }),
);
// 1–3 are the Conselho's decisions; 4 and 5 what it recorded for recoveries the sheet left blank.
const councilDecisionSchema = z.union([
  z.null(),
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);
const offersSchema = z.array(offerSchema).max(100);
const accountIdSchema = z.uuid();
type Mark = z.infer<typeof academicMarkSchemaV1>;

/** The situation in the class: 2 is assisted (AEE), 1 special ("Não reprova"), anything else regular. */
function academicStateV1(status: unknown) {
  if (status === 2) return 'assisted';
  return status === 1 ? 'special' : 'regular';
}

function mark(
  value: number | null,
  maximumMilli: number | null,
  points: YearPointsV1,
  special = false,
): Mark {
  return value === null
    ? { kind: 'absent' }
    : {
        kind: 'score',
        valueMilli: value,
        maximumMilli,
        meetsMinimum: resolveStudentMarkPresentationV1({
          valueMilli: value,
          maximumMilli,
          annualMaximumMilli: points.annualMaximumMilli,
          minimumApprovalMilli: points.minimumApprovalMilli,
          special,
        }),
      };
}

/** A trimester's own mark, or its recovery's, with the mark that passes the trimester: none for a
 * special student, whose every mark reads above it. While the trimester is under way it is the total
 * so far, which no minimum judges. */
function termMarkV1(
  value: number | null,
  term: SimplifiedAcademicTermV1,
  points: YearPointsV1,
  { special = false, underWay = false } = {},
): Mark {
  const { maximumMilli } = points.terms[term - 1]!;
  const result = mark(value, maximumMilli, points, special);
  if (result.kind !== 'score') return result;
  return {
    ...result,
    ...(underWay && { meetsMinimum: null }),
    ...(!special && { minimumMilli: passingMarkMilliV1(maximumMilli, points) }),
  };
}

/** A recovery's mark: R/R and N/C codes, pending while blank, otherwise its grade. */
function recoveryMarkV1(
  source: 'RR' | 'NC' | number | null,
  term: SimplifiedAcademicTermV1,
  points: YearPointsV1,
): AcademicStudentV1['subjects'][number]['periods'][number]['final'] {
  if (source === 'RR') return { kind: 'rr' };
  if (source === 'NC') return { kind: 'nc' };
  if (source === null) return { kind: 'recovery-pending' };
  return termMarkV1(source, term, points);
}

type AnnualSituationV1 = NonNullable<AcademicStudentV1['profile']['annualSituation']>;
type SubjectSituationV1 = NonNullable<AcademicStudentV1['subjects'][number]['annualSituation']>;
type AnnualOutcomeV1 = ReturnType<typeof resolveSimplifiedAnnualOutcomeV1>;

const VISIBLE_ANNUAL_SITUATION_V1: Partial<
  Record<NonNullable<AnnualOutcomeV1['visibleResult']>, AnnualSituationV1>
> = {
  'EM RECUPERAÇÃO': 'in-recovery',
  'APROVADO DIRETO': 'approved-direct',
  'APROVADO PELA RECUPERAÇÃO': 'approved-after-recovery',
  APROVADO: 'approved-special',
  'REPROVADO APÓS RECUPERAÇÃO': 'failed-after-recovery',
  'REPROVADO POR NÃO COMPARECIMENTO': 'failed-no-show',
  'REPROVADO PELO REGIMENTO': 'failed-repeat',
};
const COUNCIL_SITUATION_V1: Record<1 | 2 | 3, AnnualSituationV1> = {
  1: 'approved-by-council',
  2: 'failed-by-council',
  3: 'failed-by-absence',
};

/**
 * Relays the BN's own annual verdict with its exact wording; no new rule. A formal Council
 * decision prevails (same precedence as `result`); EM CURSO and terminal enrollment statuses
 * (desistente/transferido/falecido) carry no situation, and ASSISTIDO never has one.
 * There is no "awaiting Council" status for students: a student eligible for the Council stays
 * EM RECUPERAÇÃO until the final result, before or after it.
 */
export function annualSituationV1(input: {
  status: number | null;
  formalDecision: number | null;
  annual: AnnualOutcomeV1;
}): AnnualSituationV1 | undefined {
  if (input.status === 2) return undefined;
  if (input.formalDecision === 1 || input.formalDecision === 2 || input.formalDecision === 3)
    return COUNCIL_SITUATION_V1[input.formalDecision];
  if (input.annual.state === 'council-eligible') return 'in-recovery';
  return input.annual.visibleResult === null
    ? undefined
    : VISIBLE_ANNUAL_SITUATION_V1[input.annual.visibleResult];
}

export function subjectSituationV1(
  status: number | null,
  classification: string,
): SubjectSituationV1 | undefined {
  if (status === 2) return undefined;
  return (
    [
      'recovery-pending',
      'approved-direct',
      'approved-after-recovery',
      'not-approved',
      'failed-no-show',
      'failed-repeat',
    ] as const
  ).find((item) => item === classification);
}

/** The activities brought from another class have no instrument here: an id no instrument has. */
const BROUGHT_ID_V1 = 2 ** 40;
/** The subject with what the student brought from the class they left, added up as in the Banco. */
function withBroughtV1(
  { brought, ...offer }: OfferV1,
  points: YearPointsV1,
): Omit<OfferV1, 'brought'> {
  if (!brought.length) return offer;
  const factOf = ({ slot, maximum, value, ...item }: OfferV1['instruments'][number]) => ({
    ...item,
    slot: slot as SimplifiedInstrumentSlotV1,
    maximumMilli: maximum,
    valueMilli: value,
  });
  const instruments = points.terms.flatMap(({ qualitativeMilli }, index) => {
    const came = brought.map(({ from, ...item }) =>
      factOf({
        ...item,
        id: BROUGHT_ID_V1 + offer.offerId * 3 + index,
        label: `Atividades do ${from}`,
        observed: true,
      }),
    );
    const inTerm = ({ term }: { term: number }) => term === index + 1;
    const { own, activities } = withBroughtMarksV1(
      offer.instruments.map(factOf).filter(inTerm),
      came.filter(inTerm),
      qualitativeMilli,
    );
    return [...own, ...(activities ? [activities] : [])].map(
      ({ maximumMilli, valueMilli, ...item }) => ({
        ...item,
        maximum: maximumMilli,
        value: valueMilli,
      }),
    );
  });
  return { ...offer, instruments };
}

/** Explicit projection: internal annual facts, class id and source metadata never spread to self. */
export function academicToSelfV1(
  student: AcademicStudentV1,
  accountId: string,
): Pick<SelfResponseV1, 'profile' | 'subjects'> {
  const source = academicStudentSchemaV1.parse(student);
  const convert = (value: Mark): SelfResponseV1['subjects'][number]['periods'][number]['final'] =>
    value.kind === 'score'
      ? {
          kind: 'score',
          value: value.valueMilli / 1000,
          maximum: value.maximumMilli === null ? null : value.maximumMilli / 1000,
          meetsMinimum: value.meetsMinimum,
          ...(value.minimumMilli === undefined ? {} : { minimum: value.minimumMilli / 1000 }),
        }
      : { kind: value.kind };
  const profile = selfResponseV1.shape.profile.parse({
    accountId,
    link: source.link,
    name: source.profile.name,
    classLabel: source.profile.classLabel,
    academicState: source.profile.academicState,
    result: source.profile.result,
    ...(source.profile.annualSituation === undefined
      ? {}
      : { annualSituation: source.profile.annualSituation }),
    ...(source.profile.regimentLimit === undefined
      ? {}
      : { regimentLimit: source.profile.regimentLimit }),
  });
  const subjects = selfResponseV1.shape.subjects.parse(
    source.subjects.map((subject) => ({
      subjectId: subject.subjectId,
      label: subject.label,
      order: subject.order,
      ...(subject.officialOutcome === undefined
        ? {}
        : { officialOutcome: subject.officialOutcome }),
      annualTotal: convert(subject.officialAnnual),
      ...(subject.annualSituation === undefined
        ? {}
        : { annualSituation: subject.annualSituation }),
      periods: subject.periods.map((period) => ({
        period: period.period,
        final: convert(period.final),
        ...(period.partials === undefined
          ? {}
          : {
              partials: period.partials.map((assessment) => ({
                assessmentId: assessment.assessmentId,
                label: assessment.label,
                mark: convert(assessment.mark),
                ...(assessment.notDone ? { notDone: true as const } : {}),
                ...(assessment.parallel ? { parallel: true as const } : {}),
                ...(assessment.assessment ? { assessment: true as const } : {}),
              })),
            }),
      })),
    })),
  );
  return { profile, subjects };
}

/** The year's points for the student's page: what the year and each trimester are worth, and the mark
 * that passes each one. */
export function pointsToSelfV1(points: YearPointsV1): NonNullable<SelfResponseV1['points']> {
  const line = (maximumMilli: number) => ({
    maximum: maximumMilli / 1000,
    minimum: passingMarkMilliV1(maximumMilli, points) / 1000,
  });
  const [first, second, third] = points.terms;
  return {
    ...line(points.annualMaximumMilli),
    T1: line(first.maximumMilli),
    T2: line(second.maximumMilli),
    T3: line(third.maximumMilli),
  };
}

/** The year's total of a subject, and whether it is the calculation's. The sheet has the three trimesters
 * and the total (SOURCE_CONTRACT): the U of its REC tab after a recovery; for a subject that took none,
 * which the REC tab never lists, its three trimesters added up; none after an N/C or R/R. Without
 * sheets, once the year closed, it is the total of the calculation itself. */
function annualTotalV1(
  closure: z.infer<typeof closureSchema> | null,
  {
    terms,
    totals,
    recovery,
  }: {
    terms: readonly SimplifiedTermOutcomeV1[];
    totals: readonly (number | null)[];
    recovery: ReturnType<typeof resolveSimplifiedComponentRecoveryV1>;
  },
  { onSite, closed }: { onSite: boolean; closed: boolean },
): { total: number | null; isComplete: boolean; agrees: boolean } {
  const calculated = recovery.postRecoveryTotalMilli;
  const isComplete = onSite ? closed : totals.every((value) => value !== null);
  const recovered = Object.values(recovery.recoveryTerms).some((term) => term.applicable);
  const added =
    isComplete && !recovered ? totals.reduce<number>((sum, value) => sum + (value ?? 0), 0) : null;
  const total = onSite && closed ? calculated : (closure?.annual ?? added);
  const isWhole =
    onSite ||
    terms.every((term, index) => term.coverage.complete && totals[index] === term.roundedMilli);
  return {
    total,
    isComplete,
    agrees: isComplete && isWhole && total !== null && total === calculated,
  };
}
/** A subject's own result, once the year has one. */
function subjectOutcomeV1(
  classification: ReturnType<typeof resolveSimplifiedComponentRecoveryV1>['classification'],
): 'approved' | 'failed' | undefined {
  if (classification === 'approved-direct' || classification === 'approved-after-recovery')
    return 'approved';
  return ['not-approved', 'failed-no-show', 'failed-repeat'].includes(classification)
    ? 'failed'
    : undefined;
}
/** The student's result in a year that has one: the Council's decision comes before the grades'. */
function yearResultV1(
  formal: ReturnType<typeof effectiveCouncilDecisionV1>,
  { visibleResult }: ReturnType<typeof resolveSimplifiedAnnualOutcomeV1>,
): 'approved' | 'failed' | 'failed-attendance' | 'in-progress' {
  if (formal === 1) return 'approved';
  if (formal === 2) return 'failed';
  if (formal === 3) return 'failed-attendance';
  if (visibleResult?.startsWith('APROVADO')) return 'approved';
  return visibleResult?.startsWith('REPROVADO') ? 'failed' : 'in-progress';
}

/** Projects a stored (prepared) edition; it holds no connection, so it never reads current marks. */
export class AcademicStudentReaderPostgresV1 {
  /** The same validated engine consumes a stored edition, without querying current marks or another account. */
  projectPreparedSourceV2(
    input: PortalAcademicLinkV1,
    expectedDataVersion: string,
    row: Record<string, unknown>,
  ) {
    const link = portalAcademicLinkSchemaV1.parse(input);
    academicVersionSchemaV1.parse(expectedDataVersion);
    if (row.data_version !== expectedDataVersion) return null;
    const bindings = bindingsSchema.parse(row.bindings);
    const eligibility = resolveEligibilityV1(
      link,
      expectedDataVersion,
      bindings.map(({ classLabel: _label, ...binding }) => binding),
    );
    if (eligibility.state !== 'eligible' || eligibility.current === null) return null;
    const status = eligibility.current.status;
    // The edition carries the points it was made with. One of a year of workbooks does not, for the
    // school never changes those: the year's own are they.
    const points = yearPointsSchemaV1.parse(row.points ?? row.year_points);
    const names = assessmentNamesSchemaV1.parse(row.assessment_names ?? {});
    const maxCouncil = milli.parse(row.max_council_components);
    // Editions prepared before the regimento carry neither: the rule stays off for them. It is of
    // the students whose year the grades decide, as in the Banco.
    // Only an edition of a year typed in the teachers' portal carries its points. No sheet has a total
    // there: the calculation of the Banco is the official one. Each trimester is under way until it
    // closes, and the year has a result once the last one did.
    const onSite = row.points !== undefined;
    const closedTerms = onSite ? z.number().int().min(0).max(3).parse(row.closed_terms) : 3;
    const closed = closedTerms === 3;
    const regiment = {
      limit: milli.parse(row.regiment_limit ?? 0),
      ready: row.regiment_ready === true && closed && gradesDecideYearV1(status),
    };
    // A special student takes no recovery and has every grade at or above the minimum, as in the
    // Banco (BN-DEC-095).
    const special = specialStudentV1(status);
    const settled = closed || special;
    // Edições preparadas antes da 0048 não trazem o campo: a regra fica desligada para elas.
    const previousCouncilApproval = row.previous_council === true;
    const { decision, missingRecovery } = councilRecordV1(
      councilDecisionSchema.parse(row.decision),
    );
    const offers = offersSchema
      .parse(row.offers)
      .map((offer) => withBroughtV1(offer, points))
      .sort(
        (a, b) =>
          compareSourceSubjectPresentationV1(a.label, b.label) ||
          a.subjectId - b.subjectId ||
          a.offerId - b.offerId,
      );
    type SubjectOfferV1 = (typeof offers)[number];
    const termsOf = (offer: SubjectOfferV1) =>
      ([1, 2, 3] as const).map((term) =>
        resolveSimplifiedTermV1({
          term,
          points,
          underWay: term > closedTerms,
          instruments: offer.instruments
            .filter((item) => item.term === term)
            .map((item) => ({
              slot: item.slot as SimplifiedInstrumentSlotV1,
              maximumMilli: item.maximum,
              valueMilli: item.value,
              observed: item.observed,
            })),
        }),
      ) as unknown as Parameters<typeof resolveSimplifiedComponentRecoveryV1>[0]['terms'];
    /** The trimester's official total; none while nothing of the student was graded in it. */
    const totalOf = (offer: SubjectOfferV1, { term, roundedMilli }: SimplifiedTermOutcomeV1) => {
      if (!onSite) return offer.closure?.[`am${term}`] ?? null;
      const graded = offer.instruments.some(
        (item) => item.term === term && (item.value !== null || item.observed),
      );
      return graded ? roundedMilli : null;
    };
    const recoveryOf = (
      offer: SubjectOfferV1,
      terms: ReturnType<typeof termsOf>,
      failsRegiment: boolean,
    ) => {
      const recoveryValue = (term: SimplifiedAcademicTermV1) => {
        const closure = offer.closure;
        if (closure === null) return null;
        return (closure.nc & (1 << (term - 1))) === 0 ? closure[`rec${term}`] : ('NC' as const);
      };
      return resolveSimplifiedComponentRecoveryV1({
        terms,
        points,
        recovery: { 1: recoveryValue(1), 2: recoveryValue(2), 3: recoveryValue(3) },
        missingRecovery,
        regiment: failsRegiment,
        special,
      });
    };
    const regimentOutcome = resolveSimplifiedRegimentV1(
      offers.map((offer) => recoveryOf(offer, termsOf(offer), false)),
      regiment,
    );
    const projections = offers.map((offer, order) => {
      const terms = termsOf(offer);
      const recovery = recoveryOf(offer, terms, regimentOutcome.fails);
      const totals = terms.map((term) => totalOf(offer, term));
      const periods: AcademicStudentV1['subjects'][number]['periods'] = ([1, 2, 3] as const).map(
        (term) => ({
          period: `T${term}`,
          final: termMarkV1(totals[term - 1]!, term, points, {
            special,
            underWay: terms[term - 1]!.underWay,
          }),
          partials: offer.instruments
            .filter(
              (item) =>
                item.term === term &&
                (item.slot !== 3 || terms[term - 1]!.parallelApplicable === true),
            )
            .map((item) => ({
              assessmentId: item.id,
              label: academicLabelV1(assessmentLabelV1(item.slot, term, names, item.label)),
              // The parallel exam has no maximum of its own: it stands in for AV1+AV2, so the
              // engine grades it against their combined maximum and the student sees that one.
              mark: mark(
                item.value,
                item.slot === 3 ? terms[term - 1]!.quantitativeMaximumMilli : item.maximum,
                points,
                special,
              ),
              ...(item.observed && item.value === null ? { notDone: true as const } : {}),
              ...(item.slot === 3 ? { parallel: true as const } : {}),
              // Columns R and S: the assessments, named in the Banco de Notas settings.
              ...(item.slot === 1 || item.slot === 2 ? { assessment: true as const } : {}),
            })),
        }),
      );
      for (const term of [1, 2, 3] as const) {
        const rec = recovery.recoveryTerms[term];
        if (rec.applicable !== true) continue;
        // The Portal does not get what the teacher typed in a recovery: the recoveries of a student
        // failed by the regimento go on reading R/R there, as before (BN-DEC-068).
        const source = regimentOutcome.fails ? 'RR' : rec.source;
        periods.push({ period: `REC${term}`, final: recoveryMarkV1(source, term, points) });
      }
      const classification = recovery.classification;
      const officialOutcome =
        status === 2 || !settled ? undefined : subjectOutcomeV1(classification);
      const situation = settled ? subjectSituationV1(status, classification) : undefined;
      // Fechamento do trimestre: codes from the same official term outcomes and facts.
      // Both readings are cheap; Self picks one by the `termClosingConclusive` policy.
      const closings = ([1, 2, 3] as const).flatMap((term) => {
        const input = {
          term,
          outcome: terms[term - 1]!,
          officialTotalMilli: totals[term - 1]!,
          instruments: offer.instruments.filter((item) => item.term === term),
          points,
          recoveryPending: classification === 'recovery-pending',
        };
        return [
          input.outcome.underWay ? null : evaluateTermClosingV1(input),
          evaluateTermProgressV1(input),
        ].filter((evaluation): evaluation is TermClosingEvaluationV1 => evaluation !== null);
      });
      const yearTotal = annualTotalV1(
        offer.closure,
        { terms, totals, recovery },
        { onSite, closed },
      );
      return {
        recovery,
        sourceComplete: yearTotal.isComplete,
        sourceAgrees: yearTotal.agrees,
        closings,
        subject: {
          subjectId: offer.subjectId,
          label: offer.label,
          order,
          periods,
          officialAnnual: mark(yearTotal.total, null, points),
          ...(officialOutcome === undefined ? {} : { officialOutcome }),
          ...(situation === undefined ? {} : { annualSituation: situation }),
        },
      };
    });
    const annual = resolveSimplifiedAnnualOutcomeV1({
      status,
      components: projections.map((item) => item.recovery),
      maxCouncilComponents: maxCouncil,
      previousCouncilApproval,
    });
    const formal = effectiveCouncilDecisionV1(status, annual, decision);
    const reached = settled ? yearResultV1(formal, annual) : 'in-progress';
    const annualSituation = settled
      ? annualSituationV1({ status, formalDecision: formal, annual })
      : undefined;
    const student = academicStudentSchemaV1.parse({
      contractVersion: 1,
      link,
      dataVersion: expectedDataVersion,
      profile: {
        name: row.name,
        classId: eligibility.current.classId,
        classLabel: bindings[0]!.classLabel,
        academicState: academicStateV1(status),
        result: status === 2 ? 'not-applicable' : reached,
        ...(annualSituation === undefined ? {} : { annualSituation }),
        ...(annualSituation === 'failed-repeat' ? { regimentLimit: regiment.limit } : {}),
      },
      subjects: projections.map((item) => item.subject),
    });
    return {
      student,
      /** Only the points the edition carries. */
      points: row.points === undefined ? undefined : points,
      accountId: accountIdSchema.parse(row.account_id),
      /** Internal closing codes per subject; exposed only through the Self closing rules. */
      closings: new Map<number, readonly TermClosingEvaluationV1[]>(
        projections.map((item) => [item.subject.subjectId, item.closings]),
      ),
      finalAuthority: {
        global:
          status === 1 ||
          // An N/C fails the year at once (BN-DEC-099 item 3): no trimester the sheet left blank
          // can change it (BN-DEC-112).
          annualSituation === 'failed-no-show' ||
          (projections.length > 0 &&
            projections.every((item) => item.sourceComplete) &&
            (formal !== null ||
              // A failure is never the sheet's total: it has none for an N/C or a blank recovery.
              annual.visibleResult?.startsWith('REPROVADO') === true ||
              projections.every((item) => item.sourceAgrees))),
        // A subject's own result needs its total to agree, except a failure that has none: the
        // regimento's, with the three trimesters in the sheet, and an N/C's, as typed.
        subjectIds: projections
          .filter((item) => {
            const failure = item.recovery.classification;
            return (
              item.sourceAgrees ||
              failure === 'failed-no-show' ||
              (item.sourceComplete && failure === 'failed-repeat')
            );
          })
          .map((item) => item.subject.subjectId),
      },
    };
  }
}
