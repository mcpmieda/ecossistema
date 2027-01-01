// @vitest-environment node
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { handleClockAheadNoticeV1 } from '../server/platform/clock-ahead-notice-v1';
import { tokenIssuerV1 } from './support/signed-token-v1';

const NOW = Date.parse('2027-01-17T12:00:00Z');
const WORKFLOW = 'mcpmieda/ecossistema/.github/workflows/clock-ahead.yml';
const CLAIMS = {
  iss: 'https://token.actions.githubusercontent.com',
  aud: 'notas-onedrive-sync',
  workflow_ref: `${WORKFLOW}@refs/heads/main`,
  run_id: '53142789429',
  exp: NOW / 1000 + 300,
};
let github: Awaited<ReturnType<typeof tokenIssuerV1>>;
const keys = vi.fn(async (_url: string) => github.keys());
const send = vi.fn(async (_message: { to: string; subject: string; text: string }) => undefined);

beforeAll(async () => {
  github = await tokenIssuerV1();
});
beforeEach(() => vi.stubGlobal('fetch', keys));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
const ask = async (authorization: string | null, env: object = { ALERT_EMAIL: { send } }) =>
  (
    await handleClockAheadNoticeV1(
      new Request('https://notas-onedrive-sync.example.test/bateria-falhou', {
        method: 'POST',
        ...(authorization && { headers: { Authorization: authorization } }),
      }),
      env,
      NOW,
    )
  ).status;

it('tells the school, with the address of the run, when the battery of the main branch failed', async () => {
  expect(await ask(`Bearer ${await github.sign(CLAIMS)}`)).toBe(204);
  expect(keys.mock.calls[0]![0]).toBe(`${CLAIMS.iss}/.well-known/jwks`);
  expect(send).toHaveBeenCalledOnce();
  const { to, text } = send.mock.calls[0]![0];
  expect(to).toBe('secretaria@escolaieda.com');
  expect(text).toContain('https://github.com/mcpmieda/ecossistema/actions/runs/53142789429');
});

it.each([
  ['another branch', { workflow_ref: `${WORKFLOW}@refs/heads/outra` }],
  ['a pull request', { workflow_ref: `${WORKFLOW}@refs/pull/1/merge` }],
  ['another workflow', { workflow_ref: CLAIMS.workflow_ref.replace('clock-ahead', 'other') }],
  ['another repository', { workflow_ref: CLAIMS.workflow_ref.replace('mcpmieda', 'someone') }],
  ['a token for another service', { aud: 'https://github.com/mcpmieda' }],
  ['another issuer', { iss: 'https://issuer.example.test' }],
  ['a token past its time', { exp: NOW / 1000 }],
  ['a run that is not a number', { run_id: '1/../../evil' }],
])('sends nothing for %s', async (_case, changed) => {
  expect(await ask(`Bearer ${await github.sign({ ...CLAIMS, ...changed })}`)).toBe(401);
  expect(send).not.toHaveBeenCalled();
});

it('sends nothing for a token somebody else signed', async () => {
  const someone = await tokenIssuerV1();
  expect(await ask(`Bearer ${await someone.sign(CLAIMS)}`)).toBe(401);
  expect(send).not.toHaveBeenCalled();
});

it('refuses without asking GitHub when there is no token, or it is too long', async () => {
  for (const authorization of [null, 'Bearer ', 'Basic abc', `Bearer ${'a'.repeat(9_000)}`])
    expect(await ask(authorization)).toBe(401);
  expect(keys).not.toHaveBeenCalled();
});

it('says the e-mail did not leave, so the workflow tries again and fails', async () => {
  const authorization = `Bearer ${await github.sign(CLAIMS)}`;
  expect(await ask(authorization, {})).toBe(502);
  send.mockRejectedValueOnce(new Error('synthetic'));
  vi.spyOn(console, 'error').mockImplementationOnce(() => undefined);
  expect(await ask(authorization)).toBe(502);
});
