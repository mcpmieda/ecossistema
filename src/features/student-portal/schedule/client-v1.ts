import { z } from 'zod';
import { FrequencyClientErrorV2, portalJsonBodyV2 } from '../frequency/client-v2';
import { yearQueryV1 } from '../shared/school-year-v1';
import { portalYearV1 } from '../../../../shared/student-portal-contracts/core-v1';
import { bellDayV1 } from '../../../../shared/student-portal-contracts/school-bells-v1';
import {
  schoolDaysOffV1,
  schoolYearSpanV1,
} from '../../../../shared/student-portal-contracts/school-calendar-v1';

/*
 * The weekly grid of the student's own class(es), from
 * GET /api/student/schedule (server/student-portal/composition/schedule-v1.ts). The subject exactly
 * as the Smecel names it, never a teacher; a free position is absent. Same-origin, private, no
 * cache; the student never asks for a class or a student (the session decides).
 */
const lesson = z
  .object({
    weekday: z.number().int().min(1).max(5),
    slot: z.number().int().min(1).max(6),
    subject: z.string().min(1).max(120),
  })
  .strict();
const answer = z
  .object({
    contractVersion: z.literal(1),
    state: z.literal('ready'),
    academicYear: portalYearV1,
    classes: z
      .array(
        z
          .object({
            label: z.string().min(1).max(300),
            observedAt: z.string().min(1).max(64),
            lessons: z.array(lesson).max(30),
            // The time of each lesson and of the break of this class's shift (ADM), or null.
            bells: z
              .object({ 1: bellDayV1, 2: bellDayV1, 3: bellDayV1, 4: bellDayV1, 5: bellDayV1 })
              .strict()
              .nullable(),
          })
          .strict(),
      )
      .max(8),
    // The database's clock: "Agora" and its countdown never use the phone's.
    now: z.iso.datetime({ offset: true }),
    daysOff: schoolDaysOffV1,
    // The school year's first and last school day (ADM calendar), or null without a calendar.
    schoolYear: schoolYearSpanV1.nullable(),
  })
  .strict();
const failure = z.looseObject({
  contractVersion: z.literal(1),
  state: z.enum(['unauthenticated', 'forbidden', 'invalid-request', 'unavailable']),
});
type StudentScheduleV1 = Omit<z.infer<typeof answer>, 'contractVersion' | 'state' | 'academicYear'>;
export type StudentScheduleClientV1 = {
  read(signal: AbortSignal, year: number): Promise<StudentScheduleV1>;
};

export function createStudentScheduleClientV1(
  fetcher: typeof fetch = (...args) => globalThis.fetch(...args),
): StudentScheduleClientV1 {
  return {
    async read(signal, year) {
      // A week of 30 lessons in a few classes is a few kilobytes; anything far larger is not ours.
      const { response, body } = await portalJsonBodyV2(
        fetcher,
        '/api/student/schedule' + yearQueryV1(year),
        { signal },
        200_000,
      );
      const failed = failure.safeParse(body);
      if (failed.success) throw new FrequencyClientErrorV2(failed.data.state);
      const parsed = answer.safeParse(body);
      if (!response.ok || !parsed.success || parsed.data.academicYear !== year)
        throw new FrequencyClientErrorV2('unavailable');
      const { classes, now, daysOff, schoolYear } = parsed.data;
      return { classes, now, daysOff, schoolYear };
    },
  };
}
