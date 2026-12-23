import { z } from 'zod';
import { requestSignalV1 } from '../shared/request-signal-v1';
import { yearQueryV1 } from '../shared/school-year-v1';
import type { FrequencyYearSummaryV2 } from '../../../../shared/attendance-contracts/frequency-v2';
import { portalYearV1 } from '../../../../shared/student-portal-contracts/core-v1';
import {
  BELL_SHIFTS_V1,
  schoolBellsDaysV1,
} from '../../../../shared/student-portal-contracts/school-bells-v1';
import { schoolDaysOffV1 } from '../../../../shared/student-portal-contracts/school-calendar-v1';

export class FrequencyClientErrorV2 extends Error {
  constructor(readonly state: string) {
    super('frequency-request-failed');
  }
}

const failureV2 = z
  .object({
    contractVersion: z.literal(2),
    state: z.enum([
      'unauthenticated',
      'forbidden',
      'invalid-request',
      'not-authorized',
      'unavailable',
      'revision-conflict',
      'lease-busy',
      'lease-fenced',
      'paused',
      'source-invalid',
      'identity-review',
    ]),
  })
  .strict();

/**
 * Private same-origin read of a JSON body of at most `maxBytes`, counted while it downloads: 401 and
 * 403 are their states, anything not JSON is 'unavailable'; the body is the caller's to check.
 * Provider bodies never become UI error messages. Frequência, Horário and Ocorrências share it.
 */
export async function portalJsonBodyV2(
  fetcher: typeof fetch,
  path: string,
  init: RequestInit,
  maxBytes = 2_000_000,
): Promise<{ response: Response; body: unknown }> {
  const response = await fetcher(path, {
    ...init,
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    signal: requestSignalV1(init.signal),
  });
  if (response.status === 401) throw new FrequencyClientErrorV2('unauthenticated');
  if (response.status === 403) throw new FrequencyClientErrorV2('forbidden');
  if (!response.headers.get('content-type')?.toLowerCase().startsWith('application/json'))
    throw new FrequencyClientErrorV2('unavailable');
  const reader = response.body?.getReader();
  if (!reader) throw new FrequencyClientErrorV2('unavailable');
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const item = await reader.read();
      if (item.done) break;
      size += item.value.byteLength;
      if (size > maxBytes) throw new FrequencyClientErrorV2('unavailable');
      chunks.push(item.value);
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let body: unknown;
  try {
    body = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw new FrequencyClientErrorV2('unavailable');
  }
  return { response, body };
}

/** The frequency's own read: a failure answer's state is the error. */
export async function frequencyJsonV2(
  fetcher: typeof fetch,
  path: string,
  init: RequestInit,
): Promise<unknown> {
  const { response, body } = await portalJsonBodyV2(fetcher, path, init);
  const failure = failureV2.safeParse(body);
  if (failure.success) throw new FrequencyClientErrorV2(failure.data.state);
  if (!response.ok) throw new FrequencyClientErrorV2('unavailable');
  return body;
}

const count = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).nullable().optional();
const timestamp = z.iso.datetime({ offset: true }).nullable();
const yearCounts = z
  .object({
    lessons: z.number().int().positive().max(100_000),
    absences: z.number().int().nonnegative().max(100_000),
  })
  .strict()
  .refine((value) => value.absences <= value.lessons);
// The page reads each month's marks, conflicts and lesson days only: the totals, the reading times
// and the marks' class labels are optional so the server can stop sending them (ENX-185).
const summary = z
  .object({
    contractVersion: z.literal(2),
    state: z.literal('ready'),
    month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/u),
    absences: count,
    justified: count,
    denominator: count,
    percentage: z.number().finite().min(0).max(100).nullable().optional(),
    coverage: z.enum(['reliable', 'incomplete', 'unavailable']).optional(),
    observedAt: timestamp.optional(),
    receivedAt: timestamp.optional(),
    marks: z
      .array(
        z
          .object({
            date: z.iso.date(),
            slot: z.number().int().min(1).max(6),
            shift: z.string().max(80),
            mark: z.enum(['X', 'J']),
            classLabels: z.array(z.string().min(1).max(300)).max(32).optional(),
          })
          .strict(),
      )
      .max(1000),
    conflicts: z.number().int().nonnegative(),
    // Smecel lesson days (attendance 0008): the calendar, the ring and the day's lessons.
    days: z
      .array(
        z
          .object({
            date: z.iso.date(),
            shift: z.string().max(80),
            slots: z.array(z.number().int().min(1).max(6)).min(1).max(6),
            complete: z.boolean(),
            // FP positions an older server sent (19 to 30/11/2026): accepted and ignored.
            pending: z.array(z.number().int().min(1).max(6)).min(1).max(6).optional(),
          })
          .strict(),
      )
      .max(62)
      .optional(),
    // The school's today, the year so far and the class's last reading (attendance 0012).
    today: z.iso.date().optional(),
    year: yearCounts.nullable().optional(),
    lastReadAt: timestamp.optional(),
  })
  .strict();

const wholeYear = z
  .object({
    contractVersion: z.literal(2),
    state: z.literal('ready'),
    academicYear: portalYearV1,
    today: z.iso.date(),
    // Not read by the page either (ENX-185): optional until the server stops sending it.
    year: yearCounts.nullable().optional(),
    lastReadAt: timestamp,
    months: z.array(summary).max(12),
    serverNow: z.iso.datetime({ offset: true }).optional(),
    schoolYear: z
      .object({
        schoolDays: z.number().int().nonnegative().max(366),
        remaining: z.number().int().nonnegative().max(366),
        firstDay: z.iso.date().nullable(),
        lastDay: z.iso.date().nullable(),
      })
      .strict()
      .nullable()
      .optional(),
    comment: z
      .object({
        kind: z.enum([
          'over-limit',
          'will-pass',
          'near-limit',
          'in-a-row',
          'rising',
          'weekday',
          'improving',
          'none-recently',
          'none-this-year',
        ]),
        tone: z.enum(['alert', 'good']),
        text: z.string().min(1).max(200),
      })
      .strict()
      .nullable()
      .optional(),
    // The days without school, each lesson's time and the week's subjects.
    daysOff: schoolDaysOffV1.optional(),
    bells: schoolBellsDaysV1.nullable().optional(),
    // From when those times hold (the ADM's last save, or the official sheets' day).
    bellsValidFrom: z.iso.date().nullable().optional(),
    grid: z
      .array(
        z
          .object({
            shift: z.enum(BELL_SHIFTS_V1),
            // The school day this grid was first read: the subject is named only from it on.
            validFrom: z.iso.date().nullable().optional(),
            lessons: z
              .array(
                z
                  .object({
                    weekday: z.number().int().min(1).max(5),
                    slot: z.number().int().min(1).max(6),
                    subject: z.string().min(1).max(120),
                  })
                  .strict(),
              )
              .max(30),
          })
          .strict(),
      )
      .max(8)
      .optional(),
  })
  .strict();

/** The server's answer, of the school year it says (its own type still names only 2026). */
export type StudentFrequencyYearV2 = Omit<FrequencyYearSummaryV2, 'academicYear'> & {
  academicYear: number;
};
export type StudentFrequencyClientV2 = {
  /** The whole school year so far in one answer (read with the sign-in): the one the server opens by
   * itself, or `year`. */
  readYear(signal: AbortSignal, year?: number): Promise<StudentFrequencyYearV2>;
};
export function createStudentFrequencyClientV2(
  fetcher: typeof fetch = (...args) => globalThis.fetch(...args),
): StudentFrequencyClientV2 {
  return {
    async readYear(signal, year) {
      const parsed = wholeYear.safeParse(
        await frequencyJsonV2(fetcher, '/api/student/frequency' + yearQueryV1(year), { signal }),
      );
      if (
        !parsed.success ||
        parsed.data.months.some(
          (month, index) =>
            month.month !== `${parsed.data.academicYear}-${String(index + 1).padStart(2, '0')}` ||
            month.marks.some((mark) => !mark.date.startsWith(month.month + '-')),
        )
      )
        throw new FrequencyClientErrorV2('unavailable');
      return parsed.data;
    },
  };
}
