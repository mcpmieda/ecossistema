// @vitest-environment jsdom
import { claudeSays } from './invented-claude';
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import {
  changeCloudV1,
  uploadV1,
  writeOverV1,
} from '../../server/gradebook/application/teachers/cloud/cloud-changes-v1';
import {
  readBinV1,
  readFolderV1,
  openVersionV1,
  readVersionsV1,
  readWholeV1,
  searchV1,
} from '../../server/gradebook/application/teachers/cloud/cloud-v1';
import { cloudItemV1 } from '../../server/gradebook/application/teachers/cloud/drive-v1';
import type { CloudEntryV1 } from '../../server/gradebook/application/teachers/cloud/folders-v1';
import {
  memoryDriveV1,
  type MemoryDriveV1,
} from '../../server/gradebook/application/teachers/cloud/memory-drive-v1';
import { CloudRefusedV1 } from '../../server/gradebook/application/teachers/cloud/trail-v1';
import type {
  AssistantActionV1,
  AssistantAnswerV1,
  AssistantRequestV1,
  AssistantStepV1,
} from '../../shared/teachers/assistant-v1';
import type {
  CloudReadV1,
  CloudClashV1,
  CloudRequestV1,
  FilesOrderV1,
} from '../../shared/teachers/cloud-v1';
import { openSchool, understoodBy } from '../../src/teachers/school';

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
let dropped: Record<string, string>[] = [];
/** The folder the school shows to every teacher, and who put each thing in it by the portal. */
let everybodys: string | null = null;
const put = new Map<string, string>();
const SENT = '33333333-3333-4333-8333-333333333333';
/** The teacher's folder, over the server's own rules; only the database is not there. */
const entry = (): CloudEntryV1 => ({
  env: { SESSION_SECRET: 'segredo-inventado' } as never,
  drive,
  database: {
    query: async (sql: string, [first]: unknown[]) => {
      if (sql.includes('nuvem_lixeira')) return dropped;
      if (sql.includes('FROM gradebook.nuvem_envio')) return [{ item: everybodys, de: null }];
      if (!sql.includes('nuvem_de_todos')) return [];
      return (JSON.parse(first as string) as string[]).flatMap((item) => {
        const oid = put.get(item);
        return oid ? [{ item, oid, nome: oid.toUpperCase() }] : [];
      });
    },
    executeNative: async (sql: string, [first, id]: unknown[]) => {
      if (sql.includes('SET lixeira')) bin = id as string;
      if (sql.includes('INTO gradebook.nuvem_lixeira'))
        dropped = (JSON.parse(first as string) as Record<string, string>[]).map(
          ({ item, name, base, way, place }) => ({
            item: item!,
            nome: name!,
            inicio: base!,
            de: way!,
            onde: place!,
            quem: 'Helena',
            at: new Date().toISOString(),
          }),
        );
      if (sql.includes('INTO gradebook.nuvem_de_todos'))
        for (const item of JSON.parse(first as string) as string[]) put.set(item, 'helena');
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
  mine: { ids: [folder], within: null, only: null, changes: 'all', opens: true, hides: null },
});
/** What Claude was told, with each request and after each step of it, and what it says for each: what to do with the files,
 * and with `see` only to go on, another thing or its last words. */
const asked: (Partial<AssistantRequestV1> & Partial<AssistantStepV1>)[] = [];
const orders: (FilesOrderV1[] | { see: FilesOrderV1[] } | AssistantActionV1)[] = [];
function claudeNext(): AssistantAnswerV1 {
  const said = orders.shift();
  if (!said) return { state: 'away' };
  if ('do' in said) return claudeSays(said, { ends: said.do !== 'undo' });
  const steps = 'see' in said ? said.see : said;
  const ends = !('see' in said) && steps.every((step) => step.do !== 'read');
  return claudeSays({ do: 'files', steps }, { ends, cost: 2000 });
}
/** All that Claude was told of the files there are to choose from. */
const listed = (at: number) => asked[at]!.seen!.join('\n');
/** What Claude looked through for what is wrong in it, and what it found. */
const reviewed: CloudReadV1[] = [];
let wrong: string[] = [];
/** What is written in every file. */
let content = 'Linha um\nLinha dois';
/** What the OneDrive itself shares with the teacher. */
let lent: string[] = [];
/** The cloud is closed to the teacher. */
let closed: object | null = null;
/** Nothing that is sent gets there. */
let isAway = false;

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
        received: everybodys
          ? [{ id: SENT, item: everybodys, name: 'DE TODOS', isFolder: true, by: null, to: null }]
          : [],
        sent: [],
        onDrive: {
          items: (await drive.look(lent)).items.map((one) =>
            cloudItemV1(one!, { canChange: false }),
          ),
          isCut: true,
        },
        people: [{ oid: 'paulo', name: 'PAULO NUNES' }],
      };
    if (has('imagens')) return {};
    if (has('inteira')) return readWholeV1(entry(), trail);
    if (has('versoes')) return readVersionsV1(entry(), trail);
    return readFolderV1(entry(), trail);
  }
  const body: unknown = JSON.parse(String(options.body));
  if (has('procura')) return searchV1(entry(), body as Parameters<typeof searchV1>[1]);
  if (has('revisa')) {
    reviewed.push(body as CloudReadV1);
    return { state: 'read', mistakes: wrong, cost: 9000 };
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
  if (url.pathname.endsWith('/teachers-cloud-file')) {
    const ids = url.searchParams.get('trilha')!.split('/');
    const version = url.searchParams.get('versao');
    const trail = { from: url.searchParams.get('em')!, ids };
    // Only what was written by a test is not what every file has.
    const bytes =
      version === null
        ? drive.things.get(ids.at(-1)!)!.bytes!
        : new Uint8Array(await (await openVersionV1(entry(), trail, version)).arrayBuffer());
    return new Response(bytes.some(Boolean) ? bytes : content);
  }
  if (!url.pathname.includes('/teachers-portal')) return new Response(null, { status: 404 });
  // The robot is one: of the files too, it is the same Claude.
  if (/pedido|passo/u.test(url.search)) {
    asked.push(JSON.parse(String(options!.body)) as AssistantRequestV1);
    return Response.json(claudeNext());
  }
  return Response.json(url.search.includes('faltas') ? {} : invented());
});
const textOf = (body: Blob) =>
  new Promise<string>((done) => {
    const reader = new FileReader();
    reader.onload = () => done(reader.result as string);
    reader.readAsText(body);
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
    if (isAway) return this.onerror();
    const { searchParams } = this.url;
    const version = searchParams.get('versao');
    if (version !== null) {
      const at = {
        from: searchParams.get('em')!,
        ids: searchParams.get('trilha')!.split('/').filter(Boolean),
      };
      const text = new TextEncoder().encode(await textOf(body));
      const isRobot = searchParams.has('robo');
      return this.answers(writeOverV1(entry(), { at, version }, text, isRobot), body.size);
    }
    const file = {
      into: {
        from: searchParams.get('em')!,
        ids: searchParams.get('trilha')!.split('/').filter(Boolean),
      },
      name: searchParams.get('nome')!,
      clash: searchParams.get('repetido') as CloudClashV1,
    };
    const bytes = new Uint8Array(body.size).fill(1);
    return this.answers(uploadV1(entry(), file, bytes, false), body.size);
  }
  private async answers(sent: Promise<object>, loaded: number) {
    const answer = await sent.catch((cause: CloudRefusedV1) => ({
      state: 'refused',
      reason: cause.reason,
    }));
    this.upload.onprogress?.({ loaded });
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
  isAway = false;
  lent = [];
  everybodys = null;
  put.clear();
  bin = null;
  dropped = [];
  asked.length = 0;
  orders.length = 0;
  reviewed.length = 0;
  wrong = [];
  content = 'Linha um\nLinha dois';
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
/** What is open over the page would be there again in the next one. */
async function shut() {
  const viewer = document.querySelector<HTMLElement>('.nv-viewer');
  if (!viewer) return;
  const name = /^(?:Concluir|Cancelar|Fechar)$/u;
  fireEvent.click(within(viewer).getByRole('button', { name }));
  await act(async () => undefined);
  const sure = screen.queryByRole('button', { name: 'Sair sem salvar' });
  if (sure) fireEvent.click(sure);
  await waitFor(() => expect(document.querySelector('.nv-viewer')).toBeNull());
}
afterEach(() => shut().finally(cleanup));

const names = () =>
  [...document.querySelectorAll('.nv-things strong')].map((one) => one.textContent);
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
async function choose(item: string, option: string) {
  press(`Opções de ${item}`);
  fireEvent.click(await screen.findByRole('menuitem', { name: new RegExp(`^${option}`, 'u') }));
}
const FIELD = { name: 'Peça ao portal' };
async function say(text: string) {
  // Over a file, the field only comes with a touch on the robot.
  if (!screen.queryByRole('textbox', FIELD)) press(/^Robô/u);
  const field = screen.getByRole('textbox', FIELD);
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
it('takes what the teacher sends to a folder of everybody, and changes only that', async () => {
  cleanup();
  everybodys = drive.add(null, 'DE TODOS');
  put.set(drive.add(everybodys, 'Gincana.docx', { bytes: new Uint8Array(9) }), 'paulo');
  location.hash = '#nuvem/compartilhados';
  render(<Portal now={NOW} onLeave={() => undefined} />);
  fireEvent.click(await screen.findByRole('button', { name: /^DE TODOS/u }));
  await screen.findByText(/Você muda só o que enviou/u);
  const input = document.querySelector<HTMLInputElement>('.nv input[type=file]')!;
  Object.defineProperty(input, 'files', {
    value: [new File(['a'], 'Jogos.txt')],
    configurable: true,
  });
  fireEvent.change(input);
  await waitFor(() => expect(names()).toEqual(['Gincana.docx', 'Jogos.txt']));
  const lines = () => [...document.querySelectorAll('.nv-by')].map((one) => one.textContent);
  await waitFor(() => expect(lines()).toEqual(['Paulo', 'Você']));
  const offered = async (name: string) => {
    press(`Opções de ${name}`);
    const options = (await screen.findAllByRole('menuitem')).map((one) => one.textContent);
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('menuitem')).toBeNull());
    return options;
  };
  expect(await offered('Gincana.docx')).toEqual([
    'Abrir',
    'Baixar',
    'Copiar para os meus',
    'Detalhes',
  ]);
  expect(await offered('Jogos.txt')).toContain('ExcluirDel');
  await say('exclui a gincana');
  await screen.findByText(/É de outra pessoa/u);
  await say('exclui os jogos');
  await screen.findByText('Jogos.txt: na lixeira.');
  await waitFor(() => expect(names()).toEqual(['Gincana.docx']));
});

it('the robot puts a copy in the folder of everybody, tells what was deleted and brings it back', async () => {
  cleanup();
  everybodys = drive.add(null, 'DE TODOS');
  render(<Portal now={NOW} onLeave={() => undefined} />);
  await screen.findByText('Recados.txt');
  fireEvent.click(screen.getByRole('button', { name: 'Escolher Lista.docx' }));
  await say('manda esse arquivo pra todo mundo');
  await screen.findByText('Lista.docx: cópia em DE TODOS.');
  await waitFor(() =>
    expect([...drive.things.values()].filter(({ name }) => name === 'Lista.docx')).toHaveLength(2),
  );
  await say('exclui os recados');
  await waitFor(() => expect(names()).not.toContain('Recados.txt'));
  await say('o que eu apaguei hoje?');
  await screen.findByText('Hoje: Recados.txt.');
  await say('traz os recados de volta');
  await waitFor(() => expect(names()).toContain('Recados.txt'));
  await say('abre a nuvem dos professores');
  await screen.findByText(/Você muda só o que enviou/u);
  // All of it was understood by the page.
  expect(asked).toEqual([]);
});

it('downloads a whole folder, and says how much is too much', async () => {
  const saved: string[] = [];
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    saved.push(`${this.download} ${new URL(this.href).searchParams.get('como')}`);
  });
  await choose('Provas', 'Baixar a pasta');
  await screen.findByText('Baixando Provas.zip: 1 arquivo, 9 B.');
  const exams = [...drive.things.values()].reverse().find(({ name }) => name === 'Provas')!.id;
  drive.add(drive.add(exams, '1º trimestre'), 'Prova do 6A.docx', { bytes: new Uint8Array(4) });
  for (let index = 0; index < 500; index += 1)
    drive.add(exams, `${index}.txt`, { bytes: new Uint8Array(1) });
  await choose('Provas', 'Baixar a pasta');
  const parts = within(
    (await screen.findByText('Provas tem mais de 500 arquivos')).closest('[role="dialog"]')!,
  );
  parts.getByText('De uma vez, vêm até 1 GB. Baixe por partes:');
  await parts.findByRole('button', { name: 'Baixar os arquivos soltos' });
  expect(saved).toEqual(['Provas.zip zip']);
  // Each folder in it comes by itself.
  fireEvent.click(parts.getByRole('button', { name: 'Baixar 1º trimestre' }));
  await waitFor(() => expect(saved).toEqual(['Provas.zip zip', '1º trimestre.zip zip']));
});

it('opens the folder by itself when it comes, for who was waiting for it', async () => {
  cleanup();
  closed = { state: 'closed', reason: 'no-folder' };
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  try {
    render(<Portal now={NOW} onLeave={() => undefined} />);
    await screen.findByText('Sua pasta ainda não chegou.');
    fireEvent.click(screen.getByRole('radio', { name: 'Compartilhados' }));
    await screen.findByRole('button', { name: 'Tentar de novo' });
    fireEvent.click(screen.getByRole('radio', { name: 'Meus arquivos' }));
    await screen.findByText(/aparece aqui sozinha/u);
    closed = null;
    await act(async () => vi.advanceTimersByTime(20_000));
    await waitFor(() => expect(names()).toContain('Recados.txt'));
  } finally {
    vi.useRealTimers();
  }
});

it('does at once what has a way back, and goes back on each thing, from the last one', async () => {
  await say('cria uma pasta chamada leitura');
  await screen.findByText('Criei a pasta Leitura.');
  await waitFor(() => expect(names()).toContain('Leitura'));
  await say('guarda os recados na pasta provas');
  await screen.findByText('Recados.txt: agora em Provas.');
  await waitFor(() => expect(names()).not.toContain('Recados.txt'));
  await say('desfaz');
  await screen.findByText('Desfiz: Recados.txt voltou para Meus arquivos.');
  await waitFor(() => expect(names()).toContain('Recados.txt'));
  // The one before it is next.
  await say('desfaz');
  await waitFor(() => expect(names()).not.toContain('Leitura'));
  expect(asked).toEqual([]);
  // What the hand does is in the same list.
  await choose('Recados.txt', 'Excluir');
  await screen.findByText('Recados.txt foi para a lixeira.');
  await say('desfaz');
  await screen.findByText('Desfiz: Recados.txt voltou da lixeira.');
  await waitFor(() => expect(names()).toContain('Recados.txt'));
  orders.push([{ do: 'name', n: names().indexOf('Recados.txt') + 1, name: 'Avisos' }]);
  await say('aquele das anotações passa a ser avisos');
  await screen.findByText('Recados.txt agora é Avisos.txt.');
});

it('the robot goes back on what it did, and says when it could not', async () => {
  await say('cria uma pasta chamada leitura');
  await waitFor(() => expect(names()).toContain('Leitura'));
  const made = [...drive.things.values()].reverse().find(({ name }) => name === 'Leitura')!;
  made.isLocked = true;
  fireEvent.click(await screen.findByRole('button', { name: 'Desfazer' }));
  await screen.findByText(/Não desfiz\. Está aberto em algum programa/u);
  expect(names()).toContain('Leitura');
  await say('exclui os recados');
  await waitFor(() => expect(names()).not.toContain('Recados.txt'));
  fireEvent.click(await screen.findByRole('button', { name: 'Desfazer' }));
  await waitFor(() => expect(names()).toContain('Recados.txt'));
});

it('the robot reads a file to change it, and opens it with what will be', async () => {
  const at = names().indexOf('Recados.txt') + 1;
  const write = (n: number): FilesOrderV1 => ({
    do: 'write',
    n,
    edits: [{ at: '2', text: 'Linha 2', after: false }],
    line: 'Troquei dois por 2.',
  });
  orders.push([{ do: 'read', n: [at] }], [write(at)]);
  await say('troca dois por 2 nos recados');
  await screen.findByText('Troquei dois por 2.');
  expect(asked[1]!.came![0]!.files![0]!.lines).toEqual([
    ['1', 'Linha um'],
    ['2', 'Linha dois'],
  ]);
  const viewer = within(screen.getByRole('dialog', { name: 'Recados.txt' }));
  viewer.getByRole('button', { name: 'Linha 2' });
  press('Desfazer');
  await viewer.findByRole('button', { name: 'Linha dois' });
  await shut();

  // Of two at once, each is saved as it is changed, and all of it goes back together.
  drive.add(folder, 'Avisos.txt', { bytes: new Uint8Array(9) });
  cleanup();
  render(<Portal now={NOW} onLeave={() => undefined} />);
  await screen.findByText('Avisos.txt');
  const both = ['Avisos.txt', 'Recados.txt'].map((name) => names().indexOf(name) + 1);
  orders.push([{ do: 'read', n: both }], both.map(write));
  await say('troca dois por 2 nos dois');
  await screen.findByText('Avisos.txt: troquei dois por 2. Recados.txt: troquei dois por 2.');
  for (const name of ['Avisos.txt', 'Recados.txt']) expect(written(name)).toBe('Linha um\nLinha 2');
  await say('desfaz');
  await screen.findByText('Desfiz: Recados.txt voltou ao que era; e Avisos.txt voltou ao que era.');
  for (const name of ['Avisos.txt', 'Recados.txt'])
    expect(written(name)).toBe('Linha um\nLinha dois');
});

const thingOf = (name: string) =>
  [...drive.things.values()].reverse().find((one) => one.name === name)!;
const written = (name: string) => new TextDecoder().decode(thingOf(name).bytes!);
/** Opens it to be changed, and touches one of its lines. */
async function edits(name: string, line: string) {
  press(new RegExp(`^${name}`, 'u'));
  fireEvent.click(await screen.findByRole('button', { name: /Editar/u }));
  fireEvent.click(await screen.findByRole('button', { name: line }));
  return screen.findByRole('textbox', { name: 'Texto escolhido' });
}

it('changes a file on the page, and saves it only over what was read', async () => {
  const field = await edits('Recados.txt', 'Linha dois');
  fireEvent.change(field, { target: { value: 'Linha 2' } });
  press('Linha abaixo');
  fireEvent.change(screen.getByRole('textbox', { name: 'Linha nova' }), {
    target: { value: 'Linha três' },
  });
  press('Salvar (1)');
  await screen.findByText('Recados.txt: salvo.');
  expect(written('Recados.txt')).toBe('Linha um\nLinha 2\nLinha três');
  // Somebody else saves it, and then the teacher does.
  // The pages of before stay for a moment, and take no touch.
  await waitFor(() => expect(screen.queryByText('Atualizando a página')).toBeNull());
  fireEvent.click(screen.getByRole('button', { name: 'Linha um' }));
  fireEvent.change(screen.getByRole('textbox', { name: 'Texto escolhido' }), {
    target: { value: 'Linha 1' },
  });
  thingOf('Recados.txt').version += 1;
  press('Salvar (1)');
  await screen.findByText(/Outra pessoa salvou este arquivo enquanto isso/u);
  expect(written('Recados.txt')).toBe('Linha um\nLinha 2\nLinha três');
  press('Salvar uma cópia');
  await screen.findByText(/salvo ao lado do outro/u);
  await waitFor(() =>
    expect(names().filter((name) => name?.startsWith('Recados'))).toHaveLength(2),
  );
});

it('goes on with what the robot changes while the new pages did not come', async () => {
  await say('abre os recados');
  await screen.findByRole('dialog', { name: 'Recados.txt' });
  for (const [asks, told] of [
    ['troca um por 1', 'Troquei “um” por “1”.'],
    ['troca dois por 2', 'Troquei “dois” por “2”.'],
  ] as const) {
    await say(asks);
    await screen.findByText(told);
    await say('salva');
    await screen.findByText('Recados.txt: salvo.');
  }
  expect(written('Recados.txt')).toBe('Linha 1\nLinha 2');
});

it('follows what is open when it goes to another folder, and finds the copy it made to take it back', async () => {
  const field = await edits('Recados.txt', 'Linha um');
  fireEvent.change(field, { target: { value: 'Linha 1' } });
  await say('guarda na pasta provas');
  await screen.findByText('Recados.txt: agora em Provas.');
  press('Salvar (1)');
  await waitFor(() => expect(written('Recados.txt')).toBe('Linha 1\nLinha dois'));
  // The folder that was made before it is not taken for it.
  await say('cria uma pasta chamada leitura');
  await screen.findByText('Criei a pasta Leitura.');
  const [n, into] = ['Lista.docx', 'Provas'].map((name) => names().indexOf(name) + 1);
  orders.push([{ do: 'copy', n: [n!], into: into!, up: false, folder: '' }]);
  await say('faz uma cópia da lista lá nas provas');
  await screen.findByText('Lista.docx: cópia em Provas.');
  const copies = () =>
    [...drive.things.values()].filter(
      ({ name, parent }) => name === 'Lista.docx' && parent === thingOf('Provas').id,
    );
  await waitFor(() => expect(copies()).toHaveLength(1));
  await say('desfaz');
  await screen.findByText('Desfiz: a cópia em Provas foi para a lixeira.', {}, { timeout: 5000 });
  expect(copies()).toEqual([]);
  expect(names()).toContain('Leitura');
});

it('does not lose what was not saved without asking, and keeps it from one page to another', async () => {
  const field = await edits('Recados.txt', 'Linha um');
  fireEvent.change(field, { target: { value: 'Linha 1' } });
  press('Concluir');
  await screen.findByText('Sair sem salvar?');
  press('Cancelar');
  await act(async () => {
    location.hash = '#notas';
  });
  await waitFor(() => expect(document.querySelector('.nv-viewer')).toBeNull());
  await act(async () => {
    location.hash = '#nuvem';
  });
  await screen.findByRole('button', { name: 'Salvar (1)' });
  press('Concluir');
  await screen.findByText('Sair sem salvar?');
  press('Sair sem salvar');
  await waitFor(() => expect(document.querySelector('.nv-viewer')).toBeNull());
  expect(thingOf('Recados.txt').bytes).toEqual(new Uint8Array(9));
});

it('the robot changes the one that is open, saves it by itself, and goes back on one change after the other', async () => {
  await say('abre os recados');
  const viewer = within(await screen.findByRole('dialog', { name: 'Recados.txt' }));
  await say('troca dois por três');
  await screen.findByText('Troquei “dois” por “três”.');
  await viewer.findByRole('button', { name: 'Linha três' });
  // Not saved yet, it goes back on the page alone.
  await say('desfaz');
  await screen.findByText('Desfiz: o texto voltou ao que era.');
  await viewer.findByRole('button', { name: 'Linha dois' });
  await say('põe no fim: levar o projetor');
  await viewer.findByRole('button', { name: /levar o projetor|Linha dois/iu });
  await say('troca um por 1');
  await viewer.findByRole('button', { name: 'Linha 1' });
  // Nobody is asked: it is saved as the teacher leaves it.
  press('Concluir');
  await waitFor(() => expect(written('Recados.txt')).toBe('Linha 1\nLinha dois\nLevar o projetor'));
  expect(screen.queryByText('Sair sem salvar?')).toBeNull();
  // Closed and saved in one go, each change still goes back by itself.
  await say('desfaz');
  await waitFor(() =>
    expect(written('Recados.txt')).toBe('Linha um\nLinha dois\nLevar o projetor'),
  );
  await say('desfaz');
  await waitFor(() => expect(written('Recados.txt')).not.toContain('projetor'));
  await say('desfaz');
  await screen.findByText('Não há nada para desfazer.');
  expect(asked).toEqual([]);
});

it('does not go back over what somebody else saved meanwhile', async () => {
  await say('abre os recados');
  await screen.findByRole('dialog', { name: 'Recados.txt' });
  await say('troca dois por três');
  await say('salva');
  await screen.findByText('Recados.txt: salvo.');
  thingOf('Recados.txt').version += 1;
  await say('desfaz');
  await screen.findByText(/Não desfiz\. O arquivo mudou enquanto isso/u);
  expect(written('Recados.txt')).toBe('Linha um\nLinha três');
});

it('tells Claude what is open, and what was done before is for it to put right', async () => {
  await say('abre os recados');
  await screen.findByRole('dialog', { name: 'Recados.txt' });
  const write = (at: string, line: string): FilesOrderV1[] => [
    { do: 'write', n: 3, edits: [{ at, text: 'Com ponto.', after: false }], line },
  ];
  orders.push([{ do: 'read', n: [3] }], write('1', 'Pus o ponto na primeira.'));
  await say('põe um ponto naquela linha');
  await screen.findByText('Pus o ponto na primeira.');
  expect(listed(0)).toContain('Aberto por cima da página: 3. Recados.txt');
  expect(asked[1]!.came![0]!.files![0]!.lines).toHaveLength(2);
  orders.push({ do: 'undo' }, [{ do: 'read', n: [3] }], write('2', 'Pus o ponto na segunda.'));
  await say('não, na outra linha');
  await screen.findByText('Pus o ponto na segunda.');
  // It hears all the conversation, whatever it was of.
  expect(asked[2]!.before!.at(-1)!.said).toBe('Pus o ponto na primeira.');
  expect(asked[4]!.came![0]!.files![0]!.lines[0]).toEqual(['1', 'Linha um']);
});

it('does what was asked along with a reading once what was read is changed, or nothing more is', async () => {
  const [exams, notes] = ['Provas', 'Recados.txt'].map((name) => names().indexOf(name) + 1);
  const away = { do: 'move', n: [notes!], into: exams!, up: false, folder: '' } as const;
  orders.push(
    [
      { do: 'read', n: [notes!] },
      { ...away, n: [notes!] },
    ],
    [
      {
        do: 'write',
        n: notes!,
        edits: [{ at: '2', text: 'Linha 2', after: false }],
        line: 'Troquei dois por 2.',
      },
    ],
  );
  await say('troca dois por 2 nos recados e guarda lá nas provas');
  await screen.findByText('Troquei dois por 2. Recados.txt: agora em Provas.');
  expect(asked[1]!.came![0]!.told).toContain('a página faz no fim');
  expect(thingOf('Recados.txt').parent).toBe(thingOf('Provas').id);
});

it('does what was asked along with a reading after the last words, when nothing had to be changed', async () => {
  const notes = names().indexOf('Recados.txt') + 1;
  orders.push(
    [
      { do: 'read', n: [notes] },
      { do: 'drop', n: [notes] },
    ],
    { do: 'say', line: 'Só havia duas linhas.' },
  );
  await say('vê o que tem nos recados e joga fora');
  await screen.findByText('Só havia duas linhas. Recados.txt: na lixeira.');
  await waitFor(() => expect(names()).not.toContain('Recados.txt'));
  await say('desfaz');
  await waitFor(() => expect(names()).toContain('Recados.txt'));
  // What could not be read is left as it is.
  const list = names().indexOf('Lista.docx') + 1;
  orders.push(
    [
      { do: 'read', n: [list] },
      { do: 'drop', n: [list] },
    ],
    { do: 'say', line: 'Não consegui ler a lista.' },
  );
  await say('vê o que tem na lista e joga fora');
  await screen.findByText('Não consegui ler a lista.');
  expect(asked.at(-1)!.came![0]!.isDone).toBe(false);
  expect(names()).toContain('Lista.docx');
});

it('is only itself over a file, and does at once what the page knows', async () => {
  await say('abre os recados');
  const viewer = within(await screen.findByRole('dialog', { name: 'Recados.txt' }));
  viewer.getByRole('button', { name: 'Editar aqui' });
  // The sheet has the whole page: no field until the robot is touched, and none after it is sent.
  expect(screen.queryByRole('textbox', FIELD)).toBeNull();
  press(/^Robô/u);
  expect(document.activeElement).toBe(screen.getByRole('textbox', FIELD));
  fireEvent.keyDown(screen.getByRole('textbox', FIELD), { key: 'Escape' });
  expect(screen.queryByRole('textbox', FIELD)).toBeNull();
  await say('troca a palavra dois por três');
  expect(screen.queryByRole('textbox', FIELD)).toBeNull();
  await screen.findByText('Troquei “dois” por “três”.');
  await viewer.findByRole('button', { name: 'Linha três' });
  expect(asked).toEqual([]);
  await say('deixa como estava');
  await viewer.findByRole('button', { name: 'Linha dois' });
  await shut();
  expect(screen.getByRole('textbox', FIELD)).toBeTruthy();
});

it('tells what is wrong in the test with what is asked of it, each thing once', async () => {
  content = 'Valor: 10,0\n1. (5,0) Quanto é 7 x 8?\n2. (4,0) Cite dois rios.';
  wrong = ['Na questão 1, falta a alternativa certa.'];
  await say('abre os recados');
  const viewer = within(await screen.findByRole('dialog', { name: 'Recados.txt' }));
  // Nothing was asked of it yet.
  expect(reviewed).toEqual([]);
  await say('aumenta o valor da 2 para 4,5');
  await screen.findByText('A questão 2 agora vale 4,5.');
  await screen.findByText('As questões somam 9,5, e a prova diz 10.');
  await viewer.findByRole('button', { name: '2. (4,5) Cite dois rios.' });
  await waitFor(() => expect(reviewed).toHaveLength(1));
  // One at a time, and what is right by now is not told.
  expect(screen.queryByText(/falta a alternativa/u)).toBeNull();
  await say('aumenta o valor da 2 para 5');
  await screen.findByText('Na questão 1, falta a alternativa certa.');
  expect(screen.queryByText(/somam/u)).toBeNull();
  // What goes with the question goes to Claude, with what was told.
  orders.push([
    {
      do: 'write',
      n: names().indexOf('Recados.txt') + 1,
      edits: [{ at: '2', text: '1. (5,0) Quanto é 7 x 7?', after: false }],
      line: 'Mudei a conta da questão 1.',
    },
  ]);
  press('Corrigir');
  await screen.findByText('Mudei a conta da questão 1.');
  expect(asked[0]!.text).toBe('Corrige isto: Na questão 1, falta a alternativa certa.');
  expect(screen.queryByText(/falta a alternativa|somam/u)).toBeNull();
  expect(reviewed).toHaveLength(1);
  // Asked for, all of it is told.
  await say('tem algum erro na prova?');
  await screen.findByText('Na questão 1, falta a alternativa certa.');
  wrong = [];
  await say('revisa de novo a prova');
  await screen.findByText('Não achei erro grave.');
  await say('a soma está certa?');
  await screen.findByText('As questões somam 10. É o que a prova diz.');
  expect(asked).toHaveLength(1);
});

it('does several things of one request, and looks again when the page changes', async () => {
  const exams = names().indexOf('Provas') + 1;
  orders.push(
    {
      see: [
        { do: 'folder', name: 'Março' },
        { do: 'open', n: exams },
      ],
    },
    [
      { do: 'name', n: 1, name: 'Prova nova' },
      { do: 'drop', n: [1] },
    ],
  );
  await say('faz uma pasta março, entra nas provas, troca o nome da que tem lá e joga fora');
  await screen.findByText(
    'Prova do 7A.docx agora é Prova nova.docx. Prova do 7A.docx: na lixeira.',
  );
  expect(listed(1)).toMatch(
    /^Arquivos, na pasta aberta \(Meus arquivos › Provas\):\n1\. Prova do 7A\.docx, /mu,
  );
  expect(asked[1]!.came![0]!.told).toBe('Criei a pasta Março.\nAbri Provas.');
  await waitFor(() => expect(names()).toEqual([]));
  // All of the request goes back.
  await say('desfaz');
  await waitFor(() => expect(names()).toEqual(['Prova do 7A.docx']));
  expect([...drive.things.values()].find(({ name }) => name === 'Março')).toBeUndefined();
});

it('says how much there is, and takes "essa" and "a do sexto" for what was just told', async () => {
  await say('qual o tamanho da pasta provas?');
  await screen.findByText('Provas: 9 B, em 1 arquivo.');
  await say('abre essa pasta pra mim');
  await waitFor(() => expect(names()).toEqual(['Prova do 7A.docx']));
  const exams = thingOf('Provas').id;
  for (const name of [
    'Atividade de Arte 6º ANO.docx',
    'Atividade de Arte 7º ANO.docx',
    'III TRIMESTRE.docx',
  ])
    drive.add(exams, name, { bytes: new Uint8Array(9) });
  await say('cria uma pasta chamada leitura');
  await waitFor(() => expect(names()).toHaveLength(5));
  // Which of the two, it is Claude who asks.
  const choices = ['Abrir Atividade de Arte 6º ANO.docx', 'Abrir Atividade de Arte 7º ANO.docx'];
  orders.push({ do: 'ask', line: 'Qual deles?', choices });
  await say('atividade');
  await screen.findByText('Qual deles?');
  await say('a do sexto ano');
  await screen.findByRole('dialog', { name: 'Atividade de Arte 6º ANO.docx' });
  await shut();
  // With the files on the page, it is not of the grades.
  await say('deixa eu ver o terceiro trimestre');
  await screen.findByRole('dialog', { name: 'III TRIMESTRE.docx' });
  expect(asked).toHaveLength(1);
});

it('with only Claude to understand what is asked, does nothing of the files by itself', async () => {
  understoodBy('claude');
  orders.push({ do: 'say', line: 'Está na lista.' });
  await say('abre os recados');
  await screen.findByText('Está na lista.');
  expect(asked.map(({ text }) => text)).toEqual(['abre os recados']);
  expect(document.querySelector('.nv-viewer')).toBeNull();
  // Without an answer, it is done as before, and that is said.
  await say('exclui a lista');
  await screen.findByText(/^A IA não respondeu agora\. Fiz só o que a página entende sozinha\./u);
  await waitFor(() => expect(names()).not.toContain('Lista.docx'));
  await say('desfaz');
  await waitFor(() => expect(names()).toContain('Lista.docx'));
  expect(asked).toHaveLength(2);
});

it('finds and reads from any other page with nobody taken out of it, and comes to the files to open one', async () => {
  await act(async () => {
    location.hash = '#notas';
  });
  await waitFor(() => expect(document.querySelector('.nv')).toBeNull());
  drive.add(thingOf('Provas').id, 'Simulado do 7A.txt', { bytes: new Uint8Array(9) });
  orders.push({ see: [{ do: 'find', text: 'simulado 7A' }] }, [{ do: 'read', n: [1] }], {
    do: 'say',
    line: 'Está na pasta Provas, com duas linhas.',
  });
  await say('cadê aquele simulado do 7A? tinha o que nele?');
  await screen.findByText('Está na pasta Provas, com duas linhas.');
  expect(location.hash).toBe('#notas');
  expect(listed(0)).not.toContain('Arquivos');
  expect(listed(1)).toMatch(/Arquivos achados na Nuvem.+\n1\. Simulado do 7A\.txt, .+, em Provas/u);
  expect(asked[2]!.came![0]!.files![0]!.name).toBe('Simulado do 7A.txt');
  // What was found is still at hand for the next request.
  orders.push([{ do: 'open', n: 1 }]);
  await say('abre o arquivo pra mim');
  await screen.findByRole('dialog', { name: 'Simulado do 7A.txt' });
  expect(location.hash).toBe('#nuvem');
});

it('what is not of the files is answered as in any other page', async () => {
  await say('quantas turmas eu tenho?');
  await waitFor(() => expect(document.querySelector('.ta-answer')!.textContent).toMatch(/turma/u));
  expect(asked).toEqual([]);
});

/** Somebody else saves it, out of the portal. */
function theirs(name: string, text: string): void {
  const thing = thingOf(name);
  const { version, changedAt: at, changedBy: by, bytes } = thing;
  thing.before.unshift({ id: `${version}.0`, at, by, bytes: bytes! });
  Object.assign(thing, {
    bytes: new TextEncoder().encode(text),
    version: version + 1,
    tag: thing.tag + 1,
    changedBy: 'Paulo',
  });
}
/** The robot changes a file that is not open, and leaves it saved. */
async function robotSaves(asks: string, now: string): Promise<void> {
  await say('abre os recados');
  await screen.findByRole('dialog', { name: 'Recados.txt' });
  await say(asks);
  await screen.findByText(/^Troquei/u);
  await say('salva');
  await waitFor(() => expect(written('Recados.txt')).toBe(now));
  await shut();
}

it('goes back on what came before only when nobody else saved it in between', async () => {
  await robotSaves('troca um por 1', 'Linha 1\nLinha dois');
  theirs('Recados.txt', 'Linha 1\nLinha dois\nAviso do Paulo');
  await robotSaves('troca dois por 2', 'Linha 1\nLinha 2\nAviso do Paulo');
  await say('desfaz');
  await waitFor(() => expect(written('Recados.txt')).toBe('Linha 1\nLinha dois\nAviso do Paulo'));
  await say('desfaz');
  await screen.findByText(/Não desfiz\. O arquivo mudou enquanto isso/u);
  expect(written('Recados.txt')).toBe('Linha 1\nLinha dois\nAviso do Paulo');
});

it('does not take for its own what somebody else saved just after it', async () => {
  const versions = vi.spyOn(drive, 'versions');
  versions.mockImplementationOnce(async (id) => {
    theirs('Recados.txt', 'Linha 1\nLinha dois\nAviso do Paulo');
    return drive.versions(id);
  });
  await robotSaves('troca um por 1', 'Linha 1\nLinha dois\nAviso do Paulo');
  await say('desfaz');
  await screen.findByText(/Não desfiz\. O arquivo mudou enquanto isso/u);
  expect(written('Recados.txt')).toContain('Aviso do Paulo');
});

it('takes back only the copy it made, and not what somebody else put there meanwhile', async () => {
  const exams = thingOf('Provas').id;
  const [n, into] = ['Lista.docx', 'Provas'].map((name) => names().indexOf(name) + 1);
  orders.push([{ do: 'copy', n: [n!], into: into!, up: false, folder: '' }]);
  await say('faz uma cópia da lista lá nas provas');
  await screen.findByText('Lista.docx: cópia em Provas.');
  const other = drive.add(exams, 'Lista de presença.docx', { bytes: new Uint8Array(9) });
  await say('desfaz');
  await screen.findByText('Desfiz: a cópia em Provas foi para a lixeira.', {}, { timeout: 5000 });
  expect(drive.things.get(other)!.parent).toBe(exams);
  expect(
    [...drive.things.values()].some(
      ({ name, parent }) => name === 'Lista.docx' && parent === exams,
    ),
  ).toBe(false);
});

it('of several things, says which one stayed, and goes back on the others', async () => {
  thingOf('Lista.docx').isLocked = true;
  for (const name of ['Lista.docx', 'Recados.txt'])
    fireEvent.click(screen.getByRole('button', { name: `Escolher ${name}` }));
  fireEvent.keyDown(window, { key: 'Delete' });
  await screen.findByText(/^Lista\.docx: Está aberto em algum programa/u);
  const told = await screen.findByText(/^Recados\.txt foi para a lixeira/u);
  expect(names()).toEqual(['Provas', 'Lista.docx']);
  fireEvent.click(within(told).getByRole('button', { name: 'Desfazer' }));
  await waitFor(() => expect(names()).toContain('Recados.txt'));
});

it('goes on going back from where it stopped', async () => {
  for (const name of ['Lista.docx', 'Recados.txt'])
    fireEvent.click(screen.getByRole('button', { name: `Escolher ${name}` }));
  fireEvent.keyDown(window, { key: 'x', ctrlKey: true });
  press(/^Provas/u);
  await screen.findByText('Prova do 7A.docx');
  fireEvent.keyDown(window, { key: 'v', ctrlKey: true });
  await waitFor(() => expect(names()).toContain('Recados.txt'));
  const list = thingOf('Lista.docx');
  list.isLocked = true;
  await say('desfaz');
  await screen.findByText(/Não desfiz\. Está aberto em algum programa/u);
  expect(thingOf('Recados.txt').parent).toBe(folder);
  list.isLocked = false;
  await say('desfaz');
  await screen.findByText(/^Desfiz: 2 itens voltaram para o lugar de antes/u);
  expect(list.parent).toBe(folder);
});

it('tries again by itself to save what the robot changed, when the internet fell', async () => {
  await say('abre os recados');
  await screen.findByRole('dialog', { name: 'Recados.txt' });
  await say('troca um por 1');
  await screen.findByText('Troquei “um” por “1”.');
  isAway = true;
  press('Concluir');
  await waitFor(() => expect(document.querySelector('.nv-viewer')).toBeNull());
  await act(async () => void (await new Promise((done) => setTimeout(done, 300))));
  expect(written('Recados.txt')).not.toContain('Linha 1');
  isAway = false;
  await act(async () => void dispatchEvent(new Event('online')));
  await waitFor(() => expect(written('Recados.txt')).toBe('Linha 1\nLinha dois'));
});

it('does not save by itself while the teacher is writing', async () => {
  await say('abre os recados');
  const viewer = within(await screen.findByRole('dialog', { name: 'Recados.txt' }));
  await say('troca um por 1');
  await screen.findByText('Troquei “um” por “1”.');
  fireEvent.click(await viewer.findByRole('button', { name: 'Linha dois' }));
  for (const text of ['Linha doi', 'Linha do', 'Linha d', 'Linha 2']) {
    const field = screen.getByRole('textbox', { name: 'Texto escolhido' });
    fireEvent.change(field, { target: { value: text } });
    await act(async () => void (await new Promise((done) => setTimeout(done, 1800))));
  }
  expect(screen.getByRole('textbox', { name: 'Texto escolhido' })).toHaveProperty(
    'value',
    'Linha 2',
  );
}, 30_000);

// The page is read again in this one, as by a browser that was closed: it is the last.
it('has again what was not saved, with the page closed meanwhile, or says it when it does not fit', async () => {
  await robotSaves('troca dois por 2', 'Linha um\nLinha 2');
  const field = await edits('Recados.txt', 'Linha um');
  fireEvent.change(field, { target: { value: 'Linha 1' } });
  // The browser closed it: the page is another one, and only the device knows.
  const reopen = async () => {
    cleanup();
    vi.resetModules();
    const { openSchool: opens } = await import('../../src/teachers/school');
    const school = invented();
    opens({ ...school, assistant: { ...school.assistant, on: true } });
    const { HomePortal: Again } = await import('../../src/teachers/home/portal');
    await import('../../src/teachers/cloud/cloud-page');
    render(<Again now={NOW} onLeave={() => undefined} />);
  };
  // Undone from another page, what came before it would leave it with no place to go back to.
  await act(async () => void (location.hash = '#notas'));
  await reopen();
  await say('desfaz');
  await screen.findByText(/Não desfiz\. Há mudança por salvar neste arquivo/u);
  await act(async () => void (location.hash = '#nuvem'));
  await screen.findByRole('button', { name: 'Salvar (1)' }, { timeout: 5000 });
  expect(screen.getByRole('button', { name: /Linha 1$/u })).toBeTruthy();
  // Somebody saves it before the next time.
  thingOf('Recados.txt').version += 1;
  await reopen();
  await screen.findByText(/mudou desde que você parou\. O que faltava salvar era: “Linha 1”/u);
  expect(localStorage.getItem('portal-do-professor-nuvem helena') ?? '[]').not.toContain('Linha 1');
  // What was done before the page was closed may still be undone.
  await shut();
  await say('exclui a lista');
  await waitFor(() => expect(names()).not.toContain('Lista.docx'));
  await reopen();
  await waitFor(() => expect(names()).toContain('Recados.txt'));
  await say('desfaz');
  await screen.findByText('Desfiz: Lista.docx voltou da lixeira.');
  await waitFor(() => expect(names()).toContain('Lista.docx'));
}, 60_000);
