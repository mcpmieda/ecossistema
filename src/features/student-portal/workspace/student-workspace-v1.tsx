import {
  memo,
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Button } from '@heroui/react/button';
import { Card } from '@heroui/react/card';
import { Chip } from '@heroui/react/chip';
import { Description } from '@heroui/react/description';
import { Label } from '@heroui/react/label';
import { ListBox } from '@heroui/react/list-box';
import { Surface } from '@heroui/react/surface';
import { Tabs } from '@heroui/react/tabs';
import {
  BookOpenCheck,
  CircleAlert,
  CircleCheck,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  MoveRight,
  Sparkles,
  Star,
  TrendingDown,
  TrendingUp,
  TriangleAlert,
} from 'lucide-react';
import type { SelfResponseV1 } from '../../../../shared/student-portal-contracts/self-v1';
import { StudentMarkV1 } from '../grades/student-mark-v1';
import {
  earnsAssessmentSealV1,
  earnsSealV1,
} from '../../../../shared/student-portal-contracts/brilliant-seal-v1';
import { BrilliantSealBadgeV1 } from '../grades/brilliant-seal-badge-v1';
import { GranularStatusV1 } from '../../../shared/grades/granular-status-v1';
import './student-workspace-v1.css';
import { TermClosingCardV1, TermClosingSummaryCardV1 } from './term-closing-v1';
import { AnnualGoalCardV1, annualGoalV1 } from './annual-goal-v1';
import { useYearReachV1, YearPageLiveV1, YearSummaryV1 } from './year-summary-v1';
import { ApprovalSceneV1, type ApprovalKindV1 } from './final-result-scene-v1';
import {
  agreesWithSixtyPercentV1,
  approvedByCouncilV1,
  markBandV1,
  METER_MINIMUM_PERCENT_V1,
  PARTIAL_BANDS_V1,
  partialBandV1,
  recoveriesOfV1,
  type PartialBandV1,
  type RecoveryV1,
} from './mark-reading-v1';
import { subjectStyleV3, type SubjectKindV3 } from '../redesign/subject-style-v3';
import { usePortalPageAgainV3 } from '../redesign/portal-pages-v3';
import { usePortalPreferenceKeyV1 } from '../shell/preference-scope-v1';
import {
  useDragSwipeV1,
  useSwipeWindowV1,
  useTabFollowV1,
  type DragStepV1,
} from '../shared/drag-swipe-v1';

type SubjectV1 = SelfResponseV1['subjects'][number];
type PeriodV1 = SubjectV1['periods'][number];
// The trimesters only; the recoveries the payload may carry are not shown.
type PeriodIdV1 = Exclude<PeriodV1['period'], 'REC1' | 'REC2' | 'REC3'>;
type ScoreMarkV1 = Extract<PeriodV1['final'], { kind: 'score' }>;
type WorkspaceAreaV1 = 'summary' | 'subject';

const MAIN_PERIODS_V1: readonly PeriodIdV1[] = ['T1', 'T2', 'T3'];
const PERIOD_LABELS_V1: Record<PeriodIdV1, string> = {
  T1: '1º Trimestre',
  T2: '2º Trimestre',
  T3: '3º Trimestre',
};
/*
 * What each trimester is worth and its passing mark, under its Boletim tab only ("Mín. 18 · Máx. 30");
 * inside a discipline the header already reads "de 30 pontos".
 * A published mark carries its own maximum; this fallback mirrors the engine's term maxima
 * (SIMPLIFIED_TERM_MAXIMUM_MILLI_V1), which the UI bundle may not import.
 */
const TERM_VALUE_V1: Partial<Record<PeriodIdV1, number>> = { T1: 30, T2: 30, T3: 40 };
function termValueV1(subjects: readonly SubjectV1[], period: PeriodIdV1): number | null {
  for (const subject of subjects) {
    const final = subjectPeriodV1(subject, period)?.final;
    if (final?.kind === 'score' && final.maximum) return final.maximum;
  }
  return TERM_VALUE_V1[period] ?? null;
}
function minimumIsSixtyPercentV1(subjects: readonly SubjectV1[], period: PeriodIdV1): boolean {
  return subjects.every((subject) =>
    agreesWithSixtyPercentV1(subjectPeriodV1(subject, period)?.final),
  );
}
function TermValueV1({
  subjects,
  period,
}: Readonly<{ subjects: readonly SubjectV1[]; period: PeriodIdV1 }>) {
  const value = termValueV1(subjects, period);
  if (value === null) return null;
  // "Mín. 18 · Máx. 30": the minimum to pass the trimester, the same
  // 60% line the discipline's meter marks, and what it is worth.
  const passing = (value * METER_MINIMUM_PERCENT_V1) / 100;
  return (
    <span className="pa-term-value">
      {`${minimumIsSixtyPercentV1(subjects, period) ? 'Mín. ' + number.format(passing) + ' · ' : ''}Máx. ${number.format(value)}`}
    </span>
  );
}
/** What the year is worth, from the first total that says it. */
function yearMaximumV1(subjects: readonly SubjectV1[]): number | null {
  const total = subjects
    .map((subject) => subject.annualTotal)
    .find((mark) => mark?.kind === 'score' && mark.maximum !== null);
  return total?.kind === 'score' ? total.maximum : null;
}
/** The year's 60% line in points, only when the trimesters' own marks say the school's line is 60%. */
function yearMinimumV1(subjects: readonly SubjectV1[]): number | null {
  const maximum = yearMaximumV1(subjects);
  if (maximum === null) return null;
  const sixty = MAIN_PERIODS_V1.every((period) => minimumIsSixtyPercentV1(subjects, period));
  return sixty ? (maximum * METER_MINIMUM_PERCENT_V1) / 100 : null;
}
/** "Mín. 60 · Máx. 100" under the Ano tab: what the year is worth and its 60% line. */
function YearValueV1({ subjects }: Readonly<{ subjects: readonly SubjectV1[] }>) {
  const maximum = yearMaximumV1(subjects);
  if (maximum === null) return null;
  const passing = yearMinimumV1(subjects);
  return (
    <span className="pa-term-value">
      {`${passing === null ? '' : 'Mín. ' + number.format(passing) + ' · '}Máx. ${number.format(maximum)}`}
    </span>
  );
}
// 'failed' is a darker red than the 'danger' of Em recuperação.
type ToneV1 = 'success' | 'danger' | 'failed';
const chipColorV1 = (tone: ToneV1) => (tone === 'failed' ? 'danger' : tone);
const chipToneClassV1 = (tone: ToneV1) => (tone === 'failed' ? 'pa-chip-failed' : undefined);
/** Official BN/Council wording; the coarse `result` is only a fallback for legacy payloads. */
const ANNUAL_SITUATION_LABELS_V1: Record<
  NonNullable<SelfResponseV1['profile']['annualSituation']>,
  { label: string; tone: ToneV1 }
> = {
  'in-recovery': { label: 'Em recuperação final', tone: 'danger' },
  'approved-direct': { label: 'Aprovado direto', tone: 'success' },
  'approved-after-recovery': { label: 'Aprovado pela recuperação', tone: 'success' },
  'approved-special': { label: 'Aprovado', tone: 'success' },
  'approved-by-council': { label: 'Aprovado pelo Conselho', tone: 'success' },
  'failed-after-recovery': { label: 'Reprovado após recuperação', tone: 'failed' },
  'failed-no-show': { label: 'Reprovado por não comparecimento', tone: 'failed' },
  'failed-repeat': { label: 'Reprovado pelo regimento', tone: 'failed' },
  'failed-by-council': { label: 'Reprovado pelo Conselho', tone: 'failed' },
  'failed-by-absence': { label: 'Reprovado por falta', tone: 'failed' },
};
/** The line under an approval, one per way of being approved (owner, 10/12/2026). */
const FINAL_CHEERS_V1: Partial<
  Record<NonNullable<SelfResponseV1['profile']['annualSituation']>, string>
> = {
  'approved-direct': 'Conquista merecida. Parabéns!',
  'approved-special': 'Conquista merecida. Parabéns!',
  'approved-after-recovery':
    'Conseguiu! Que no próximo ano você supere seus desafios e seja aprovado sem recuperações.',
  'approved-by-council': 'Ganhou um voto de confiança. Faça valer daqui pra frente!',
};
/** How the year was won, as the approved card draws it on its summit. */
const APPROVAL_KINDS_V1: Partial<
  Record<NonNullable<SelfResponseV1['profile']['annualSituation']>, ApprovalKindV1>
> = {
  'approved-after-recovery': 'recovery',
  'approved-by-council': 'council',
};
/** An approval's card is a drawing, its summit telling how the year was won; the others have none. */
function FinalResultSceneV1({
  tone,
  situation,
}: Readonly<{ tone: ToneV1; situation: SelfResponseV1['profile']['annualSituation'] }>) {
  if (tone !== 'success') return null;
  return <ApprovalSceneV1 kind={(situation && APPROVAL_KINDS_V1[situation]) ?? 'direct'} />;
}
const finalResultLabelsV1 = {
  approved: { label: 'Aprovado', tone: 'success' },
  failed: { label: 'Reprovado', tone: 'failed' },
  'failed-attendance': { label: 'Reprovado por falta', tone: 'failed' },
} as const;

/**
 * The chips beside a subject (owner, 08/12/2026): "Em recuperação final" while its recovery is on;
 * once the result after it is released, "Não aprovado" if the subject was lost (below the minimum,
 * no show, R/R) and nothing if approved, directly or by the recovery.
 */
const SUBJECT_CHIPS_V1: Partial<
  Record<NonNullable<SubjectV1['annualSituation']>, { label: string; tone: ToneV1 }>
> = {
  'recovery-pending': { label: 'Em recuperação final', tone: 'danger' },
  'not-approved': { label: 'Não aprovado', tone: 'failed' },
  'failed-no-show': { label: 'Não aprovado', tone: 'failed' },
  'failed-repeat': { label: 'Não aprovado', tone: 'failed' },
};
/** EM RECUPERAÇÃO: the year is still open, so its subjects have no year summary to open. */
const inRecoveryV1 = (profile: SelfResponseV1['profile']) =>
  profile.annualSituation === 'in-recovery';
/** A subject has a year to show: its total, or its recoveries (an N/C or R/R leaves no total). */
const hasYearV1 = (subject: SubjectV1) =>
  subject.annualTotal !== undefined || recoveriesOfV1(subject).length > 0;
const COUNCIL_CHIP_V1 = { label: 'Aprovado pelo Conselho', tone: 'success' } as const;
function subjectSituationV1(
  subject: SubjectV1,
  profile: SelfResponseV1['profile'],
): { label: string; tone: ToneV1 } | null {
  if (approvedByCouncilV1(subject, profile)) return COUNCIL_CHIP_V1;
  return (subject.annualSituation && SUBJECT_CHIPS_V1[subject.annualSituation]) ?? null;
}
// 'ANO': the year's total of each subject, as the server sends it (annualTotalV1).
type SummaryKeyV1 = PeriodIdV1 | 'ANO';
const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 20 });
const TERM_LIST_V1 = new Intl.ListFormat('pt-BR', { type: 'conjunction' });
/**
 * "1º e 3º trimestres": the trimesters whose recovery the student sits, those below the minimum
 * by the BN's own verdict on each mark (never worked out here); null when none says so.
 */
function recoveryTermsOfV1(subject: SubjectV1) {
  return (['T1', 'T2', 'T3'] as const).filter(
    (term) => scoreOfV1(subjectPeriodV1(subject, term))?.meetsMinimum === false,
  );
}
function recoveryTermsTextV1(subject: SubjectV1) {
  const terms = recoveryTermsOfV1(subject).map((term) => term.slice(1) + 'º');
  if (!terms.length) return null;
  return `${TERM_LIST_V1.format(terms)} ${terms.length > 1 ? 'trimestres' : 'trimestre'}`;
}
/** "O aluno fará 06 provas": one exam per trimester listed above. */
function recoveryExamsTextV1(subjects: readonly SubjectV1[]) {
  const exams = subjects.reduce((total, subject) => total + recoveryTermsOfV1(subject).length, 0);
  if (!exams) return null;
  return `O aluno fará ${String(exams).padStart(2, '0')} ${exams > 1 ? 'provas' : 'prova'}`;
}
// Trimester marks read with one decimal at least: "27,0".
const trimesterNumber = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 20,
});
const WORKSPACE_HISTORY_KEY_V1 = '__studentPortalWorkspaceV1';

function subjectPeriodV1(subject: SubjectV1, period: PeriodIdV1) {
  return subject.periods.find((item) => item.period === period);
}
function scoreOfV1(period?: PeriodV1): ScoreMarkV1 | null {
  return period?.final.kind === 'score' ? period.final : null;
}
function visibleMainPeriodsV1(subjects: readonly SubjectV1[]) {
  return MAIN_PERIODS_V1.filter((period) =>
    subjects.some((subject) => subject.periods.some((item) => item.period === period)),
  );
}
/**
 * Released periods only: a trimester's closing shows together with its marks, never alone.
 */
function closingOfV1(subject: SubjectV1, period: PeriodIdV1) {
  return subject.closings?.find((closing) => closing.period === period);
}
/** The period a discipline shows: the one chosen if it has it, else its first. */
function shownPeriodV1(subject: SubjectV1, selected: PeriodIdV1 | undefined): PeriodIdV1 {
  const available = subjectPeriodsV1(subject);
  return selected && available.includes(selected) ? selected : (available[0] ?? 'T1');
}
function subjectPeriodsV1(subject: SubjectV1): PeriodIdV1[] {
  return MAIN_PERIODS_V1.filter((period) => subjectPeriodV1(subject, period) !== undefined);
}
function scoreToneV1(mark: ScoreMarkV1 | null) {
  if (mark?.meetsMinimum === true) return 'positive' as const;
  if (mark?.meetsMinimum === false) return 'negative' as const;
  return 'neutral' as const;
}

/*
 * Descriptive trend against the previous trimester: percentages via exact cross-multiplication in
 * milli units, so T3 (max 40) is fairly compared with T2 (max 30). Only two numeric marks with
 * a positive maximum are comparable; anything else shows no indicator.
 */
const TREND_REFERENCE_V1: Partial<Record<PeriodIdV1, PeriodIdV1>> = { T2: 'T1', T3: 'T2' };
type TrendV1 = 'higher' | 'equal' | 'lower';
function trendV1(current: ScoreMarkV1 | null, reference: ScoreMarkV1 | null): TrendV1 | null {
  if (!current?.maximum || !reference?.maximum) return null;
  const milli = (value: number) => BigInt(Math.round(value * 1000));
  const left = milli(current.value) * milli(reference.maximum);
  const right = milli(reference.value) * milli(current.maximum);
  if (left > right) {
    return 'higher';
  }
  if (left < right) {
    return 'lower';
  }
  return 'equal';
}

/**
 * The comparison with the previous trimester as a short line. Gentle with
 * a student who reached the minimum, plain with one below it:
 * - reached it: "Subiu em relação ao 1º" / "Porém caiu em relação ao 1º" / "Se manteve igual ao 1º";
 * - below it: "Subiu, mas ainda precisa melhorar" / "Caiu em relação ao 1º" /
 *   "Se manteve igual ao 1º, mas precisa melhorar";
 * - "consideravelmente" only for a drop that worries: from the minimum to below it, or 10
 *   percentage points or more (`steep`, in points of the trimester's maximum).
 * The 3rd trimester is worth 40, so trends compare percentages, never raw marks.
 */
function trendTextV1(
  trend: TrendV1,
  reference: PeriodIdV1,
  current: boolean | null,
  previous: boolean | null,
  steep = false,
): string {
  const ref = reference === 'T1' ? '1º' : '2º';
  if (trend === 'higher')
    return current === false ? 'Subiu, mas ainda precisa melhorar' : `Subiu em relação ao ${ref}`;
  if (trend === 'equal')
    return current === false
      ? `Se manteve igual ao ${ref}, mas precisa melhorar`
      : `Se manteve igual ao ${ref}`;
  if (current === true) return `Porém caiu em relação ao ${ref}`;
  const worrying = (current === false && previous === true) || steep;
  return worrying ? `Caiu consideravelmente em relação ao ${ref}` : `Caiu em relação ao ${ref}`;
}

/**
 * Whether the mark lost 10 percentage points or more since the reference trimester. Integer
 * thousandths and cross-multiplication, like trendV1: 17/30 to 14/30 is exactly 10 points, which
 * floating-point division reads as 9.999…
 */
function steepDropV1(current: ScoreMarkV1 | null, reference: ScoreMarkV1 | null): boolean {
  if (!current?.maximum || !reference?.maximum) return false;
  const milli = (value: number) => BigInt(Math.round(value * 1000));
  const lost =
    milli(reference.value) * milli(current.maximum) -
    milli(current.value) * milli(reference.maximum);
  return lost * 100n >= 10n * milli(reference.maximum) * milli(current.maximum);
}

function TrendLineV1({
  trend,
  reference,
  current,
  previous,
  steep,
}: Readonly<{
  trend: TrendV1;
  reference: PeriodIdV1;
  current: boolean | null;
  previous: boolean | null;
  steep: boolean;
}>) {
  let Icon;
  if (trend === 'higher') {
    Icon = TrendingUp;
  } else if (trend === 'lower') {
    Icon = TrendingDown;
  } else {
    Icon = MoveRight;
  }
  const text = trendTextV1(trend, reference, current, previous, steep);
  const line = useFitLineV1<HTMLSpanElement>(text, 10);
  return (
    <span ref={line} className={'pa-score-head-trend pa-score-head-trend--' + trend}>
      <Icon size={15} strokeWidth={2.4} aria-hidden="true" />
      {text}
    </span>
  );
}

type SlideMotionV1 = SlideV1 | 'still' | null;
/** A sliding view's class: none while still, the slide while it moves, otherwise `entering`. */
function slideClassV1(motion: SlideMotionV1, entering: string) {
  if (motion === 'still') return undefined;
  return motion ? 'pa-slide-in pa-slide-in--' + motion : entering;
}

/** A partial mark's status colour: not done, or zero; nothing for a mark above zero. */
function partialStatusClassV1(notDone: boolean | undefined, zero: boolean) {
  if (notDone) return 'pa-partial-status pa-partial-status--not-done';
  return zero ? 'pa-partial-status pa-partial-status--zero' : undefined;
}

type SubjectMotionV1 =
  | 'press'
  | 'page'
  | 'rise'
  | 'spin'
  | 'chat'
  | 'lift'
  | 'write'
  | 'beat'
  | 'balance'
  | 'swirl'
  | 'glow'
  | 'shake'
  | 'pop';
/**
 * The icon is the Horário's (subjectStyleV3: one icon per subject in every tab); the Notas add
 * each subject's own short motion when its discipline opens. Any other subject pops.
 */
const SUBJECT_MOTION_V1: Record<SubjectKindV3, SubjectMotionV1> = {
  portugues: 'page',
  matematica: 'press',
  ciencias: 'shake',
  historia: 'rise',
  geografia: 'spin',
  arte: 'swirl',
  'educacao-fisica': 'lift',
  lingua: 'chat',
  religiao: 'beat',
  redacao: 'write',
  etica: 'balance',
  computacao: 'glow',
};

/** `animated` plays the subject's own motion once on mount (the discipline view remounts per subject). */
function SubjectIconV1({
  label,
  size = 18,
  animated = false,
}: Readonly<{ label: string; size?: number; animated?: boolean }>) {
  const { Icon, kind } = subjectStyleV3(label);
  return (
    <span
      className={'pa-subject-icon' + (animated ? ' pa-subject-icon--animated' : '')}
      data-motion={kind ? SUBJECT_MOTION_V1[kind] : 'pop'}
      style={{ '--pa-subject-glyph': `${size}px` } as CSSProperties}
      aria-hidden="true"
    >
      <Icon live={false} />
    </span>
  );
}

/** Present only when the server releases it: EM RECUPERAÇÃO with T3, every other situation with
 * the final disclosure. Assisted students never receive one. */
function FinalResultCardV1({
  data,
  subjects,
}: Readonly<{ data: SelfResponseV1; subjects: readonly SubjectV1[] }>) {
  const situation = data.profile.annualSituation;
  let finalResult;
  if (situation) {
    finalResult = ANNUAL_SITUATION_LABELS_V1[situation];
  } else if (data.profile.result in finalResultLabelsV1) {
    finalResult = finalResultLabelsV1[data.profile.result as keyof typeof finalResultLabelsV1];
  } else {
    finalResult = null;
  }
  const inRecovery = subjects.filter((subject) => subject.annualSituation === 'recovery-pending');
  // Which trimesters (and how many exams) only when the marks say the school's line is 60%, the
  // gradebook's rule for a trimester's recovery; otherwise the subjects alone.
  const sixty = MAIN_PERIODS_V1.every((period) => minimumIsSixtyPercentV1(subjects, period));
  const exams = sixty ? recoveryExamsTextV1(inRecovery) : null;
  if (!finalResult) return null;
  return (
    <Card className={'pa-final-result pa-final-result--' + finalResult.tone}>
      <FinalResultSceneV1 tone={finalResult.tone} situation={situation} />
      <Card.Content className="pa-final-result-content">
        <p className="pa-workspace-eyebrow">
          {situation === 'in-recovery' ? 'Situação' : 'Resultado final'}{' '}
          {data.profile.link.academicYear}
        </p>
        <p className="pa-final-result-label">{finalResult.label}</p>
        {situation && FINAL_CHEERS_V1[situation] ? (
          <p className="pa-final-result-cheer">{FINAL_CHEERS_V1[situation]}</p>
        ) : null}
        {situation === 'failed-repeat' && data.profile.regimentLimit ? (
          <p className="pa-final-result-note">
            De acordo com o regimento municipal, o aluno que obtiver {data.profile.regimentLimit}{' '}
            notas abaixo do mínimo durante o ano é automaticamente reprovado. Procure a secretaria
            da escola para saber mais.
          </p>
        ) : null}
        {situation === 'in-recovery' && inRecovery.length ? (
          <>
            <p className="pa-final-result-detail">O aluno fará prova de recuperação final em:</p>
            <div className="pa-final-result-table">
              <ul className="pa-final-result-subjects" aria-label="Disciplinas em recuperação">
                {inRecovery.map((subject) => {
                  const terms = sixty ? recoveryTermsOfV1(subject) : [];
                  return (
                    <li key={subject.subjectId}>
                      <Chip size="sm" variant="soft" color="danger">
                        {subject.label}
                      </Chip>
                      <span className="pa-final-result-terms">
                        <span className="pa-final-result-terms-text">
                          {sixty ? recoveryTermsTextV1(subject) : null}
                        </span>
                        {terms.map((term) => (
                          <span key={term} className="pa-final-result-term" aria-hidden="true">
                            {term.slice(1)}º
                          </span>
                        ))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
            {exams ? (
              <>
                <Chip size="lg" variant="soft" color="danger" className="pa-final-result-exams">
                  {exams}
                </Chip>
                <p className="pa-final-result-note">
                  Verifique a data das provas com os professores. Se o aluno faltar em qualquer
                  prova, será <strong>automaticamente reprovado</strong>.
                </p>
              </>
            ) : null}
          </>
        ) : null}
      </Card.Content>
    </Card>
  );
}

function SummaryV1({
  data,
  subjects,
  selected,
  onSelect,
  onOpenSubject,
}: Readonly<{
  data: SelfResponseV1;
  /** `data.subjects` in their order. */
  subjects: readonly SubjectV1[];
  selected: SummaryKeyV1 | undefined;
  onSelect: (key: SummaryKeyV1) => void;
  onOpenSubject: (subjectId: number, period?: SummaryKeyV1) => void;
}>) {
  // Only periods present in the payload get a tab: the server already dropped what the admin
  // has not released.
  const available: SummaryKeyV1[] = [
    ...visibleMainPeriodsV1(subjects),
    ...(subjects.some(hasYearV1) ? (['ANO'] as const) : []),
  ];
  const active = selected && available.includes(selected) ? selected : (available[0] ?? 'T1');
  // Null until the first switch, so the list does not animate twice on mount; 'still' after a
  // drag, which already moved the new list into place.
  const [listMotion, setListMotion] = useState<SlideMotionV1>(null);
  const listStage = useSlideStageV1(':scope > .pa-swipe-track > [data-slide-live]');
  /** Tabs and swipes alike: the old list leaves to one side, the new one comes from the other. */
  const choosePeriod = (next: SummaryKeyV1) => {
    if (next === active) return;
    const direction = available.indexOf(next) < available.indexOf(active) ? 'back' : 'forward';
    listStage.leave(direction);
    setListMotion(direction);
    onSelect(next);
  };
  const neighbourPeriod = (step: DragStepV1) => available[available.indexOf(active) + step];
  const periodFollow = useTabFollowV1('.pa-boletim-period-tabs [role="tab"]');
  const periodDrag = useDragSwipeV1(
    (step) => neighbourPeriod(step) !== undefined,
    (step) => {
      setListMotion('still');
      onSelect(neighbourPeriod(step)!);
    },
    { follow: periodFollow },
  );
  const lists = useSwipeWindowV1(available, active);
  // One callback for every list, so landing on a trimester re-renders none of them (memo).
  const openSubjectNow = useRef(onOpenSubject);
  useLayoutEffect(() => {
    openSubjectNow.current = onOpenSubject;
  });
  const openSubject = useCallback(
    (subjectId: number, period?: SummaryKeyV1) => openSubjectNow.current(subjectId, period),
    [],
  );
  // Each trimester tab shows its own summary, never another trimester's.
  const activeSummary = data.closingSummaries?.find((summary) => summary.period === active);

  return (
    <div className="pa-workspace-view">
      <section className="pa-boletim-section" aria-labelledby="pa-summary-title">
        <FinalResultCardV1 data={data} subjects={subjects} />

        {/* One period only (e.g. just the 1º Trimestre released): no bar to choose from; the
            heading names it instead. */}
        {available.length > 1 ? (
          <Tabs
            className="pa-boletim-period-tabs"
            selectedKey={active}
            onSelectionChange={(key) => choosePeriod(String(key) as SummaryKeyV1)}
          >
            <Tabs.ListContainer>
              <Tabs.List aria-label="Período das notas">
                {available.map((period) => (
                  <Tabs.Tab
                    id={period}
                    key={period}
                    className={
                      'pa-boletim-period-tab' +
                      (period === 'ANO' ? ' pa-boletim-period-tab--year' : '')
                    }
                  >
                    {period === 'ANO' ? (
                      <>
                        <span>Nota final</span>
                        <YearValueV1 subjects={subjects} />
                      </>
                    ) : (
                      <>
                        <span>{PERIOD_LABELS_V1[period]}</span>
                        <TermValueV1 subjects={subjects} period={period} />
                      </>
                    )}
                    <Tabs.Indicator />
                  </Tabs.Tab>
                ))}
              </Tabs.List>
            </Tabs.ListContainer>
          </Tabs>
        ) : null}

        {/* No column labels over the list; the section heading stays for screen readers. */}
        <h2 id="pa-summary-title" className="pa-visually-hidden" tabIndex={-1}>
          Minhas notas
        </h2>

        {/* Keyed by period so the list slides in from the side of the tab that was chosen. */}
        {/* Entering the Boletim: the subjects rise in one after another; switching trimesters
            keeps the sideways slide. */}
        {/* With more than one period, a sideways swipe on the list moves between them. */}
        <div
          className={'pa-slide-stage' + (available.length > 1 ? ' pa-swipe-area' : '')}
          ref={listStage.stage}
          {...(available.length > 1 ? periodDrag.handlers : {})}
        >
          <div className="pa-slide-ghosts" ref={listStage.ghostLayer} aria-hidden="true" />
          <div className="pa-swipe-track" ref={periodDrag.track}>
            {/* The neighbouring trimesters wait hidden beside the list, keyed by trimester: a drag
                uncovers one, and landing on it keeps the same list on screen. */}
            {lists.map(({ item, place }) =>
              place === 'live' ? (
                <div
                  key={item}
                  data-slide-live=""
                  className={slideClassV1(listMotion, 'pa-list-enter')}
                >
                  <BulletinListV1
                    subjects={subjects}
                    profile={data.profile}
                    period={item}
                    onOpenSubject={
                      item === 'ANO' && inRecoveryV1(data.profile) ? null : openSubject
                    }
                  />
                </div>
              ) : (
                <div
                  key={item}
                  className={'pa-swipe-peek pa-swipe-peek--' + place}
                  aria-hidden="true"
                  inert
                >
                  <BulletinListV1
                    subjects={subjects}
                    profile={data.profile}
                    period={item}
                    onOpenSubject={
                      item === 'ANO' && inRecoveryV1(data.profile) ? null : openSubject
                    }
                  />
                </div>
              ),
            )}
          </div>
        </div>
        {/* Below the marks, like the subject closing under its breakdown. */}
        {activeSummary ? (
          <TermClosingSummaryCardV1
            // Each trimester's summary is its own card: its "Novo" is read when it first appears.
            key={activeSummary.period + '|' + activeSummary.mode}
            summary={activeSummary}
            subjects={subjects}
            accountId={data.profile.accountId}
          />
        ) : null}
      </section>
    </div>
  );
}

const RECOVERY_CODES_V1 = { nc: 'N/C', rr: 'R/R' } as const;
/** A recovery on the Nota final row: "1º 21,0", red below the minimum and for N/C or R/R. */
function RecoveryChipV1({ recovery: { term, final } }: Readonly<{ recovery: RecoveryV1 }>) {
  let color: 'accent' | 'danger' | 'default' = 'default';
  let reading = (
    <>
      <b aria-hidden="true">—</b>
      <span className="pa-visually-hidden">aguardando nota</span>
    </>
  );
  if (final.kind === 'score') {
    reading = <b>{trimesterNumber.format(final.value)}</b>;
    if (final.meetsMinimum !== null) color = final.meetsMinimum ? 'accent' : 'danger';
  } else if (final.kind === 'nc' || final.kind === 'rr') {
    reading = <b>{RECOVERY_CODES_V1[final.kind]}</b>;
    color = 'danger';
  }
  return (
    <Chip size="sm" variant="soft" color={color} className="pa-list-rec">
      <span className="pa-visually-hidden">Recuperação do </span>
      {term.slice(1)}º<span className="pa-visually-hidden"> trimestre:</span> {reading}
    </Chip>
  );
}

/**
 * The Boletim list of one period: the live one, or a neighbour waiting beside it. Memoized: landing
 * on a neighbour changes none of their props, so no list renders again in that frame.
 */
const BulletinListV1 = memo(function BulletinListV1({
  subjects,
  profile,
  period: active,
  onOpenSubject,
}: Readonly<{
  subjects: readonly SubjectV1[];
  profile: SelfResponseV1['profile'];
  period: SummaryKeyV1;
  /** Null: the rows open nothing (the Nota final of a student in recovery). */
  onOpenSubject: ((subjectId: number, period?: SummaryKeyV1) => void) | null;
}>) {
  const markOf = (subject: SubjectV1) =>
    active === 'ANO' ? subject.annualTotal : subjectPeriodV1(subject, active)?.final;
  // On the Ano tab every subject stays, "—" until its total exists.
  const published = subjects.filter((subject) => active === 'ANO' || markOf(subject) !== undefined);
  return (
    <ListBox
      aria-label="Disciplinas publicadas"
      selectionMode="none"
      // Open the discipline on the tab being browsed: the Nota final opens its year summary.
      onAction={onOpenSubject ? (key) => onOpenSubject(Number(key), active) : undefined}
      className="pa-workspace-list"
    >
      {published.map((subject, index) => {
        // Below the minimum on this trimester: a soft red band runs from the icon to the mark.
        const mark = markOf(subject);
        const below = mark?.kind === 'score' && mark.meetsMinimum === false;
        // On a trimester tab, "Em recuperação final" only where that trimester sends it there.
        const situation = subjectSituationV1(subject, profile);
        const outcome =
          active !== 'ANO' && subject.annualSituation === 'recovery-pending' && !below
            ? null
            : situation;
        // A Brilhante trimester (90%+) earns a gold seal in the Boletim, to collect, unless
        // any subject is red in that trimester; a missing seal is simply not shown.
        const brilliant = active !== 'ANO' && earnsSealV1(subjects, subject, active);
        return (
          <ListBox.Item
            id={String(subject.subjectId)}
            key={subject.subjectId}
            textValue={subject.label}
            // Its turn in the entrance and in the arrows' wave; from the 12th row on, all together.
            style={{ '--row': Math.min(index, 11) } as CSSProperties}
          >
            <span
              className={
                'pa-list-band' +
                (below ? ' pa-list-band--below' : '') +
                (brilliant ? ' pa-list-band--brilliant' : '')
              }
            >
              <SubjectIconV1 label={subject.label} />
              <div className="pa-workspace-list-copy">
                <Label className="pa-workspace-list-name">{subject.label}</Label>
                {active === 'ANO'
                  ? recoveriesOfV1(subject).map((recovery) => (
                      <RecoveryChipV1 key={recovery.term} recovery={recovery} />
                    ))
                  : null}
                {outcome ? (
                  <Chip
                    size="sm"
                    variant="soft"
                    color={chipColorV1(outcome.tone)}
                    className={['pa-list-outcome', chipToneClassV1(outcome.tone)]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <span className="pa-visually-hidden">Resultado oficial: </span>
                    {outcome.label}
                  </Chip>
                ) : null}
              </div>
              {brilliant ? <BrilliantSealBadgeV1 /> : null}
              <strong>
                <StudentMarkV1 mark={mark ?? { kind: 'absent' }} oneDecimal />
              </strong>
              {/* Each row opens its discipline. Inside the band, so a red or gold row runs to the
                arrow. */}
              {onOpenSubject ? (
                <ChevronRight className="pa-list-chevron" size={18} aria-hidden="true" />
              ) : null}
            </span>
          </ListBox.Item>
        );
      })}
    </ListBox>
  );
});

type PartialV1 = NonNullable<PeriodV1['partials']>[number];

/**
 * Activity descriptions reach 120 characters. Show two lines and offer "Ver tudo" only when the
 * text really overflows at the current width (measured, not guessed from its length), so a wide
 * screen that fits the whole description shows no toggle. Nothing is ever permanently hidden.
 */
function PartialLabelV1({ label, feedback }: Readonly<{ label: string; feedback?: ReactNode }>) {
  const text = useRef<HTMLSpanElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  useEffect(() => {
    const element = text.current;
    if (!element || expanded) return;
    const measure = () => setOverflowing(element.scrollHeight > element.clientHeight + 1);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [label, expanded]);
  return (
    <div className="pa-workspace-list-copy">
      <span ref={text} className={'pa-partial-label' + (expanded ? ' is-expanded' : '')}>
        {label}
      </span>
      {overflowing || expanded ? (
        <button
          type="button"
          className="pa-partial-more"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? 'Ver menos' : 'Ver tudo'}
        </button>
      ) : null}
      {feedback}
    </div>
  );
}

/*
 * Tag under each activity, in four bands of the activity's own maximum: below 40% Precisa
 * melhorar, 40–59% Não foi muito bem, 60–79% Foi bem, 80–100% Excelente, and from 90% Brilhante
 * — only for a trimester's mark and its two
 * assessments (columns R and S), since other activities get full marks too often (42% in
 * 2026) for it to mean anything. The 60% line is the server's `meetsMinimum`, so a tag never contradicts the
 * mark's colour; only the split inside each side is computed here, by exact cross-multiplication.
 * Não fez and Tirou zero have their own tags, and a mark without a classification or maximum gets nothing.
 */

/**
 * `calm`: the trimester mark is below the minimum, so an Excelente stays still — the celebration
 * is kept for a trimester that went well. Brilhante always shines.
 */
function PartialFeedbackV1({
  partial,
  calm,
  sealed = false,
}: Readonly<{ partial: PartialV1; calm: boolean; sealed?: boolean }>) {
  // Repeats the pill beside the activity, to reinforce it; read aloud once.
  const zero = partial.mark.kind === 'score' && partial.mark.value === 0;
  if (partial.notDone || zero)
    return (
      <Chip
        size="sm"
        variant="soft"
        className="pa-partial-feedback"
        data-band="below"
        aria-hidden="true"
      >
        {partial.notDone ? 'Não fez' : 'Tirou zero'}
      </Chip>
    );
  const band = partialBandV1(partial);
  if (!band) return null;
  // An assessment that earned a seal reads "selo Brilhante"; a Brilhante that did not (a red
  // mark in the trimester, or the trimester not over yet) keeps "Brilhante".
  const label = band === 'brilliant' && sealed ? 'selo Brilhante' : PARTIAL_BANDS_V1[band].label;
  return (
    <Chip
      size="sm"
      variant="soft"
      className={
        'pa-partial-feedback pa-partial-feedback--' +
        band +
        (calm && band === 'excellent' ? ' is-calm' : '')
      }
      data-band={band}
    >
      {band === 'brilliant' ? (
        <Star
          className="pa-brilliant-star"
          size={11}
          strokeWidth={2.4}
          fill="currentColor"
          aria-hidden="true"
        />
      ) : null}
      {band === 'excellent' ? (
        <Sparkles className="pa-excellent-star" size={11} strokeWidth={2.4} aria-hidden="true" />
      ) : null}
      {label}
    </Chip>
  );
}

/*
 * Header status, a touch richer without more words: a small emblem in
 * the band's colour before the reading (the star stays Brilhante's), and under it a slim meter of
 * the mark with a notch at the minimum and the share of the points, so even the 1º trimestre,
 * which has no trend line, says at a glance how far above or below the minimum it is.
 */
function StatusEmblemV1({ band }: Readonly<{ band: PartialBandV1 | null }>) {
  if (band === 'brilliant')
    return (
      <Star
        className="pa-brilliant-star"
        size={16}
        strokeWidth={2.4}
        fill="currentColor"
        aria-hidden="true"
      />
    );
  if (band === 'excellent')
    return <Sparkles className="pa-status-emblem" size={17} strokeWidth={2.3} aria-hidden="true" />;
  if (band === 'good')
    return (
      <CircleCheck className="pa-status-emblem" size={17} strokeWidth={2.4} aria-hidden="true" />
    );
  if (band === 'below' || band === 'needs-work')
    return (
      <CircleAlert className="pa-status-emblem" size={17} strokeWidth={2.4} aria-hidden="true" />
    );
  return null;
}
function ScoreMeterV1({ mark }: Readonly<{ mark: ScoreMarkV1 }>) {
  if (!mark.maximum || mark.meetsMinimum === null) return null;
  // Floor, never round: 59,8% must not read as the minimum's 60%. Integer thousandths, so 23,4 of
  // 30 reads 78% and not the 77% of floating-point division.
  const percent = Math.max(
    0,
    Math.min(
      100,
      Math.floor((Math.round(mark.value * 1000) * 100) / Math.round(mark.maximum * 1000)),
    ),
  );
  // The minimum in points, named under the notch: 18,0 of 30, 24,0 of 40.
  // A mark that disagrees with the 60% line (another minimum) shows the share without a notch.
  const minimum = agreesWithSixtyPercentV1(mark)
    ? trimesterNumber.format((mark.maximum * METER_MINIMUM_PERCENT_V1) / 100)
    : null;
  return (
    <span
      className="pa-score-meter"
      role="img"
      aria-label={`${percent}% dos pontos` + (minimum ? `; o mínimo é ${minimum}` : '')}
    >
      <span className="pa-score-meter-track" aria-hidden="true">
        <span className="pa-score-meter-fill" style={{ width: `${percent}%` }} />
        {/* The notch at the minimum, named right under it so no parent has to guess. */}
        {minimum ? (
          <>
            <span
              className="pa-score-meter-minimum"
              style={{ left: `${METER_MINIMUM_PERCENT_V1}%` }}
            />
            <span
              className="pa-score-meter-minimum-label"
              style={{ left: `${METER_MINIMUM_PERCENT_V1}%` }}
            >
              mínimo {minimum}
            </span>
          </>
        ) : null}
      </span>
      <span className="pa-score-meter-value" aria-hidden="true">
        {percent}%
      </span>
    </span>
  );
}

/**
 * Status copy restates the server's mark kind and classification in the same four bands as the
 * activities; it never infers a result.
 */
function periodStatusV1(period: PeriodV1 | undefined) {
  const final = period?.final;
  if (final?.kind !== 'score') return { label: 'Ainda não lançada', band: null };
  const band = markBandV1(final, true);
  if (!band) return { label: 'Nota em análise', band: null };
  return { label: PARTIAL_BANDS_V1[band].label, band };
}

/*
 * Sideways slide: when the student swipes or picks the next discipline or
 * trimester, the old content visibly leaves to one side while the new one comes in from the other,
 * so the change is obvious. The old content is a static, inert copy of the DOM (never React), laid
 * over the stage and animated out with the Web Animations API; without it (reduced motion, or a
 * browser/jsdom lacking element.animate) only the new content slides in.
 */
type SlideV1 = 'forward' | 'back';
function useSlideStageV1(liveSelector = ':scope > [data-slide-live]') {
  const stage = useRef<HTMLDivElement>(null);
  const ghostLayer = useRef<HTMLDivElement>(null);
  const leave = (direction: SlideV1) => {
    const live = stage.current?.querySelector<HTMLElement>(liveSelector);
    const layer = ghostLayer.current;
    const frame = stage.current;
    if (!live || !layer || !frame || typeof live.animate !== 'function') return;
    if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    // Clip sideways only while sliding: at rest nothing is cut (e.g. the round back button, which
    // sits a little outside the view's edge).
    frame.classList.add('is-sliding');
    clearTimeout(Number(frame.dataset.slideTimer));
    frame.dataset.slideTimer = String(setTimeout(() => frame.classList.remove('is-sliding'), 450));
    const ghost = live.cloneNode(true) as HTMLElement;
    delete ghost.dataset.slideLive;
    delete ghost.dataset.areaLive;
    // A drawing keeps its ids: its pines, gradients and cut-outs are found by them, and the
    // original's may leave the page before the copy has slid away.
    ghost.querySelectorAll('[id]').forEach((element) => {
      if (!element.closest('svg')) element.removeAttribute('id');
    });
    ghost.setAttribute('inert', '');
    // A still frame of what was on screen: no entrance motion of its own replays while it leaves.
    // Its other classes stay (e.g. the tab panel's padding), or the copy would sit a few pixels
    // off the original and jump before sliding.
    ghost.className = [...live.classList]
      .filter((name) => !/^pa-(slide-in|list-enter|tab-motion)/u.test(name))
      .concat('pa-slide-ghost')
      .join(' ');
    // Exactly where the content was: the live element may sit inside a padded panel, and any offset
    // here shows as a jump before the slide.
    const from = live.getBoundingClientRect();
    const origin = layer.getBoundingClientRect();
    const look = getComputedStyle(live);
    Object.assign(ghost.style, {
      // Laid out as the original, whatever rules it lost by leaving its place in the page (a grid's
      // gaps, a panel's padding): any of them would push its parts down before the slide.
      display: look.display,
      boxSizing: 'border-box',
      padding: look.padding,
      margin: '0',
      position: 'absolute',
      left: `${from.left - origin.left}px`,
      top: `${from.top - origin.top}px`,
      width: `${from.width}px`,
    });
    // A copy starts unscrolled: the bar of disciplines would jump back to its beginning. Paired
    // with the originals while the copy still has every element.
    const copies = ghost.querySelectorAll('*');
    const scrolled: [Element, number][] = [];
    live.querySelectorAll('*').forEach((element, index) => {
      if (element.scrollLeft) scrolled.push([copies[index]!, element.scrollLeft]);
    });
    // What waits beside the page (a discipline's neighbours) is never seen in the copy, and is
    // most of its weight.
    for (const peek of ghost.querySelectorAll(
      ".pa-swipe-peek, .pa-year-page:not([data-place='live'])",
    ))
      peek.remove();
    layer.replaceChildren(ghost);
    for (const [copy, left] of scrolled) copy.scrollLeft = left;
    // Safety net: never leave the copy behind, even if the animation never reports its end.
    setTimeout(() => ghost.remove(), 1000);
    const to = direction === 'forward' ? '-100%' : '100%';
    ghost
      .animate(
        [
          { transform: 'translateX(0)', opacity: 1 },
          { transform: `translateX(${to})`, opacity: 0.2 },
        ],
        { duration: 340, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' },
      )
      .finished.then(
        () => ghost.remove(),
        () => ghost.remove(),
      );
  };
  return { stage, ghostLayer, leave };
}

/*
 * One line when it fits: a header line that would wrap first shrinks,
 * down to `minPx`; if it would need to get smaller than that, it keeps its size and wraps.
 * Layout-only (jsdom skips).
 */
function useFitLineV1<T extends HTMLElement>(key: string, minPx: number) {
  const line = useRef<T>(null);
  useLayoutEffect(() => {
    const element = line.current;
    const room = element?.parentElement;
    if (!element || !room) return;
    const fit = () => {
      element.style.fontSize = '';
      element.style.whiteSpace = 'nowrap';
      const available = room.clientWidth;
      const needed = element.scrollWidth;
      if (!available || !needed || needed <= available) return;
      const size = (Number.parseFloat(getComputedStyle(element).fontSize) * available) / needed;
      // Too small to read on one line: keep the normal size and let it wrap instead.
      if (size >= minPx) element.style.fontSize = `${size}px`;
      else element.style.whiteSpace = 'normal';
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [key, minPx]);
  return line;
}

/*
 * "de 30 pontos" as wide as the mark above it: the caption's font size is
 * scaled so its text spans exactly the number's width. Layout-only; jsdom (no layout) skips it.
 */
function useCaptionFitV1(key: string) {
  const block = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const figure = block.current?.querySelector('strong');
    const caption = block.current?.querySelector<HTMLElement>(':scope > span');
    if (!figure || !caption) return;
    caption.style.fontSize = '';
    const target = figure.getBoundingClientRect().width;
    const natural = caption.scrollWidth;
    if (!target || !natural) return;
    const base = Number.parseFloat(getComputedStyle(caption).fontSize);
    caption.style.fontSize = `${Math.min(15, Math.max(9, (base * target) / natural))}px`;
  }, [key]);
  return block;
}

/*
 * The discipline's header stays put while its body slides: back button,
 * title and the subject bar. The bar is one persistent Tabs, so its white pill glides to the
 * discipline chosen; the icon replays its own motion for each discipline.
 */
/*
 * Discipline header: one line with Back and the bar of disciplines, so a parent sees at once that
 * there are others and changes with one tap. The chosen one is the highlighted tab (with its icon),
 * centred in the bar; the next ones peek in at the edge. Only the chosen tab has an icon and the
 * tabs are compact, so a phone shows as many as before. No big title above the bar (it would
 * repeat the name); the heading stays for screen readers.
 */
function SubjectHeaderV1({
  subject,
  subjects,
  profile,
  onSubjectChange,
  onBack,
  result,
}: Readonly<{
  subject: SubjectV1;
  subjects: readonly SubjectV1[];
  profile: SelfResponseV1['profile'];
  onSubjectChange: (id: number) => void;
  onBack: () => void;
  /** Shows the official result chip; the year view tells it on its own cover. */
  result: boolean;
}>) {
  // Keep the chosen discipline in view inside the bar (inline only, so the page itself never
  // scrolls). On mount the panel is still being revealed and HeroUI's scroll shadow measures after
  // paint, so the first reveal waits a frame and retries after the slide-in; later ones glide.
  const subjectTabs = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);
  useEffect(() => {
    const smooth =
      mounted.current && !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    mounted.current = true;
    const reveal = () => {
      const tab = subjectTabs.current?.querySelector<HTMLElement>(
        '[role="tab"][aria-selected="true"]',
      );
      const scroller =
        tab?.closest<HTMLElement>('.scroll-shadow') ?? tab?.parentElement?.parentElement;
      if (!tab || !scroller) return;
      const offset = tab.offsetLeft - (scroller.clientWidth - tab.offsetWidth) / 2;
      const left = Math.max(0, Math.min(offset, scroller.scrollWidth - scroller.clientWidth));
      if (typeof scroller.scrollTo === 'function')
        scroller.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
      else scroller.scrollLeft = left;
    };
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(reveal);
    });
    const settled = setTimeout(reveal, 260);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settled);
    };
  }, [subject.subjectId]);
  // Only an official result earns a chip here; "Em curso" lives under the class in the hero.
  const official = result ? subjectSituationV1(subject, profile) : null;
  return (
    <div className="pa-subject-head">
      <h2 className="pa-visually-hidden" tabIndex={-1}>
        {subject.label}
      </h2>
      <div className="pa-subject-head-row">
        <Button
          isIconOnly
          size="sm"
          variant="tertiary"
          className="pa-workspace-back"
          aria-label="Voltar para o boletim"
          onPress={onBack}
        >
          <ChevronLeft size={24} aria-hidden="true" />
        </Button>
        <div ref={subjectTabs} className="pa-subject-bar">
          <Tabs
            selectedKey={String(subject.subjectId)}
            onSelectionChange={(key) => onSubjectChange(Number(key))}
          >
            <Tabs.ListContainer>
              <Tabs.List aria-label="Trocar disciplina">
                {subjects.map((item) => (
                  <Tabs.Tab id={String(item.subjectId)} key={item.subjectId}>
                    {/* Only the chosen tab carries its icon: the others stay narrow, so more fit. */}
                    {item.subjectId === subject.subjectId ? (
                      <span className="pa-subject-tab-icon" aria-hidden="true">
                        {/* Mounted afresh on each discipline, so the subject's own motion plays once. */}
                        <SubjectIconV1 label={item.label} size={15} animated />
                      </span>
                    ) : null}
                    {item.label}
                    <Tabs.Indicator />
                  </Tabs.Tab>
                ))}
              </Tabs.List>
            </Tabs.ListContainer>
          </Tabs>
        </div>
      </div>
      {official ? (
        <Chip
          size="sm"
          variant="soft"
          color={chipColorV1(official.tone)}
          className={'pa-subject-official ' + (chipToneClassV1(official.tone) ?? '')}
        >
          <span className="pa-visually-hidden">Resultado oficial: </span>
          {official.label}
        </Chip>
      ) : null}
    </div>
  );
}

/** The head of a trimester card: its mark, status (with the seal), meter and trend. */
function ScoreHeadV1({
  subject,
  active,
  period,
  mark,
  sealed,
  trend,
  trendReference,
  referenceMark,
}: Readonly<{
  subject: SubjectV1;
  active: PeriodIdV1;
  period: PeriodV1;
  mark: ScoreMarkV1 | null;
  sealed: (period: PeriodIdV1) => boolean;
  trend: TrendV1 | null;
  trendReference: PeriodIdV1 | undefined;
  /** The mark of the trimester the trend compares with. */
  referenceMark: ScoreMarkV1 | null;
}>) {
  const status = periodStatusV1(period);
  const brilliant = status.band === 'brilliant';
  const isSealed = sealed(active);
  const markBlock = useCaptionFitV1(
    `${subject.subjectId}:${active}:${mark?.value}:${mark?.maximum}`,
  );
  const statusLine = useFitLineV1<HTMLSpanElement>(
    `${subject.subjectId}:${active}:${status.label}`,
    15,
  );
  return (
    <Card.Content className={'pa-score-head' + (brilliant ? ' pa-score-head--brilliant' : '')}>
      {brilliant ? (
        // Crisp white sparkles, each twinkling in its own time.
        <span className="pa-head-sparkles" aria-hidden="true">
          {Array.from({ length: 18 }, (_, index) => (
            <i key={index} />
          ))}
        </span>
      ) : null}
      <span className="pa-score-head-label">
        {`Sua nota do ${PERIOD_LABELS_V1[active].replace(' Trimestre', ' trimestre')}`}
      </span>
      <div className="pa-score-head-row">
        <div className="pa-score-head-mark" aria-label="Nota do período" ref={markBlock}>
          {mark ? (
            <>
              <strong>{trimesterNumber.format(mark.value)}</strong>
              {mark.maximum !== null && mark.maximum !== undefined ? (
                <span>de {number.format(mark.maximum)} pontos</span>
              ) : null}
            </>
          ) : (
            <strong>
              <StudentMarkV1 mark={period?.final ?? { kind: 'absent' }} />
            </strong>
          )}
        </div>
        <div className="pa-score-head-copy">
          <span
            ref={statusLine}
            className="pa-score-head-status"
            data-band={status.band ?? undefined}
          >
            <StatusEmblemV1 band={status.band} />
            <span className="pa-status-word">
              {/* "selo" rides small above the word when the seal was earned; a Brilhante without
                  the seal reads Brilhante alone. */}
              {isSealed ? (
                <span className="pa-status-seal" aria-hidden="true">
                  selo
                </span>
              ) : null}
              {isSealed ? <span className="pa-visually-hidden">Selo </span> : null}
              {status.label}
            </span>
          </span>
          {mark ? <ScoreMeterV1 mark={mark} /> : null}
          {trend && trendReference ? (
            <TrendLineV1
              trend={trend}
              reference={trendReference}
              current={mark?.meetsMinimum ?? null}
              previous={referenceMark?.meetsMinimum ?? null}
              steep={steepDropV1(mark, referenceMark)}
            />
          ) : null}
        </div>
      </div>
    </Card.Content>
  );
}

/**
 * A trimester's activities. No `partials` key means the admin did not release the breakdown
 * (showPartials off): nothing is drawn rather than claiming there are no activities.
 */
function PartialsV1({
  partials,
  calm,
  sealed,
}: Readonly<{
  partials: readonly PartialV1[] | undefined;
  calm: boolean;
  sealed: (partial: PartialV1) => boolean;
}>) {
  if (partials === undefined) return null;
  return (
    <div className="pa-score-card-partials">
      {partials.length ? (
        <>
          <p className="pa-score-card-partials-title">Como o aluno foi em cada atividade</p>
          {/* A plain list: nothing here is selectable, and each row may hold a toggle. */}
          <ul aria-label="Avaliações publicadas" className="pa-partials-list">
            {partials.map((partial) => (
              <PartialRowV1
                key={partial.assessmentId}
                partial={partial}
                calm={calm}
                sealed={sealed(partial)}
              />
            ))}
          </ul>
        </>
      ) : (
        <Description className="pa-score-card-empty">
          Nenhuma avaliação parcial publicada.
        </Description>
      )}
    </div>
  );
}

/** One published activity of a trimester: its description, status and mark. */
function PartialRowV1({
  partial,
  calm,
  sealed,
}: Readonly<{ partial: PartialV1; calm: boolean; sealed: boolean }>) {
  // Same rule as the bulletin table: observed blank → Não fez, numeric 0 → Tirou zero.
  const zero = partial.mark.kind === 'score' && partial.mark.value === 0;
  return (
    <li>
      {/* The description leads, its status chip right under it reads as its subtitle,
          and the mark sits on the description's line. */}
      <PartialLabelV1
        label={partial.label}
        feedback={
          <>
            <PartialFeedbackV1 partial={partial} calm={calm} sealed={sealed} />
            {/* A taken parallel exam (a score, zero included) was a second chance. */}
            {partial.parallel && partial.mark.kind === 'score' ? (
              <span className="pa-partial-second-chance">
                <TriangleAlert size={14} strokeWidth={2.2} aria-hidden="true" />
                Foi uma segunda chance
              </span>
            ) : null}
          </>
        }
      />
      <strong className={partialStatusClassV1(partial.notDone, zero)}>
        {partial.notDone || zero ? (
          <GranularStatusV1 notDone={partial.notDone} zero={zero} />
        ) : (
          // The mark pill wears its band colour, like the tag under the description.
          <span className="pa-mark-band" data-band={partialBandV1(partial) ?? undefined}>
            <StudentMarkV1 mark={partial.mark} showMaximum oneDecimal />
          </span>
        )}
      </strong>
    </li>
  );
}

/** One trimester's cards in a discipline: the one on screen, or a neighbour waiting beside it. */
function PeriodCardsV1({
  subject,
  active,
  accountId,
  profile,
  sealed,
  assessmentSealed,
  preview,
}: Readonly<{
  subject: SubjectV1;
  active: PeriodIdV1;
  accountId: string;
  profile: Pick<SelfResponseV1['profile'], 'academicState' | 'result' | 'annualSituation'>;
  sealed: (period: PeriodIdV1) => boolean;
  assessmentSealed: (period: PeriodIdV1, partial: PartialV1) => boolean;
  /** A neighbour waiting beside a drag: nothing in it may record that it was seen. */
  preview: boolean;
}>) {
  const period = subjectPeriodV1(subject, active);
  const mark = scoreOfV1(period);
  const trendReference = TREND_REFERENCE_V1[active];
  const referenceMark = trendReference ? scoreOfV1(subjectPeriodV1(subject, trendReference)) : null;
  const trend = trendReference ? trendV1(mark, referenceMark) : null;
  // Meta do ano lives only on the 2º tri tab.
  const annualGoal = active === 'T2' ? annualGoalV1(subject, profile) : null;
  return (
    <>
      {/* One card per trimester: the final mark heads it and partials follow, so it is never repeated.
      The closing follows the marks and never shows without them. */}
      {period ? (
        <Card className={'pa-score-card pa-score-card--' + scoreToneV1(mark)}>
          <ScoreHeadV1
            subject={subject}
            active={active}
            period={period}
            mark={mark}
            sealed={sealed}
            trend={trend}
            trendReference={trendReference}
            referenceMark={referenceMark}
          />
          <PartialsV1
            partials={period.partials}
            calm={mark?.meetsMinimum === false}
            sealed={(partial) => assessmentSealed(active, partial)}
          />
        </Card>
      ) : null}
      {annualGoal ? <AnnualGoalCardV1 goal={annualGoal} subjectLabel={subject.label} /> : null}
      {period && closingOfV1(subject, active) ? (
        <TermClosingCardV1
          closing={closingOfV1(subject, active)!}
          subjectId={subject.subjectId}
          accountId={accountId}
          preview={preview}
        />
      ) : null}
    </>
  );
}

function SubjectV1View({
  subject,
  selected,
  onSelect,
  accountId,
  profile,
  sealed,
  assessmentSealed,
}: Readonly<{
  subject: SubjectV1;
  /** Whether the student holds the selo brilhante of the trimester being read. */
  sealed: (period: PeriodIdV1) => boolean;
  /** Whether that activity (AV1/AV2) earned its own seal (see earnsAssessmentSealV1). */
  assessmentSealed: (period: PeriodIdV1, partial: PartialV1) => boolean;
  /** Chosen period, kept across subjects; a subject without it falls back to its first one. */
  selected: PeriodIdV1 | undefined;
  onSelect: (period: PeriodIdV1) => void;
  accountId: string;
  /** What the Meta do ano needs from the profile: the student's state and published result. */
  profile: Pick<SelfResponseV1['profile'], 'academicState' | 'result' | 'annualSituation'>;
}>) {
  const active = shownPeriodV1(subject, selected);
  const available = subjectPeriodsV1(subject);
  // Direction follows tab order (3º → 1º slides back); null until the first switch, since the
  // whole view already slides in when it opens.
  const [periodMotion, setPeriodMotion] = useState<SlideV1 | null>(null);
  // Trimester cards slide like the Boletim lists: the old card leaves while the new one comes in.
  const periodStage = useSlideStageV1(':scope > .pa-swipe-track > [role="tabpanel"]');
  // A sideways drag moves between trimesters, as in the Boletim (the same gesture does the same
  // thing everywhere); the bar above changes the discipline.
  const neighbourPeriod = (step: DragStepV1) => available[available.indexOf(active) + step];
  const periodFollow = useTabFollowV1('.pa-period-tabs [role="tab"]', true);
  const periodDrag = useDragSwipeV1(
    (step) => neighbourPeriod(step) !== undefined,
    (step) => {
      setPeriodMotion(null);
      onSelect(neighbourPeriod(step)!);
    },
    { follow: periodFollow },
  );
  const cards = useSwipeWindowV1(available, active);
  const liveClass = periodMotion ? 'pa-slide-in pa-slide-in--' + periodMotion : undefined;

  return (
    <div className="pa-subject-body">
      <Tabs
        className="pa-period-tabs"
        selectedKey={active}
        onSelectionChange={(key) => {
          const next = String(key) as PeriodIdV1;
          // The library reports a tap on the tab already chosen too: nothing changes, nothing moves.
          if (next === active) return;
          const direction =
            available.indexOf(next) < available.indexOf(active) ? 'back' : 'forward';
          periodStage.leave(direction);
          setPeriodMotion(direction);
          onSelect(next);
        }}
      >
        <Tabs.ListContainer className={available.length > 1 ? undefined : 'pa-visually-hidden'}>
          <Tabs.List aria-label={'Períodos de ' + subject.label}>
            {/* Each period tab carries its own final mark, so the evolution reads at a glance. */}
            {available.map((item) => (
              <Tabs.Tab
                id={item}
                key={item}
                className="pa-period-tab"
                // Each card wears its trimester's band; gold shines.
                data-tone={periodStatusV1(subjectPeriodV1(subject, item)).band ?? undefined}
              >
                {/* Always the full name, as in production ("1º Trimestre"). */}
                <span className="pa-period-tab-label">{PERIOD_LABELS_V1[item]}</span>
                {/* The chosen trimester's mark heads the card below; the others stay here so a
                    parent can compare. */}
                {item === active ? null : (
                  <span className="pa-period-tab-mark">
                    <StudentMarkV1
                      mark={subjectPeriodV1(subject, item)?.final ?? { kind: 'absent' }}
                      oneDecimal
                    />
                  </span>
                )}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
        <div
          className={'pa-slide-stage' + (available.length > 1 ? ' pa-swipe-area' : '')}
          ref={periodStage.stage}
          {...(available.length > 1 ? periodDrag.handlers : {})}
        >
          <div className="pa-slide-ghosts" ref={periodStage.ghostLayer} aria-hidden="true" />
          <div className="pa-swipe-track" ref={periodDrag.track}>
            {/* The neighbouring trimesters wait hidden beside this one, one panel each, keyed by
                trimester: a drag uncovers one, and landing on it keeps the same card on screen. */}
            {cards.map(({ item, place }) => (
              <Tabs.Panel
                id={item}
                key={item}
                shouldForceMount
                className={place === 'live' ? liveClass : 'pa-swipe-peek pa-swipe-peek--' + place}
              >
                <PeriodCardsV1
                  subject={subject}
                  active={item}
                  accountId={accountId}
                  profile={profile}
                  sealed={sealed}
                  assessmentSealed={assessmentSealed}
                  preview={place !== 'live'}
                />
              </Tabs.Panel>
            ))}
          </div>
        </div>
      </Tabs>
    </div>
  );
}

type WorkspaceEntryV1 = {
  area: WorkspaceAreaV1;
  subjectId: number;
  period?: SummaryKeyV1;
  summary?: SummaryKeyV1;
};
const SUMMARY_KEYS_V1: ReadonlySet<string> = new Set<SummaryKeyV1>([...MAIN_PERIODS_V1, 'ANO']);

/** Reads a workspace entry from history; anything unknown is dropped, never trusted. */
function readWorkspaceEntryV1(state: unknown, historyKey: string): WorkspaceEntryV1 | null {
  const entry =
    state && typeof state === 'object' ? (state as Record<string, unknown>)[historyKey] : undefined;
  if (!entry || typeof entry !== 'object') return null;
  const { area, subjectId, period, summary } = entry as Record<string, unknown>;
  if (area !== 'summary' && area !== 'subject') return null;
  return {
    area,
    subjectId: Number(subjectId),
    period: SUMMARY_KEYS_V1.has(period as SummaryKeyV1) ? (period as SummaryKeyV1) : undefined,
    summary: SUMMARY_KEYS_V1.has(summary as SummaryKeyV1) ? (summary as SummaryKeyV1) : undefined,
  };
}

/**
 * A discipline's year, drawn again only when its marks change: moving between disciplines keeps
 * the ones already drawn (on screen and waiting beside it) as they are.
 */
const SubjectYearV1 = memo(function SubjectYearV1({
  subject,
  subjects,
  profile,
  year,
  sky,
}: Readonly<{
  subject: SubjectV1;
  subjects: readonly SubjectV1[];
  profile: SelfResponseV1['profile'];
  year: number;
  sky: number;
}>) {
  return (
    <YearSummaryV1
      subject={subject}
      council={approvedByCouncilV1(subject, profile)}
      year={year}
      sky={sky}
      minimum={yearMinimumV1(subjects)}
      sealed={(period) => earnsSealV1(subjects, subject, period)}
      assessmentSealed={(period, partial) =>
        earnsAssessmentSealV1(subjects, subject, period, partial)
      }
    />
  );
});

export function StudentPortalWorkspaceV1({ data }: Readonly<{ data: SelfResponseV1 }>) {
  const subjects = useMemo(
    () => [...data.subjects].sort((a, b) => a.order - b.order),
    [data.subjects],
  );
  const firstSubjectId = subjects[0]?.subjectId ?? 0;
  // Everything the student chose lives here and in the history entry, so it survives moving
  // between Boletim and Disciplina, switching subjects, Back/Forward and a page reload. The entry has
  // a place for each school year: the disciplines of one are not in another.
  const historyKey = usePortalPreferenceKeyV1(WORKSPACE_HISTORY_KEY_V1);
  const [area, setArea] = useState<WorkspaceAreaV1>('summary');
  const [selectedSubjectId, setSelectedSubjectId] = useState(firstSubjectId);
  const [subjectPeriod, setSubjectPeriod] = useState<SummaryKeyV1 | undefined>();
  const [summaryTab, setSummaryTab] = useState<SummaryKeyV1 | undefined>();
  const [motionDirection, setMotionDirection] = useState<'forward' | 'back'>('forward');
  // Set only while moving from one discipline to another: then the view slides across.
  const [subjectSlide, setSubjectSlide] = useState<SlideV1 | null>(null);
  const subjectStage = useSlideStageV1(':scope > .pa-swipe-track > [data-slide-live]');
  // Boletim ⇄ Disciplina slide across too: opening a discipline pushes the
  // Boletim out to the left; going back brings it in from the left.
  // 'still': the area stays as it is (switching disciplines moves only the body below the header).
  const [areaSlide, setAreaSlide] = useState<SlideMotionV1>(null);
  const areaStage = useSlideStageV1(':scope > [role="tabpanel"] [data-area-live]');
  // Set by a move the student made here: the next layout brings the top of the sheet into view
  // ('area' also focuses the new title), as the Notas ⇄ Frequência menu does (PortalMenuPagesV3).
  const pendingTop = useRef<'area' | 'subject' | null>(null);
  const goArea = (patch: Partial<WorkspaceEntryV1> & { area: WorkspaceAreaV1 }) => {
    const slide: SlideV1 = patch.area === 'subject' ? 'forward' : 'back';
    areaStage.leave(slide);
    pendingTop.current = 'area';
    go(patch, slide, null, slide);
  };
  const previousArea = useRef<WorkspaceAreaV1>('summary');
  const selectedSubject =
    subjects.find((subject) => subject.subjectId === selectedSubjectId) ?? subjects[0];
  // Opened from the Boletim's Nota final: the discipline's year on one screen, without the
  // trimester cards. A subject with no total yet, or a student in recovery, shows the trimesters.
  const yearViewOf = (subject: SubjectV1) =>
    subjectPeriod === 'ANO' && hasYearV1(subject) && !inRecoveryV1(data.profile);
  const yearView = !!selectedSubject && yearViewOf(selectedSubject);
  const current = {
    area,
    subjectId: selectedSubjectId,
    period: subjectPeriod,
    summary: summaryTab,
  };

  const validSubjectIdV1 = (subjectId: number) =>
    subjects.some((subject) => subject.subjectId === subjectId) ? subjectId : firstSubjectId;
  // The entry on screen. Another part of the page (the Notas ⇄ Frequência menu) keeps its own key
  // in the same history entry: its Back/Forward carries this entry unchanged, and replaying it
  // would restart the area's entrance animation inside a page that is already sliding.
  const shownEntry = useRef<WorkspaceEntryV1 | null>(null);

  const applyEntry = (
    entry: WorkspaceEntryV1,
    direction?: 'forward' | 'back',
    slide: SlideV1 | null = null,
    areaChange: SlideMotionV1 = null,
  ) => {
    shownEntry.current = entry;
    setSubjectSlide(slide);
    setAreaSlide(areaChange);
    const resolvedDirection =
      direction ??
      (previousArea.current === 'subject' && entry.area === 'summary' ? 'back' : 'forward');
    previousArea.current = entry.area;
    setMotionDirection(resolvedDirection);
    setSelectedSubjectId(validSubjectIdV1(entry.subjectId));
    setSubjectPeriod(entry.period);
    setSummaryTab(entry.summary);
    setArea(entry.area);
  };

  const writeEntry = (entry: WorkspaceEntryV1, mode: 'push' | 'replace') => {
    if (typeof window === 'undefined') return;
    const state =
      window.history.state && typeof window.history.state === 'object' ? window.history.state : {};
    const next = { ...state, [historyKey]: entry };
    if (mode === 'push') window.history.pushState(next, '');
    else window.history.replaceState(next, '');
  };

  /** A new place (area or subject) gets its own Back step. */
  const go = (
    patch: Partial<WorkspaceEntryV1>,
    direction?: 'forward' | 'back',
    slide: SlideV1 | null = null,
    areaChange: SlideMotionV1 = null,
  ) => {
    const entry = { ...current, ...patch };
    writeEntry(entry, 'push');
    applyEntry(entry, direction, slide, areaChange);
  };
  /** Another discipline slides in from the side it sits on in the subject bar. */
  const orderOf = (subjectId: number) =>
    subjects.findIndex((subject) => subject.subjectId === subjectId);
  // On a discipline's Nota final (no trimesters to move between) a sideways drag moves between
  // disciplines, in the order of the bar above; the neighbours wait drawn beside it.
  const shownSubjectId = selectedSubject?.subjectId ?? firstSubjectId;
  const neighbourSubject = (step: DragStepV1) => subjects[orderOf(shownSubjectId) + step];
  const subjectFollow = useTabFollowV1('.pa-subject-bar [role="tab"]');
  const subjectDrag = useDragSwipeV1(
    (step) => yearView && neighbourSubject(step) !== undefined,
    (step) =>
      go(
        { area: 'subject', subjectId: neighbourSubject(step)!.subjectId },
        undefined,
        null,
        'still',
      ),
    { follow: subjectFollow },
  );
  const subjectIds = useMemo(() => subjects.map((subject) => subject.subjectId), [subjects]);
  // A discipline's year chosen on the bar comes on screen at once and slides in, while the one left
  // stays drawn beside it until it has slid out. Nothing of the page is copied.
  const [leaving, setLeaving] = useState<number | null>(null);
  const shownSubjects = useSwipeWindowV1(subjectIds, shownSubjectId, yearView ? leaving : null);
  const changeSubject = (subjectId: number) => {
    if (!selectedSubject || subjectId === selectedSubject.subjectId) return;
    const target = subjects.find((subject) => subject.subjectId === subjectId);
    const slide = orderOf(subjectId) < orderOf(selectedSubject.subjectId) ? 'back' : 'forward';
    if (yearView && target && yearViewOf(target)) {
      // Nothing moves (less motion asked for, or a browser without the means): it just changes.
      const still =
        typeof Element.prototype.animate !== 'function' ||
        globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (still) {
        pendingTop.current = 'subject';
        go({ area: 'subject', subjectId }, slide, null, 'still');
        return;
      }
      const left = selectedSubject.subjectId;
      subjectDrag.glide(
        slide === 'forward' ? 1 : -1,
        () => {
          setLeaving(left);
          pendingTop.current = 'subject';
          go({ area: 'subject', subjectId }, undefined, null, 'still');
        },
        () => startTransition(() => setLeaving(null)),
      );
      return;
    }
    subjectStage.leave(slide);
    pendingTop.current = 'subject';
    // Only the body slides; the view around it must not replay its own entrance.
    go({ area: 'subject', subjectId }, slide, slide, 'still');
  };
  const subjectSwipe = yearView ? subjectDrag.handlers : {};
  const yearReach = useYearReachV1(subjectStage.stage, yearView && area === 'subject');
  // Opening a year draws that year alone; its neighbours are drawn once it has come in, in the
  // background, so the move that opens it carries one page and not three.
  const yearOpen = yearView && area === 'subject';
  const [neighbours, setNeighbours] = useState(false);
  useEffect(() => {
    if (!yearOpen) {
      setNeighbours(false);
      return;
    }
    const timer = setTimeout(() => startTransition(() => setNeighbours(true)), 450);
    return () => clearTimeout(timer);
  }, [yearOpen]);
  /** A tab inside the same place only updates the current step. */
  const remember = (patch: Partial<WorkspaceEntryV1>) => {
    const entry = { ...current, ...patch };
    writeEntry(entry, 'replace');
    shownEntry.current = entry;
    if (patch.period !== undefined) setSubjectPeriod(patch.period);
    if (patch.summary !== undefined) setSummaryTab(patch.summary);
  };

  // Opening a discipline from the end of the Boletim (or back) must not land below its header: the
  // window rises to the top of the sheet, instantly, when it is scrolled past it.
  useLayoutEffect(() => {
    const move = pendingTop.current;
    pendingTop.current = null;
    const stage = areaStage.stage.current;
    if (!move || !stage) return;
    const sheet = stage.closest<HTMLElement>('.pa-student-workspace') ?? stage;
    const top = Math.max(0, sheet.getBoundingClientRect().top + window.scrollY - 16);
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' });
    if (move === 'area')
      stage
        .querySelector<HTMLElement>(':scope > [role="tabpanel"] [data-area-live] h2')
        ?.focus({ preventScroll: true });
  }, [area, selectedSubjectId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const initial = readWorkspaceEntryV1(window.history.state, historyKey);
    if (initial) applyEntry(initial);
    else {
      writeEntry({ area: 'summary', subjectId: firstSubjectId }, 'replace');
      shownEntry.current = { area: 'summary', subjectId: firstSubjectId };
    }

    const restore = (event: PopStateEvent) => {
      const shown = shownEntry.current;
      // A step from before this school year was opened has no place for it: it is its Boletim.
      const entry =
        readWorkspaceEntryV1(event.state, historyKey) ??
        (shown && { ...shown, area: 'summary' as const });
      const same =
        !!entry &&
        !!shown &&
        entry.area === shown.area &&
        entry.subjectId === shown.subjectId &&
        entry.period === shown.period &&
        entry.summary === shown.summary;
      if (entry && !same) applyEntry(entry, entry.area === 'summary' ? 'back' : 'forward');
    };
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [firstSubjectId, subjects]);

  // Notas tapped again in the menu: from a discipline back to the Boletim, on the tab chosen there.
  const again = usePortalPageAgainV3();
  const backToBoletim = useRef(() => {});
  useLayoutEffect(() => {
    backToBoletim.current = () => {
      if (area === 'subject') goArea({ area: 'summary', subjectId: shownSubjectId });
    };
  });
  useEffect(() => {
    if (again) backToBoletim.current();
  }, [again]);

  return (
    <Tabs
      className="pa-student-workspace"
      selectedKey={area}
      onSelectionChange={(key) => {
        const nextArea = String(key) as WorkspaceAreaV1;
        if (nextArea !== area)
          goArea({ area: nextArea, subjectId: selectedSubject?.subjectId ?? firstSubjectId });
      }}
    >
      <Surface variant="default" className="pa-workspace-nav-surface">
        <Tabs.ListContainer>
          <Tabs.List aria-label="Áreas do Portal do Aluno">
            <Tabs.Tab id="summary">
              <LayoutDashboard size={17} aria-hidden="true" />
              Boletim
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="subject" isDisabled={!selectedSubject}>
              <BookOpenCheck size={17} aria-hidden="true" />
              Disciplina
              <Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
      </Surface>

      <div className="pa-slide-stage" ref={areaStage.stage}>
        <div className="pa-slide-ghosts" ref={areaStage.ghostLayer} aria-hidden="true" />
        <Tabs.Panel id="summary">
          <div
            key={'summary-' + area}
            data-area-live=""
            className={slideClassV1(areaSlide, 'pa-tab-motion pa-tab-motion--' + motionDirection)}
          >
            <SummaryV1
              data={data}
              subjects={subjects}
              selected={summaryTab}
              onSelect={(summary) => remember({ summary })}
              // Opening from a trimester tab lands on that trimester.
              onOpenSubject={(subjectId, period) => goArea({ area: 'subject', subjectId, period })}
            />
          </div>
        </Tabs.Panel>
        <Tabs.Panel id="subject">
          {selectedSubject ? (
            <div
              data-area-live=""
              className={[
                'pa-workspace-view',
                slideClassV1(areaSlide, 'pa-tab-motion pa-tab-motion--' + motionDirection),
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <SubjectHeaderV1
                subject={selectedSubject}
                subjects={subjects}
                profile={data.profile}
                // Switching subjects keeps the trimester being read.
                onSubjectChange={changeSubject}
                onBack={() => goArea({ area: 'summary', subjectId: selectedSubject.subjectId })}
                result={!yearView}
              />
              {/* Only the body slides between disciplines; the header above stays. */}
              <div
                className={'pa-slide-stage' + (yearView ? ' pa-swipe-area pa-year-stage' : '')}
                style={yearReach.style}
                ref={subjectStage.stage}
                {...subjectSwipe}
              >
                <div className="pa-slide-ghosts" ref={subjectStage.ghostLayer} aria-hidden="true" />
                <div className="pa-swipe-track" ref={subjectDrag.track}>
                  {shownSubjects.map(({ item, place }) => {
                    const subject = subjects.find((entry) => entry.subjectId === item);
                    // Beside the one on screen: a year's neighbours, once it has come in, and the
                    // one a tap on the bar has just left, until it has slid out.
                    const beside = yearView && (neighbours || item === leaving);
                    if (!subject || (place !== 'live' && !beside)) return null;
                    const year = yearViewOf(subject);
                    const body = year ? (
                      <SubjectYearV1
                        subject={subject}
                        subjects={subjects}
                        profile={data.profile}
                        year={data.profile.link.academicYear}
                        sky={yearReach.sky}
                      />
                    ) : (
                      <SubjectV1View
                        subject={subject}
                        selected={subjectPeriod === 'ANO' ? undefined : subjectPeriod}
                        onSelect={(period) => remember({ period })}
                        accountId={data.profile.accountId}
                        profile={data.profile}
                        sealed={(period) => earnsSealV1(subjects, subject, period)}
                        assessmentSealed={(period, partial) =>
                          earnsAssessmentSealV1(subjects, subject, period, partial)
                        }
                      />
                    );
                    const key = 'subject-' + item + (year ? '-year' : '');
                    // A year keeps one wrapper whatever its place: coming on screen changes its
                    // place only, never the look of what is inside it.
                    if (year)
                      return (
                        <div
                          key={key}
                          className="pa-year-page"
                          data-place={place}
                          aria-hidden={place === 'live' ? undefined : true}
                        >
                          <YearPageLiveV1 value={place === 'live'}>{body}</YearPageLiveV1>
                        </div>
                      );
                    return place === 'live' ? (
                      <div
                        key={key}
                        data-slide-live=""
                        className={
                          subjectSlide ? 'pa-slide-in pa-slide-in--' + subjectSlide : undefined
                        }
                      >
                        {body}
                      </div>
                    ) : (
                      <div
                        key={key}
                        className={'pa-swipe-peek pa-swipe-peek--' + place}
                        aria-hidden="true"
                        inert
                      >
                        {body}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : null}
        </Tabs.Panel>
      </div>
    </Tabs>
  );
}
