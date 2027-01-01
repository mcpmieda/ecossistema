// @vitest-environment jsdom
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import {
  changeCloudV1,
  uploadV1,
} from '../../server/gradebook/application/teachers/cloud/cloud-changes-v1';
import {
  readBinV1,
  readFolderV1,
  searchV1,
} from '../../server/gradebook/application/teachers/cloud/cloud-v1';
import type { CloudEntryV1 } from '../../server/gradebook/application/teachers/cloud/folders-v1';
import {
  memoryDriveV1,
  type MemoryDriveV1,
} from '../../server/gradebook/application/teachers/cloud/memory-drive-v1';
import { CloudRefusedV1 } from '../../server/gradebook/application/teachers/cloud/trail-v1';
import type {
  CloudAskV1,
  CloudClashV1,
  CloudOrderV1,
  CloudRequestV1,
} from '../../shared/teachers/cloud-v1';
import { openSchool } from '../../src/teachers/school';

// The robot is not drawn here: there is no 3D in the page of a test.
vi.mock('../../src/teachers/home/robot/scene', () => ({
  mountRobot: () => ({
    feel: vi.fn(),
    touch: vi.fn(),
    tick: vi.fn(),
    look: vi.fn(),
    live: vi.fn(),
    dispose: vi.fn(),
  }),
}));

let drive: MemoryDriveV1;
let folder: string;
let bin: string | null = null;
/** Where each thing in the bin came from. */
let dropped: { item: string; nome: string; de: string }[] = [];
/** The teacher's folder, over the server's own rules; only the database is not there. */
const entry = (): CloudEntryV1 => ({
  env: { SESSION_SECRET: 'segredo-inventado' } as never,
  drive,
  database: {
    query: async (sql: string) => (sql.includes('nuvem_lixeira') ? dropped : []),
    executeNative: async (sql: string, [first, id]: unknown[]) => {
      if (sql.includes('SET lixeira')) bin = id as string;
      if (sql.includes('INTO gradebook.nuvem_lixeira'))
        dropped = (
          JSON.parse(first as string) as { item: string; name: string; way: string }[]
        ).map(({ item, name, way }) => ({ item, nome: name, de: way }));
      return { rows: [], changes: 1 };
    },
  } as never,
  person: { oid: 'helena', name: 'Helena', admin: false },
  oid: 'helena',
  email: null,
  root: 'RAIZ00000000',
  folder,
  bin,
  sends: true,
  robot: true,
  mine: { ids: [folder], within: null, only: null, changes: 'all', opens: true },
});
/** What Claude was asked, and what it says for each. */
const asked: CloudAskV1[] = [];
const orders: CloudOrderV1[] = [];
/** What the OneDrive itself shares with the teacher. */
let lent: string[] = [];
/** The cloud is closed to the teacher. */
let closed: object | null = null;

async function cloud(url: URL, options?: RequestInit): Promise<unknown> {
  if (closed) return closed;
  const trail = {
    from: url.searchParams.get('em') ?? 'minha',
    ids: url.searchParams.get('trilha')?.split('/').filter(Boolean) ?? [],
  };
  const has = (name: string) => url.searchParams.has(name);
  if (options?.method !== 'POST') {
    if (has('lixeira')) return readBinV1(entry());
    if (has('enviados'))
      return {
        received: [],
        sent: [],
        onDrive: { items: (await drive.look(lent)).items, isCut: true },
        people: [{ oid: 'paulo', name: 'PAULO NUNES' }],
      };
    if (has('imagens')) return {};
    if (has('versoes')) return [];
    return readFolderV1(entry(), trail);
  }
  const body: unknown = JSON.parse(String(options.body));
  if (has('procura')) return searchV1(entry(), body as Parameters<typeof searchV1>[1]);
  if (has('robo')) {
    asked.push(body as CloudAskV1);
    return { state: 'read', order: orders.shift(), cost: 2000 };
  }
  return changeCloudV1(entry(), body as CloudRequestV1);
}
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  const url = new URL(String(address), 'http://localhost');
  if (url.pathname.endsWith('/teachers-cloud'))
    return cloud(url, options).then(
      (answer) => Response.json(answer),
      (cause: unknown) => {
        if (cause instanceof CloudRefusedV1)
          return Response.json({ state: 'refused', reason: cause.reason }, { status: 409 });
        throw cause;
      },
    );
  if (url.pathname.endsWith('/teachers-cloud-file')) return new Response('Linha um\nLinha dois');
  if (!url.pathname.includes('/teachers-portal')) return new Response(null, { status: 404 });
  return Response.json(url.search.includes('faltas') ? {} : invented());
});
/** What is sent goes by a request that tells how far it is. */
class Sending {
  upload = {} as { onprogress?: (event: { loaded: number }) => void };
  onload = () => undefined as void;
  onerror = () => undefined as void;
  responseText = '';
  private url = new URL('http://localhost');
  open(_: string, address: string) {
    this.url = new URL(address, 'http://localhost');
  }
  setRequestHeader() {}
  async send(body: File) {
    const { searchParams } = this.url;
    const file = {
      into: { from: 'minha', ids: searchParams.get('trilha')!.split('/').filter(Boolean) },
      name: searchParams.get('nome')!,
      clash: searchParams.get('repetido') as CloudClashV1,
    };
    const bytes = new Uint8Array(body.size).fill(1);
    const answer = await uploadV1(entry(), file, bytes, false).catch((cause: CloudRefusedV1) => ({
      state: 'refused',
      reason: cause.reason,
    }));
    this.upload.onprogress?.({ loaded: body.size });
    this.responseText = JSON.stringify(answer);
    this.onload();
  }
}

let Portal: ComponentType<{ now: number; onLeave: () => void }>;
beforeAll(async () => {
  window.matchMedia = (query: string) =>
    ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }) as unknown as MediaQueryList;
  window.scrollTo = () => undefined;
  Element.prototype.scrollIntoView = () => undefined;
  const Nothing = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  globalThis.ResizeObserver = Nothing as unknown as typeof ResizeObserver;
  globalThis.IntersectionObserver = Nothing as unknown as typeof IntersectionObserver;
  vi.stubGlobal('XMLHttpRequest', Sending);
  Portal = (await import('../../src/teachers/home/portal')).HomePortal;
  await import('../../src/teachers/cloud/cloud-page');
});
beforeEach(async () => {
  const school = invented();
  openSchool({ ...school, assistant: { ...school.assistant, on: true } });
  localStorage.clear();
  closed = null;
  lent = [];
  bin = null;
  dropped = [];
  asked.length = 0;
  orders.length = 0;
  drive = memoryDriveV1();
  // Each test has files of its own: the page keeps what it read of a folder, by its id.
  for (let index = 0; index < made; index += 1) drive.add(null, `antes ${index}`);
  made += 40;
  folder = drive.add(null, 'HELENA');
  const exams = drive.add(folder, 'Provas');
  drive.add(exams, 'Prova do 7A.docx', { bytes: new Uint8Array(9) });
  drive.add(folder, 'Recados.txt', { bytes: new Uint8Array(9) });
  drive.add(folder, 'Lista.docx', { bytes: new Uint8Array(9) });
  location.hash = '#nuvem';
  render(<Portal now={NOW} onLeave={() => undefined} />);
  if (!closed) await screen.findByText('Recados.txt');
});
let made = 0;
afterEach(cleanup);

const names = () =>
  [...document.querySelectorAll('.nv-things strong')].map((one) => one.textContent);
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
async function choose(item: string, option: string) {
  press(`Opções de ${item}`);
  fireEvent.click(await screen.findByRole('menuitem', { name: new RegExp(`^${option}`, 'u') }));
}
async function say(text: string) {
  const field = screen.getByRole('textbox', { name: /robô|pedido|peça/iu });
  fireEvent.change(field, { target: { value: text } });
  await act(async () => {
    fireEvent.submit(field.closest('form')!);
  });
}

it('opens on the folder of the teacher, goes into another and comes back by the address', async () => {
  expect(names()).toEqual(['Provas', 'Lista.docx', 'Recados.txt']);
  press(/^Provas/u);
  await screen.findByText('Prova do 7A.docx');
  expect(location.hash).toMatch(/^#nuvem\/\w+$/u);
  const way = screen.getByRole('navigation', { name: 'Pastas' });
  expect(
    within(way)
      .getAllByRole('button')
      .map((one) => one.textContent),
  ).toEqual(['Meus arquivos', 'Provas']);
  fireEvent.click(within(way).getByRole('button', { name: 'Meus arquivos' }));
  await screen.findByText('Recados.txt');
  // The trimesters are of the grades.
  expect(screen.queryByRole('radiogroup', { name: 'Trimestre' })).toBeNull();
});

it('gives another name, without the end that says what it is, and says why one does not do', async () => {
  await choose('Lista.docx', 'Mudar o nome');
  const field = await screen.findByRole('textbox', { name: 'Nome' });
  expect(field).toHaveProperty('value', 'Lista');
  const save = screen.getByRole('button', { name: 'Salvar' });
  fireEvent.change(field, { target: { value: 'Lista: 7A' } });
  expect(screen.getByText(/O nome não pode ter/u)).toBeTruthy();
  fireEvent.change(field, { target: { value: 'Recados' } });
  fireEvent.click(save);
  await screen.findByText('Recados.docx');
  await waitFor(() => expect(names()).toEqual(['Provas', 'Recados.docx', 'Recados.txt']));
});

it('deletes at once, and brings it back from where it was', async () => {
  await choose('Recados.txt', 'Excluir');
  await waitFor(() => expect(names()).not.toContain('Recados.txt'));
  const told = await screen.findByText(/Recados\.txt foi para a lixeira/u);
  fireEvent.click(within(told).getByRole('button', { name: 'Desfazer' }));
  await waitFor(() => expect(names()).toContain('Recados.txt'));
});

it('asks what to do with a file that has the name of another', async () => {
  const input = document.querySelector<HTMLInputElement>('.nv input[type=file]')!;
  const files = [new File(['a'], 'Recados.txt'), new File(['b'], 'Novo.txt')];
  Object.defineProperty(input, 'files', { value: files, configurable: true });
  fireEvent.change(input);
  await waitFor(() => expect(names()).toContain('Novo.txt'));
  await screen.findByText('Já existe um com esse nome.');
  press('Ficar com os dois');
  await waitFor(() => expect(names()).toContain('Recados 1.txt'));
  expect(screen.getByText('2 de 2 guardados')).toBeTruthy();
  // It goes on in the other pages, and is there when the teacher comes back.
  press('Semana');
  await waitFor(() => expect(screen.queryByText('2 de 2 guardados')).toBeNull());
  press('Nuvem');
  await screen.findByText('2 de 2 guardados');
  press('Fechar');
  expect(screen.queryByText('2 de 2 guardados')).toBeNull();
});

it('finds by the name in every folder, and says where each one is', async () => {
  fireEvent.change(screen.getByRole('searchbox', { name: 'Procurar nos arquivos' }), {
    target: { value: 'prova 7a' },
  });
  const found = await screen.findByText('Meus arquivos › Provas');
  expect(found.closest('button')!.textContent).toContain('Prova do 7A.docx');
});

it('moves with the keys, and never out of sight of why it could not', async () => {
  fireEvent.click(screen.getByRole('button', { name: 'Escolher Lista.docx' }));
  fireEvent.keyDown(window, { key: 'x', ctrlKey: true });
  press(/^Provas/u);
  await screen.findByText('Prova do 7A.docx');
  fireEvent.keyDown(window, { key: 'v', ctrlKey: true });
  await waitFor(() => expect(names()).toContain('Lista.docx'));
  drive.things.get(
    [...drive.things.values()].find(({ name }) => name === 'Lista.docx')!.id,
  )!.isLocked = true;
  await choose('Lista.docx', 'Excluir');
  expect(await screen.findByText(/Está aberto em algum programa/u)).toBeTruthy();
  await waitFor(() => expect(names()).toContain('Lista.docx'));
});

it('has what the OneDrive shares with the teacher, to see and to copy, and nothing to change', async () => {
  const books = drive.add(null, 'LIVROS DIDÁTICOS');
  drive.things.get(books)!.people = ['helena'];
  drive.add(books, 'Capítulo 1.pdf', { bytes: new Uint8Array(9) });
  lent = [books];
  fireEvent.click(screen.getByRole('radio', { name: 'Compartilhados' }));
  await screen.findByText('Compartilhados com você no OneDrive');
  expect(screen.getByText(/Há mais do que cabe aqui/u)).toBeTruthy();
  press(/^LIVROS DIDÁTICOS/u);
  await screen.findByText('Capítulo 1.pdf');
  expect(location.hash).toBe(`#nuvem/de:onedrive.${books}/${books}`);
  expect(screen.queryByRole('button', { name: 'Novo' })).toBeNull();
  press('Opções de Capítulo 1.pdf');
  const options = (await screen.findAllByRole('menuitem')).map((one) => one.textContent);
  expect(options).toEqual([
    'Abrir',
    'Abrir no OneDrive',
    'Baixar',
    'Copiar link',
    'Copiar para os meus',
    'Detalhes',
  ]);
});
it('the robot does what it was told only after the yes, by a touch or a word', async () => {
  await say('exclui os recados');
  expect(await screen.findByText('Mandar Recados.txt para a lixeira. Posso?')).toBeTruthy();
  expect(names()).toContain('Recados.txt');
  await say('não');
  await screen.findByText('Nada mudou.');
  expect(names()).toContain('Recados.txt');
  await say('cria uma pasta chamada leitura');
  await screen.findByText('Criar a pasta Leitura aqui. Posso?');
  await say('sim');
  await waitFor(() => expect(names()).toContain('Leitura'));
  // All of it was understood by the page.
  expect(asked).toEqual([]);
});

it('the robot reads a file to change it, shows what will be and writes only then', async () => {
  const at = names().indexOf('Recados.txt') + 1;
  orders.push(
    { do: 'read', n: [at] },
    {
      do: 'write',
      n: at,
      edits: [{ at: '2', text: 'Linha 2', after: false }],
      line: 'Troquei dois por 2.',
    },
  );
  await say('troca dois por 2 nos recados');
  await screen.findByText('Troquei dois por 2. Posso salvar?');
  expect(asked[1]!.read[0]!.lines).toEqual([
    ['1', 'Linha um'],
    ['2', 'Linha dois'],
  ]);
  const proposal = screen.getByRole('region', { name: 'O que vai mudar em Recados.txt' });
  expect(proposal.querySelector('del')!.textContent).toBe('Linha dois');
  expect(proposal.querySelector('ins')!.textContent).toBe('Linha 2');
  press('Não');
  await waitFor(() =>
    expect(screen.queryByRole('region', { name: /O que vai mudar/u })).toBeNull(),
  );
});

it('what is not of the files is answered as in any other page', async () => {
  await say('quantas turmas eu tenho?');
  await waitFor(() => expect(document.querySelector('.ta-answer')!.textContent).toMatch(/turma/u));
  expect(asked).toEqual([]);
});
