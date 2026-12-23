import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { RecordBirthV1 } from '../../../../src/features/student-portal-admin/accounts/record-birth-v1';
import { createPortalAdminClientV1 } from '../../../../src/features/student-portal-admin/shared/admin-client-v1';
import { ACCOUNT_META_V1, accountIdV1, accountJsonV1 } from './fixtures-v1';

afterEach(cleanup);
const scope = { kind: 'account', academicYear: 2027, accountId: accountIdV1(1) } as const;
const read = (answer: () => Promise<Response>) => {
  const fetcher = vi.fn(async (_path: unknown, _init: RequestInit) => answer());
  render(<RecordBirthV1 client={createPortalAdminClientV1({ fetch: fetcher })} scope={scope} />);
  return fetcher;
};

it('mostra o ano de nascimento lido do cadastro do aluno, no ano escolhido', async () => {
  const fetcher = read(async () =>
    accountJsonV1({ ...ACCOUNT_META_V1, state: 'birth-year', year: '2015' }),
  );
  await screen.findByText('Nascimento: 2015');
  expect(JSON.parse(String(fetcher.mock.calls[0]?.[1].body))).toMatchObject({
    operation: 'birth-year',
    scope,
  });
});

it('sem o cadastro do Smecel espera o Relatório; com falha de rede diz indisponível', async () => {
  read(async () => accountJsonV1({ ...ACCOUNT_META_V1, state: 'birth-year', year: null }));
  expect(await screen.findByText('Nascimento: aguardando Relatório')).toBeTruthy();
  cleanup();
  read(() => Promise.reject(new TypeError('offline')));
  expect(await screen.findByText('Nascimento: indisponível')).toBeTruthy();
});
