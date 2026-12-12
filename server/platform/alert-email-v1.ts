import { SCHOOL_TIME_ZONE_V1 } from '../../shared/school-time-zone-v1';

/**
 * Notices to the school's own mailbox through the Cloudflare Email Service binding `ALERT_EMAIL`
 * (sending subdomain avisos.escolaieda.com). The binding exists only in production and is
 * restricted in the Wrangler configuration to this sender and this verified recipient.
 */
export interface AlertEmailBindingV1 {
  send(message: {
    to: string;
    from: { email: string; name: string };
    subject: string;
    text: string;
  }): Promise<unknown>;
}

export const ALERT_TO_V1 = 'secretaria@escolaieda.com';
export const ALERT_FROM_V1 = {
  email: 'sistema@avisos.escolaieda.com',
  name: 'Sistema Escola Iêda',
} as const;

const SCHOOL_CLOCK_V1 = new Intl.DateTimeFormat('pt-BR', {
  timeZone: SCHOOL_TIME_ZONE_V1,
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** The moment as the school reads it, e.g. "12/12, 17:05". */
export const schoolClockV1 = (at: number): string => SCHOOL_CLOCK_V1.format(new Date(at));

/**
 * Sends one notice. Without the binding nothing is sent; a failed send is logged without its
 * content. Either way the scheduled work goes on, and the caller learns the notice did not leave.
 */
export async function sendAlertEmailV1(
  binding: AlertEmailBindingV1 | undefined,
  subject: string,
  text: string,
): Promise<boolean> {
  if (!binding) return false;
  try {
    await binding.send({ to: ALERT_TO_V1, from: { ...ALERT_FROM_V1 }, subject, text });
    return true;
  } catch {
    console.error(JSON.stringify({ event: 'alert-email-failed' }));
    return false;
  }
}
