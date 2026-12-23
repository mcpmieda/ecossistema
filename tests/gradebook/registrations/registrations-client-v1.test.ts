// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest';
import type {
  RegistrationsRequestV1,
  RegistrationsResponseV1,
} from '../../../shared/gradebook-contracts/registrations/registrations-v1';
import { requestRegistrationsV1 } from '../../../src/features/gradebook/registrations/registrations-client-v1';

const request: RegistrationsRequestV1 = {
  contractVersion: 1,
  operation: 'reorganize-preview',
  year: 2027,
  classId: null,
};
/** The whole school out of order: every student changes number. */
const preview: RegistrationsResponseV1 = {
  contractVersion: 1,
  state: 'ready',
  operation: 'reorganize-preview',
  year: 2027,
  classId: null,
  digest: 'a'.repeat(64),
  classes: Array.from({ length: 24 }, (_, index) => ({
    id: index + 1,
    name: `TURMA SINTETICA ${index}`,
    changes: Array.from({ length: 45 }, (_line, line) => ({
      name: `ALUNO SINTETICO DE NOME COMPRIDO NUMERO ${index}-${line}`,
      from: line + 1,
      to: 45 - line,
    })),
  })),
};
const answer = (value: RegistrationsResponseV1, status = 200) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json(value, { status })),
  );
afterEach(() => vi.unstubAllGlobals());

it('reads the change of every class of the school at once', async () => {
  answer(preview);
  expect(await requestRegistrationsV1(request)).toEqual(preview);
});

it('takes only the answer to what was asked', async () => {
  answer({ ...preview, classId: 7 });
  expect(await requestRegistrationsV1(request)).toEqual({
    contractVersion: 1,
    state: 'unavailable',
  });
  answer({ contractVersion: 1, state: 'conflict' }, 409);
  expect(await requestRegistrationsV1(request)).toEqual({ contractVersion: 1, state: 'conflict' });
});
