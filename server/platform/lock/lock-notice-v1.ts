import { schoolClockV1 } from '../alert-email-v1';
import type { RuntimeEnv } from '../../env';

/** The Portal's Worker, which has the school's sender: the Centro cannot send an e-mail itself. */
type NoticeBindingV1 = { noticeSecretaria(subject: string, text: string): Promise<boolean> };

/**
 * An e-mail to the Secretaria about a change the lock watches: a virus on one computer cannot take it
 * back. One that did not leave is logged, never with its content, and the change stays.
 */
export async function tellSecretariaV1(
  env: RuntimeEnv,
  subject: string,
  text: string,
): Promise<void> {
  const body = [
    text,
    '',
    `${schoolClockV1(Date.now())} · Centro de Administração, em Configurações:`,
    `${env.OFFICIAL_ORIGIN}/#/configuracoes`,
  ].join('\n');
  try {
    const binding = env.PORTAL_SERVICE as NoticeBindingV1 | undefined;
    if (await binding?.noticeSecretaria(subject, body)) return;
    console.error(JSON.stringify({ event: 'lock_notice_not_sent' }));
  } catch (error) {
    console.error(
      JSON.stringify({
        event: 'lock_notice_failed',
        message: error instanceof Error ? error.name : 'unknown',
      }),
    );
  }
}
