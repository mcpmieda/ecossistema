import { createElement, StrictMode } from 'react';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, it, expect, vi } from 'vitest';
import type {
  AdminCommandV1,
  AdminQueryV1,
} from '../../../../shared/student-portal-contracts/admin-v1';
import { SYNTHETIC_ID_V1 } from '../../fixtures/contracts-fixtures-v1';
import { createPortalAdminClientV1 } from '../../../../src/features/student-portal-admin/shared/admin-client-v1';
import { StudentPublicationV1 } from '../../../../src/features/student-portal-admin/publication/student-publication-v1';
import { SETTINGS_CLASS_V1, SETTINGS_SCHOOL_V1, settingsFixtureV1 } from '../settings/fixtures-v1';
import {
  PUBLICATION_META_V1,
  publicationFixtureV1,
  publicationResponseV1,
  publicationSlotsV1,
} from './fixtures-v1';
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
function setup(options: { write?: (command: AdminCommandV1) => Promise<Response> } = {}) {
  const fixture = publicationFixtureV1(),
    writes: AdminCommandV1[] = [],
    bodies: string[] = [];
  const client = createPortalAdminClientV1({
    fetch: async (path, init) => {
      if (path.endsWith('/query')) return json(publicationResponseV1(fixture));
      const command: AdminCommandV1 = JSON.parse(String(init.body));
      writes.push(command);
      bodies.push(String(init.body));
      if (options.write) return options.write(command);
      if ('period' in command) {
        const item = fixture.items.find((item) => item.period === command.period)!;
        if (command.operation === 'unpublish') {
          item.publishedRevision = null;
          item.state = 'available';
        }
      }
      return json({
        ...PUBLICATION_META_V1,
        state: 'committed',
        operationId: SYNTHETIC_ID_V1,
        version: 10,
      });
    },
  });
  return {
    fixture,
    writes,
    bodies,
    props: {
      client,
      scope: SETTINGS_CLASS_V1,
      canWrite: true,
      scopeLabel: 'Turma sintética · 2026',
      ...publicationSlotsV1(fixture.settings),
    },
  };
}
const ready = () => screen.findByRole('heading', { name: '1º trimestre' });
const card = (name: string) => within(screen.getByRole('region', { name }));
/** The 3º trimestre published and equal to the Banco. */
function publishedThird(fixture: ReturnType<typeof publicationFixtureV1>) {
  Object.assign(
    fixture.items.find((item) => item.period === 'T3')!,
    {
      state: 'published',
      availableRevision: 'synthetic:2026:revision:2',
      publishedRevision: 'synthetic:2026:revision:2',
    },
  );
}
describe('publication interface', () => {
  it('renders the trimesters, never a recovery, each with its Mostrar step and nothing for no-data', async () => {
    const mock = setup();
    render(createElement(StudentPublicationV1, mock.props));
    await ready();
    for (const period of ['T1', 'T2', 'T3'])
      expect(screen.getByRole('heading', { name: `${period.slice(1)}º trimestre` })).toBeTruthy();
    // A recovery is not published: it goes with the Resultado anual (BN-DEC-088).
    for (const recovery of ['1', '2', '3'])
      expect(screen.queryByRole('heading', { name: `Recuperação ${recovery}` })).toBeNull();
    for (const period of ['T1', 'T2'])
      expect(card(`${period.slice(1)}º trimestre`).getByText(`Mostrar ${period}`)).toBeTruthy();
    expect(card('3º trimestre').getByText('Sem notas no Banco ainda')).toBeTruthy();
    expect(card('3º trimestre').queryByText('Mostrar T3')).toBeNull();
    expect(card('3º trimestre').queryByRole('button')).toBeNull();
    expect(mock.writes).toHaveLength(0);
  });
  it('shows what students see by the agenda the server applies', async () => {
    const mock = setup();
    const hidden = { enabled: false, schedule: [] };
    mock.fixture.settings.value.calendar.disclosure = {
      mode: 'agenda',
      periods: {
        T1: hidden,
        T2: { enabled: true, schedule: [] },
        T3: hidden,
        REC1: hidden,
        REC2: hidden,
        REC3: hidden,
      },
    };
    render(createElement(StudentPublicationV1, { ...mock.props, canWrite: false }));
    await ready();
    expect(card('2º trimestre').getByText('Os alunos veem agora')).toBeTruthy();
    expect(card('1º trimestre').getByText('Ainda não publicadas')).toBeTruthy();
  });
  it('hides manual refresh while auto-update is on and shows it only for a pending manual revision', async () => {
    render(createElement(StudentPublicationV1, { ...setup().props, autoUpdate: true }));
    await ready();
    expect(
      screen.getByRole('button', { name: 'Publicar as notas novas de 1º trimestre' }),
    ).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: 'Publicar as notas novas de 2º trimestre' }),
    ).toBeNull();
    expect(screen.queryByText('Publicar para todos')).toBeNull();
    cleanup();

    const manual = setup();
    publishedThird(manual.fixture);
    render(createElement(StudentPublicationV1, { ...manual.props, autoUpdate: false }));
    await ready();
    expect(
      screen.getByRole('button', { name: 'Publicar as notas novas de 2º trimestre' }),
    ).toBeTruthy();
    expect(card('3º trimestre').queryByText('Publicar as notas novas')).toBeNull();
  });

  it('reviews only the chosen period and does not equate command acceptance with materialization', async () => {
    const user = userEvent.setup(),
      mock = setup();
    render(createElement(StudentPublicationV1, mock.props));
    await ready();
    await user.click(
      screen.getByRole('button', { name: 'Publicar as notas novas de 1º trimestre' }),
    );
    expect(mock.writes).toHaveLength(0);
    expect(within(screen.getByRole('dialog')).queryByText(/synthetic:2026:revision/)).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Confirmar publicação' }));
    await screen.findByText('1º trimestre: solicitação aceita.');
    await screen.findByRole('button', { name: 'Parar acompanhamento' });
    expect(mock.writes).toHaveLength(1);
    expect(mock.writes[0]).toMatchObject({
      operation: 'publish',
      scope: SETTINGS_CLASS_V1,
      period: 'T1',
      expectedVersion: 9,
      targetDataVersion: 'synthetic:2026:revision:2',
    });
    await ready();
    expect(card('1º trimestre').getByText('Pronta para publicar')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Parar acompanhamento' }));
    await screen.findByText(
      'Acompanhamento parado. Isso não cancela a decisão aceita nem o processamento no servidor.',
    );
    expect(mock.writes).toHaveLength(1);
  });
  it('cancels a reviewed update without any command', async () => {
    const user = userEvent.setup(),
      mock = setup();
    render(createElement(StudentPublicationV1, mock.props));
    await ready();
    await user.click(
      screen.getByRole('button', { name: 'Publicar as notas novas de 2º trimestre' }),
    );
    await user.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(mock.writes).toHaveLength(0);
  });
  it('keeps a revision changed between query and confirmation, then requires explicit reload after conflict', async () => {
    const user = userEvent.setup(),
      mock = setup({ write: async () => json({ ...PUBLICATION_META_V1, state: 'conflict' }, 409) });
    render(createElement(StudentPublicationV1, mock.props));
    await ready();
    await user.click(
      screen.getByRole('button', { name: 'Publicar as notas novas de 2º trimestre' }),
    );
    mock.fixture.items.forEach((item) => {
      item.version = 11;
      if (item.availableRevision) item.availableRevision = 'synthetic:2026:revision:3';
    });
    await user.click(screen.getByRole('button', { name: 'Publicar as notas novas' }));
    await screen.findByText(
      'A fonte, o escopo ou a configuração mudou. Recarregue e revise uma nova decisão; a revisão não será substituída automaticamente.',
    );
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(mock.writes[0]).toMatchObject({
      operation: 'publish-update',
      period: 'T2',
      expectedVersion: 9,
      targetDataVersion: 'synthetic:2026:revision:2',
    });
    expect(screen.queryByRole('button', { name: 'Tentar novamente' })).toBeNull();
    await user.click(await screen.findByRole('button', { name: 'Recarregar' }));
    await ready();
    await user.click(
      screen.getByRole('button', { name: 'Publicar as notas novas de 2º trimestre' }),
    );
    await user.click(screen.getByRole('button', { name: 'Publicar as notas novas' }));
    await vi.waitFor(() => expect(mock.writes).toHaveLength(2));
    expect(mock.writes[1]).toMatchObject({
      expectedVersion: 11,
      targetDataVersion: 'synthetic:2026:revision:3',
    });
    expect(mock.writes[0]!.idempotencyKey).not.toBe(mock.writes[1]!.idempotencyKey);
  });
  it('confirms withdrawal separately and preserves unrelated periods in the presentation', async () => {
    const user = userEvent.setup(),
      mock = setup();
    publishedThird(mock.fixture);
    render(createElement(StudentPublicationV1, mock.props));
    await ready();
    await user.click(screen.getByRole('button', { name: 'Retirar publicação de 2º trimestre' }));
    expect(
      within(screen.getByRole('dialog')).getByText(
        /O histórico acadêmico e os demais períodos são preservados/u,
      ),
    ).toBeTruthy();
    expect(mock.writes).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Confirmar retirada' }));
    await screen.findByText('publicação retirada para este grupo.');
    expect(mock.writes[0]).toMatchObject({
      operation: 'unpublish',
      period: 'T2',
      expectedVersion: 9,
      confirmed: true,
    });
    expect(mock.writes[0]).not.toHaveProperty('targetDataVersion');
    await ready();
    expect(card('3º trimestre').getByText('Publicada')).toBeTruthy();
  });
  it('discards an open decision before painting a changed write capability', async () => {
    const user = userEvent.setup(),
      mock = setup();
    const view = render(createElement(StudentPublicationV1, mock.props));
    await ready();
    await user.click(
      screen.getByRole('button', { name: 'Publicar as notas novas de 1º trimestre' }),
    );
    view.rerender(createElement(StudentPublicationV1, { ...mock.props, canWrite: false }));
    expect(screen.queryByRole('dialog')).toBeNull();
    await ready();
    expect(
      screen.queryByRole('button', { name: /Publicar|Atualizar|Retirar publicação/u }),
    ).toBeNull();
    expect(mock.writes).toHaveLength(0);
  });
  it('clears the previous scope and ignores a late response after a scope switch', async () => {
    let finish!: (response: Response) => void;
    const fixture = publicationFixtureV1(),
      school = publicationFixtureV1(SETTINGS_SCHOOL_V1);
    publishedThird(school);
    const slots = publicationSlotsV1(fixture.settings);
    const client = createPortalAdminClientV1({
      fetch: async (_path, init) => {
        const input: AdminQueryV1 = JSON.parse(String(init.body));
        if (input.scope.kind === 'class')
          return new Promise<Response>((done) => {
            finish = done;
          });
        return json(publicationResponseV1(school));
      },
    });
    const view = render(
      createElement(StudentPublicationV1, {
        client,
        scope: SETTINGS_CLASS_V1,
        canWrite: true,
        ...slots,
      }),
    );
    expect(screen.queryByRole('heading', { name: '1º trimestre' })).toBeNull();
    view.rerender(
      createElement(StudentPublicationV1, {
        client,
        scope: SETTINGS_SCHOOL_V1,
        canWrite: true,
        ...slots,
      }),
    );
    await ready();
    await act(async () => finish(json(publicationResponseV1(fixture))));
    // Only the school has the 3º trimestre published.
    expect(card('3º trimestre').getByText('Publicada')).toBeTruthy();
  });
  it('retries the same uncertain decision outside the modal under StrictMode', async () => {
    const user = userEvent.setup();
    let attempts = 0;
    const mock = setup({
      write: async () => {
        if (++attempts <= 2) throw new TypeError('lost');
        return json({
          ...PUBLICATION_META_V1,
          state: 'committed',
          operationId: SYNTHETIC_ID_V1,
          version: 10,
        });
      },
    });
    render(createElement(StrictMode, null, createElement(StudentPublicationV1, mock.props)));
    await ready();
    await user.click(
      screen.getByRole('button', { name: 'Publicar as notas novas de 1º trimestre' }),
    );
    await user.click(screen.getByRole('button', { name: 'Confirmar publicação' }));
    await screen.findByRole('button', { name: 'Tentar novamente' });
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    await screen.findByText('1º trimestre: solicitação aceita.');
    expect(mock.bodies).toHaveLength(3);
    expect(new Set(mock.bodies).size).toBe(1);
  });
  it('enables the follow-up reload again after a rate-limited check keeps the old content', async () => {
    const user = userEvent.setup(),
      fixture = publicationFixtureV1();
    let limited = false;
    const client = createPortalAdminClientV1({
      fetch: async (path) => {
        if (!path.endsWith('/query')) {
          limited = true;
          return json({
            ...PUBLICATION_META_V1,
            state: 'committed',
            operationId: SYNTHETIC_ID_V1,
            version: 10,
          });
        }
        if (limited)
          return new Response(JSON.stringify({ ...PUBLICATION_META_V1, state: 'rate-limited' }), {
            status: 429,
            headers: {
              'Content-Type': 'application/json',
              'Cache-Control': 'no-store',
              'Retry-After': '1',
            },
          });
        return json(publicationResponseV1(fixture));
      },
    });
    render(
      createElement(StudentPublicationV1, {
        client,
        scope: SETTINGS_CLASS_V1,
        canWrite: true,
        ...publicationSlotsV1(fixture.settings),
      }),
    );
    await ready();
    await user.click(
      screen.getByRole('button', { name: 'Publicar as notas novas de 1º trimestre' }),
    );
    expect(within(screen.getByRole('dialog')).getByText('1º trimestre')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Confirmar publicação' }));
    const check = (await screen.findByRole('button', {
      name: 'Consultar estado atual',
    })) as HTMLButtonElement;
    expect(check.disabled).toBe(true);
    await vi.waitFor(() => expect(check.disabled).toBe(false), { timeout: 3000 });
  });
  it('never manufactures six no-data cards from an unavailable response', async () => {
    const client = createPortalAdminClientV1({
      fetch: async () => json({ ...PUBLICATION_META_V1, state: 'unavailable' }, 503),
    });
    render(
      createElement(StudentPublicationV1, {
        client,
        scope: SETTINGS_CLASS_V1,
        canWrite: true,
        ...publicationSlotsV1(settingsFixtureV1()),
      }),
    );
    await screen.findByText('Consulta indisponível. Tente novamente.');
    expect(screen.queryByRole('heading', { name: '1º trimestre' })).toBeNull();
    expect(screen.queryByText('Sem notas no Banco')).toBeNull();
  });
});
