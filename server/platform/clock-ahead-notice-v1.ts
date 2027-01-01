import { z } from 'zod';
import { signedClaimsV1 } from '../auth/signed-claims-v1';
import { sendAlertEmailV1, type AlertEmailBindingV1 } from './alert-email-v1';

export const CLOCK_AHEAD_NOTICE_PATH_V1 = '/bateria-falhou';
const ISSUER = 'https://token.actions.githubusercontent.com';
/** Only the monthly battery, as it is on the main branch, may ask for the notice. */
const claimsSchema = z.object({
  iss: z.literal(ISSUER),
  aud: z.literal('notas-onedrive-sync'),
  workflow_ref: z.literal('mcpmieda/ecossistema/.github/workflows/clock-ahead.yml@refs/heads/main'),
  exp: z.number(),
  run_id: z.string().regex(/^\d{1,20}$/u),
});
/** GitHub's tokens have some 2 KB. */
const TOKEN_MAX = 8_192;

/**
 * Tells the school that the tests with the clock ahead failed. GitHub signs for each run a token that
 * says which workflow is asking, so no secret is kept on either side and the request has no text.
 */
export async function handleClockAheadNoticeV1(
  request: Request,
  env: { readonly ALERT_EMAIL?: AlertEmailBindingV1 },
  now = Date.now(),
): Promise<Response> {
  const token = /^Bearer (\S+)$/u.exec(request.headers.get('Authorization') ?? '')?.[1];
  if (!token || token.length > TOKEN_MAX) return new Response(null, { status: 401 });
  let run: string;
  try {
    const claims = claimsSchema.parse(await signedClaimsV1(token, `${ISSUER}/.well-known/jwks`));
    if (claims.exp * 1000 <= now) throw new Error('expired');
    run = claims.run_id;
  } catch {
    return new Response(null, { status: 401 });
  }
  const sent = await sendAlertEmailV1(
    env.ALERT_EMAIL,
    'Aviso do sistema: o teste com a data adiantada falhou',
    [
      'Uma vez por mês o sistema é testado com a data adiantada, para achar antes o que só dá',
      'problema em certos dias. Desta vez, falhou.',
      '',
      'O site continua no ar, e há tempo para consertar.',
      '',
      'Mostre este e-mail a quem cuida do sistema. Os detalhes estão em:',
      `https://github.com/mcpmieda/ecossistema/actions/runs/${run}`,
    ].join('\n'),
  );
  return new Response(null, { status: sent ? 204 : 502 });
}
