import { schoolInstantOfV1, schoolIsoDateV1 } from '../../../../shared/locale-format-v1';
import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type SyntheticEvent,
} from 'react';
import {
  AlertDialog,
  Button,
  Input,
  Skeleton,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from '@heroui/react';
import { Eraser, Flag } from 'lucide-react';
import {
  calendarStartV1,
  dayAfterV1,
  SCHOOL_DAY_COUNTS_V1,
  SCHOOL_DAYS_REQUIRED_V1,
  schoolDayFitsWeekdayV1,
  type SchoolCalendarDayV1,
  type SchoolDayKindV1,
} from '../../../../shared/student-portal-contracts/school-calendar-v1';
import type { CalendarV1 } from './settings-values-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { useDraftNavigationGuardV1 } from '../../../shared/forms/draft-navigation-v1';
import { DeskBarV1 } from '../../../shared/ui/desk-v1';
import { PolicyFailureV1 } from './policy-parts-v1';
import { centerInStripV1 } from '../../../shared/ui/center-in-strip-v1';
import { SchoolNoticeV1, SchoolSaveBarV1, UNREAD_V1, type BehindV1 } from './school-save-bar-v1';
import './school-calendar-editor-v1.css';

/*
 * Calendário escolar: the school's days of the year, marked by hand in the ADM, one calendar for
 * the whole school. Reading, a kind of day lights up its days; editing, the kinds are the brush:
 * pick one, click a day or drag over several, and the count of school days follows at once. The
 * rule is 200 school days and the editor never goes past it (the server refuses it too): at 200, a
 * new school day is not marked until another one is cleared. Holidays, breaks and events carry a
 * short description shown to families. The next year's is marked before its classes begin.
 */
type BrushV1 = SchoolDayKindV1 | 'clear';
/** The tiles of the kinds: reading, "Todos" puts out the light; editing, "Apagar" takes its place. */
type TileV1 = BrushV1 | 'all';
type DayV1 = { readonly kind: SchoolDayKindV1; readonly note?: string };
type DaysV1 = ReadonlyMap<string, DayV1>;
type DatedV1 = DayV1 & { readonly date: string };

const KIND_LABELS: Record<SchoolDayKindV1, string> = {
  letivo: 'Dia letivo',
  'sabado-letivo': 'Sábado letivo',
  'evento-letivo': 'Evento com aula',
  feriado: 'Feriado',
  recesso: 'Recesso',
  evento: 'Evento sem aula',
};
const KINDS = Object.keys(KIND_LABELS) as SchoolDayKindV1[];
/** Kinds with a description of their own (a plain school day needs none), each with an example. */
const DESCRIBED: ReadonlyMap<BrushV1, string> = new Map([
  ['evento-letivo', 'Show de talentos'],
  ['feriado', 'Padroeiro da cidade'],
  ['recesso', 'Recesso junino'],
  ['evento', 'Jornada pedagógica'],
]);
const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];
const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const missingV1 = (count: number) => {
  const missing = SCHOOL_DAYS_REQUIRED_V1 - count;
  return missing === 1 ? 'Falta 1' : `Faltam ${missing}`;
};
/** The count against the 200 school days: ready, how many too many, or how many still missing. */
function countStateV1(count: number): { tone: 'success' | 'danger' | 'warning'; note: string } {
  const over = count - SCHOOL_DAYS_REQUIRED_V1;
  if (over === 0) return { tone: 'success', note: 'Pronto: 200 dias letivos.' };
  if (over > 0) return { tone: 'danger', note: `${over} a mais. Desmarque para salvar.` };
  return { tone: 'warning', note: `${missingV1(count)} para 200.` };
}
/** The count over the bar that fills up to 200; null while the calendar is read. */
function SchoolCountV1({ count }: Readonly<{ count: number | null }>) {
  const state = count === null ? null : countStateV1(count);
  return (
    <div className="pa-school-count" data-tone={state?.tone}>
      <p>
        <strong>{count ?? '–'}</strong> / {SCHOOL_DAYS_REQUIRED_V1} dias letivos
      </p>
      <DeskBarV1 share={(count ?? 0) / SCHOOL_DAYS_REQUIRED_V1} />
      <output>{state?.note}</output>
    </div>
  );
}
const pad = (value: number) => String(value).padStart(2, '0');
const mapOf = (days: readonly SchoolCalendarDayV1[]): DaysV1 =>
  new Map(
    days.map(({ date, kind, note }) => [
      date,
      { kind, ...(note && DESCRIBED.has(kind) ? { note } : {}) },
    ]),
  );
const listOf = (days: DaysV1): DatedV1[] =>
  [...days]
    // ISO dates: code-unit order is the calendar order.
    .sort(([left], [right]) => (left < right ? -1 : 1))
    .map(([date, day]) => ({ date, ...day }));
const sameDaysV1 = (left: DaysV1, right: DaysV1) =>
  left === right ||
  (left.size === right.size &&
    [...left].every(([date, day]) => {
      const other = right.get(date);
      return other?.kind === day.kind && other.note === day.note;
    }));
const isSchoolV1 = (day: DayV1 | undefined) => !!day && SCHOOL_DAY_COUNTS_V1[day.kind];
const schoolDaysIn = (days: DaysV1) => [...days.values()].filter(isSchoolV1).length;

/*
 * Datas principais: the year's main dates are marked on this calendar
 * instead of a separate form. They stay where the server reads them (the school's Calendário
 * policy: grades agenda, term closing, older access windows), as whole days in Brasília time: a
 * start at the day's first moment, an end ("Fim do 1º trimestre", its last day) at the next day's
 * first moment, as they were saved before. A date not marked is pending (a new year starts with
 * all of them pending). The enrollment usually starts in December of the year before.
 */
const MARKERS = [
  { key: 'enrollmentStartsAt', label: 'Início das matrículas', end: false },
  { key: 'yearStartsAt', label: 'Início do ano letivo e do 1º trimestre', end: false },
  { key: 't1EndsAt', label: 'Fim do 1º trimestre', end: true },
  { key: 't2StartsAt', label: 'Início do 2º trimestre', end: false },
  { key: 't2EndsAt', label: 'Fim do 2º trimestre', end: true },
  { key: 't3StartsAt', label: 'Início do 3º trimestre', end: false },
  { key: 't3EndsAt', label: 'Fim do 3º trimestre', end: true },
  { key: 'recoveriesStartAt', label: 'Início das recuperações', end: false },
  { key: 'yearEndsAt', label: 'Fim do ano letivo', end: true },
] as const;
type MarkerKeyV1 = (typeof MARKERS)[number]['key'];
type MarkersV1 = Record<MarkerKeyV1, string | null>;
const markerLabelV1 = (key: MarkerKeyV1) => MARKERS.find((marker) => marker.key === key)!.label;
/** The same dates by what they open and close. */
const SPANS: readonly { name: string; starts?: MarkerKeyV1; ends?: MarkerKeyV1 }[] = [
  { name: 'Matrículas', starts: 'enrollmentStartsAt' },
  { name: '1º trimestre', starts: 'yearStartsAt', ends: 't1EndsAt' },
  { name: '2º trimestre', starts: 't2StartsAt', ends: 't2EndsAt' },
  { name: '3º trimestre', starts: 't3StartsAt', ends: 't3EndsAt' },
  { name: 'Recuperações', starts: 'recoveriesStartAt' },
  { name: 'Ano letivo', ends: 'yearEndsAt' },
];
/** The school day an instant names: an end is the day before its moment (its last day). */
const dateOfInstant = (instant: string | null, end: boolean) =>
  instant ? schoolIsoDateV1(new Date(Date.parse(instant) - Number(end))) : null;
/** Back to the instant, at the day's first moment in the school's time zone. */
const instantOfDate = (date: string, end: boolean) =>
  new Date(schoolInstantOfV1(`${end ? dayAfterV1(date) : date}T00:00:00`))
    .toISOString()
    .replace('.000Z', 'Z');
const markersOf = (calendar: CalendarV1): MarkersV1 =>
  Object.fromEntries(
    MARKERS.map(({ key, end }) => [key, dateOfInstant(calendar[key] ?? null, end)]),
  ) as MarkersV1;

const weekdayOf = (date: string) => new Date(`${date}T12:00:00Z`).getUTCDay();
/** One day comes right after the other, or with only an unmarked weekend between them. */
function followsV1(from: string, to: string): boolean {
  let next = dayAfterV1(from);
  while (next < to && weekdayOf(next) % 6 === 0) next = dayAfterV1(next);
  return next === to;
}
type LineV1 = DayV1 & { from: string; to: string };
/** Days in a row of the same kind and description, as one line ("20 a 31/07 Recesso"). */
function linesOf(days: readonly DatedV1[]): LineV1[] {
  const lines: LineV1[] = [];
  for (const { date, ...day } of days) {
    const last = lines.at(-1);
    if (last?.kind === day.kind && last.note === day.note && followsV1(last.to, date))
      last.to = date;
    else lines.push({ from: date, to: date, ...day });
  }
  return lines;
}

/** Only the dates moved here change; every other part of the policy stays as read. */
function movedCalendarV1(policy: { calendar: CalendarV1; markers: MarkersV1 }, markers: MarkersV1) {
  const calendar = { ...policy.calendar };
  for (const { key, end } of MARKERS) {
    const date = markers[key];
    if (date !== policy.markers[key]) calendar[key] = date ? instantOfDate(date, end) : null;
  }
  return calendar;
}

/** A painted day; only described kinds keep the typed description (up to 80 characters). */
function paintedDayV1(brush: SchoolDayKindV1, note: string): DayV1 {
  const text = note.trim().slice(0, 80);
  return { kind: brush, ...(DESCRIBED.has(brush) && text ? { note: text } : {}) };
}

const DAY_LIMIT_MESSAGE_V1 = `O limite é ${SCHOOL_DAYS_REQUIRED_V1} dias letivos. Desmarque um dia letivo antes de marcar outro.`;

/** The first main date out of the year's order (an end may share the day of the next start). */
function outOfOrderV1(markers: MarkersV1 | undefined): string | null {
  if (!markers) return null;
  let previous = -Infinity;
  for (const { key, label, end } of MARKERS) {
    const date = markers[key];
    if (!date) continue;
    const at = Date.parse(instantOfDate(date, end));
    if (at < previous) return label;
    previous = at;
  }
  return null;
}

/** A school day on the wrong weekday: a "dia letivo" on a weekend, a "sábado letivo" on a weekday. */
const WEEKDAY_MESSAGE_V1: Partial<Record<SchoolDayKindV1, string>> = {
  letivo: 'Dia letivo só de segunda a sexta. Para sábado com aula, use Sábado letivo.',
  'sabado-letivo': 'Sábado letivo só pode ser num sábado.',
  'evento-letivo': 'Evento com aula não pode ser num domingo.',
};

/** What is on screen and what the last click answered. One state: of the days a quick drag paints
 * before the next frame, none is lost. */
type EditV1 = {
  readonly days: DaysV1;
  readonly markers: MarkersV1;
  /** The main date the next click marks. */
  readonly armed: MarkerKeyV1 | null;
  readonly message: string | null;
};

/** The armed main date on a day; the next pending one after it is armed, so a new year is filled in
 * one go and one skipped is not asked again. */
function placedV1(edit: EditV1, armed: MarkerKeyV1, date: string, year: number): EditV1 {
  if (armed !== 'enrollmentStartsAt' && !date.startsWith(`${year}-`)) return edit;
  const next = MARKERS.slice(MARKERS.findIndex(({ key }) => key === armed) + 1).find(
    ({ key }) => !edit.markers[key],
  );
  return {
    ...edit,
    markers: { ...edit.markers, [armed]: date },
    armed: next?.key ?? null,
    message: null,
  };
}

/** The armed main date pending again. */
const erasedV1 = (edit: EditV1): EditV1 =>
  edit.armed
    ? { ...edit, markers: { ...edit.markers, [edit.armed]: null }, armed: null, message: null }
    : edit;

/** The days with one more painted, or why not: past the 200 school days, or the wrong weekday. */
function paintedDaysV1(
  current: DaysV1,
  date: string,
  brush: BrushV1,
  note: string,
): DaysV1 | 'limit' | 'weekday' {
  const before = current.get(date);
  const next = new Map(current);
  if (brush === 'clear') return next.delete(date) ? next : current;
  if (!schoolDayFitsWeekdayV1({ date, kind: brush })) return 'weekday';
  // The rule: never more than 200 school days.
  if (
    SCHOOL_DAY_COUNTS_V1[brush] &&
    !isSchoolV1(before) &&
    schoolDaysIn(current) >= SCHOOL_DAYS_REQUIRED_V1
  )
    return 'limit';
  const day = paintedDayV1(brush, note);
  return before?.kind === day.kind && before.note === day.note ? current : next.set(date, day);
}

/** The days a click or a drag painted. A wrong weekday is refused with its reason only on a click:
 * a drag passes over weekends quietly. */
function paintedV1(
  edit: EditV1,
  dates: readonly string[],
  brush: BrushV1,
  note: string,
  dragging: boolean,
): EditV1 {
  let { days, message } = edit;
  for (const date of dates) {
    const painted = paintedDaysV1(days, date, brush, note);
    if (painted === 'limit') message = DAY_LIMIT_MESSAGE_V1;
    else if (painted === 'weekday') {
      if (!dragging && brush !== 'clear') message = WEEKDAY_MESSAGE_V1[brush] ?? null;
    } else {
      days = painted;
      message = null;
    }
  }
  return days === edit.days && message === edit.message ? edit : { ...edit, days, message };
}

/** The first day marked on the wrong weekday (a calendar saved before the rule), or null. */
const misplacedDayV1 = (days: readonly DatedV1[]) =>
  days.find((day) => !schoolDayFitsWeekdayV1(day)) ?? null;

/**
 * The main dates on screen against the policy as read: whether any changed and the ones this save
 * changes with immediate effect (the editor asks first).
 */
export function markerStateV1(
  markers: MarkersV1 | null,
  policy: { calendar: CalendarV1; markers: MarkersV1 } | null,
): { readonly changed: boolean; readonly past: string[] } {
  if (!markers || !policy) return { changed: false, past: [] };
  const changed = MARKERS.some(({ key }) => markers[key] !== policy.markers[key]);
  return { changed, past: changed ? pastMarkersV1(policy, markers) : [] };
}

/**
 * The server's rule (policy-service immediateCalendarChange): a blank date counts as already in
 * force, so clearing a date or marking a pending one also takes effect at once.
 */
function pastMarkersV1(policy: { calendar: CalendarV1; markers: MarkersV1 }, markers: MarkersV1) {
  const now = Date.now();
  const after = movedCalendarV1(policy, markers);
  const settled = (value: string | null) => value === null || Date.parse(value) <= now;
  return MARKERS.filter(({ key }) => {
    const before = policy.calendar[key] ?? null;
    const next = after[key] ?? null;
    return before !== next && (settled(before) || settled(next));
  }).map(({ label }) => label);
}

/**
 * Saves the main dates. The policy version grows with any policy saved since it was read (other
 * tabs of this page too): it is read again, and the save stops only if someone else moved the
 * main dates meanwhile.
 */
async function saveMarkersV1(
  client: PortalAdminClientV1,
  academicYear: number,
  readMarkers: MarkersV1,
  markers: MarkersV1,
) {
  const current = await client.query({
    contractVersion: 1,
    operation: 'settings',
    scope: { kind: 'school', academicYear },
    page: { limit: 1 },
  });
  if (current.state !== 'settings') throw new PortalClientErrorV1('invalid-response');
  const read = markersOf(current.settings.value.calendar);
  if (MARKERS.some(({ key }) => read[key] !== readMarkers[key]))
    throw new PortalClientErrorV1('conflict');
  const calendar = movedCalendarV1(
    { calendar: current.settings.value.calendar, markers: read },
    markers,
  );
  await client.command({
    contractVersion: 1,
    operation: 'settings-set',
    scope: { kind: 'school', academicYear },
    expectedVersion: current.settings.version,
    idempotencyKey: crypto.randomUUID(),
    value: { calendar },
    acknowledgeImmediateEffect: true,
  });
}

function saveFailureV1(conflict: boolean, daysSaved: boolean): string {
  const reason = conflict
    ? 'Outra pessoa alterou o calendário. Recarregue para ver a versão atual.'
    : 'Não foi possível salvar agora. Tente de novo.';
  return daysSaved ? `Os dias foram salvos, mas as datas principais não. ${reason}` : reason;
}

const fullDate = (date: string) => date.split('-').reverse().join('/');
const shortDate = (date: string) => `${date.slice(8)}/${date.slice(5, 7)}`;
/** "15/05", with the year when it is not the calendar's. */
const dayLabelV1 = (year: number, date: string) =>
  date.startsWith(`${year}-`) ? shortDate(date) : fullDate(date);
/** "24/07", "20 a 31/07", "28/06 a 04/07". */
const rangeLabelV1 = ({ from, to }: LineV1) => {
  if (from === to) return shortDate(to);
  const start = from.slice(0, 7) === to.slice(0, 7) ? from.slice(8) : shortDate(from);
  return `${start} a ${shortDate(to)}`;
};

/** What saving another first school day does, asked before it is saved; `before` is the one in force. */
function startChangeV1(
  year: number,
  before: string | null,
  startsOn: string | null,
  count: number,
) {
  if (startsOn === null)
    return {
      title: `${year} fica sem primeiro dia de aula.`,
      text: `${missingV1(count)} para 200 dias letivos. Até completar, ${year} não começa.`,
    };
  const title = `As aulas de ${year} começam em ${fullDate(startsOn)}.`;
  const today = schoolIsoDateV1();
  if (before !== null && before <= today)
    return {
      title,
      text:
        startsOn > today ? `Até lá, o Centro e o Portal do Aluno voltam para ${year - 1}.` : null,
    };
  const now = startsOn > today ? 'nesse dia' : 'assim que você salvar';
  return { title, text: `O Centro e o Portal do Aluno passam para ${year} ${now}.` };
}

/** The calendar as the server has it. */
type SavedV1 = { version: number; days: DaysV1; startsOn: string | null };

/** What the days on screen say of the year: how many count, whether they changed, the first school
 * day they put in force, what saving that does and what keeps them from being saved. */
function daysStateV1(year: number, days: DaysV1, list: readonly DatedV1[], saved: SavedV1 | null) {
  const problems: string[] = [];
  const count = schoolDaysIn(days);
  if (!saved) return { count, daysChanged: false, startsOn: null, startChange: null, problems };
  // A calendar saved before the weekday rule may still have one: the server refuses it now.
  const misplaced = misplacedDayV1(list);
  if (misplaced)
    problems.push(
      `${shortDate(misplaced.date)} está como ${KIND_LABELS[misplaced.kind]} no dia da semana errado. Corrija para salvar.`,
    );
  const kept = { count, daysChanged: true, startsOn: saved.startsOn, startChange: null, problems };
  if (sameDaysV1(days, saved.days)) return { ...kept, daysChanged: false };
  const startsOn = calendarStartV1(list, saved.startsOn, schoolIsoDateV1());
  if (startsOn === undefined)
    problems.push('As aulas já começaram: para mudar o primeiro dia, marque os 200 dias letivos.');
  if (startsOn === undefined || startsOn === saved.startsOn) return kept;
  return { ...kept, startsOn, startChange: startChangeV1(year, saved.startsOn, startsOn, count) };
}

/** Saves the days; another first school day goes along, as the person confirmed it. */
async function saveDaysV1(
  client: PortalAdminClientV1,
  academicYear: number,
  saved: SavedV1,
  days: DaysV1,
  startsOn: string | null,
): Promise<SavedV1> {
  const result = await client.command({
    contractVersion: 1,
    operation: 'school-calendar-set',
    academicYear,
    expectedVersion: saved.version,
    idempotencyKey: crypto.randomUUID(),
    days: listOf(days),
    ...(startsOn === saved.startsOn ? {} : { confirmStartsOn: startsOn }),
  });
  if (result.state !== 'committed') throw new PortalClientErrorV1('invalid-response');
  return { version: result.version, days, startsOn };
}

/** Asked before saving what counts at once: another first school day, or main dates already past. */
function ConfirmSaveV1({
  startChange,
  pastMarkers,
  onConfirm,
  onBack,
}: Readonly<{
  startChange: ReturnType<typeof startChangeV1> | null;
  pastMarkers: readonly string[];
  onConfirm: () => void;
  onBack: () => void;
}>) {
  return (
    <AlertDialog.Backdrop
      isOpen
      isKeyboardDismissDisabled={false}
      onOpenChange={(open) => {
        if (!open) onBack();
      }}
    >
      <AlertDialog.Container>
        <AlertDialog.Dialog>
          <AlertDialog.Header>
            <AlertDialog.Icon status="warning" />
            <AlertDialog.Heading>{startChange?.title ?? 'Salvar calendário?'}</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body className="pa-school-confirm">
            {startChange?.text ? <p>{startChange.text}</p> : null}
            {pastMarkers.length ? (
              <>
                <p>Estas datas mudam no Portal assim que você salvar:</p>
                <ul>
                  {pastMarkers.map((label) => (
                    <li key={label}>{label}</li>
                  ))}
                </ul>
              </>
            ) : null}
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button autoFocus variant="secondary" onPress={onBack}>
              Voltar
            </Button>
            <Button variant="primary" onPress={onConfirm}>
              {startChange ? 'Confirmar e salvar' : 'Salvar mesmo assim'}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}

/** The kinds of day with how many of each: reading, the one chosen lights up its days; editing, it
 * is the brush. */
const KindsV1 = memo(function KindsV1({
  days,
  painting,
  value,
  onChange,
}: Readonly<{
  /** Null while they are read. */
  days: DaysV1 | null;
  painting: boolean;
  /** Null when the next click marks a main date. */
  value: TileV1 | null;
  onChange: (tile: TileV1) => void;
}>) {
  const count = (kind: SchoolDayKindV1) =>
    days ? [...days.values()].filter((day) => day.kind === kind).length : '–';
  return (
    <ToggleButtonGroup
      className="pa-school-kinds"
      aria-label={painting ? 'Pincel' : 'Destacar'}
      isDetached
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={value ? [value] : []}
      onSelectionChange={(keys) => onChange([...keys][0] as TileV1)}
    >
      {painting ? (
        <ToggleButton id="clear" className="pa-school-kind">
          <span className="pa-school-kind__name">Apagar</span>
          <Eraser aria-hidden="true" />
        </ToggleButton>
      ) : (
        <ToggleButton id="all" className="pa-school-kind">
          <span className="pa-school-kind__name">Todos</span>
          <strong>{days?.size ?? '–'}</strong>
        </ToggleButton>
      )}
      {KINDS.map((kind) => (
        <ToggleButton
          key={kind}
          ref={kind === value ? centerInStripV1 : undefined}
          id={kind}
          className="pa-school-kind"
          data-kind={kind}
        >
          <span className="pa-school-kind__name">{KIND_LABELS[kind]}</span>
          <strong>{count(kind)}</strong>
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
});

/** What the next click does: marks the chosen main date, or paints with the brush and the
 * description typed here. */
function HandV1({
  armed,
  dated,
  brush,
  note,
  onNote,
  onErase,
  onCancel,
}: Readonly<{
  armed: MarkerKeyV1 | null;
  /** The chosen main date already has its day. */
  dated: boolean;
  brush: BrushV1;
  note: string;
  onNote: (note: string) => void;
  onErase: () => void;
  onCancel: () => void;
}>) {
  const example = DESCRIBED.get(brush);
  if (armed)
    return (
      <div className="pa-school-hand">
        <Flag aria-hidden="true" />
        <p>Clique no dia de: {markerLabelV1(armed)}.</p>
        {dated ? (
          <Button
            size="sm"
            variant="ghost"
            aria-label={`Apagar ${markerLabelV1(armed)}`}
            onPress={onErase}
          >
            Apagar data
          </Button>
        ) : null}
        <Button size="sm" variant="ghost" onPress={onCancel}>
          Cancelar
        </Button>
      </div>
    );
  return (
    <div className="pa-school-hand">
      {example ? (
        <TextField
          aria-label="Descrição dos dias marcados agora"
          value={note}
          maxLength={80}
          onChange={onNote}
        >
          <Input placeholder={`Descrição. Ex.: ${example}`} />
        </TextField>
      ) : (
        <p>Clique num dia ou arraste sobre vários.</p>
      )}
    </div>
  );
}

type MonthPropsV1 = Readonly<{
  /** The calendar's year. */
  year: number;
  /** "2026-03" */
  month: string;
  name: string;
  days: DaysV1;
  markers: MarkersV1 | undefined;
  /** Its days can be marked. */
  open: boolean;
  /** The day Tab stops at, when it is one of this month. */
  cursor: string | null;
  today: string;
}>;
const datesOf = (month: string) =>
  Array.from(
    { length: new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).getUTCDate() },
    (_, index) => `${month}-${pad(index + 1)}`,
  );
/** One month. Drawn again only when a day of its own changed: a year has 365 of these buttons. */
const MonthV1 = memo(
  function MonthV1({ year, month, name, days, markers, open, cursor, today }: MonthPropsV1) {
    const dates = datesOf(month);
    const school = dates.filter((date) => isSchoolV1(days.get(date))).length;
    return (
      <fieldset className="pa-school-month" aria-label={name}>
        <p className="pa-school-month__head">
          <b>{name}</b>
          {school ? <span>{school === 1 ? '1 letivo' : `${school} letivos`}</span> : null}
        </p>
        <div className="pa-school-month__days">
          {WEEKDAYS.map((day, column) => (
            <span key={column} aria-hidden="true">
              {day}
            </span>
          ))}
          {dates.map((date, index) => {
            const day = days.get(date);
            const joins = (other: number) =>
              !!day && days.get(dates[other] ?? '')?.kind === day.kind;
            const flags = MARKERS.filter(({ key }) => markers?.[key] === date);
            const kind = day ? KIND_LABELS[day.kind] : 'sem marcação';
            const label =
              `${dayLabelV1(year, date)}: ${kind}` +
              (day?.note ? ` — ${day.note}` : '') +
              flags.map((flag) => ` · ${flag.label}`).join('');
            return (
              <button
                key={date}
                type="button"
                className="pa-school-day"
                data-date={date}
                data-kind={day?.kind}
                data-join={`${joins(index - 1) ? 'before' : ''} ${joins(index + 1) ? 'after' : ''}`}
                data-flag={flags.length > 0 || undefined}
                title={label}
                aria-label={label}
                aria-current={date === today ? 'date' : undefined}
                disabled={!open}
                tabIndex={date === cursor ? 0 : -1}
                style={index ? undefined : { gridColumnStart: weekdayOf(date) + 1 }}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  },
  ({ days: before, ...shown }, { days: after, ...next }) =>
    (Object.keys(next) as (keyof typeof next)[]).every((key) => shown[key] === next[key]) &&
    (before === after || datesOf(next.month).every((date) => before.get(date) === after.get(date))),
);

/** Datas principais: pick one, then click its day in the calendar. */
const MainDatesV1 = memo(function MainDatesV1({
  year,
  markers,
  armed,
  wrong,
  canWrite,
  isDisabled,
  onPick,
}: Readonly<{
  year: number;
  markers: MarkersV1 | undefined;
  armed: MarkerKeyV1 | null;
  /** The one out of the year's order. */
  wrong: string | null;
  canWrite: boolean;
  isDisabled: boolean;
  onPick: (key: MarkerKeyV1 | null) => void;
}>) {
  const cell = (key: MarkerKeyV1 | undefined) => {
    if (!key || !markers) return null;
    const label = markerLabelV1(key);
    const date = markers[key];
    const text = date ? dayLabelV1(year, date) : 'Pendente';
    let tone = date ? undefined : 'warning';
    if (label === wrong) tone = 'danger';
    if (!canWrite)
      return (
        <span className="pa-school-date" data-tone={tone}>
          {text}
        </span>
      );
    return (
      <ToggleButton
        className="pa-school-date"
        data-tone={tone}
        aria-label={`${label}: ${text}`}
        isSelected={armed === key}
        isDisabled={isDisabled}
        onChange={(selected) => onPick(selected ? key : null)}
      >
        {text}
      </ToggleButton>
    );
  };
  return (
    <table className="pa-school-dates">
      <thead>
        <tr>
          <th scope="col">Datas principais</th>
          <th scope="col">Início</th>
          <th scope="col">Fim</th>
        </tr>
      </thead>
      <tbody>
        {SPANS.map(({ name, starts, ends }) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>{cell(starts)}</td>
            <td>{cell(ends)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
});

/** The holidays, breaks and events of the year or, reading, only the kind lit up; null while they
 * are on their way. */
const LinesV1 = memo(function LinesV1({
  lines,
  only,
}: Readonly<{ lines: readonly LineV1[] | null; only: SchoolDayKindV1 | null }>) {
  const shown = lines?.filter(({ kind }) => (only ? kind === only : DESCRIBED.has(kind)));
  const title = only ? KIND_LABELS[only] : 'Feriados, recessos e eventos';
  return (
    <section className="pa-school-lines" aria-label={title}>
      <h4>
        {title}
        <span>{shown?.length}</span>
      </h4>
      <ol>
        {shown?.map((line) => (
          <li key={line.from} data-kind={line.kind}>
            <time dateTime={line.from}>{rangeLabelV1(line)}</time>
            <span>{line.note ?? KIND_LABELS[line.kind]}</span>
            {line.note ? <span className="sr-only">({KIND_LABELS[line.kind]})</span> : null}
          </li>
        )) ??
          Array.from({ length: 7 }, (_, index) => (
            <li key={index} aria-hidden="true">
              <Skeleton className="h-2.5 rounded" />
              <Skeleton className="h-2.5 rounded" />
            </li>
          ))}
      </ol>
    </section>
  );
});

/** Where a key takes the focus from a day: the next day, week or month, or the month's ends. */
function keyDateV1(date: string, key: string): string | null {
  const [year, month, day] = date.split('-').map(Number) as [number, number, number];
  const at = (inMonth: number, inDay: number) =>
    new Date(Date.UTC(year, inMonth - 1, inDay)).toISOString().slice(0, 10);
  const last = (inMonth: number) => new Date(Date.UTC(year, inMonth, 0)).getUTCDate();
  switch (key) {
    case 'ArrowLeft':
      return at(month, day - 1);
    case 'ArrowRight':
      return at(month, day + 1);
    case 'ArrowUp':
      return at(month, day - 7);
    case 'ArrowDown':
      return at(month, day + 7);
    case 'Home':
      return at(month, 1);
    case 'End':
      return at(month, last(month));
    case 'PageUp':
      return at(month - 1, Math.min(day, last(month - 1)));
    case 'PageDown':
      return at(month + 1, Math.min(day, last(month + 1)));
    default:
      return null;
  }
}

/** The days a drag passed since the last one: a quick one jumps over some of the same week. */
function passedV1(from: string, to: string): string[] {
  const gap = (Date.parse(to) - Date.parse(from)) / 86_400_000;
  if (from.slice(0, 7) !== to.slice(0, 7) || weekdayOf(to) - weekdayOf(from) !== gap) return [to];
  const day = Number(from.slice(8));
  return Array.from(
    { length: Math.abs(gap) },
    (_, index) => `${from.slice(0, 8)}${pad(day + Math.sign(gap) * (index + 1))}`,
  );
}

/** The day under a pointer or with the focus, when it can be marked. */
const dayAtV1 = (event: SyntheticEvent) =>
  (event.target as Element).closest<HTMLButtonElement>('.pa-school-day:enabled');

/** Marking by hand, listened to once for the whole year: a press marks its day and the ones it goes
 * over, the arrows move from day to day and Enter marks. */
function useDayHandV1({
  armed,
  mark,
  onFocusDay,
}: Readonly<{
  /** A main date is marked on one day, never dragged. */
  armed: boolean;
  mark: (dates: readonly string[], dragging?: boolean) => void;
  onFocusDay: (date: string) => void;
}>) {
  // The press under way: the last day it reached and, for a finger, whether it may be a scroll.
  const press = useRef<{ date: string; waiting: boolean } | null>(null);
  return {
    onPointerDown(event: PointerEvent) {
      const button = dayAtV1(event);
      if (!button || event.button) return;
      event.preventDefault();
      // A touch is captured by the day it started on, so the next days would never see it pass.
      button.releasePointerCapture(event.pointerId);
      const date = button.dataset.date!;
      // A finger may be scrolling the page: its day is marked when it lifts or moves to another day.
      const waiting = event.pointerType === 'touch';
      press.current = waiting || !armed ? { date, waiting } : null;
      if (!waiting) mark([date]);
      const end = ({ type }: Event) => {
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        if (press.current?.waiting && type === 'pointerup') mark([press.current.date]);
        press.current = null;
      };
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    },
    onPointerOver(event: PointerEvent) {
      // Released where this page could not see it: over the browser's menu, in another window.
      if (event.pointerType === 'mouse' && !event.buttons) press.current = null;
      const from = press.current;
      const date = dayAtV1(event)?.dataset.date;
      if (!from || armed || !date || date === from.date) return;
      press.current = { date, waiting: false };
      mark([...(from.waiting ? [from.date] : []), ...passedV1(from.date, date)], true);
    },
    onKeyDown(event: KeyboardEvent) {
      const date = dayAtV1(event)?.dataset.date;
      if (!date || event.altKey || event.ctrlKey || event.metaKey) return;
      const to = keyDateV1(date, event.key);
      if (to) event.currentTarget.querySelector<HTMLElement>(`[data-date="${to}"]`)?.focus();
      else if (event.key === 'Enter' || event.key === ' ') mark([date]);
      else return;
      event.preventDefault();
    },
    onFocus(event: FocusEvent) {
      const date = dayAtV1(event)?.dataset.date;
      if (date) onFocusDay(date);
    },
  };
}

/** What stands in the way of saving, and how the last save went. */
function SaveNoticesV1({
  problems,
  outOfOrder,
  message,
  behind,
  onReload,
}: Readonly<{
  problems: readonly string[];
  outOfOrder: string | null;
  message: string | null;
  behind: BehindV1 | null;
  onReload: () => void;
}>) {
  return (
    <>
      {problems.map((text) => (
        <SchoolNoticeV1 key={text} tone="danger">
          {text}
        </SchoolNoticeV1>
      ))}
      {outOfOrder ? (
        <SchoolNoticeV1 tone="danger">
          As datas principais estão fora de ordem: confira {outOfOrder}. Corrija para salvar.
        </SchoolNoticeV1>
      ) : null}
      {message ? (
        <SchoolNoticeV1 tone={message === SAVED_MESSAGE_V1 ? 'success' : 'danger'}>
          {message}
        </SchoolNoticeV1>
      ) : null}
      {behind ? (
        <SchoolNoticeV1 tone={behind.tone} onReload={onReload}>
          {behind.text}
        </SchoolNoticeV1>
      ) : null}
    </>
  );
}

const NO_DAYS: DaysV1 = new Map();
const SAVED_MESSAGE_V1 = 'Calendário salvo.';

export function SchoolCalendarEditorV1({
  client,
  canWrite,
  year,
  onSaved,
}: Readonly<{
  client: PortalAdminClientV1;
  canWrite: boolean;
  year: number;
  /** The main dates were saved in the school's policy: the settings on screen read it again. */
  onSaved?: () => void;
}>) {
  const schoolYear = useGradebookYear();
  const [saved, setSaved] = useState<SavedV1 | null>(null);
  // The school's Calendário policy as read and its main dates.
  const [policy, setPolicy] = useState<{ calendar: CalendarV1; markers: MarkersV1 } | null>(null);
  const [edit, setEdit] = useState<EditV1 | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'saving' | 'error'>('loading');
  const [brush, setBrush] = useState<BrushV1>('feriado');
  const [note, setNote] = useState('');
  const [lit, setLit] = useState<SchoolDayKindV1 | 'all'>('all');
  const [confirming, setConfirming] = useState(false);
  const today = schoolIsoDateV1();
  // The year is one Tab stop: the arrows move from day to day.
  const [cursor, setCursor] = useState(today.startsWith(`${year}-`) ? today : `${year}-01-01`);
  const [behind, setBehind] = useState<BehindV1 | null>(null);

  /** Reads the calendar; after a save (keepOnFailure), a failure keeps the editor on screen. */
  const load = useCallback(
    async (signal?: AbortSignal, keepOnFailure = false) => {
      setState('loading');
      try {
        const query = {
          contractVersion: 1,
          scope: { kind: 'school', academicYear: year },
          page: { limit: 1 },
        } as const;
        const [result, settings] = await Promise.all([
          client.query({ ...query, operation: 'school-calendar' }, signal),
          client.query({ ...query, operation: 'settings' }, signal),
        ]);
        if (result.state !== 'school-calendar' || settings.state !== 'settings')
          throw new PortalClientErrorV1('invalid-response');
        const { calendar } = settings.settings.value;
        const markers = markersOf(calendar);
        const days = mapOf(result.calendar?.days ?? []);
        // A year just created has only its school days to mark.
        if (days.size === 0) setBrush('letivo');
        setPolicy({ calendar, markers });
        setSaved({
          version: result.calendar?.version ?? 0,
          days,
          startsOn: result.calendar?.startsOn ?? null,
        });
        setEdit((current) => ({ days, markers, armed: null, message: current?.message ?? null }));
        setState('ready');
        return true;
      } catch {
        if (!signal?.aborted) setState(keepOnFailure ? 'ready' : 'error');
        return false;
      }
    },
    [client, year],
  );
  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const days = edit?.days ?? NO_DAYS;
  const markers = edit?.markers;
  const armed = edit?.armed ?? null;
  const list = useMemo(() => listOf(days), [days]);
  const lines = useMemo(() => linesOf(list), [list]);
  const { count, daysChanged, startsOn, startChange, problems } = useMemo(
    () => daysStateV1(year, days, list, saved),
    [year, days, list, saved],
  );
  const { changed: markersChanged, past: pastMarkers } = markerStateV1(markers ?? null, policy);
  const changed = daysChanged || markersChanged;
  useDraftNavigationGuardV1(canWrite && (changed || state === 'saving'));
  // In the year's order, as the server requires (an end may share the day of the next start).
  const outOfOrder = useMemo(() => outOfOrderV1(markers), [markers]);
  const blocked = count > SCHOOL_DAYS_REQUIRED_V1 || !!outOfOrder || problems.length > 0;
  const open = canWrite && state === 'ready' && !!edit;
  const say = (message: string | null) => setEdit((current) => current && { ...current, message });
  const reload = () => {
    say(null);
    setBehind(null);
    void load();
  };
  const arm = useCallback(
    (key: MarkerKeyV1 | null) => setEdit((current) => current && { ...current, armed: key }),
    [],
  );
  const chooseBrush = useCallback(
    (tile: TileV1) => {
      if (tile !== 'all') setBrush(tile);
      // The brush takes the place of the main date about to be marked.
      arm(null);
    },
    [arm],
  );
  const light = useCallback((tile: TileV1) => setLit(tile === 'clear' ? 'all' : tile), []);
  const mark = (dates: readonly string[], dragging = false) =>
    setEdit((current) => {
      if (!current) return current;
      return current.armed
        ? placedV1(current, current.armed, dates[0]!, year)
        : paintedV1(current, dates, brush, note, dragging);
    });

  const hand = useDayHandV1({
    armed: armed !== null,
    mark,
    onFocusDay: (date) => {
      // The December before has a stop of its own, and leaves once its date is marked.
      if (date.startsWith(`${year}-`)) setCursor(date);
    },
  });

  const save = async (confirmed = false) => {
    if (!edit || !saved || blocked) return;
    if ((pastMarkers.length || startChange) && !confirmed) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    setState('saving');
    say(null);
    setBehind(null);
    let daysSaved = false;
    try {
      if (daysChanged) {
        // The days are saved: if the main dates fail below, trying again sends only them.
        setSaved(await saveDaysV1(client, year, saved, edit.days, startsOn));
        daysSaved = true;
        // The top of the Centro says whether the year has a calendar.
        if (startChange) void schoolYear?.refreshYears();
      }
      if (markersChanged && policy) {
        await saveMarkersV1(client, year, policy.markers, edit.markers);
        // Saved: the next save reads the policy again, so only the dates on screen move here.
        setPolicy({ calendar: movedCalendarV1(policy, edit.markers), markers: edit.markers });
        onSaved?.();
      }
      say(SAVED_MESSAGE_V1);
      if (!(await load(undefined, true))) setBehind(UNREAD_V1);
    } catch (error) {
      setState('ready');
      const conflict = error instanceof PortalClientErrorV1 && error.state === 'conflict';
      const text = saveFailureV1(conflict, daysSaved);
      if (conflict) setBehind({ tone: 'danger', text });
      else say(text);
    }
  };

  if (state === 'error')
    return (
      <PolicyFailureV1 onRetry={() => void load()}>
        Não foi possível carregar o calendário.
      </PolicyFailureV1>
    );

  const monthOf = (
    month: string,
    name: string,
    stop = cursor.startsWith(month) ? cursor : null,
  ) => (
    <MonthV1
      key={month}
      year={year}
      month={month}
      name={name}
      days={days}
      markers={markers}
      open={open}
      cursor={stop}
      today={today}
    />
  );
  // The brush rests while a main date is about to be marked.
  const held = armed ? null : brush;
  return (
    <section
      className="pa-school-calendar"
      aria-label={`Calendário escolar ${year}`}
      aria-busy={!edit}
      data-editing={canWrite || undefined}
    >
      <div className="pa-school-calendar__body" {...hand}>
        <div className="pa-school-calendar__year">
          <div className="pa-school-calendar__tools">
            <KindsV1
              days={edit?.days ?? null}
              painting={canWrite}
              value={canWrite ? held : lit}
              onChange={canWrite ? chooseBrush : light}
            />
            {canWrite ? (
              <HandV1
                armed={armed}
                dated={!!armed && !!markers?.[armed]}
                brush={brush}
                note={note}
                onNote={setNote}
                onErase={() => setEdit((current) => current && erasedV1(current))}
                onCancel={() => arm(null)}
              />
            ) : null}
          </div>
          <div className="pa-school-calendar__months" data-lit={canWrite ? undefined : lit}>
            {MONTHS.map((name, index) => monthOf(`${year}-${pad(index + 1)}`, name))}
          </div>
        </div>
        <div className="pa-school-calendar__side">
          <SchoolCountV1 count={edit ? count : null} />
          <div className="pa-school-calendar__dates">
            <MainDatesV1
              year={year}
              markers={markers}
              armed={armed}
              wrong={outOfOrder}
              canWrite={canWrite}
              isDisabled={!open}
              onPick={arm}
            />
            {/* Only the enrollment's start is marked in the year before. */}
            {armed === 'enrollmentStartsAt'
              ? monthOf(`${year - 1}-12`, `Dezembro de ${year - 1}`, `${year - 1}-12-01`)
              : null}
          </div>
          <LinesV1 lines={edit && lines} only={canWrite || lit === 'all' ? null : lit} />
        </div>
      </div>
      {canWrite ? (
        <SchoolSaveBarV1
          label="Salvar calendário"
          canUndo={changed}
          canSave={changed && !blocked}
          saving={state === 'saving'}
          onUndo={() => {
            if (saved && policy)
              setEdit({ days: saved.days, markers: policy.markers, armed: null, message: null });
          }}
          onSave={() => void save()}
        >
          <SaveNoticesV1
            problems={problems}
            outOfOrder={outOfOrder}
            message={edit?.message ?? null}
            behind={behind}
            onReload={reload}
          />
        </SchoolSaveBarV1>
      ) : null}
      {confirming ? (
        <ConfirmSaveV1
          startChange={startChange}
          pastMarkers={pastMarkers}
          onConfirm={() => void save(true)}
          onBack={() => setConfirming(false)}
        />
      ) : null}
    </section>
  );
}
