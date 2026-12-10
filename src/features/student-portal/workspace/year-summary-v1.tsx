import { useEffect, useState, type CSSProperties } from 'react';
import {
  CircleAlert,
  CircleCheck,
  MoveRight,
  Star,
  Trophy,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import type { SelfResponseV1 } from '../../../../shared/student-portal-contracts/self-v1';
import './year-summary-v1.css';

type SubjectV1 = SelfResponseV1['subjects'][number];
type PeriodV1 = SubjectV1['periods'][number];
type ScoreMarkV1 = Extract<PeriodV1['final'], { kind: 'score' }>;
type TermV1 = 'T1' | 'T2' | 'T3';
type ToneV1 = 'success' | 'danger' | 'failed' | 'neutral';

const TERMS_V1: readonly TermV1[] = ['T1', 'T2', 'T3'];
const ORDINAL_V1: Record<TermV1, string> = { T1: '1º', T2: '2º', T3: '3º' };
const mark = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
const whole = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const TERM_LIST_V1 = new Intl.ListFormat('pt-BR', { type: 'conjunction' });
const milli = (value: number) => Math.round(value * 1000);

function scoreOfV1(subject: SubjectV1, term: TermV1): ScoreMarkV1 | null {
  const final = subject.periods.find((period) => period.period === term)?.final;
  return final?.kind === 'score' ? final : null;
}
/** Floor, never round: 59,8% must not read as the minimum's 60%. */
function percentOfV1(score: ScoreMarkV1 | null): number | null {
  if (!score?.maximum) return null;
  return Math.max(0, Math.min(100, Math.floor((milli(score.value) * 100) / milli(score.maximum))));
}
/** "1º e 3º trimestres", from the BN's own verdict on each trimester. */
function termsTextV1(terms: readonly TermV1[]) {
  if (!terms.length) return null;
  return `${TERM_LIST_V1.format(terms.map((term) => ORDINAL_V1[term]))} ${terms.length > 1 ? 'trimestres' : 'trimestre'}`;
}

/** The headline and its one sentence, from the subject's official situation only. */
function verdictV1(
  situation: SubjectV1['annualSituation'],
  total: ScoreMarkV1 | null,
  minimum: number | null,
  below: readonly TermV1[],
): { tone: ToneV1; title: string; line: string | null } {
  const belowText = termsTextV1(below);
  const gap = total && minimum !== null ? milli(minimum) - milli(total.value) : null;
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
        line: belowText ? `Recuperou o ${belowText}.` : null,
      };
    case 'recovery-pending':
      return {
        tone: 'danger',
        title: 'Em recuperação final',
        line: belowText ? `Fará a prova de recuperação do ${belowText}.` : null,
      };
    case 'not-approved':
      return {
        tone: 'failed',
        title: 'Não aprovado',
        line:
          gap !== null && gap > 0
            ? `Faltaram ${whole.format(gap / 1000)} pontos para o mínimo de ${whole.format(minimum!)}.`
            : null,
      };
    case 'failed-no-show':
      return {
        tone: 'failed',
        title: 'Não aprovado',
        line: 'Não compareceu à prova de recuperação.',
      };
    case 'failed-repeat':
      return { tone: 'failed', title: 'Não aprovado', line: 'Reprovado pelo regimento.' };
    default:
      return { tone: 'neutral', title: 'Soma do ano', line: null };
  }
}

const reducedMotionV1 = () =>
  globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true;

/** The total counts up from zero once, as the ring fills; still under reduced motion. */
function useCountUpV1(target: number) {
  const [value, setValue] = useState(() => (reducedMotionV1() ? target : 0));
  useEffect(() => {
    if (reducedMotionV1() || typeof requestAnimationFrame !== 'function') {
      setValue(target);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / 1100);
      const eased = 1 - (1 - progress) ** 3;
      setValue(progress === 1 ? target : Math.round(target * eased * 10) / 10);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

const RING_RADIUS_V1 = 52;
const RING_LENGTH_V1 = 2 * Math.PI * RING_RADIUS_V1;

function YearRingV1({
  total,
  minimum,
}: Readonly<{ total: ScoreMarkV1 | null; minimum: number | null }>) {
  const shown = useCountUpV1(total?.value ?? 0);
  const maximum = total?.maximum ?? null;
  const share = total && maximum ? Math.min(1, total.value / maximum) : 0;
  const minimumAngle = minimum !== null && maximum ? (minimum / maximum) * 360 : null;
  const label = total
    ? `${mark.format(total.value)}${maximum ? ` de ${whole.format(maximum)} pontos` : ''}` +
      (minimum !== null ? `; o mínimo é ${whole.format(minimum)}` : '')
    : 'Nota final ainda não lançada';
  return (
    <div className="pa-year-ring" role="img" aria-label={label}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle className="pa-year-ring-track" cx="60" cy="60" r={RING_RADIUS_V1} />
        <circle
          className="pa-year-ring-fill"
          cx="60"
          cy="60"
          r={RING_RADIUS_V1}
          style={
            {
              strokeDasharray: RING_LENGTH_V1,
              '--pa-year-ring-rest': RING_LENGTH_V1 * (1 - share),
              '--pa-year-ring-start': RING_LENGTH_V1,
            } as CSSProperties
          }
        />
        {minimumAngle !== null ? (
          <line
            className="pa-year-ring-minimum"
            x1="60"
            y1="2"
            x2="60"
            y2="15"
            transform={`rotate(${minimumAngle} 60 60)`}
          />
        ) : null}
      </svg>
      <span className="pa-year-ring-value" aria-hidden="true">
        <strong>{total ? mark.format(shown) : '—'}</strong>
        {maximum ? <small>de {whole.format(maximum)}</small> : null}
      </span>
    </div>
  );
}

/** A few bright bits that burst once from the ring, for an approval. */
function ConfettiV1() {
  return (
    <span className="pa-year-confetti" aria-hidden="true">
      {Array.from({ length: 16 }, (_, index) => (
        <i
          key={index}
          style={
            {
              '--pa-confetti-angle': `${index * 22.5 + (index % 2) * 9}deg`,
              '--pa-confetti-reach': `${4.2 + (index % 3) * 1.3}rem`,
              '--pa-confetti-delay': `${(index % 4) * 60}ms`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}

function TermColumnV1({
  term,
  score,
  sealed,
  index,
  onOpen,
}: Readonly<{
  term: TermV1;
  score: ScoreMarkV1 | null;
  sealed: boolean;
  index: number;
  onOpen: (term: TermV1) => void;
}>) {
  const percent = percentOfV1(score);
  let state = 'none';
  if (sealed) state = 'brilliant';
  else if (score?.meetsMinimum === true) state = 'good';
  else if (score?.meetsMinimum === false) state = 'below';
  let reading = 'ainda não lançada';
  if (score?.meetsMinimum === true) reading = 'atingiu o mínimo';
  else if (score?.meetsMinimum === false) reading = 'abaixo do mínimo';
  const Icon = state === 'below' ? CircleAlert : CircleCheck;
  return (
    <li>
      <button
        type="button"
        className="pa-year-term"
        data-state={state}
        style={{ '--pa-year-term-index': index } as CSSProperties}
        aria-label={
          `${ORDINAL_V1[term]} trimestre: ` +
          (score
            ? `${mark.format(score.value)}${score.maximum ? ` de ${whole.format(score.maximum)}` : ''}, ${reading}`
            : reading) +
          (sealed ? ', selo Brilhante' : '') +
          '. Ver o trimestre'
        }
        onClick={() => onOpen(term)}
      >
        <span className="pa-year-term-value" aria-hidden="true">
          {score ? mark.format(score.value) : '—'}
        </span>
        <span className="pa-year-term-track" aria-hidden="true">
          <span className="pa-year-term-fill" style={{ height: `${percent ?? 0}%` }} />
          {sealed ? (
            <Star className="pa-year-term-star" size={14} fill="currentColor" strokeWidth={2} />
          ) : null}
        </span>
        <span className="pa-year-term-name" aria-hidden="true">
          {state === 'none' ? null : <Icon size={13} strokeWidth={2.6} />}
          {ORDINAL_V1[term]} tri
        </span>
        <span className="pa-year-term-max" aria-hidden="true">
          {score?.maximum ? `de ${whole.format(score.maximum)}` : ' '}
        </span>
      </button>
    </li>
  );
}

function highlightsV1(
  scores: Record<TermV1, ScoreMarkV1 | null>,
  seals: number,
): { Icon: LucideIcon; text: string; tone: 'good' | 'below' | 'gold' | 'calm' }[] {
  const items: { Icon: LucideIcon; text: string; tone: 'good' | 'below' | 'gold' | 'calm' }[] = [];
  if (seals > 0)
    items.push({
      Icon: Star,
      text: seals > 1 ? `${seals} selos Brilhante` : '1 selo Brilhante',
      tone: 'gold',
    });
  const graded = TERMS_V1.filter((term) => scores[term]?.meetsMinimum !== null && scores[term]);
  const below = graded.filter((term) => scores[term]?.meetsMinimum === false);
  if (graded.length === 3 && !below.length)
    items.push({ Icon: CircleCheck, text: 'Atingiu o mínimo nos 3 trimestres', tone: 'good' });
  else if (below.length)
    items.push({
      Icon: CircleAlert,
      text: `Abaixo do mínimo em ${below.length} ${below.length > 1 ? 'trimestres' : 'trimestre'}`,
      tone: 'below',
    });
  const percents = TERMS_V1.map((term) => [term, percentOfV1(scores[term])] as const).filter(
    (entry): entry is readonly [TermV1, number] => entry[1] !== null,
  );
  if (percents.length === 3) {
    const best = percents.reduce((top, entry) => (entry[1] > top[1] ? entry : top));
    if (percents.filter((entry) => entry[1] === best[1]).length === 1)
      items.push({
        Icon: Trophy,
        text: `Melhor: ${ORDINAL_V1[best[0]]} trimestre (${best[1]}%)`,
        tone: 'calm',
      });
    const first = percents[0]![1];
    const last = percents[2]![1];
    if (last > first) items.push({ Icon: TrendingUp, text: 'Subiu do 1º ao 3º', tone: 'good' });
    else if (last < first)
      items.push({ Icon: TrendingDown, text: 'Caiu do 1º ao 3º', tone: 'below' });
    else items.push({ Icon: MoveRight, text: 'Manteve do 1º ao 3º', tone: 'calm' });
  }
  return items;
}

/**
 * Nota final of one discipline: the year at a glance for a student or parent. The ring is the
 * official total; the columns are the three trimesters (each opens its own tab); the bar adds them
 * up toward the minimum. Every verdict comes from the BN (`annualSituation`, `meetsMinimum`).
 */
export function YearSummaryV1({
  subject,
  minimum,
  sealed,
  onOpenTerm,
}: Readonly<{
  subject: SubjectV1;
  /** The year's passing mark in points, only when the published marks agree with it. */
  minimum: number | null;
  sealed: (term: TermV1) => boolean;
  onOpenTerm: (term: TermV1) => void;
}>) {
  const total = subject.annualTotal?.kind === 'score' ? subject.annualTotal : null;
  const scores = {
    T1: scoreOfV1(subject, 'T1'),
    T2: scoreOfV1(subject, 'T2'),
    T3: scoreOfV1(subject, 'T3'),
  };
  const below = TERMS_V1.filter((term) => scores[term]?.meetsMinimum === false);
  const verdict = verdictV1(subject.annualSituation, total, minimum, below);
  const seals = TERMS_V1.filter(sealed).length;
  const maximum = total?.maximum ?? null;
  const sumMilli = TERMS_V1.reduce((sum, term) => sum + milli(scores[term]?.value ?? 0), 0);
  const allThree = TERMS_V1.every((term) => scores[term]);
  // An official total above the three trimesters added up: the difference came from the recovery.
  const recoveryMilli = total && allThree ? Math.max(0, milli(total.value) - sumMilli) : 0;
  const widthOf = (value: number) => (maximum ? `${(value / maximum) * 100}%` : '0%');
  const highlights = highlightsV1(scores, seals);
  return (
    <section className={'pa-year pa-year--' + verdict.tone} aria-labelledby="pa-year-title">
      <header className="pa-year-cover">
        <div className="pa-year-ring-holder">
          <YearRingV1 total={total} minimum={minimum} />
          {verdict.tone === 'success' ? <ConfettiV1 /> : null}
        </div>
        <div className="pa-year-verdict">
          <p className="pa-year-eyebrow">Nota final do ano</p>
          <h3 id="pa-year-title" className="pa-year-title">
            {verdict.tone === 'success' ? (
              <CircleCheck size={22} strokeWidth={2.6} aria-hidden="true" />
            ) : null}
            {verdict.title}
          </h3>
          {verdict.line ? <p className="pa-year-line">{verdict.line}</p> : null}
        </div>
      </header>

      <div className="pa-year-body">
        <h4 className="pa-year-heading">Cada trimestre</h4>
        <ol className="pa-year-terms" aria-label="Notas dos trimestres">
          {TERMS_V1.map((term, index) => (
            <TermColumnV1
              key={term}
              term={term}
              score={scores[term]}
              sealed={sealed(term)}
              index={index}
              onOpen={onOpenTerm}
            />
          ))}
        </ol>

        {maximum ? (
          <>
            <h4 className="pa-year-heading">Somando o ano</h4>
            <div className="pa-year-sum" aria-hidden="true">
              <div className="pa-year-sum-track">
                {TERMS_V1.map((term, index) =>
                  scores[term] ? (
                    <span
                      key={term}
                      className="pa-year-sum-part"
                      data-term={term}
                      style={
                        {
                          width: widthOf(scores[term]!.value),
                          '--pa-year-term-index': index,
                        } as CSSProperties
                      }
                    />
                  ) : null,
                )}
                {recoveryMilli > 0 ? (
                  <span
                    className="pa-year-sum-part pa-year-sum-part--recovery"
                    style={
                      {
                        width: widthOf(recoveryMilli / 1000),
                        '--pa-year-term-index': 3,
                      } as CSSProperties
                    }
                  />
                ) : null}
                {minimum !== null ? (
                  <span className="pa-year-sum-minimum" style={{ left: widthOf(minimum) }}>
                    <small>mínimo {whole.format(minimum)}</small>
                  </span>
                ) : null}
              </div>
            </div>
            <p className="pa-year-equation">
              {TERMS_V1.map((term) => (
                <span key={term} className="pa-year-equation-part" data-term={term}>
                  <b>{scores[term] ? mark.format(scores[term]!.value) : '—'}</b>
                  <small>{ORDINAL_V1[term]} tri</small>
                </span>
              )).flatMap((part, index) =>
                index
                  ? [
                      <i key={'plus' + index} aria-hidden="true">
                        +
                      </i>,
                      part,
                    ]
                  : [part],
              )}
              {recoveryMilli > 0 ? (
                <>
                  <i aria-hidden="true">+</i>
                  <span className="pa-year-equation-part" data-term="recovery">
                    <b>{mark.format(recoveryMilli / 1000)}</b>
                    <small>recuperação</small>
                  </span>
                </>
              ) : null}
              <i aria-hidden="true">=</i>
              <span className="pa-year-equation-part pa-year-equation-total">
                <b>{total ? mark.format(total.value) : '—'}</b>
                <small>no ano</small>
              </span>
            </p>
          </>
        ) : null}

        {highlights.length ? (
          <ul className="pa-year-highlights" aria-label="Destaques do ano">
            {highlights.map(({ Icon, text, tone }) => (
              <li key={text} data-tone={tone}>
                <Icon size={15} strokeWidth={2.4} aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
