// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type {
  CloudFolderOfV1,
  CloudPanelChangeV1,
  CloudPanelV1,
} from '../../../shared/teachers/cloud-v1';
import type { TeachersPanelV1 } from '../../../shared/teachers/panel-v1';
import { CloudSection } from '../../../src/features/teachers/cloud';
import { PanelContext } from '../../../src/features/teachers/panel-data';

const folder = (id: string, name: string): CloudFolderOfV1 => ({
  id,
  name,
  web: `https://onedrive.example/${id}`,
  children: 2,
  changedAt: '2027-01-01T12:00:00Z',
});
const teacher = (oid: string, name: string) => ({
  oid,
  name,
  email: '',
  access: true,
  lastSeen: null,
});
const panel = {
  year: 2027,
  teachers: [
    teacher('helena', 'Helena Duarte'),
    teacher('paulo', 'Paulo Nunes'),
    teacher('paula', 'Paula Reis'),
  ],
} as unknown as TeachersPanelV1;
let cloud: CloudPanelV1;
let refusal: object | null;
/** How far each part of the search of what is shared goes. */
let steps: CloudPanelV1['index'][] = [];
const sent: CloudPanelChangeV1[] = [];
/** The folders of the OneDrive, by the one they are in. */
const INSIDE: Record<string, CloudFolderOfV1[]> = {
  '': [folder('pedagogico', 'PEDAGÓGICO')],
  pedagogico: [folder('modelos', 'MODELOS')],
  modelos: [],
};

beforeEach(() => {
  sent.length = 0;
  refusal = null;
  const none = { folder: null, by: null, isShared: null, suggested: null, dropped: 0 };
  cloud = {
    settings: { on: false, sends: true, robot: true },
    root: folder('raiz', 'PASTA DOS PROFESSORES'),
    teachers: [
      { ...none, oid: 'helena', folder: folder('p-helena', 'HELENA'), isShared: false, dropped: 3 },
      { ...none, oid: 'paulo', suggested: { id: 'p-paulo', isOnly: true } },
      { ...none, oid: 'paula' },
    ],
    loose: [folder('p-paulo', 'PAULO'), folder('p-ana', 'ANA')],
    unread: 403,
    index: { read: 0, shared: 0, next: 0 },
    school: [],
    changes: [
      {
        id: '9',
        at: '2027-01-01T12:00:00Z',
        by: 'Secretaria Inventada',
        oid: 'helena',
        kind: 'rename',
        name: 'Prova.docx',
        before: 'Prva.docx',
        isRobot: true,
      },
    ],
  };
  vi.stubGlobal('fetch', async (address: string, options?: RequestInit) => {
    const inside = new URL(address, 'http://localhost').searchParams.get('pastas');
    if (inside !== null) return Response.json({ folders: INSIDE[inside] });
    if (options?.method === 'POST') {
      sent.push(JSON.parse(String(options.body)) as CloudPanelChangeV1);
      if (refusal) return Response.json(refusal, { status: 409 });
      if (sent.at(-1)!.operation === 'index') cloud = { ...cloud, index: steps.shift()! };
    }
    return Response.json(cloud);
  });
  render(
    <PanelContext value={{ panel, busy: false, change: async () => true, openRecord: vi.fn() }}>
      <CloudSection />
    </PanelContext>,
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const rowOf = async (name: string) => (await screen.findByText(name)).closest('tr')!;
const button = (name: string | RegExp) => screen.getByRole('button', { name });

it('has the folder of each teacher, whether the account opens it, and what was done by whom', async () => {
  const row = await rowOf('Helena Duarte');
  expect(row.textContent).toContain('Falta');
  expect(within(row).getByText('3')).toBeTruthy();
  // Of a folder that may be of somebody it is said too, and why Microsoft does not say it.
  expect((await rowOf('Paulo Nunes')).textContent).toContain('Não sei');
  expect((await rowOf('Paula Reis')).textContent).not.toContain('Não sei');
  const why = screen.getByText(/não disse com quem/u);
  expect([why.dataset.answer, why.textContent!.includes('403')]).toEqual(['403', false]);
  const changes = screen.getByRole('region', { name: 'O que mudou' });
  expect(changes.textContent).toContain('Secretaria Inventada, na pasta de Helena Duarte');
  expect(changes.textContent).toContain('mudou o nome de Prva.docx para Prova.docx');
  expect(within(changes).getByLabelText('Pelo robô')).toBeTruthy();
});

it('links a folder that was suggested with a press, and all of them with one', async () => {
  const user = userEvent.setup();
  await user.click(within(await rowOf('Paulo Nunes')).getByRole('button', { name: 'Confirmar' }));
  await waitFor(() =>
    expect(sent).toEqual([{ operation: 'link', oid: 'paulo', folder: 'p-paulo' }]),
  );
  await user.click(button('Confirmar a sugerida'));
  await waitFor(() =>
    expect(sent[1]).toEqual({
      operation: 'link-suggested',
      pairs: [{ oid: 'paulo', folder: 'p-paulo' }],
    }),
  );
});

it('asks before who has a folder gets another, or none', async () => {
  const user = userEvent.setup();
  await user.click(within(await rowOf('Helena Duarte')).getByRole('button', { name: /Pasta de/u }));
  await user.click(await screen.findByRole('option', { name: 'ANA' }));
  const asked = await screen.findByRole('alertdialog');
  expect(asked.textContent).toContain('passa a ver ANA no lugar de HELENA');
  expect(sent).toEqual([]);
  await user.click(within(asked).getByRole('button', { name: 'Trocar' }));
  await waitFor(() =>
    expect(sent).toEqual([{ operation: 'link', oid: 'helena', folder: 'p-ana' }]),
  );
});

it('makes a folder with the first name, and says why it could not', async () => {
  const user = userEvent.setup();
  await user.click(
    within(await rowOf('Paula Reis')).getByRole('button', { name: 'Criar pasta para Paula Reis' }),
  );
  expect(await screen.findByRole('textbox', { name: 'Nome da pasta' })).toHaveProperty(
    'value',
    'PAULA',
  );
  refusal = { state: 'refused', reason: 'taken' };
  await user.click(button('Criar'));
  expect(await screen.findByText('Já existe uma pasta com esse nome.')).toBeTruthy();
  expect(sent).toEqual([{ operation: 'create', oid: 'paula', name: 'PAULA' }]);
});

it('looks for what the OneDrive shares, part after part, until there is no more', async () => {
  const user = userEvent.setup();
  steps = [
    { read: 12000, shared: 0, next: 0 },
    { read: 20500, shared: 34, next: null },
  ];
  expect(await screen.findByText('Falta ler o OneDrive uma vez.')).toBeTruthy();
  await user.click(button('Ler agora'));
  expect(await screen.findByText('20.500 itens lidos, 34 compartilhados')).toBeTruthy();
  expect(sent).toEqual([{ operation: 'index' }, { operation: 'index' }]);
  steps = [{ read: 20510, shared: 35, next: null }];
  await user.click(await screen.findByRole('button', { name: 'Ler de novo' }));
  expect(await screen.findByText('20.510 itens lidos, 35 compartilhados')).toBeTruthy();
  expect(sent.at(-1)).toEqual({ operation: 'index', again: true });
});

it('shows a folder to everybody only after saying what that means', async () => {
  const user = userEvent.setup();
  await rowOf('Helena Duarte');
  await user.click(button('Mostrar uma pasta'));
  await user.click(await screen.findByRole('button', { name: 'PEDAGÓGICO' }));
  await user.click(await screen.findByRole('button', { name: 'MODELOS' }));
  await screen.findByText('Nenhuma pasta aqui dentro.');
  await user.click(button('Escolher esta'));
  const asked = await screen.findByRole('alertdialog');
  expect(asked.textContent).toContain('Todos os professores vão ver');
  await user.click(within(asked).getByRole('button', { name: 'Mostrar' }));
  await waitFor(() => expect(sent).toEqual([{ operation: 'give', id: 'modelos' }]));
});

it('is turned on and off, and not without the folder that has the others', async () => {
  const user = userEvent.setup();
  await rowOf('Helena Duarte');
  cloud = { ...cloud, root: null };
  await user.click(screen.getByRole('switch', { name: 'Nuvem ligada no portal' }));
  await waitFor(() => expect(sent).toEqual([{ operation: 'settings', on: true }]));
  await screen.findByText('Falta escolher');
  expect(screen.getByRole('switch', { name: 'Nuvem ligada no portal' })).toHaveProperty(
    'disabled',
    true,
  );
});
