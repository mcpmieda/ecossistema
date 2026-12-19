import { SCHOOL_TIME_ZONE_V1 } from './school-time-zone-v1';

/**
 * pt-BR collators and formatters built once per load. A call such as
 * `localeCompare(x, 'pt-BR', { numeric: true })` or `toLocaleString('pt-BR', { … })` builds a new
 * Intl object every time (~0.1 ms each); in a sort or a table that is up to 64× slower. Each constant
 * has exactly the options of the call it replaces, so the order and the text stay the same.
 * `@__PURE__` lets the bundler drop the ones a page does not use.
 *
 * Numeric order (1º, 2º, 10º) is `comparePtBrNumericLabelsV1` in gradebook-contracts/string-order-v1:
 * that file keeps its own collator and no imports, because the CI PostgreSQL gate loads it with
 * `node --experimental-strip-types`, which does not resolve imports without the `.ts` extension.
 */

/** Same order as `a.localeCompare(b, 'pt-BR')`. */
export const PT_BR_COLLATOR_V1 = /* @__PURE__ */ new Intl.Collator('pt-BR');

/** Same text as `n.toLocaleString('pt-BR', { maximumFractionDigits: 1 })`. */
export const PT_BR_UP_TO_1_DECIMAL_V1 = /* @__PURE__ */ new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 1,
});
/** Same text as `n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })`. */
export const PT_BR_UP_TO_2_DECIMALS_V1 = /* @__PURE__ */ new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 2,
});
/** Same text as `n.toLocaleString('pt-BR', { maximumFractionDigits: 3 })`. */
export const PT_BR_UP_TO_3_DECIMALS_V1 = /* @__PURE__ */ new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 3,
});

/**
 * With no date or time field, `toLocaleString` adds all six as 'numeric' (ECMA-402 ToDateTimeOptions
 * "any", "all"); a bare `Intl.DateTimeFormat` would show the date only.
 */
const SCHOOL_DATE_TIME_V1 = /* @__PURE__ */ new Intl.DateTimeFormat('pt-BR', {
  timeZone: SCHOOL_TIME_ZONE_V1,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
});
const SCHOOL_TIME_V1 = /* @__PURE__ */ new Intl.DateTimeFormat('pt-BR', {
  timeZone: SCHOOL_TIME_ZONE_V1,
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
});
const SCHOOL_SHORT_DATE_TIME_V1 = /* @__PURE__ */ new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: SCHOOL_TIME_ZONE_V1,
});
const SCHOOL_SHORT_DATE_MEDIUM_TIME_V1 = /* @__PURE__ */ new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'medium',
  timeZone: SCHOOL_TIME_ZONE_V1,
});
const SCHOOL_ISO_DATE_V1 = /* @__PURE__ */ new Intl.DateTimeFormat('en-CA', {
  timeZone: SCHOOL_TIME_ZONE_V1,
});
const SCHOOL_WALL_CLOCK_V1 = /* @__PURE__ */ new Intl.DateTimeFormat('en-CA', {
  timeZone: SCHOOL_TIME_ZONE_V1,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
const LOCAL_DAY_MONTH_TIME_V1 = /* @__PURE__ */ new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

/** What `new Date(value)` accepts here. */
type DateInputV1 = string | number | Date;

/** `toLocaleString` answers 'Invalid Date' for an invalid date where `format` would throw. */
function dateTextV1(format: Intl.DateTimeFormat, value: DateInputV1): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Invalid Date' : format.format(date);
}

/** Same text as `new Date(value).toLocaleString('pt-BR', { timeZone: SCHOOL_TIME_ZONE_V1 })`. */
export function schoolDateTimeTextV1(value: DateInputV1): string {
  return dateTextV1(SCHOOL_DATE_TIME_V1, value);
}

/** Same text as `new Date(value).toLocaleTimeString('pt-BR', { timeZone: SCHOOL_TIME_ZONE_V1 })`. */
export function schoolTimeTextV1(value: DateInputV1): string {
  return dateTextV1(SCHOOL_TIME_V1, value);
}

/** Same text as `new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: SCHOOL_TIME_ZONE_V1 })`. */
export function schoolShortDateTimeTextV1(value: DateInputV1): string {
  return dateTextV1(SCHOOL_SHORT_DATE_TIME_V1, value);
}

/** Same text as `new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'medium', timeZone: SCHOOL_TIME_ZONE_V1 })`. */
export function schoolShortDateMediumTimeTextV1(value: DateInputV1): string {
  return dateTextV1(SCHOOL_SHORT_DATE_MEDIUM_TIME_V1, value);
}

/** The school's calendar day of an instant, as 'AAAA-MM-DD' (en-CA in the school's time zone). */
export function schoolIsoDateV1(date: Date = new Date()): string {
  return SCHOOL_ISO_DATE_V1.format(date);
}

/** The school's wall clock at an instant, as 'AAAA-MM-DDTHH:MM:SS'. */
export function schoolWallClockV1(at: number): string {
  const parts = Object.fromEntries(
    SCHOOL_WALL_CLOCK_V1.formatToParts(new Date(at)).map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}`;
}

/** The school's date and the seconds since its midnight, at an instant. */
export function schoolClockOfV1(at: number): { readonly date: string; readonly seconds: number } {
  const wall = schoolWallClockV1(at);
  const seconds =
    Number(wall.slice(11, 13)) * 3600 +
    Number(wall.slice(14, 16)) * 60 +
    Number(wall.slice(17, 19));
  return { date: wall.slice(0, 10), seconds };
}

/**
 * The instant of a wall-clock time at the school ('AAAA-MM-DDTHH:MM:SS'), by the school's own rule;
 * NaN when the text is not a real time or that time does not exist there (a daylight-saving gap).
 */
export function schoolInstantOfV1(local: string): number {
  const naive = Date.parse(`${local}Z`);
  if (!Number.isFinite(naive)) return Number.NaN;
  let candidate = naive;
  for (let attempt = 0; attempt < 3; attempt++) {
    const difference = Date.parse(`${schoolWallClockV1(candidate)}Z`) - naive;
    candidate -= difference;
    if (difference === 0) break;
  }
  return schoolWallClockV1(candidate) === local ? candidate : Number.NaN;
}

/** Device's time zone. Same text as `new Date(value).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })`. */
export function localDayMonthTimeTextV1(value: DateInputV1): string {
  return dateTextV1(LOCAL_DAY_MONTH_TIME_V1, value);
}
