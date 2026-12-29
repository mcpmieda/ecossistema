import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { Chip } from '@heroui/react/chip';
import {
  CircleAlert,
  CircleCheck,
  Compass,
  Flag,
  MountainSnow,
  MoveRight,
  RotateCcw,
  Sparkles,
  Star,
  Tent,
  Trophy,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import type { SelfResponseV1 } from '../../../../shared/student-portal-contracts/self-v1';
import { renderTermClosingMessageV1 } from '../../../../shared/student-portal-contracts/term-closing-v1';
import {
  markBandV1,
  minimumPercentV1,
  PARTIAL_BANDS_V1,
  partialBandV1,
  recoveriesOfV1,
  type PartialBandV1,
  type RecoveryV1,
} from './mark-reading-v1';
import { YearFinishSceneV1 } from './year-finish-v1';
import { YearLandscapeV1 } from './year-landscape-v1';
import { YearRoadV1 } from './year-road-v1';
import './year-summary-v1.css';

type SubjectV1 = SelfResponseV1['subjects'][number];
type PeriodV1 = SubjectV1['periods'][number];
type PartialV1 = NonNullable<PeriodV1['partials']>[number];
type ScoreMarkV1 = Extract<PeriodV1['final'], { kind: 'score' }>;
type TermV1 = 'T1' | 'T2' | 'T3';
type ToneV1 = 'success' | 'failed' | 'neutral';

const TERMS_V1: readonly TermV1[] = ['T1', 'T2', 'T3'];
const ORDINAL_V1: Record<TermV1, string> = { T1: '1º', T2: '2º', T3: '3º' };
const mark = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
const whole = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const TERM_LIST_V1 = new Intl.ListFormat('pt-BR', { type: 'conjunction' });
const milli = (value: number) => Math.round(value * 1000);

function periodOfV1(subject: SubjectV1, term: TermV1) {
  return subject.periods.find((period) => period.period === term);
}
function scoreOfV1(final: PeriodV1['final'] | undefined): ScoreMarkV1 | null {
  return final?.kind === 'score' ? final : null;
}
/** Floor, never round: a mark just under the minimum must not read as it. */
function percentOfV1(score: ScoreMarkV1 | null): number | null {
  if (!score?.maximum) return null;
  return Math.max(0, Math.min(100, Math.floor((milli(score.value) * 100) / milli(score.maximum))));
}
/** "1º e 3º trimestres", from the BN's own verdict on each trimester. */
function termsTextV1(terms: readonly TermV1[]) {
  if (!terms.length) return null;
  return `${TERM_LIST_V1.format(terms.map((term) => ORDINAL_V1[term]))} ${terms.length > 1 ? 'trimestres' : 'trimestre'}`;
}

/**
 * The headline and its one sentence, from the subject's official situation only, and from the
 * Council's decision when it approved the student despite this subject (approvedByCouncilV1).
 */
function verdictV1(
  situation: SubjectV1['annualSituation'],
  council: boolean,
  total: ScoreMarkV1 | null,
  minimum: number | null,
  below: readonly TermV1[],
): { tone: ToneV1; title: string; line: string | null } {
  const gap = total && minimum !== null ? milli(minimum) - milli(total.value) : null;
  const short =
    gap !== null && gap > 0
      ? `Faltaram ${whole.format(gap / 1000)} pontos para o mínimo de ${whole.format(minimum!)}.`
      : null;
  if (council) return { tone: 'success', title: 'Aprovado pelo Conselho', line: short };
  switch (situation) {
    case 'approved-direct':
      return {
        tone: 'success',
        title: 'Aprovado',
        line:
          gap !== null && gap < 0
            ? `${whole.format(-gap / 1000)} pontos acima do mínimo de ${whole.format(minimum!)}.`
            : null,
      };
    case 'approved-after-recovery':
      return {
        tone: 'success',
        title: 'Aprovado na recuperação',
        line: termsTextV1(below) ? `Recuperou o ${termsTextV1(below)}.` : null,
      };
    case 'not-approved':
      return { tone: 'failed', title: 'Não aprovado', line: short };
    case 'failed-no-show':
      return {
        tone: 'failed',
        title: 'Não aprovado',
        line: 'Não compareceu à prova de recuperação.',
      };
    case 'failed-repeat':
      return { tone: 'failed', title: 'Não aprovado', line: 'Reprovado pelo regimento.' };
    case 'recovery-pending':
      return { tone: 'neutral', title: 'Em recuperação final', line: null };
    default:
      return { tone: 'neutral', title: 'Soma do ano', line: null };
  }
}

const reducedMotionV1 = () =>
  globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true;

/**
 * Whether this year is the one on screen. Its neighbours wait drawn beside it, out of sight: what
 * can take the keyboard's focus in them leaves the tab order (here, the activities' columns), so
 * nothing else of the page has to change when one comes on screen.
 */
export const YearPageLiveV1 = createContext(true);

/** Each stop rises into place the first time it scrolls into view; all visible without it. */
function useRevealV1() {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const element = list.current;
    if (!element || typeof IntersectionObserver !== 'function' || reducedMotionV1()) return;
    element.dataset.reveal = 'on';
    const stops = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.in = 'true';
          stops.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 },
    );
    element.querySelectorAll(':scope > li').forEach((stop) => stops.observe(stop));
    return () => stops.disconnect();
  }, []);
  return list;
}

/**
 * The year is the page: the stage its disciplines slide on reaches out to the sheet's edges, which
 * cut it, and each discipline's sky goes up to the sheet's top, behind the bar of disciplines,
 * which stands on it. With the school years over the pages, the sky starts where the pages do: the
 * years stay on the paper, where they are read. Read off where the page lays the stage out (offsets,
 * so a slide in progress does not count), once for every discipline. Without layout nothing reaches
 * out.
 */
type ReachV1 = { top: number; left: number; right: number };
/** The last reach measured: the page lies in the same place the next time, so it starts from it. */
let lastReachV1: ReachV1 | null = null;
/** Where `element` starts inside `box`, from the outer edge of `box`. */
function placeInV1(element: HTMLElement, box: HTMLElement) {
  let top = box.clientTop;
  let left = box.clientLeft;
  let node: Element | null = element;
  while (node instanceof HTMLElement && node !== box) {
    top += node.offsetTop;
    left += node.offsetLeft;
    node = node.offsetParent;
    if (node instanceof HTMLElement && node !== box) {
      top += node.clientTop;
      left += node.clientLeft;
    }
  }
  return node === box ? { top, left } : null;
}
export function useYearReachV1(stage: Readonly<{ current: HTMLElement | null }>, on: boolean) {
  const [reach, setReach] = useState(lastReachV1);
  useLayoutEffect(() => {
    const element = stage.current;
    // The stage's own sides move with what is measured here: its sides are read off the column
    // it lies in.
    const column = element?.parentElement;
    const sheet = column?.closest<HTMLElement>('.pa-shell-content');
    if (!on || !element || !column || !sheet || typeof ResizeObserver !== 'function') return;
    const pages = column.closest<HTMLElement>('.pa3-stage');
    const ceiling = pages?.previousElementSibling ? pages : sheet;
    const measure = () => {
      const side = placeInV1(column, sheet);
      const above = placeInV1(element, ceiling);
      if (!side || !above) return;
      const frame = getComputedStyle(column);
      const inset = (edge: 'Left' | 'Right') =>
        (Number.parseFloat(frame[`padding${edge}`]) || 0) +
        (Number.parseFloat(frame[`border${edge}Width`]) || 0);
      // Offsets are whole pixels: half a pixel more on each side covers the sheet's edge exactly.
      const next = {
        top: above.top,
        left: side.left + inset('Left') + 0.5,
        right: sheet.offsetWidth - side.left - column.offsetWidth + inset('Right') + 0.5,
      };
      setReach((last) => {
        const same = last?.top === next.top && last.left === next.left && last.right === next.right;
        lastReachV1 = same ? last : next;
        return lastReachV1;
      });
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(sheet);
    sizes.observe(column);
    return () => sizes.disconnect();
  }, [stage, on]);
  const style =
    on && reach
      ? ({
          '--pa-year-reach-top': `${reach.top}px`,
          '--pa-year-reach-left': `${reach.left}px`,
          '--pa-year-reach-right': `${reach.right}px`,
        } as CSSProperties)
      : undefined;
  return { sky: on ? (reach?.top ?? 0) : 0, style };
}

const BAND_CHIP_V1: Record<PartialBandV1, 'warning' | 'accent' | 'danger'> = {
  brilliant: 'warning',
  excellent: 'accent',
  good: 'accent',
  below: 'danger',
  'needs-work': 'danger',
};

/** "10,0 de 10", or the mark alone when it has no maximum. */
function outOfV1(score: ScoreMarkV1) {
  return mark.format(score.value) + (score.maximum ? ' de ' + whole.format(score.maximum) : '');
}
function partialReadingV1(partial: PartialV1) {
  if (partial.notDone) return 'Não fez';
  const score = scoreOfV1(partial.mark);
  return score ? outOfV1(score) : '—';
}

/** The trimester's activities as thin columns; tapping one reads it below. */
function ActivitiesV1({
  term,
  partials,
  sealed,
}: Readonly<{
  term: TermV1;
  partials: readonly PartialV1[];
  sealed: (partial: PartialV1) => boolean;
}>) {
  // The best one is read first.
  const best = partials.reduce(
    (top, partial, index) =>
      (percentOfV1(scoreOfV1(partial.mark)) ?? -1) >
      (percentOfV1(scoreOfV1(partials[top]!.mark)) ?? -1)
        ? index
        : top,
    0,
  );
  const [chosen, setChosen] = useState(best);
  const live = useContext(YearPageLiveV1);
  const current = partials[chosen] ?? partials[0]!;
  const band = partialBandV1(current);
  const seal = band === 'brilliant' && sealed(current);
  return (
    <div className="pa-year-acts">
      <fieldset className="pa-year-acts-plot">
        <legend className="pa-visually-hidden">Atividades do {ORDINAL_V1[term]} trimestre</legend>
        {partials.map((partial, index) => {
          const percent = percentOfV1(scoreOfV1(partial.mark));
          return (
            <button
              key={partial.assessmentId}
              type="button"
              className="pa-year-act"
              data-band={partialBandV1(partial) ?? (partial.notDone ? 'missing' : undefined)}
              aria-pressed={index === chosen}
              tabIndex={live ? undefined : -1}
              aria-label={`${partial.label}: ${partialReadingV1(partial)}`}
              onClick={() => setChosen(index)}
              style={{ '--pa-year-act': index } as CSSProperties}
            >
              <span
                className="pa-year-act-bar"
                style={{ height: `${Math.max(percent ?? 0, 3)}%` }}
              />
            </button>
          );
        })}
      </fieldset>
      <p className="pa-year-acts-readout" aria-live="polite">
        <span className="pa-year-acts-name">{current.label}</span>
        <b>{partialReadingV1(current)}</b>
        {band ? (
          <span className="pa-year-acts-band" data-band={band}>
            {seal ? (
              <Star size={12} fill="currentColor" strokeWidth={2} aria-hidden="true" />
            ) : null}
            {seal ? 'selo Brilhante' : PARTIAL_BANDS_V1[band].label}
          </span>
        ) : null}
      </p>
    </div>
  );
}

/**
 * The change since the previous trimester, in shares of the points (one may be worth more than the
 * other). Red only when it fell below the minimum; a fall that kept it above the minimum reads
 * quietly.
 */
function trendV1(current: ScoreMarkV1 | null, previous: ScoreMarkV1 | null) {
  const now = percentOfV1(current);
  const before = percentOfV1(previous);
  if (now === null || before === null) return null;
  if (now > before)
    return { Icon: TrendingUp, kind: 'up', text: `Subiu de ${before}% para ${now}%` };
  if (now < before)
    return {
      Icon: TrendingDown,
      kind: current?.meetsMinimum === false ? 'down' : 'same',
      text: `Caiu de ${before}% para ${now}%`,
    };
  return { Icon: MoveRight, kind: 'same', text: `Manteve ${now}%` };
}

/** The trimester's closing line, when its closing is released: the recognition, or its strength. */
function closingLineV1(subject: SubjectV1, term: TermV1) {
  const closing = subject.closings?.find((item) => item.period === term);
  if (!closing) return null;
  const message =
    closing.level === 'good' ? closing.conclusion : (closing.strength ?? closing.conclusion);
  return {
    good: closing.level === 'good',
    text: renderTermClosingMessageV1(message, { period: term }),
  };
}

/** The trimester's mark beside its meter, with the minimum marked on it. */
function TermScoreV1({ score }: Readonly<{ score: ScoreMarkV1 | null }>) {
  const percent = percentOfV1(score);
  const minimum = score && minimumPercentV1(score);
  return (
    <div className="pa-year-score">
      <p className="pa-year-score-mark">
        <strong>{score ? mark.format(score.value) : '—'}</strong>
        {score?.maximum ? <span>de {whole.format(score.maximum)} pontos</span> : null}
      </p>
      {percent === null ? null : (
        <span
          className="pa-year-meter"
          role="img"
          aria-label={
            `${percent}% dos pontos` + (minimum ? `; o mínimo é ${whole.format(minimum)}%` : '')
          }
        >
          <span className="pa-year-meter-track" aria-hidden="true">
            <span className="pa-year-meter-fill" style={{ width: `${percent}%` }} />
            {minimum ? (
              <span className="pa-year-meter-minimum" style={{ left: `${minimum}%` }} />
            ) : null}
          </span>
          <b aria-hidden="true">{percent}%</b>
        </span>
      )}
    </div>
  );
}

/** The trimester's assessment seals and the activities not done. */
function TermNotesV1({
  sealed,
  missing,
}: Readonly<{ sealed: readonly PartialV1[]; missing: number }>) {
  if (!sealed.length && !missing) return null;
  return (
    <ul className="pa-year-notes">
      {sealed.map((partial) => (
        <li key={partial.assessmentId} data-tone="gold">
          <Star size={13} fill="currentColor" strokeWidth={2} aria-hidden="true" />
          Selo Brilhante: {partial.label}
        </li>
      ))}
      {missing ? (
        <li data-tone="below">
          <CircleAlert size={13} strokeWidth={2.4} aria-hidden="true" />
          {missing > 1 ? `${missing} atividades não feitas` : '1 atividade não feita'}
        </li>
      ) : null}
    </ul>
  );
}

function TermStopV1({
  subject,
  term,
  previous,
  sealed,
  assessmentSealed,
}: Readonly<{
  subject: SubjectV1;
  term: TermV1;
  previous: TermV1 | null;
  sealed: boolean;
  assessmentSealed: (term: TermV1, partial: PartialV1) => boolean;
}>) {
  const period = periodOfV1(subject, term);
  const score = scoreOfV1(period?.final);
  const band = period ? markBandV1(period.final, true) : null;
  const trend = previous ? trendV1(score, scoreOfV1(periodOfV1(subject, previous)?.final)) : null;
  const partials = period?.partials ?? [];
  const closing = closingLineV1(subject, term);
  const stopBand = sealed ? 'brilliant' : band;
  const title = useId();
  return (
    <li className="pa-year-stop" data-band={stopBand ?? undefined}>
      <span className="pa-year-sign" data-milestone="">
        {sealed ? <Star size={13} fill="currentColor" strokeWidth={2} aria-hidden="true" /> : null}
        {ORDINAL_V1[term]}
      </span>
      <article className="pa-year-card" aria-labelledby={title}>
        <header className="pa-year-card-head">
          <h4 id={title}>{ORDINAL_V1[term]} trimestre</h4>
          {band ? (
            <Chip size="sm" variant="soft" color={BAND_CHIP_V1[band]} className="pa-year-band">
              {sealed ? 'Selo Brilhante' : PARTIAL_BANDS_V1[band].label}
            </Chip>
          ) : null}
        </header>
        <TermScoreV1 score={score} />
        {trend ? (
          <p className="pa-year-trend" data-kind={trend.kind}>
            <trend.Icon size={15} strokeWidth={2.4} aria-hidden="true" />
            {trend.text}
          </p>
        ) : null}
        {partials.length ? (
          <ActivitiesV1
            term={term}
            partials={partials}
            sealed={(partial) => assessmentSealed(term, partial)}
          />
        ) : null}
        <TermNotesV1
          sealed={partials.filter(
            (partial) => partialBandV1(partial) === 'brilliant' && assessmentSealed(term, partial),
          )}
          missing={partials.filter((partial) => partial.notDone).length}
        />
        {closing ? (
          <p className="pa-year-closing" data-level={closing.good ? 'good' : 'point'}>
            {closing.good ? (
              <Sparkles size={15} strokeWidth={2.2} aria-hidden="true" />
            ) : (
              <Compass size={15} strokeWidth={2.2} aria-hidden="true" />
            )}
            {closing.text}
          </p>
        ) : null}
      </article>
    </li>
  );
}

/** A recovery without a grade: N/C, R/R, or the grade still to be entered. */
function recoveryReadingV1(final: PeriodV1['final']) {
  if (final.kind === 'nc') return 'Não compareceu';
  if (final.kind === 'rr') return 'R/R';
  return 'Aguardando nota';
}

/** One trimester's recovery: its grade on the meter, beside the trimester's mark it replaces. */
function RecoveryTermV1({
  recovery: { term, final },
  before,
}: Readonly<{ recovery: RecoveryV1; before: ScoreMarkV1 | null }>) {
  const score = scoreOfV1(final);
  let band: PartialBandV1 | null = 'below';
  if (score) band = markBandV1(final);
  else if (final.kind === 'recovery-pending' || final.kind === 'absent') band = null;
  return (
    <li className="pa-year-rec" data-band={band ?? undefined}>
      <p className="pa-year-rec-head">
        Prova de recuperação do {ORDINAL_V1[term]} trimestre
        {before ? <span>nota do trimestre: {mark.format(before.value)}</span> : null}
      </p>
      {score ? (
        <TermScoreV1 score={score} />
      ) : (
        <p className="pa-year-rec-reading">{recoveryReadingV1(final)}</p>
      )}
    </li>
  );
}

function RecoveryStopV1({
  recoveries,
  scores,
  situation,
  gain,
}: Readonly<{
  recoveries: readonly RecoveryV1[];
  scores: Record<TermV1, ScoreMarkV1 | null>;
  situation: SubjectV1['annualSituation'];
  gain: number;
}>) {
  const title = useId();
  let outcome: { Icon: LucideIcon; text: string; tone: 'good' | 'below' } | null = null;
  if (situation === 'approved-after-recovery')
    outcome = {
      Icon: CircleCheck,
      text: gain > 0 ? `Recuperou ${mark.format(gain)} pontos` : 'Recuperou',
      tone: 'good',
    };
  else if (situation === 'not-approved')
    outcome = { Icon: CircleAlert, text: 'Não alcançou o mínimo', tone: 'below' };
  else if (situation === 'failed-no-show')
    outcome = { Icon: CircleAlert, text: 'Não compareceu à prova', tone: 'below' };
  return (
    <li className="pa-year-stop" data-band="recovery">
      <span className="pa-year-sign" data-milestone="">
        <RotateCcw size={15} strokeWidth={2.4} aria-hidden="true" />
      </span>
      <article className="pa-year-card" aria-labelledby={title}>
        <header className="pa-year-card-head">
          <h4 id={title}>Recuperação final</h4>
        </header>
        <ul className="pa-year-recs">
          {recoveries.map((recovery) => (
            <RecoveryTermV1
              key={recovery.term}
              recovery={recovery}
              before={scores[recovery.term]}
            />
          ))}
        </ul>
        {outcome ? (
          <p className="pa-year-trend" data-kind={outcome.tone === 'good' ? 'up' : 'down'}>
            <outcome.Icon size={15} strokeWidth={2.4} aria-hidden="true" />
            {outcome.text}
          </p>
        ) : null}
      </article>
    </li>
  );
}

type YearPartV1 = { key: string; name: string; value: number };

/** The year as one bar: each part its block (its value inside where it fits), the minimum across. */
function YearSumBarV1({
  parts,
  maximum,
  minimum,
}: Readonly<{ parts: readonly YearPartV1[]; maximum: number; minimum: number | null }>) {
  const share = (value: number) => (value / maximum) * 100;
  const label =
    parts.map((part) => part.name + ': ' + mark.format(part.value)).join('; ') +
    (minimum === null ? '' : '; mínimo do ano: ' + whole.format(minimum));
  return (
    <div className="pa-year-sum">
      <div className="pa-year-sum-bar" role="img" aria-label={label}>
        {parts.map((part, index) => (
          <span
            key={part.key}
            className="pa-year-sum-part"
            data-part={part.key}
            style={{ width: `${share(part.value)}%`, '--pa-year-part': index } as CSSProperties}
          >
            {/* Inside only where it fits, even on the narrowest phone. */}
            {share(part.value) >= 18 ? mark.format(part.value) : null}
          </span>
        ))}
        {minimum === null ? null : (
          <span className="pa-year-sum-minimum" style={{ left: `${share(minimum)}%` }}>
            <small>mínimo {whole.format(minimum)}</small>
          </span>
        )}
      </div>
      <ul className="pa-year-sum-legend" aria-hidden="true">
        {parts.map((part) => (
          <li key={part.key} data-part={part.key}>
            {part.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The year's highlights: seals, the minimum reached in every trimester or not, and the best one,
 * unless a recovery replaced a trimester's mark: the sum above then shows other marks (owner,
 * 18/12/2026).
 */
function YearNotesV1({
  scores,
  seals,
  recovered,
}: Readonly<{ scores: Record<TermV1, ScoreMarkV1 | null>; seals: number; recovered: boolean }>) {
  const percents = TERMS_V1.map((term) => [term, percentOfV1(scores[term])] as const).filter(
    (entry): entry is readonly [TermV1, number] => entry[1] !== null,
  );
  const best =
    !recovered && percents.length === 3
      ? percents.reduce((top, entry) => (entry[1] > top[1] ? entry : top), percents[0]!)
      : null;
  const bestIsUnique = best && percents.filter((entry) => entry[1] === best[1]).length === 1;
  const below = TERMS_V1.filter((term) => scores[term]?.meetsMinimum === false).length;
  const graded = TERMS_V1.filter((term) => typeof scores[term]?.meetsMinimum === 'boolean').length;
  return (
    <ul className="pa-year-notes pa-year-notes--year">
      {seals > 0 ? (
        <li data-tone="gold">
          <Star size={13} fill="currentColor" strokeWidth={2} aria-hidden="true" />
          {seals > 1 ? `${seals} selos Brilhante no ano` : '1 selo Brilhante no ano'}
        </li>
      ) : null}
      {graded === 3 && !below ? (
        <li data-tone="good">
          <CircleCheck size={13} strokeWidth={2.4} aria-hidden="true" />
          Atingiu o mínimo nos 3 trimestres
        </li>
      ) : null}
      {below ? (
        <li data-tone="below">
          <CircleAlert size={13} strokeWidth={2.4} aria-hidden="true" />
          Abaixo do mínimo em {below} {below > 1 ? 'trimestres' : 'trimestre'}
        </li>
      ) : null}
      {best && bestIsUnique ? (
        <li>
          <Trophy size={13} strokeWidth={2.4} aria-hidden="true" />
          Melhor: {ORDINAL_V1[best[0]]} trimestre ({best[1]}%)
        </li>
      ) : null}
    </ul>
  );
}

function ResultStopV1({
  scores,
  recoveries,
  total,
  minimum,
  seals,
}: Readonly<{
  scores: Record<TermV1, ScoreMarkV1 | null>;
  recoveries: readonly RecoveryV1[];
  total: ScoreMarkV1 | null;
  minimum: number | null;
  seals: number;
}>) {
  const maximum = total?.maximum ?? null;
  // Each trimester with the mark that counted: the recovery's grade where the student sat it.
  const parts: YearPartV1[] = TERMS_V1.map((term) => {
    const recovered = scoreOfV1(recoveries.find((item) => item.term === term)?.final);
    return {
      key: term,
      name: `${ORDINAL_V1[term]} tri${recovered ? ' (recuperação)' : ''}`,
      value: (recovered ?? scores[term])?.value ?? 0,
    };
  }).filter((part) => part.value > 0);
  const title = useId();
  return (
    <li className="pa-year-stop" data-band="result">
      <span className="pa-year-sign" data-milestone="">
        <Flag size={14} strokeWidth={2.4} aria-hidden="true" />
      </span>
      <article className="pa-year-card" aria-labelledby={title}>
        <header className="pa-year-card-head">
          <h4 id={title}>Somando o ano</h4>
          {total ? (
            <span className="pa-year-card-total">
              {mark.format(total.value)}
              {maximum ? <small> de {whole.format(maximum)}</small> : null}
            </span>
          ) : null}
        </header>
        {maximum ? <YearSumBarV1 parts={parts} maximum={maximum} minimum={minimum} /> : null}
        <YearNotesV1 scores={scores} seals={seals} recovered={recoveries.length > 0} />
      </article>
    </li>
  );
}

/**
 * Nota final of one discipline, told as the road of its year: the cover is the year's range (one
 * peak per trimester), then one stop per trimester, the recovery when there was one, and the sum.
 * Every verdict comes from the BN (`annualSituation`, `meetsMinimum`).
 */
export function YearSummaryV1({
  subject,
  council = false,
  year,
  minimum,
  sky = 0,
  sealed,
  assessmentSealed,
}: Readonly<{
  subject: SubjectV1;
  /** The Council approved the student despite this subject (approvedByCouncilV1). */
  council?: boolean;
  year: number;
  /** The year's passing mark in points. */
  minimum: number | null;
  /** How far, in pixels, the sky goes on above the cover (useYearReachV1). */
  sky?: number;
  sealed: (term: TermV1) => boolean;
  assessmentSealed: (term: TermV1, partial: PartialV1) => boolean;
}>) {
  const total = scoreOfV1(subject.annualTotal);
  const scores = {
    T1: scoreOfV1(periodOfV1(subject, 'T1')?.final),
    T2: scoreOfV1(periodOfV1(subject, 'T2')?.final),
    T3: scoreOfV1(periodOfV1(subject, 'T3')?.final),
  };
  const below = TERMS_V1.filter((term) => scores[term]?.meetsMinimum === false);
  const verdict = verdictV1(subject.annualSituation, council, total, minimum, below);
  const sumMilli = TERMS_V1.reduce((sum, term) => sum + milli(scores[term]?.value ?? 0), 0);
  const allThree = TERMS_V1.every((term) => scores[term]);
  // An official total above the three trimesters added up: the difference came from the recovery.
  const recovery = total && allThree ? Math.max(0, milli(total.value) - sumMilli) / 1000 : 0;
  const recoveries = recoveriesOfV1(subject);
  const seals =
    TERMS_V1.filter(sealed).length +
    TERMS_V1.reduce(
      (count, term) =>
        count +
        (periodOfV1(subject, term)?.partials ?? []).filter(
          (partial) => partialBandV1(partial) === 'brilliant' && assessmentSealed(term, partial),
        ).length,
      0,
    );
  const stops = useRevealV1();
  const title = useId();
  return (
    <section className={'pa-year pa-year--' + verdict.tone} aria-labelledby={title}>
      <header className="pa-year-cover">
        <YearLandscapeV1
          peaks={TERMS_V1.map((term) => ({
            term,
            percent: percentOfV1(scores[term]),
            reading: scores[term] ? mark.format(scores[term].value) : '—',
            brilliant: sealed(term),
          }))}
          summit={verdict.tone === 'success'}
          night={verdict.tone !== 'success'}
          sky={sky}
        />
        <div className="pa-year-ground">
          <div className="pa-year-verdict">
            <p className="pa-year-eyebrow">Nota final de {year}</p>
            <h3 id={title} className="pa-year-title">
              {verdict.tone === 'success' ? (
                <CircleCheck size={22} strokeWidth={2.6} aria-hidden="true" />
              ) : null}
              {verdict.title}
            </h3>
            {verdict.line ? <p className="pa-year-line">{verdict.line}</p> : null}
          </div>
          <p
            className="pa-year-total"
            aria-label={total ? outOfV1(total) + ' pontos' : 'Nota final ainda não lançada'}
          >
            <strong aria-hidden="true">{total ? mark.format(total.value) : '—'}</strong>
            {total?.maximum ? (
              <span aria-hidden="true">de {whole.format(total.maximum)}</span>
            ) : null}
          </p>
        </div>
      </header>

      <YearRoadV1>
        <ol className="pa-year-stops" ref={stops}>
          {TERMS_V1.map((term, index) => (
            <TermStopV1
              key={term}
              subject={subject}
              term={term}
              previous={index ? TERMS_V1[index - 1]! : null}
              sealed={sealed(term)}
              assessmentSealed={assessmentSealed}
            />
          ))}
          {recoveries.length ? (
            <RecoveryStopV1
              recoveries={recoveries}
              scores={scores}
              situation={subject.annualSituation}
              gain={recovery}
            />
          ) : null}
          <ResultStopV1
            scores={scores}
            recoveries={recoveries}
            total={total}
            minimum={minimum}
            seals={seals}
          />
          <li className="pa-year-stop pa-year-finish" data-band="result">
            <YearFinishSceneV1 summit={verdict.tone === 'success'} />
            <span className="pa-year-sign" data-milestone="">
              {verdict.tone === 'success' ? (
                <MountainSnow size={15} strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Tent size={15} strokeWidth={2.2} aria-hidden="true" />
              )}
            </span>
          </li>
        </ol>
      </YearRoadV1>
    </section>
  );
}
