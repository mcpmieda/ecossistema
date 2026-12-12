import {
  schoolClockV1,
  sendAlertEmailV1,
  type AlertEmailBindingV1,
} from '../../platform/alert-email-v1';
import type { PortalSchedulerWatchV1 } from '../observability/health-history-v1';

/** A stop of the minute run is reported after this long, and its return only after a stop this long. */
export const SCHEDULER_STOP_NOTICE_MINUTES_V1 = 30;

/**
 * At most one notice per stop of the minute run and one per return, with no stored state: the
 * Portal's safety net runs once every 5 minutes (on :x2/:x7), so exactly one run falls in each
 * 5-minute window after the last sample of that run (written on :x0/:x5).
 */
export function portalSchedulerNoticeV1(watch: PortalSchedulerWatchV1): 'stopped' | 'back' | null {
  const since = watch.minutesSinceLast;
  const between = watch.minutesBetweenLastTwo;
  if (since === null) return null;
  if (since >= SCHEDULER_STOP_NOTICE_MINUTES_V1 && since < SCHEDULER_STOP_NOTICE_MINUTES_V1 + 5)
    return 'stopped';
  if (since < 5 && between !== null && between >= SCHEDULER_STOP_NOTICE_MINUTES_V1) return 'back';
  return null;
}

/** E-mails the school when the minute run by notas-onedrive-sync stops, and when it comes back. */
export async function noticePortalSchedulerV1(
  binding: AlertEmailBindingV1 | undefined,
  watch: PortalSchedulerWatchV1,
  now: number,
): Promise<void> {
  const notice = portalSchedulerNoticeV1(watch);
  if (notice === null || watch.minutesSinceLast === null) return;
  const lastAt = now - watch.minutesSinceLast * 60_000;
  if (notice === 'stopped') {
    await sendAlertEmailV1(
      binding,
      'Aviso do sistema: o relógio principal parou',
      [
        `O relógio principal do sistema (Worker notas-onedrive-sync, no Cloudflare) não roda desde ${schoolClockV1(lastAt)}.`,
        '',
        'A reserva já faz o trabalho do Portal do Aluno, mas a leitura das planilhas de notas do OneDrive fica parada até ele voltar.',
        '',
        'Você recebe outro e-mail quando ele voltar.',
      ].join('\n'),
    );
    return;
  }
  const stoppedFor = Math.round(watch.minutesBetweenLastTwo ?? 0);
  await sendAlertEmailV1(
    binding,
    'Aviso do sistema: o relógio principal voltou',
    `O relógio principal do sistema voltou a rodar em ${schoolClockV1(lastAt)}, depois de cerca de ${stoppedFor} minutos parado.`,
  );
}
