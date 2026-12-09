import { z } from 'zod';
import { instantV1, type periodV1 } from './core-v1';
import type { settingsValueV1 } from './policy-v1';

/*
 * Agendamentos de acesso. Each level (school, class, student) may keep
 * its own access: a switch plus scheduled "Abrir"/"Fechar" actions. The Portal follows the agenda:
 * before a scheduled action it is in the opposite state — an "Abrir" later closes it now and opens
 * it then; a "Fechar" later opens it now and closes it then. After the last action it stays as that
 * action left it, and with no actions it is what the switch says.
 *
 * The school still prevails: a student may enter only while both the school and the student's own
 * level (class or student, when they have one) are open.
 */
const accessActionV1 = z.enum(['open', 'close']);
export const accessEventV1 = z.object({ at: instantV1, action: accessActionV1 }).strict();
/** What one level may save (checked on `settings-set`). */
export const ACCESS_SCHEDULE_INPUT_MAX_V1 = 40;
// A derived plan (school and class/student both open) keeps at most the actions of both levels.
export const accessScheduleV1 = z
  .array(accessEventV1)
  .max(2 * ACCESS_SCHEDULE_INPUT_MAX_V1)
  .refine(
    (events) =>
      events.every(
        (event, index) => index === 0 || Date.parse(events[index - 1]!.at) < Date.parse(event.at),
      ),
    'Access schedule must be in time order without repeated times',
  );
export type AccessEventV1 = z.infer<typeof accessEventV1>;

/** `enabled` is the switch as saved; the schedule acts on it from each event's time. */
export type AccessPlanV1 = {
  readonly enabled: boolean;
  readonly schedule: readonly AccessEventV1[];
};

/**
 * Open at `time`. An action applies from its own instant; until then the Portal waits in the
 * opposite state. After the last action it keeps that action's state; with none, the switch.
 */
export function accessOpenAtV1(plan: AccessPlanV1, time: number): boolean {
  let last: AccessEventV1 | undefined;
  for (const event of plan.schedule) {
    if (Date.parse(event.at) > time) return event.action !== 'open';
    last = event;
  }
  return last ? last.action === 'open' : plan.enabled;
}

/** First instant after `time` at which the plan becomes `open` (true) or closed (false). */
export function nextAccessChangeV1(plan: AccessPlanV1, time: number, open: boolean): number | null {
  // The state only changes at an action's instant, so checking each future action is enough.
  let current = accessOpenAtV1(plan, time);
  for (const event of plan.schedule) {
    const at = Date.parse(event.at);
    if (at <= time) continue;
    const state = accessOpenAtV1(plan, at);
    if (state === current) continue;
    if (state === open) return at;
    current = state;
  }
  return null;
}

/**
 * Using the switch while actions are scheduled brings the next ones forward: the actions that
 * would contradict the new state now are removed, and the later ones keep their times.
 */
export function anticipateAccessV1(plan: AccessPlanV1, time: number, open: boolean): AccessPlanV1 {
  let schedule = plan.schedule.filter((event) => Date.parse(event.at) > time);
  while (schedule.length > 0 && accessOpenAtV1({ enabled: open, schedule }, time) !== open)
    schedule = schedule.slice(1);
  return { enabled: open, schedule };
}

/** Both open at once: the school barrier over a class or student plan, as a single exact plan. */
export function combineAccessPlansV1(left: AccessPlanV1, right: AccessPlanV1): AccessPlanV1 {
  const times = [
    ...new Set([...left.schedule, ...right.schedule].map((event) => Date.parse(event.at))),
  ].sort((a, b) => a - b);
  const both = (time: number) => accessOpenAtV1(left, time) && accessOpenAtV1(right, time);
  // Only real changes become actions: before an action the result must be its opposite state.
  const initial = times.length ? both(times[0]! - 1) : left.enabled && right.enabled;
  const schedule: AccessEventV1[] = [];
  let state = initial;
  for (const time of times) {
    const next = both(time);
    if (next === state) continue;
    schedule.push({ at: new Date(time).toISOString(), action: next ? 'open' : 'close' });
    state = next;
  }
  return { enabled: initial, schedule };
}

/**
 * The old "Quando o aluno pode entrar" window as a plan: closed until it starts, open inside it,
 * closed from its end. Without the switch, or without both ends, it never opens.
 */
export function legacyAccessPlanV1(
  enabled: boolean,
  start: string | null | undefined,
  end: string | null | undefined,
): AccessPlanV1 {
  if (!enabled || !start || !end || Date.parse(end) <= Date.parse(start))
    return { enabled: false, schedule: [] };
  return {
    enabled: false,
    schedule: [
      { at: new Date(Date.parse(start)).toISOString(), action: 'open' },
      { at: new Date(Date.parse(end)).toISOString(), action: 'close' },
    ],
  };
}

/** How the admin saves a plan: the switch holds the state now; only future actions remain. */
export function settleAccessPlanV1(plan: AccessPlanV1, time: number): AccessPlanV1 {
  return {
    enabled: accessOpenAtV1(plan, time),
    schedule: plan.schedule.filter((event) => Date.parse(event.at) > time),
  };
}

/*
 * What the server enforces and the admin shows, from one policy value. The server decides; the
 * admin reads the same plans to say what students see now and what changes next.
 */
type PolicyValueV1 = z.infer<typeof settingsValueV1>;
type PeriodV1 = z.infer<typeof periodV1>;
const openFromV1 = (at: string): AccessPlanV1 => ({
  enabled: false,
  schedule: [{ at: new Date(Date.parse(at)).toISOString(), action: 'open' }],
});

/** A level's access: its switch and schedules, or the older Calendário window read as a plan. */
export function accessPlanOfV1(value: PolicyValueV1): AccessPlanV1 {
  if (value.accessSchedule !== null)
    return { enabled: value.accessEnabled, schedule: value.accessSchedule };
  const calendar = value.calendar;
  return legacyAccessPlanV1(
    value.accessEnabled,
    calendar.accessStartsAt ?? calendar.yearStartsAt,
    calendar.accessEndsAt ?? calendar.yearEndsAt,
  );
}

/** A period's start: a 2nd or 3rd trimester without its own start begins at the previous end. */
export function periodStartV1(calendar: PolicyValueV1['calendar'], period: PeriodV1) {
  if (period === 'T1') return calendar.yearStartsAt;
  if (period === 'T2') return calendar.t2StartsAt ?? calendar.t1EndsAt;
  if (period === 'T3') return calendar.t3StartsAt ?? calendar.t2EndsAt;
  return calendar.recoveriesStartAt;
}

/**
 * The older "Liberar notas em" and "Ocultar notas em" (instants in ms) as a plan that starts shown:
 * before a Liberar the grades wait hidden, an Ocultar hides them, and with neither they show.
 */
export function disclosurePairPlanV1(at: number | null, end: number | null): AccessPlanV1 {
  const schedule = [
    ...(at === null ? [] : [{ at, action: 'open' as const }]),
    ...(end === null ? [] : [{ at: end, action: 'close' as const }]),
  ]
    .sort((left, right) => left.at - right.at)
    .map((event) => ({ at: new Date(event.at).toISOString(), action: event.action }));
  return { enabled: true, schedule };
}

/**
 * A period's grades: its Notas agenda or, on the older dates, allowed and included, shown by the
 * Liberar/Ocultar pair and only from the period's start (an Ocultar before it keeps it hidden).
 */
export function periodPlanV1(value: PolicyValueV1, period: PeriodV1): AccessPlanV1 {
  // The recoveries show all at once with the Resultado anual (owner decision of 09/12/2026).
  if (period.startsWith('REC')) return finalPlanV1(value);
  const { calendar, allowedPeriods } = value;
  const disclosure = calendar.disclosure;
  if (disclosure.mode === 'agenda') return disclosure.periods[period];
  const included = disclosure.mode === 'per-period' || disclosure.periods.includes(period);
  const start = periodStartV1(calendar, period);
  if (!allowedPeriods.includes(period) || !included || start === null)
    return { enabled: false, schedule: [] };
  const at = disclosure.mode === 'single' ? disclosure.at : disclosure.at[period];
  const end =
    (disclosure.mode === 'single' ? disclosure.endsAt : disclosure.endsAt?.[period]) ?? null;
  const ms = (instant: string | null) => (instant === null ? null : Date.parse(instant));
  return combineAccessPlansV1(disclosurePairPlanV1(ms(at), ms(end)), openFromV1(start));
}

/** The annual result: its own agenda or, on the older rule, the switch from its date to its end. */
export function finalPlanV1(value: PolicyValueV1): AccessPlanV1 {
  const calendar = value.calendar;
  if (calendar.finalAgenda) return calendar.finalAgenda;
  const at = calendar.finalDisclosureAt;
  if (!value.showFinalResult || at === null) return { enabled: false, schedule: [] };
  const end = calendar.finalDisclosureEndsAt ?? null;
  return end === null ? openFromV1(at) : legacyAccessPlanV1(true, at, end);
}
