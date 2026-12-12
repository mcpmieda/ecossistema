// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ALERT_FROM_V1,
  ALERT_TO_V1,
  schoolClockV1,
  sendAlertEmailV1,
} from '../../server/platform/alert-email-v1';
import {
  noticePortalSchedulerV1,
  portalSchedulerNoticeV1,
} from '../../server/student-portal/composition/scheduler-notice-v1';

const binding = () => ({ send: vi.fn(async () => ({ messageId: 'synthetic' })) });
const watch = (minutesSinceLast: number | null, minutesBetweenLastTwo: number | null = 5) => ({
  late: minutesSinceLast === null || minutesSinceLast > 12,
  minutesSinceLast,
  minutesBetweenLastTwo,
});
afterEach(() => vi.restoreAllMocks());

describe('notice e-mail to the school', () => {
  it('always goes from the sending subdomain to the secretaria, with the given text only', async () => {
    const email = binding();
    expect(await sendAlertEmailV1(email, 'Assunto', 'Texto')).toBe(true);
    expect(email.send).toHaveBeenCalledWith({
      to: ALERT_TO_V1,
      from: { ...ALERT_FROM_V1 },
      subject: 'Assunto',
      text: 'Texto',
    });
    expect(ALERT_TO_V1).toBe('secretaria@escolaieda.com');
    expect(ALERT_FROM_V1.email.endsWith('@avisos.escolaieda.com')).toBe(true);
  });

  it('without the binding nothing is sent, and a failed send is logged without its content', async () => {
    expect(await sendAlertEmailV1(undefined, 'Assunto', 'Texto')).toBe(false);
    const email = { send: vi.fn(async () => Promise.reject(new Error('synthetic-private'))) };
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(await sendAlertEmailV1(email, 'Assunto', 'Texto')).toBe(false);
    expect(error).toHaveBeenCalledWith(JSON.stringify({ event: 'alert-email-failed' }));
    expect(JSON.stringify(error.mock.calls)).not.toContain('synthetic-private');
  });

  it('writes the time as the school reads it', () => {
    // 20:41 UTC is 17:41 in Bahia (UTC-3, no daylight saving).
    expect(schoolClockV1(Date.UTC(2026, 11, 12, 20, 41))).toBe('12/12, 17:41');
  });
});

describe('notice of the minute run by notas-onedrive-sync, without stored state', () => {
  it('reports a stop once: only the safety-net run that falls 30 to 35 minutes after the last sample', () => {
    // The safety net runs on :x2/:x7 and the minute run writes on :x0/:x5: one run per window.
    const runs = [2, 7, 12, 17, 22, 27, 32, 37, 42, 1442].map((minutes) =>
      portalSchedulerNoticeV1(watch(minutes + 0.3)),
    );
    expect(runs.filter((notice) => notice === 'stopped')).toHaveLength(1);
    expect(portalSchedulerNoticeV1(watch(32.3))).toBe('stopped');
  });

  it('reports the return once, only after a stop long enough to have been reported', () => {
    expect(portalSchedulerNoticeV1(watch(2.3, 40))).toBe('back');
    expect(portalSchedulerNoticeV1(watch(7.3, 5))).toBeNull();
    expect(portalSchedulerNoticeV1(watch(2.3, 20))).toBeNull();
    expect(portalSchedulerNoticeV1(watch(2.3, 5))).toBeNull();
  });

  it('says nothing when the minute run never wrote or the database could not be read', () => {
    expect(portalSchedulerNoticeV1(watch(null, null))).toBeNull();
  });

  it('e-mails the stop with the time it stopped, and the return with how long it lasted', async () => {
    const now = Date.UTC(2026, 11, 12, 21, 2);
    const email = binding();
    await noticePortalSchedulerV1(email, watch(32), now);
    await noticePortalSchedulerV1(email, watch(17), now);
    await noticePortalSchedulerV1(email, watch(2, 45), now);
    expect(email.send).toHaveBeenCalledTimes(2);
    const sent = email.send.mock.calls.map(
      (call) => (call as unknown as [{ subject: string; text: string }])[0],
    );
    const stop = sent[0]!;
    const back = sent[1]!;
    expect(stop.subject).toBe('Aviso do sistema: o relógio principal parou');
    expect(stop.text).toContain('desde 12/12, 17:30');
    expect(back.subject).toBe('Aviso do sistema: o relógio principal voltou');
    expect(back.text).toContain('cerca de 45 minutos');
  });
});
