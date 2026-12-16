import './phone-records-v1.css';
import { useState } from 'react';
import type {
  CouncilLiveCardV1,
  CouncilLiveIncidentV1,
} from '../../../shared/gradebook-contracts/council/council-live-v1';

/*
 * The student's year day by day and the disciplinary records, drawn alike on the teachers' phones
 * and on the Centro: everyone in the meeting sees the same.
 */

type AttendanceV1 = NonNullable<CouncilLiveCardV1['attendance']>;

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
          {incident.text ?? 'Relato indisponível'}
        </span>
      </button>
    </li>
  );
}

/** How many of each kind. */
export function IncidentKindsV1({
  incidents,
}: {
  readonly incidents: readonly CouncilLiveIncidentV1[];
}) {
  const kinds = [...new Set(incidents.map((item) => item.kind))];
  return kinds
    .map((kind) => `${kind}: ${incidents.filter((item) => item.kind === kind).length}`)
    .join(' · ');
}

/** The disciplinary records, newest first. */
export function IncidentListV1({
  incidents,
}: {
  readonly incidents: readonly CouncilLiveIncidentV1[];
}) {
  return (
    <ul className="ph-incidents">
      {incidents.map((incident, index) => (
        <IncidentV1 key={`${incident.date}:${index}`} incident={incident} />
      ))}
    </ul>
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
function daysOfV1(attendance: AttendanceV1) {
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

/** The year's attendance in words: the share, the days without an absence and the ones with. */
export function PresenceV1({
  presence,
  attendance,
}: {
  readonly presence: string | null;
  readonly attendance: AttendanceV1;
}) {
  const days = daysOfV1(attendance);
  const count = (kinds: string) => days.filter((day) => kinds.includes(day.kind)).length;
  return (
    <>
      <b className="text-base text-foreground tabular-nums">{presence ?? '—'}</b> de presença ·{' '}
      {count('o')} {count('o') === 1 ? 'dia' : 'dias'} sem falta · {count('sa')} com falta
    </>
  );
}

/** The student's year as a map: one small calendar a month, each day in its colour. */
export function YearMapV1({ attendance }: { readonly attendance: AttendanceV1 }) {
  const [picked, setPicked] = useState<DayV1 | null>(null);
  const isPicked = (day: DayV1) => picked?.month === day.month && picked.day === day.day;
  const days = daysOfV1(attendance);
  const months = [...new Set(days.map((day) => day.month))];
  return (
    <>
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
    </>
  );
}
