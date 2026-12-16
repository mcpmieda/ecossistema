import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Drawer } from '@heroui/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type {
  CouncilLiveCardV1,
  CouncilLiveIncidentV1,
  CouncilLiveTermV1,
} from '../../../shared/gradebook-contracts/council/council-live-v1';
import { numberOf, PhoneMarkV1 } from './phone-views-v1';

/*
 * What a teacher opens from the card: a component's three trimesters, and one trimester's
 * assessments; the student's year day by day; the disciplinary records. Bottom sheets (HeroUI's
 * Drawer), the card stays behind.
 */

type ComponentV1 = CouncilLiveCardV1['components'][number];
const TERMS_V1 = ['1º trimestre', '2º trimestre', '3º trimestre'];

/** How full a bar is: a mark over its maximum, between 0 and 1. */
function shareOf(mark: string | null, max: string | null) {
  const value = numberOf(mark);
  const top = numberOf(max);
  return value === null || !top ? 0 : Math.min(1, Math.max(0, value / top));
}

function SheetV1({
  open,
  onClose,
  children,
}: {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly children: ReactNode;
}) {
  return (
    <Drawer.Backdrop isOpen={open} onOpenChange={(next) => !next && onClose()}>
      <Drawer.Content placement="bottom">
        <Drawer.Dialog className="ph-sheet">
          <Drawer.CloseTrigger className="ph-close" aria-label="Fechar" />
          {children}
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}

function TermRowV1({ term, label }: { readonly term: CouncilLiveTermV1; readonly label: string }) {
  return (
    <>
      <span className="ph-term__head">
        <span className="font-semibold">{label}</span>
        <span className="tabular-nums">
          <PhoneMarkV1
            mark={term.mark}
            partial={term.partial}
            className={term.low ? 'text-danger' : undefined}
          />
          {term.max ? <span className="text-muted"> / {term.max}</span> : null}
        </span>
      </span>
      <span className="ph-term__bar" data-low={term.low || undefined}>
        <i style={{ width: `${shareOf(term.mark, term.max) * 100}%` }} />
      </span>
    </>
  );
}

/** A component's trimesters; one tapped shows its assessments, and back shows the three again. */
export function SubjectSheetV1({
  component,
  onClose,
}: {
  readonly component: ComponentV1 | null;
  readonly onClose: () => void;
}) {
  const [at, setAt] = useState<number | null>(null);
  // The sheet closing still shows what it showed, not an empty one.
  const last = useRef(component);
  if (component) last.current = component;
  const shown = component ?? last.current;
  const subject = shown?.subject ?? null;
  // Each opening starts from the three trimesters.
  useEffect(() => {
    if (!component) setAt(null);
  }, [component]);
  const terms = shown?.terms ?? [];
  const term = at === null ? null : (terms[at] ?? null);
  const low = term ? term.low : shown?.below;
  const mark = term ? term.mark : shown?.mark;
  const partial = term ? term.partial : shown?.partial;
  let body: ReactNode = (
    <p className="m-0 text-sm text-muted">Os trimestres não chegaram a este celular.</p>
  );
  if (term) body = <AssessmentsV1 term={term} />;
  else if (terms.length)
    body = terms.map((each, index) => (
      <button
        key={TERMS_V1[index]}
        type="button"
        className="ph-term ph-term--pick"
        onClick={() => setAt(index)}
      >
        <TermRowV1 term={each} label={TERMS_V1[index]!} />
        {each.rec ? (
          <span className="ph-term__item ph-term__rec">
            <span>Recuperação</span>
            <span className="tabular-nums">{each.rec}</span>
          </span>
        ) : null}
        <ChevronRight size={15} className="ph-term__more" aria-hidden="true" />
      </button>
    ));
  return (
    <SheetV1 open={component !== null} onClose={onClose}>
      <Drawer.Header className="pr-14">
        {term ? (
          <button type="button" className="ph-sheet__back" onClick={() => setAt(null)}>
            <ChevronLeft size={18} aria-hidden="true" />
            Trimestres
          </button>
        ) : null}
        <Drawer.Heading className="text-lg leading-6 font-semibold">
          {term && at !== null ? `${TERMS_V1[at]} · ${subject}` : subject}
        </Drawer.Heading>
        <p className="m-0 text-sm text-muted">
          {term ? 'Nota do trimestre ' : 'Nota final '}
          <PhoneMarkV1
            mark={mark}
            partial={partial}
            className={`text-base tabular-nums ${low ? 'text-danger' : 'text-foreground'}`}
          />
          {term?.max ? ` de ${term.max}` : null}
        </p>
      </Drawer.Header>
      <Drawer.Body className="ph-sheet__body">{body}</Drawer.Body>
    </SheetV1>
  );
}

/** One trimester's assessments and its recovery. */
function AssessmentsV1({ term }: { readonly term: CouncilLiveTermV1 }) {
  return (
    <section className="ph-term">
      {term.items?.map((item, index) => (
        <div key={`${item.label}:${index}`} className="ph-term__line">
          <span>{item.label}</span>
          {/* Each assessment against the year's minimum; one without its own mark (no value or
              maximum), by its trimester. */}
          <span className="ph-term__bar" data-low={(item.low ?? term.low) || undefined}>
            <i style={{ width: `${shareOf(item.value, item.max) * 100}%` }} />
          </span>
          <span className="tabular-nums">
            {item.value ?? '—'}
            {item.max && item.value !== 'Não fez' ? (
              <span className="text-muted"> / {item.max}</span>
            ) : null}
          </span>
        </div>
      ))}
      {term.items?.length === 0 ? (
        <p className="m-0 text-sm text-muted">Sem avaliações lançadas.</p>
      ) : null}
      {term.items === null ? (
        <p className="m-0 text-sm text-muted">As avaliações não chegaram a este celular.</p>
      ) : null}
      {term.rec ? (
        <div className="ph-term__item ph-term__rec">
          <span>Recuperação</span>
          <span className="tabular-nums">{term.rec}</span>
        </div>
      ) : null}
    </section>
  );
}

// ---------- The disciplinary records ----------
/** "2026-08-12" as "12/08/2026". */
const dayTextV1 = (date: string) => date.split('-').reverse().join('/');
/** How serious each is, for its colour: a suspension red, a warning yellow. */
const SERIOUS_V1: Readonly<Record<string, string>> = {
  suspensão: 'suspension',
  advertência: 'warning',
};
const seriousV1 = (kind: string) => SERIOUS_V1[kind.toLocaleLowerCase('pt-BR')];

/** One record: what, when, the days, and its account, the first lines until tapped. */
function IncidentV1({ incident }: { readonly incident: CouncilLiveIncidentV1 }) {
  const [whole, setWhole] = useState(false);
  return (
    <li className="ph-incident">
      <button
        type="button"
        aria-expanded={whole}
        disabled={incident.text === null}
        onClick={() => setWhole((value) => !value)}
      >
        <span className="ph-incident__head">
          <b data-serious={seriousV1(incident.kind)}>{incident.kind}</b>
          <span>{dayTextV1(incident.date)}</span>
          {incident.days ? (
            <span>
              {incident.days} {incident.days === 1 ? 'dia' : 'dias'}
            </span>
          ) : null}
        </span>
        <span className="ph-incident__text" data-whole={whole || undefined}>
          {incident.text ?? 'O relato não chegou a este celular.'}
        </span>
      </button>
    </li>
  );
}

/** The student's disciplinary records, newest first. */
export function IncidentsSheetV1({
  card,
  open,
  onClose,
}: {
  readonly card: CouncilLiveCardV1;
  readonly open: boolean;
  readonly onClose: () => void;
}) {
  const incidents = card.incidents ?? [];
  const kinds = [...new Set(incidents.map((item) => item.kind))];
  return (
    <SheetV1 open={open} onClose={onClose}>
      <Drawer.Header className="pr-14">
        <Drawer.Heading className="text-lg leading-6 font-semibold">
          Ocorrências · {incidents.length}
        </Drawer.Heading>
        <p className="m-0 text-sm text-muted">
          {kinds
            .map((kind) => `${kind}: ${incidents.filter((item) => item.kind === kind).length}`)
            .join(' · ')}
        </p>
      </Drawer.Header>
      <Drawer.Body className="ph-sheet__body">
        <ul className="ph-incidents">
          {incidents.map((incident, index) => (
            <IncidentV1 key={`${incident.date}:${index}`} incident={incident} />
          ))}
        </ul>
      </Drawer.Body>
    </SheetV1>
  );
}

// ---------- The year day by day ----------
type KindV1 = 'o' | 's' | 'a' | 'j' | '-' | '.';
const KINDS_V1: { kind: KindV1; label: string }[] = [
  { kind: 'o', label: 'Sem falta' },
  { kind: 's', label: 'Faltou algumas aulas' },
  { kind: 'a', label: 'Faltou o dia todo' },
  { kind: 'j', label: 'Justificado' },
  { kind: '-', label: 'Sem aula' },
  { kind: '.', label: 'Ainda não contado' },
];
const SAID_V1: Record<KindV1, string> = {
  o: 'Veio, sem falta',
  s: 'Faltou algumas aulas',
  a: 'Faltou o dia todo',
  j: 'Falta justificada',
  '-': 'Sem aula',
  '.': 'Ainda não contado',
};
const MONTHS_V1 = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];
const MONTHS_LONG_V1 = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];
const WEEK_V1 = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
type DayV1 = {
  readonly month: number;
  readonly day: number;
  readonly weekday: number;
  readonly kind: KindV1;
};

/** The weekdays of the year, by month, from the one letter a day the card carries; a Saturday only
 * when it had lessons. */
function daysOfV1(attendance: NonNullable<CouncilLiveCardV1['attendance']>) {
  const start = Date.parse(`${attendance.first}T12:00:00Z`);
  const days: DayV1[] = [];
  [...attendance.days].forEach((letter, index) => {
    const date = new Date(start + index * 86_400_000);
    const weekday = date.getUTCDay();
    if (weekday === 0 || (weekday === 6 && letter === '-')) return;
    days.push({
      month: date.getUTCMonth(),
      day: date.getUTCDate(),
      weekday,
      kind: letter as KindV1,
    });
  });
  return days;
}

/** The student's year as a map: one small calendar a month, each day in its colour. */
export function YearSheetV1({
  card,
  open,
  onClose,
}: {
  readonly card: CouncilLiveCardV1;
  readonly open: boolean;
  readonly onClose: () => void;
}) {
  const [picked, setPicked] = useState<DayV1 | null>(null);
  const isPicked = (day: DayV1) => picked?.month === day.month && picked.day === day.day;
  useEffect(() => setPicked(null), [open]);
  const days = card.attendance ? daysOfV1(card.attendance) : [];
  const count = (kinds: string) => days.filter((day) => kinds.includes(day.kind)).length;
  const months = [...new Set(days.map((day) => day.month))];
  return (
    <SheetV1 open={open} onClose={onClose}>
      <Drawer.Header className="pr-14">
        <Drawer.Heading className="text-lg leading-6 font-semibold">
          Frequência do ano
        </Drawer.Heading>
        <p className="m-0 text-sm text-muted">
          <b className="text-base text-foreground tabular-nums">{card.presence ?? '—'}</b> de
          presença · {count('o')} {count('o') === 1 ? 'dia' : 'dias'} sem falta · {count('sa')} com
          falta
        </p>
      </Drawer.Header>
      <Drawer.Body className="ph-sheet__body">
        <ul className="ph-year__legend">
          {KINDS_V1.map(({ kind, label }) => (
            <li key={kind}>
              <i className="ph-year__swatch" data-kind={kind} />
              {label}
            </li>
          ))}
        </ul>
        <p className="ph-year__picked" data-kind={picked?.kind}>
          {picked ? (
            <>
              <i className="ph-year__swatch" data-kind={picked.kind} />
              <span>
                <b>
                  {WEEK_V1[picked.weekday]}, {picked.day} de {MONTHS_LONG_V1[picked.month]}
                </b>
                : {SAID_V1[picked.kind].toLowerCase()}
              </span>
            </>
          ) : (
            'Toque num dia para ver o que houve'
          )}
        </p>
        <div className="ph-year__wrap">
          <div className="ph-year" data-six={days.some((day) => day.weekday === 6) || undefined}>
            {months.map((month) => {
              const list = days.filter((day) => day.month === month);
              return (
                <section key={month}>
                  <p className="ph-year__name">{MONTHS_V1[month]}</p>
                  <div className="ph-year__grid">
                    {list.map((day) => (
                      <button
                        key={day.day}
                        type="button"
                        className="ph-year__day"
                        style={{ gridColumn: day.weekday }}
                        data-kind={day.kind}
                        data-on={isPicked(day) || undefined}
                        aria-pressed={isPicked(day)}
                        aria-label={`${day.day} de ${MONTHS_LONG_V1[month]}: ${SAID_V1[day.kind]}`}
                        onClick={() => setPicked(day)}
                      >
                        {day.day}
                      </button>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </Drawer.Body>
    </SheetV1>
  );
}
