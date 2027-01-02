// @vitest-environment jsdom
import './invented-school';
import { Blob as NodeBlob } from 'node:buffer';
import { readFileSync } from 'node:fs';
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  LessonAskV1,
  LessonEventV1,
  LessonPieceV1,
  LessonSheetV1,
} from '../../shared/teachers/lesson-sheet-v1';
import type { DrawAskV1, DrawnV1 } from '../../shared/teachers/drawing-v1';
import type { FiguresFoundV1 } from '../../shared/teachers/figures-v1';
import { mapOfV1 } from '../../shared/teachers/maps-v1';
import { change } from '../../src/teachers/cloud/cloud-server';
import { readWords } from '../../src/teachers/cloud/robot/words';
import { documentsOf } from '../../src/teachers/home/lesson/document';
import { LessonPage } from '../../src/teachers/home/lesson/lesson-page';
import { laidOut, passesOne, USUAL } from '../../src/teachers/home/lesson/paper';
import { useLesson, type Ask } from '../../src/teachers/home/lesson/use-lesson';
import { filesIn } from '../../src/teachers/home/papers/zip';
import { SCHOOL } from '../../src/teachers/school';
import { jpeg } from '../support/jpeg-v1';
import { NUVEM } from '../support/nuvem-v1';

vi.mock('../../src/teachers/cloud/cloud-server', async (original) =>
  (await import('../support/nuvem-v1')).NUVEM.instead(original as never),
);

/** The browser of the test draws no picture. */
vi.mock('../../src/teachers/cloud/robot/light', () => ({
  openPicture: async () => ({ draw: async () => jpeg(800, 400), close: () => undefined }),
}));
vi.mock('../../src/teachers/home/lesson/drawing', () => ({
  drawnOn: (canvas: HTMLCanvasElement) => {
    canvas.toDataURL = () =>
      `data:image/jpeg;base64,${Buffer.from(jpeg(1600, 800)).toString('base64')}`;
  },
}));
// The one of the test's page does not open what is packed, as a browser's does.
vi.stubGlobal('Blob', NodeBlob);

const question = (text: string, more: object = {}): LessonPieceV1 => ({
  is: 'question',
  text,
  options: [],
  lines: 2,
  answer: 'sim',
  why: '',
  ...more,
});
const put = (id: number, piece: LessonPieceV1): LessonEventV1 => ({
  do: 'put',
  id,
  after: null,
  piece,
});
const TITLE = put(1, { is: 'title', text: 'Frações', of: 'test' });
const end = (more: object = {}): LessonEventV1 => ({
  do: 'end',
  state: 'written',
  isWhole: true,
  left: { many: 9, until: 'day', ending: false },
  cost: 8000,
  ...more,
});

const hasCloud = (cloud: boolean) => void Object.assign(SCHOOL, { cloud });
const blankBytes = new Uint8Array(readFileSync('src/teachers/cloud/assets/novo.docx'));
/** The figures that the internet has of something, and what was asked of it. */
let figures: FiguresFoundV1 = { state: 'off' };
let looked: string[] = [];
/** What Claude draws, and what was asked of it. */
let drawn: DrawnV1 = { state: 'away' };
let drew: DrawAskV1[] = [];
const web = (address: string, body: string) => {
  looked.push(body === 'undefined' ? new URL(address, 'https://a.example').search : body);
  return body === 'undefined' ? new Response('x') : Response.json(figures);
};
/** What went to the school, and a hand on what comes of it. */
let asked: LessonAskV1[] = [];
let tell: (...events: (LessonEventV1 | 'close' | 'fail')[]) => Promise<void>;
beforeEach(() => {
  localStorage.clear();
  asked = [];
  [figures, looked, drawn, drew] = [{ state: 'off' }, [], { state: 'away' }, []];
  SCHOOL.figures = false;
  NUVEM.clear();
  // Only what is of the Nuvem goes there.
  hasCloud(false);
  vi.stubGlobal('fetch', async (address: string, { body, signal }: RequestInit = {}) => {
    if (address.includes('/teachers-figures')) return web(address, String(body));
    if (address.includes('desenho=1')) {
      drew.push(JSON.parse(String(body)) as DrawAskV1);
      return Response.json(drawn);
    }
    if (!address.includes('folha=1'))
      return address.includes('novo')
        ? new Response(blankBytes)
        : new Response(null, { status: 404 });
    asked.push(JSON.parse(String(body)) as LessonAskV1);
    let control!: ReadableStreamDefaultController<Uint8Array>;
    const stream = new ReadableStream<Uint8Array>({ start: (own) => void (control = own) });
    signal!.addEventListener('abort', () => control.error(new DOMException('', 'AbortError')));
    tell = (...events) =>
      act(async () => {
        for (const event of events) {
          if (event === 'close') control.close();
          else if (event === 'fail') control.error(new TypeError('network'));
          else {
            // In two halves, as the network may bring them.
            const bytes = new TextEncoder().encode(`${JSON.stringify(event)}\n`);
            control.enqueue(bytes.slice(0, 25));
            control.enqueue(bytes.slice(25));
          }
        }
        await new Promise((done) => setTimeout(done, 5));
      });
    return new Response(stream);
  });
});
afterEach(cleanup);

const [group] = SCHOOL.classes as [(typeof SCHOOL.classes)[number]];
const its = { about: group.id, term: 1, room: null, into: null };
const NEW = { isSpoken: false, isNew: true, its } as const;
const CHANGE = { isSpoken: false, isNew: false } as const;
const textsOf = (sheet: LessonSheetV1) => sheet.map(({ piece }) => piece.text);
function open() {
  const { result, unmount } = renderHook(() => useLesson());
  const ask = (text: string, how: Ask) => {
    let came!: ReturnType<typeof result.current.ask>;
    act(() => void (came = result.current.ask(text, how)));
    return came;
  };
  return { lesson: () => result.current, ask, unmount };
}
/** A sheet with two questions. */
async function written() {
  const { ask, ...more } = open();
  const came = ask('uma prova', NEW);
  await tell(TITLE, put(2, question('Um?')), put(3, question('Dois?')), end(), 'close');
  await came;
  return { ask, ...more };
}

describe('the sheet', () => {
  it('fills as it comes, and is there again with the page opened anew', async () => {
    const { lesson, ask, unmount } = open();
    const came = ask('uma prova de fração', NEW);
    expect(asked).toEqual([
      { text: 'uma prova de fração', isSpoken: false, about: group.id, sheet: [], before: [] },
    ]);
    await tell(TITLE);
    expect(textsOf(lesson().sheet)).toEqual(['Frações']);
    expect(lesson().isWriting).toBe(true);
    await tell(put(2, question('Um?')), { do: 'say', line: 'Confira a 1.' }, end(), 'close');
    expect(await came).toMatchObject({ line: 'Confira a 1.', isDone: true, cost: 8000 });
    expect(lesson().isWriting).toBe(false);
    unmount();
    const again = open();
    expect(textsOf(again.lesson().sheet)).toEqual(['Frações', 'Um?']);
    expect(again.lesson().about).toBe(group.id);
  });
  it('sends what is there to be changed, and goes back in one step', async () => {
    const { lesson, ask } = await written();
    const came = ask('a dois mais fácil e tira a um', CHANGE);
    expect(asked[1]!.sheet.map(({ id }) => id)).toEqual([1, 2, 3]);
    await tell(put(3, question('Dois, fácil?')), { do: 'drop', id: 2 }, end(), 'close');
    await came;
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Dois, fácil?']);
    act(() => void lesson().undo());
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Um?', 'Dois?']);
  });
  it('goes to the Nuvem with what is changed by hand, and with what was when the page closed', async () => {
    hasCloud(true);
    const { lesson, unmount } = await written();
    const isThere = () => expect(lesson().filing.state).toBe('there');
    await vi.waitFor(isThere);
    NUVEM.asked.length = 0;
    act(() => lesson().write(2, question('Um, outro?')));
    act(() => lesson().write(3, question('Dois, outro?')));
    // All of it goes at once, a while after the last.
    await vi.waitFor(() => expect(NUVEM.asked).toHaveLength(1), 4000);
    expect(NUVEM.asked).toEqual(['write Frações.docx']);
    await vi.waitFor(isThere);
    act(() => lesson().write(2, question('Um?')));
    unmount();
    const again = open();
    await vi.waitFor(() => expect(NUVEM.asked).toHaveLength(2), 4000);
    await vi.waitFor(() => expect(again.lesson().filing.state).toBe('there'));
    expect(NUVEM.all()).toHaveLength(2);
  }, 12_000);
  it('takes its files with it when it is undone, and not the ones of the sheet of before', async () => {
    hasCloud(true);
    const { lesson, ask } = await written();
    await vi.waitFor(() => expect(lesson().filing.state).toBe('there'));
    const came = ask('outra prova', NEW);
    await tell(put(1, { is: 'title', text: 'Porcentagem', of: 'test' }), end(), 'close');
    await came;
    await vi.waitFor(() => expect(NUVEM.all()).toHaveLength(3));
    await vi.waitFor(() => expect(lesson().filing.state).toBe('there'));
    await act(async () => void (await lesson().undo()));
    expect(textsOf(lesson().sheet)[0]).toBe('Frações');
    expect(lesson().filing.state).toBe('there');
    expect(NUVEM.all().map((way) => way.split('/').at(-1))).toEqual([
      'Frações.docx',
      'GABARITO - Frações.docx',
    ]);
  });
  it('goes with its last change when another is asked at once, and the other only when it is whole', async () => {
    hasCloud(true);
    const { lesson, ask } = await written();
    await vi.waitFor(() => expect(lesson().filing.state).toBe('there'));
    NUVEM.asked.length = 0;
    act(() => lesson().write(2, question('Um, outro?')));
    const came = ask('outra prova', NEW);
    await tell(put(1, { is: 'title', text: 'Porcentagem', of: 'test' }));
    await vi.waitFor(() => expect(NUVEM.asked).toEqual(['write Frações.docx']));
    expect(NUVEM.all()).toHaveLength(2);
    await tell(put(2, question('Quanto é 10%?')), end(), 'close');
    await came;
    await vi.waitFor(() => expect(NUVEM.all()).toHaveLength(4));
    await vi.waitFor(() => expect(lesson().filing.state).toBe('there'));
    expect(NUVEM.asked).toEqual(['write Frações.docx', 'send', 'send']);
  });
  it('does not come back once it is in the Nuvem, but to the page it was open on', async () => {
    hasCloud(true);
    const { lesson, unmount } = await written();
    await vi.waitFor(() => expect(lesson().filing.state).toBe('there'));
    unmount();
    history.replaceState(null, '', '#folha');
    const again = open();
    expect(textsOf(again.lesson().sheet)[0]).toBe('Frações');
    again.unmount();
    history.replaceState(null, '', '#hoje');
    const other = open();
    expect(other.lesson().sheet).toEqual([]);
    other.unmount();
    // Nor later: it is not on this device any more.
    history.replaceState(null, '', '#folha');
    expect(open().lesson().sheet).toEqual([]);
    history.replaceState(null, '', '#hoje');
  });
  it('goes with its file, or the folder of it, when that is deleted in the Nuvem', async () => {
    hasCloud(true);
    for (const what of ['file', 'folder']) {
      const { lesson, unmount } = await written();
      await vi.waitFor(() => expect(lesson().filing.state).toBe('there'));
      const { at, papers } = lesson().filed!;
      act(() => lesson().write(2, question('Um, outro?')));
      const ids = what === 'file' ? [...at.ids, papers[0]!.item.id] : at.ids;
      await act(async () => void (await change({ operation: 'drop', items: [{ ...at, ids }] })));
      expect(lesson().sheet).toEqual([]);
      NUVEM.asked.length = 0;
      await new Promise((done) => setTimeout(done, 2700));
      expect(NUVEM.asked).toEqual([]);
      unmount();
    }
  }, 12_000);
  it('is changed by hand, a question with the other and not with what is between them', async () => {
    const { lesson } = await written();
    act(() => lesson().write(2, question('Um, outro?')));
    act(() => lesson().move(3, -1));
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Dois?', 'Um, outro?']);
    // There is none before the first.
    act(() => lesson().move(3, -1));
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Dois?', 'Um, outro?']);
    act(() => lesson().drop(3));
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Um, outro?']);
  });
  it('comes back when nothing of a new one came, and says why', async () => {
    const { lesson, ask } = await written();
    const over = ask('outra prova', NEW);
    expect(lesson().sheet).toEqual([]);
    await tell(
      { do: 'end', state: 'over', left: { many: 0, until: 'day', ending: true } },
      'close',
    );
    expect(await over).toMatchObject({ isDone: false, line: expect.stringContaining('Amanhã') });
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Um?', 'Dois?']);
    const stopped = ask('outra prova', NEW);
    act(() => lesson().stop());
    await act(async () => expect(await stopped).toMatchObject({ line: '', isDone: false }));
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Um?', 'Dois?']);
  });
  it('keeps what came before the network went', async () => {
    const { lesson, ask } = open();
    const came = ask('uma prova', NEW);
    await tell(TITLE);
    await tell('fail');
    expect((await came).line).toBe('Parou no meio. O que já veio está aqui: peça o que falta.');
    expect(textsOf(lesson().sheet)).toEqual(['Frações']);
  });
  it('is of the last request, when another one comes before the end', async () => {
    const { lesson, ask } = await written();
    const first = ask('outra prova', NEW);
    const second = ask('a um mais difícil', CHANGE);
    await first;
    expect(asked[2]!.sheet.map(({ id }) => id)).toEqual([1, 2, 3]);
    await tell(put(2, question('Um, difícil?')), end({ isWhole: false }), 'close');
    expect((await second).line).toBe('Não veio tudo o que você pediu. Peça o que falta.');
    expect(textsOf(lesson().sheet)).toEqual(['Frações', 'Um, difícil?', 'Dois?']);
  });
});

describe('the page of the sheet', () => {
  const SCHOOLS = 'AVALIAÇÃO DE ARTE DO I TRIMESTRE – 6º ANO';
  const onTell = vi.fn();
  const Page = ({ onAsk = vi.fn() }: { onAsk?: (text: string) => void }) => (
    <LessonPage
      lesson={useLesson()}
      phone={false}
      onAsk={onAsk}
      onTell={onTell}
      onUsual={async () => SCHOOLS}
      onClose={vi.fn()}
    />
  );
  /** With the sheet that was written before, as the page opens anew. */
  const opened = async (onAsk?: (text: string) => void) => {
    await written();
    cleanup();
    render(<Page onAsk={onAsk} />);
    return userEvent.setup();
  };
  const seen = () =>
    screen
      .getAllByRole('textbox', { name: /^(?:Título|Enunciado)/u })
      .map((field) => (field as HTMLTextAreaElement).value);
  it('has the title in a field, to be written over or to be the one of the school', async () => {
    const user = await opened();
    const title = screen.getByRole('textbox', { name: 'Título' });
    fireEvent.change(title, { target: { value: 'Treino de maio' } });
    fireEvent.blur(title);
    expect(title).toHaveProperty('value', 'Treino de maio');
    await user.click(screen.getByRole('button', { name: 'Usar o título da escola' }));
    expect(title).toHaveProperty('value', SCHOOLS);
    expect(screen.queryByRole('button', { name: 'Usar o título da escola' })).toBeNull();
  });
  it('shares what it is worth between its questions, and says when it does not close', async () => {
    const user = await opened();
    const field = (name: string) => screen.getByRole<HTMLInputElement>('textbox', { name });
    const type = async (name: string, text: string) => {
      await user.clear(field(name));
      await user.type(field(name), `${text}{Enter}`);
    };
    const each = () => [1, 2].map((number) => field(`Valor da questão ${number}`).value);
    expect(screen.queryByRole('textbox', { name: 'Valor da questão 1' })).toBeNull();
    await type('Quanto vale', '5');
    expect(each()).toEqual(['2,5', '2,5']);
    expect(screen.getByText('As questões somam 5,0 pontos.')).toBeTruthy();
    await type('Valor da questão 1', '1,5');
    expect(screen.getByText('As questões somam 4,0 pontos: faltam 1,0.')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Dividir igual' }));
    expect(each()).toEqual(['2,5', '2,5']);
    expect(screen.queryByRole('button', { name: 'Dividir igual' })).toBeNull();
  });
  it('does by a touch what fits the question, with nothing asked of the robot', async () => {
    const onAsk = vi.fn();
    const user = await opened(onAsk);
    const does = async (name: string, number = 2) => {
      await user.click(screen.getByRole('button', { name: `Mudar a questão ${number}` }));
      await user.click(await screen.findByRole('menuitem', { name }));
    };
    await does('Duplicar', 1);
    expect(seen()).toEqual(['Frações', 'Um?', 'Um?', 'Dois?']);
    await does('Pôr outra abaixo', 3);
    expect(seen().at(-1)).toBe('Escreva aqui a questão.');
    await does('Mais uma linha', 1);
    expect(document.querySelectorAll('.ls-lines')[0]!.children).toHaveLength(3);
    expect(onAsk).not.toHaveBeenCalled();
    // It is answered in writing: to be marked, the robot has to make up the alternatives.
    await user.click(screen.getByRole('button', { name: 'Mudar a questão 1' }));
    expect(screen.queryByRole('menuitem', { name: 'Passar para escrever' })).toBeNull();
    await user.click(screen.getByRole('menuitem', { name: 'Passar para marcar' }));
    expect(onAsk).toHaveBeenCalledWith(expect.stringMatching(/^transforma a questão 1 em/u));
  });
  it('tells what was done to it, also once it is read again, and goes back to any of it', async () => {
    let user = await opened();
    const title = () => screen.getByRole('textbox', { name: 'Título' });
    fireEvent.change(title(), { target: { value: 'Treino de maio' } });
    fireEvent.blur(title());
    await user.click(screen.getByRole('button', { name: 'Mudar a questão 2' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Tirar' }));
    cleanup();
    render(<Page />);
    user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Histórico da folha' }));
    const told = () => screen.getAllByRole('listitem').map((one) => one.textContent);
    expect(told()).toEqual([
      expect.stringMatching(/^Saiu a questão 2Você, .+Agora$/u),
      expect.stringMatching(/^Título “Treino de maio”Você/u),
      expect.stringMatching(/^Como começou/u),
    ]);
    await user.click(screen.getAllByRole('button', { name: 'Voltar para aqui' })[0]!);
    expect(told()[0]).toMatch(/^Entrou a questão 2/u);
    // And what was there before going back is not lost.
    await user.click(screen.getAllByRole('button', { name: 'Voltar para aqui' }).at(-1)!);
    expect(told()).toHaveLength(5);
    await user.keyboard('{Escape}');
    await vi.waitFor(() => expect(seen()).toEqual(['Frações', 'Um?', 'Dois?']));
  });
  it('has a figure where it was asked for, with what can be done to it in sight', async () => {
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:figura' }));
    const user = await opened();
    await user.click(screen.getByRole('button', { name: 'Pôr figura na questão 1' }));
    expect(await screen.findByText('Na questão 1')).toBeTruthy();
    const field = screen.getByLabelText('Figura para a folha');
    fireEvent.change(field, { target: { files: [new File(['x'], 'ciclo-da-agua.png')] } });
    const question = screen.getByRole('group', { name: 'Questão 1', hidden: true });
    const figure = await within(question).findByRole('img', { hidden: true });
    expect([figure.getAttribute('alt'), figure.getAttribute('src')]).toEqual([
      'ciclo da agua',
      'blob:figura',
    ]);
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    const does = (name: string) => user.click(screen.getByRole('button', { name }));
    const wide = () => figure.closest('figure')!.querySelector('output')!.textContent;
    await does('Deixar a figura menor');
    expect(wide()).toBe('7,4 cm');
    await does('Deixar a figura maior');
    expect(wide()).toBe('9,3 cm');
    const caption = screen.getByRole('textbox', { name: 'Legenda da figura' });
    fireEvent.change(caption, { target: { value: 'Figura 1' } });
    fireEvent.blur(caption);
    await does('Subir a figura');
    expect(within(question).queryByRole('img')).toBeNull();
    // It is over the first question now, and goes with it.
    await user.click(screen.getByRole('button', { name: 'Mudar a questão 1' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Duplicar' }));
    expect(screen.getAllByRole('img', { name: 'ciclo da agua' })).toHaveLength(2);
    await user.click(screen.getAllByRole('button', { name: 'Tirar a figura' })[0]!);
    expect(screen.getAllByRole('img', { name: 'ciclo da agua' })).toHaveLength(1);
    await does('Desfazer a última mudança da folha');
    expect(screen.getAllByRole('img', { name: 'ciclo da agua' })).toHaveLength(2);
  });
  it('has a figure of the internet that the teacher chose, with where it came from', async () => {
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:figura' }));
    SCHOOL.figures = true;
    const user = await opened();
    await user.click(screen.getByRole('button', { name: 'Pôr figura na questão 2' }));
    const field = await screen.findByRole('textbox', { name: 'O que a figura mostra?' });
    expect(looked).toEqual([]);
    await user.type(field, 'vulcão{Enter}');
    expect(await screen.findByText('A busca na internet ainda não está ligada.')).toBeTruthy();
    figures = { state: 'over', until: 'day' };
    await user.click(screen.getByRole('button', { name: 'Procurar na internet' }));
    expect(await screen.findByText(/^As buscas de figura de hoje acabaram/u)).toBeTruthy();
    const all = Array.from({ length: 8 }, (_, at) => ({
      pass: `p${at}`,
      title: `Vulcão ${at}`,
      page: `https://www.aula.example/vulcao-${at}`,
    }));
    figures = { state: 'found', figures: all };
    await user.click(screen.getByRole('button', { name: 'Procurar na internet' }));
    const list = await screen.findByRole('list', { name: 'Figuras encontradas' });
    expect(within(list).getAllByRole('button')).toHaveLength(6);
    await user.click(screen.getByRole('button', { name: 'Ver outras' }));
    await user.click(screen.getByRole('button', { name: 'Figura 2: Vulcão 7' }));
    const source = await screen.findByRole('link', { name: 'aula.example/vulcao-7', hidden: true });
    expect([source.getAttribute('href'), source.getAttribute('rel')]).toEqual([
      'https://www.aula.example/vulcao-7',
      'noopener noreferrer',
    ]);
    expect(looked.at(-1)).toMatch(/[?&]passe=p7$/u);
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.click(screen.getByRole('button', { name: 'Esconder de onde veio' }));
    expect(screen.queryByRole('link', { name: /aula/u })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Mostrar de onde veio' }));
    expect(screen.getByRole('link', { name: /aula/u })).toBeTruthy();
  });
  it('has a drawing of Claude in it, which is changed in its place', async () => {
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:figura' }));
    SCHOOL.figures = true;
    const user = await opened();
    const wish = (text: string, label = 'O que a figura mostra?') =>
      user.type(screen.getByRole('textbox', { name: label }), text);
    await user.click(screen.getByRole('button', { name: 'Pôr figura na questão 2' }));
    await screen.findByText('Na questão 2');
    await wish('um cubo');
    await user.click(screen.getByRole('button', { name: 'Desenhar' }));
    expect(await screen.findByText('Não consegui desenhar agora. Tente de novo.')).toBeTruthy();
    drawn = { state: 'photo', find: 'cubo mágico', line: 'É melhor com uma foto.', cost: 1 };
    await user.click(screen.getByRole('button', { name: 'Desenhar' }));
    // It says why, and looks for it.
    expect(await screen.findByText('É melhor com uma foto.')).toBeTruthy();
    await vi.waitFor(() => expect(looked).toEqual(['{"text":"cubo mágico"}']));
    const drawing = { w: 1000, h: 500, shapes: [] };
    drawn = { state: 'drawn', drawing, alt: 'Um cubo', line: 'Confira as arestas.', cost: 1 };
    await user.click(screen.getByRole('button', { name: 'Desenhar' }));
    expect(await screen.findByRole('img', { name: 'Um cubo', hidden: true })).toBeTruthy();
    expect(onTell).toHaveBeenLastCalledWith('Confira as arestas.');
    expect(drew.at(-1)).toMatchObject({ text: 'cubo mágico', beside: 'Dois?', drawing: null });
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await user.click(screen.getByRole('button', { name: 'Mudar o desenho' }));
    await screen.findByText('Mudar o desenho');
    expect(screen.queryByRole('button', { name: 'Procurar na internet' })).toBeNull();
    drawn = { ...drawn, alt: 'Um cubo maior' };
    await wish('aumenta{Enter}', 'O que mudar no desenho');
    expect(await screen.findByRole('img', { name: 'Um cubo maior', hidden: true })).toBeTruthy();
    expect(drew.at(-1)).toMatchObject({ text: 'aumenta', drawing });
    expect(screen.getAllByRole('img', { hidden: true })).toHaveLength(1);
  });
  const field = (name: string) => screen.getByRole<HTMLInputElement>('textbox', { name });
  const fills = async (user: ReturnType<typeof userEvent.setup>, all: Record<string, string>) => {
    for (const [name, text] of Object.entries(all)) {
      await user.clear(field(name));
      await user.type(field(name), text);
    }
  };
  it('has a chart by its numbers, and asks whether the answers are still right when they change', async () => {
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:figura' }));
    const onAsk = vi.fn();
    const user = await opened(onAsk);
    const does = async (name: string) => user.click(await screen.findByRole('button', { name }));
    await does('Pôr figura na questão 1');
    await does('Gráfico');
    const put = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Pôr na folha' });
    await fills(user, { 'Nome 1': 'Janeiro', 'Número 1': '1.250,5', 'Nome 2': 'Março' });
    // Half of a line is not drawn as if it were nothing.
    expect(screen.getByText('Falta o número de Março.')).toBeTruthy();
    expect(put().disabled).toBe(true);
    await fills(user, { 'Número 2': '15' });
    await user.click(put());
    const alt = 'Gráfico de barras: Janeiro 1.250,5; Março 15';
    expect(await screen.findByRole('img', { name: alt, hidden: true })).toBeTruthy();
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    onTell.mockClear();
    await does('Mudar o gráfico');
    await screen.findByRole('textbox', { name: 'Número 2' });
    expect(field('Número 1').value).toBe('1.250,5');
    await fills(user, { 'Número 2': '12' });
    await does('Mudar');
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getAllByRole('img', { hidden: true })).toHaveLength(1);
    const [line, action] = onTell.mock.lastCall!;
    expect([line, action!.label]).toEqual([
      'O gráfico mudou. A resposta de alguma questão sobre ele pode ter mudado também.',
      'Conferir as questões',
    ]);
    action!.act();
    expect(onAsk).toHaveBeenCalledWith(expect.stringMatching(/^os números do gráfico mudaram/u));
  });
  it('has a map with what was painted in it, and its numbers told to the teacher alone', async () => {
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:figura' }));
    const user = await opened();
    const does = async (name: string) => user.click(await screen.findByRole('button', { name }));
    const turns = async (name: string) => user.click(await screen.findByRole('radio', { name }));
    await does('Pôr figura na questão 2');
    await does('Mapa');
    await turns('Brasil');
    await screen.findByRole('button', { name: 'Cor por região' });
    await fills(user, { 'Lugar para pintar': 'Portugal{Enter}' });
    expect(screen.getByText('Não achei “Portugal” nesse mapa.')).toBeTruthy();
    await fills(user, { 'Lugar para pintar': 'bahia{Enter}' });
    await does('Só nos pintados');
    await turns('Com números');
    await does('Pôr na folha');
    const alt = 'Mapa: Brasil, com números no lugar dos nomes';
    expect(await screen.findByRole('img', { name: alt, hidden: true })).toBeTruthy();
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByText('1 Bahia')).toBeTruthy();
    expect(screen.getByText('ibge.gov.br')).toBeTruthy();
  });
  it('chooses among the ones that came, and wants nothing once it is closed', async () => {
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:figura' }));
    SCHOOL.figures = true;
    const all = Array.from({ length: 7 }, (_, at) => ({
      pass: `p${at}`,
      title: `Rio ${at}`,
      page: 'https://aula.example/',
    }));
    figures = { state: 'found', figures: all, isCut: true };
    const user = await opened();
    await user.click(screen.getByRole('button', { name: 'Pôr figura na questão 1' }));
    await user.type(
      await screen.findByRole('textbox', { name: 'O que a figura mostra?' }),
      'rio{Enter}',
    );
    expect(await screen.findByText('Tirei da busca o nome de um aluno.')).toBeTruthy();
    const names = () =>
      screen.queryAllByRole('button', { name: /^Figura \d/u }).map((one) => one.ariaLabel);
    await user.click(screen.getByRole('button', { name: 'Ver outras' }));
    expect(names()).toEqual(['Figura 1: Rio 6']);
    // The only one of this page did not come: the others are there again.
    const fails = () =>
      document.querySelectorAll('.ls-found img').forEach((one) => fireEvent.error(one));
    fails();
    expect(names()).toHaveLength(6);
    fails();
    expect(screen.getByText(/^As figuras não vieram/u)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Procurar na internet' }));
    let come!: () => void;
    const late = new Promise<Response>((done) => {
      come = () => done(new Response('x'));
    });
    const before = fetch;
    vi.stubGlobal('fetch', (to: string, how?: RequestInit) =>
      to.includes('passe=') ? late : before(to, how),
    );
    await user.click(await screen.findByRole('button', { name: 'Figura 1: Rio 0' }));
    await user.click(screen.getByRole('button', { name: 'Fechar' }));
    await act(async () => come());
    await act(async () => new Promise((done) => setTimeout(done, 20)));
    expect(screen.queryByRole('img')).toBeNull();
  });
  it('puts the ones that wait one after the other, each in its own window and as it was said', async () => {
    const { lesson } = await written();
    const loose = { beside: 1 };
    act(() =>
      lesson().pick([
        loose,
        { ...loose, as: (figure) => ({ ...figure, text: 'Segunda' }) },
        { beside: 2, at: 'in' },
      ]),
    );
    const ids = new Set<number>();
    for (const mark of ['a', 'b', 'c']) {
      const picking = lesson().picking!;
      ids.add(picking.id);
      act(
        () =>
          void lesson().putPicked(
            { is: 'figure', text: '', alt: '', mark, tall: 1, wide: 5 },
            picking,
          ),
      );
    }
    expect([ids.size, lesson().picking]).toEqual([3, null]);
    const marks = lesson().sheet.map(({ piece }) =>
      piece.is === 'figure' ? `${piece.mark}${piece.text}` : piece.text,
    );
    expect(marks).toEqual(['Frações', 'a', 'bSegunda', 'Um?', 'c', 'Dois?']);
  });
  it('asks for the figures of what was written, one after the other, once it is whole', async () => {
    SCHOOL.figures = true;
    const { lesson, ask } = open();
    const came = ask('uma prova com figura', NEW);
    await tell(TITLE, put(2, question('Um?')));
    await tell({ do: 'find', text: 'vulcão desenho', isDrawn: false, beside: 2, at: 'in' });
    const made = { is: 'map', ...mapOfV1('bahia') } as const;
    await tell({ do: 'find', text: 'mapa', isDrawn: false, made, beside: 2, at: 'in' });
    expect(lesson().picking).toBeNull();
    await tell(put(3, question('Dois?')), end(), 'close');
    await came;
    expect(lesson().picking).toMatchObject({ beside: 2, at: 'in', find: 'vulcão desenho' });
    const figure = { is: 'figure', text: '', alt: '', mark: 'a', tall: 1, wide: 5 } as const;
    act(() => void lesson().putPicked(figure, lesson().picking!));
    expect(lesson().picking).toMatchObject({ beside: 2, made });
    expect(lesson().picking!.find).toBeUndefined();
    // Who stops it asks for nothing more.
    act(() => lesson().pick([]));
    const stopped = ask('outra', CHANGE);
    await tell({ do: 'find', text: 'rio', isDrawn: true, beside: 2, at: 'in' });
    act(() => lesson().stop());
    await act(async () => void (await stopped));
    expect(lesson().picking).toBeNull();
  });
  it('is written on, and asks by the number that is seen', async () => {
    await written();
    cleanup();
    const onAsk = vi.fn();
    render(<Page onAsk={onAsk} />);
    const words = screen.getByRole('textbox', { name: 'Enunciado da questão 2' });
    fireEvent.change(words, { target: { value: 'Dois, à mão? ' } });
    fireEvent.blur(words);
    expect(words).toHaveProperty('value', 'Dois, à mão?');
    // A question is taken out in its menu, and not by leaving it blank.
    fireEvent.change(words, { target: { value: ' ' } });
    fireEvent.blur(words);
    expect(words).toHaveProperty('value', 'Dois, à mão?');
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Mudar a questão 2' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Mais fácil' }));
    expect(onAsk).toHaveBeenCalledWith('deixa a questão 2 mais fácil');
    await user.click(screen.getByRole('button', { name: 'Esconder gabarito' }));
    expect(screen.queryByRole('textbox', { name: 'Resposta da questão 1' })).toBeNull();
  });
});

describe('the Word documents', () => {
  const file = readFileSync('src/teachers/cloud/assets/novo.docx');
  const blank = file.buffer.slice(
    file.byteOffset,
    file.byteOffset + file.byteLength,
  ) as ArrayBuffer;
  const SHEET: LessonSheetV1 = [
    { id: 1, piece: { is: 'title', text: 'Prova: 1/2 & "metades"', of: 'test' } },
    {
      id: 2,
      piece: question('Qual é < 1?', {
        options: ['1/2', '2', '3', '4'],
        lines: 0,
        answer: 'a',
        why: '1 em 2.',
      }),
    },
    { id: 3, piece: question('Explique.\nCom suas palavras.', { answer: '' }) },
  ];
  const about = {
    teacher: 'Helena Duarte',
    room: null,
    subject: 'Português',
    letterhead: null,
    figures: new Map(),
  };
  const linesOf = async (body: Blob) => {
    const item = { name: 'a.docx', kind: 'file' } as Parameters<typeof readWords>[0];
    const { lines } = await readWords(item, async () => body.arrayBuffer());
    return lines.map(([, text]) => text);
  };
  const xmlOf = async (body: Blob) =>
    filesIn(await body.arrayBuffer())
      .find(({ name }) => name === 'word/document.xml')!
      .text();
  it('have whose it is over the sheet, with the class and the student to be written, and no answer', async () => {
    const [sheet, answers] = await documentsOf(blank, SHEET, about, USUAL);
    expect([sheet!.name, answers!.name]).toEqual([
      'Prova 1 2 & metades.docx',
      'GABARITO - Prova 1 2 & metades.docx',
    ]);
    const lines = await linesOf(sheet!.body);
    expect(lines.map((line) => line.replace(/\t/gu, '|'))).toEqual([
      'PROFESSOR » HELENA DUARTE|DISCIPLINA » PORTUGUÊS|VALOR » |TURMA » ',
      'DISCENTE » |DATA » ',
      'Prova: 1/2 & "metades"',
      '1. Qual é < 1?',
      'a) 1/2',
      'b) 2',
      'c) 3',
      'd) 4',
      '2. Explique. Com suas palavras.',
    ]);
    // Nor hidden in any other part of the file.
    for (const one of filesIn(await sheet!.body.arrayBuffer()))
      expect(await one.text()).not.toMatch(/1 em 2\.|gabarito/iu);
    expect(await linesOf(answers!.body)).toEqual([
      'GABARITO – Prova: 1/2 & "metades"',
      '1. A – 1 em 2.',
      '2. Resposta pessoal',
    ]);
  });
  it('say what it is worth, over the sheet, in each question and in the answers', async () => {
    const [first, ...questions] = SHEET;
    const worth = [
      first!,
      ...questions.map((one, at) => ({ ...one, piece: { ...one.piece, worth: at + 1.5 } })),
    ];
    const [sheet, answers] = await documentsOf(blank, worth, about, USUAL);
    const lines = (await linesOf(sheet!.body)).join('\n');
    // Nobody said the whole of it: it is what they add up to.
    expect(lines).toContain('VALOR » 4,0');
    expect(lines).toMatch(/^1\. \(1,5\) Qual é < 1\?$/mu);
    expect(lines).toMatch(/^2\. \(2,5\) Explique\./mu);
    expect((await linesOf(answers!.body))[1]).toBe('1. (1,5) A – 1 em 2.');
  });
  it('say the class when it is for only one, and keep whose it is in one line', async () => {
    const firstOf = async (more: object) => {
      const [made] = await documentsOf(blank, SHEET, { ...about, ...more }, USUAL);
      return (await linesOf(made!.body)).slice(0, 2).map((line) => line.replace(/\t/gu, '|'));
    };
    expect(await firstOf({ room: '6C' })).toEqual([
      'PROFESSOR » HELENA DUARTE|DISCIPLINA » PORTUGUÊS|VALOR » |TURMA » 6º ANO C',
      'DISCENTE » |DATA » ',
    ]);
    const teacher = async (name: string) =>
      /» (.*?)\|/u.exec((await firstOf({ teacher: name }))[0]!)![1];
    expect(await teacher('Helena de Albuquerque Duarte')).toBe('HELENA A. DUARTE');
    expect(await teacher('Maria Helena dos Santos Duarte')).toBe('MARIA HELENA S. DUARTE');
    expect(await teacher('Maximiliana Helena Albuquerque Duarte')).toBe('MAXIMILIANA H. A. DUARTE');
  });
  it('are one alone when there is nothing to answer', async () => {
    const plan: LessonSheetV1 = [
      { id: 1, piece: { is: 'title', text: 'Plano', of: 'plan' } },
      { id: 2, piece: { is: 'item', text: 'Giz' } },
    ];
    const made = await documentsOf(blank, plan, about, USUAL);
    expect(made.map(({ name }) => name)).toEqual(['Plano.docx']);
    expect(await linesOf(made[0]!.body)).toEqual(['Plano', 'Helena Duarte · Português', '• Giz']);
  });
  it('have lines to write on, and only the room for the sums in Matemática', async () => {
    const lines = async (subject: string, look = USUAL) => {
      const [made] = await documentsOf(blank, SHEET, { ...about, subject }, look);
      const xml = await xmlOf(made!.body);
      // Three quarters of a centimetre from one to the next: 172 over each, and the line itself.
      return [/w:leader="underscore"/gu, /w:before="172"/gu].map(
        (one) => (xml.match(one) ?? []).length,
      );
    };
    expect(await lines('Português')).toEqual([2, 2]);
    expect(await lines('Matemática')).toEqual([0, 2]);
    expect(await lines('Português', { columns: null, space: 'wide' })).toEqual([4, 4]);
  });
  it('have two columns when it saves paper, or when they are asked for', async () => {
    const long: LessonSheetV1 = [
      SHEET[0]!,
      ...Array.from({ length: 24 }, (_, at) => ({ id: 10 + at, piece: SHEET[1]!.piece })),
      ...Array.from({ length: 12 }, (_, at) => ({
        id: 50 + at,
        piece: question('Explique com as suas palavras.', { lines: 4 }),
      })),
    ];
    const columns = async (sheet: LessonSheetV1, look = USUAL) =>
      [
        ...(await xmlOf((await documentsOf(blank, sheet, about, look))[0]!.body)).matchAll(
          /<w:cols w:num="(\d)"/gu,
        ),
      ].map(([, many]) => many);
    // What is over the questions goes from side to side, and so does the end, which shares what is left.
    expect(await columns(SHEET)).toEqual(['1', '1', '1']);
    expect(await columns(long)).toEqual(['1', '2', '1']);
    expect(await columns(long, { columns: 1, space: 'usual' })).toEqual(['1', '1', '1']);
    expect(await columns(SHEET, { columns: 2, space: 'usual' })).toEqual(['1', '2', '1']);
    const both = (sheet: LessonSheetV1, look = USUAL) => passesOne({ sheet, look });
    expect([both(SHEET), both(long), both(long, { columns: null, space: 'tight' })]).toEqual([
      false,
      true,
      false,
    ]);
    expect(laidOut(long, { columns: 1, space: 'usual' })).toMatch(
      /^No papel: uma coluna, cerca de [3-5] lados\.$/u,
    );
    expect(laidOut(SHEET, USUAL)).toBe('No papel: uma coluna, cerca de 1 lado.');
  });
  it('have the letterhead of the school in what a student gets, when it can be printed', async () => {
    const letterhead = jpeg(2000, 255, 4096);
    const inside = async (sheet: LessonSheetV1, image: typeof letterhead | null) => {
      const made = await documentsOf(blank, sheet, { ...about, letterhead: image }, USUAL);
      return Promise.all(
        made.map(
          async ({ body }) =>
            new Map(filesIn(await body.arrayBuffer()).map((one) => [one.name, one])),
        ),
      );
    };
    const [files, answers] = await inside(SHEET, letterhead);
    const text = (name: string) => files!.get(name)!.text();
    // In Word's own header, over the first page alone.
    expect(await text('word/document.xml')).toMatch(
      /<w:headerReference w:type="first" r:id="cabecalho"\/>.*<w:titlePg\/>/u,
    );
    expect(await text('word/_rels/document.xml.rels')).toContain('Target="cabecalho.xml"');
    expect(await text('[Content_Types].xml')).toContain('PartName="/word/cabecalho.xml"');
    expect(await text('word/cabecalho.xml')).toContain('<a:blip r:embed="timbre"/>');
    expect(await text('word/_rels/cabecalho.xml.rels')).toContain('Target="media/timbre.jpeg"');
    expect(files!.has('word/media/timbre.jpeg')).toBe(true);
    expect(answers!.has('word/media/timbre.jpeg')).toBe(false);
    const plan: LessonSheetV1 = [
      { id: 1, piece: { is: 'title', text: 'Plano', of: 'plan' } },
      ...SHEET.slice(1),
    ];
    expect((await inside(plan, letterhead))[0]!.has('word/media/timbre.jpeg')).toBe(false);
    const square = await inside(SHEET, jpeg(900, 900, 4096));
    expect(square[0]!.has('word/media/timbre.jpeg')).toBe(false);
  });
});
