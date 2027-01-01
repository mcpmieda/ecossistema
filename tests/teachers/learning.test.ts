import { NOW } from './invented-school';
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AfterV1 } from '../../shared/teachers/moment-v1';
import type { Known } from '../../src/teachers/home/answers';
import { hear } from '../../src/teachers/home/hearing';
import { useAfter } from '../../src/teachers/home/learning/after';
import { deviceOf, momentNow } from '../../src/teachers/home/learning/moment';
import { unknownIn, whyNot, type Then } from '../../src/teachers/home/learning/why';
import { classTerm, SCHOOL } from '../../src/teachers/school';

const tellAfter = vi.hoisted(() => vi.fn<(id: string, after: AfterV1) => void>());
vi.mock('../../src/teachers/server', () => ({ tellAfter }));

const termOf = (id: string) =>
  classTerm(SCHOOL.terms[0]!, SCHOOL.classes.find((group) => group.id === id)!.parts);
const [group] = SCHOOL.classes as [(typeof SCHOOL.classes)[number]];
const known: Known = {
  grades: Object.fromEntries(SCHOOL.classes.map(({ id, students }) => [id, [...students]])),
  termOf,
  group,
  inSight: true,
  now: NOW,
  booked: [],
  partOf: ({ id }) => termOf(id).parts[1],
};
const then: Then = {
  known,
  page: 'notas',
  talk: { last: null, isGoingOn: false, isNobody: false },
};
const why = (text: string, signal = AbortSignal.timeout(10_000)) => whyNot(text, then, signal);

describe('why the page did not understand a request', () => {
  beforeEach(
    () => void vi.stubGlobal('requestIdleCallback', (next: () => void) => setTimeout(next)),
  );
  afterEach(() => void vi.unstubAllGlobals());
  it.each([
    [
      'quem está abaixo da média aí por obséquio',
      { as: 'students', extra: 'por obséquio', unknown: ['obséquio'] },
    ],
    // Said so, and by something else not done.
    ['desce um pouco para mim ver o restante', { as: 'move', extra: null, unknown: [] }],
    ['faz uma prova de crase, quatro questões', { as: 'lesson', extra: null }],
    ['eu tenho alguma aula na sala da cobertura?', { unknown: ['cobertura'] }],
    // A word of the school that was taught to the page.
    ['eu tenho alguma aula na sala do porão?', { as: 'lessons', unknown: [] }],
    ['esse três é do terceiro trimestre mesmo', { unknown: [] }],
    [
      'abre aí rapidinho a tabela do 8A que eu vou projetar',
      { as: 'open', extra: 'rapidinho … que eu vou projetar', unknown: ['rapidinho', 'projetar'] },
    ],
    ['o Zoroastro tirou 8', { as: null, extra: null, unknown: ['Zoroastro'] }],
    ['coloca 8 pro Davi no 6A e no 8A', { several: true }],
  ])('%s', async (text, found) => {
    expect(await why(text)).toMatchObject(found);
  });
  it('is not looked for in a story, and stops when the next request begins', async () => {
    const words =
      'ontem eu estava conversando com a coordenadora sobre a festa junina e ela disse que';
    expect(await why(`${words} era para abrir a tabela do 6A`)).toMatchObject({ as: null });
    const text = 'quem está abaixo da média aí por obséquio';
    // The page is left, and the phone gives it no other moment.
    vi.stubGlobal('requestIdleCallback', () => undefined);
    const control = new AbortController();
    const found = why(text, control.signal);
    control.abort();
    expect(await found).toMatchObject({ as: null, unknown: ['obséquio'] });
    vi.stubGlobal('requestIdleCallback', (next: () => void) => setTimeout(next));
    expect(await why(text, AbortSignal.abort())).toMatchObject({ as: null, unknown: ['obséquio'] });
  });
  it('has the word that was heard, and never whoever sounds like it', async () => {
    const text = 'como está a Jivanda por obséquio';
    // The page would ask whether it was her.
    expect(hear([text], 'else', known, then.talk).near).toContain('Giovana');
    const found = await why(text);
    expect(found.unknown).toEqual(['Jivanda', 'obséquio']);
    expect(JSON.stringify(found)).not.toMatch(/giovana/iu);
  });
  it('is no word of what the page understands', () => {
    for (const text of [
      'quem tá abaixo na sétima a e na oitava b',
      'errei a do Davi, troca por 7,5',
      'na prova o Davi tirou sete e meio',
      'qual a sala do sétimo a?',
      'quem vive faltando?',
      'já reservei a sala de vídeo?',
      'agendar um projetor para sexta',
      'tem feriado em setembro?',
      'quem num fez o simulado',
      'põe o Davi na segunda carteira da terceira fila',
      'adiciona uma atividade valendo 2 pontos pra sexta',
      'fale em voz alta',
      'hoje eu desço pro porão?',
      'mostre mais alunos além desses',
      'o que eu posso te pedir?',
    ])
      expect([text, unknownIn(text, known)]).toEqual([text, []]);
  });
});

/** Two folders down, in the Nuvem. */
const FOLDER = { trail: { from: 'meus', ids: ['a', 'b'] }, place: 'Provas › Camila', isOwn: true };

describe('the page as a request finds it', () => {
  const now = { known, page: 'notas', student: group.students[3]!.id, waits: [] };
  afterEach(() => void (document.body.innerHTML = ''));
  it('has who is open by the number, and nobody by the name', () => {
    const moment = momentNow({
      ...now,
      waits: [
        ['grades', false],
        ['question', true],
      ],
    });
    expect(moment).toMatchObject({
      at: { page: 'notas', class: '6A', term: 1, student: '6A:4', window: null, waits: 'question' },
      read: null,
      voice: null,
    });
    expect(JSON.stringify(moment)).not.toMatch(/davi/iu);
  });
  it('has only the kind of the file that is open', () => {
    document.body.innerHTML = `<div role="dialog" class="nv-viewer" aria-label="Notas da Camila.PDF"></div>`;
    const { at } = momentNow(now);
    expect([at.window, at.file]).toEqual(['file', 'pdf']);
    expect(JSON.stringify(at)).not.toContain('Camila');
  });
  it('has of the folder that is open how far down it is and how much is in it, and no name', async () => {
    const names = ['Revisão da Camila.docx', 'Provas'];
    const moment = momentNow({ ...now, page: 'nuvem', folder: { ...FOLDER, names } });
    expect(moment.at.folder).toEqual({ deep: 2, many: 2 });
    expect(JSON.stringify(moment)).not.toMatch(/camila|revis/iu);
    expect(momentNow(now).at).not.toHaveProperty('folder');
    // A word of a file is no word to be learnt; another is.
    const text = 'abre a revisão por obséquio';
    const signal = AbortSignal.timeout(10_000);
    expect((await whyNot(text, then, signal)).unknown).toEqual(['revisão', 'obséquio']);
    expect((await whyNot(text, { ...then, names }, signal)).unknown).toEqual(['obséquio']);
  });
  it('has some of what else was heard, and the silence of the live voice', () => {
    const others = ['abre o cesto a', ' ', 'b'.repeat(300), 'c', 'd'];
    expect(momentNow(now, { others }).voice).toEqual({
      others: ['abre o cesto a', 'b'.repeat(200), 'c'],
      quiet: null,
    });
    expect(momentNow(now, { others: [], quiet: 640 }).voice).toEqual({ others: [], quiet: 640 });
    expect(momentNow(now, { others: [], dropped: ['na tela', ' '] }).voice).toEqual({
      others: [],
      quiet: null,
      dropped: ['na tela'],
    });
  });
  it.each([
    [
      'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36',
      'Android, Chrome 143',
    ],
    [
      'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36',
      'Android, Samsung Internet 28',
    ],
    [
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
      'iPhone 17.4, Safari 17',
    ],
    [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0',
      'Windows, Edge 143',
    ],
    ['um robô qualquer', 'outro, outro'],
  ])('is on %s', (agent, name) => {
    const { system, browser, version } = deviceOf(agent, 'https://pro/assets/portal-Ab_12cd9.js');
    expect([`${system}, ${browser}`, version]).toEqual([name, 'Ab_12cd9']);
  });
});

describe('what the teacher does after an answer', () => {
  const HERE = { page: 'notas', class: '6A', student: null as string | null };
  const start = (from = HERE) => {
    const { result, rerender } = renderHook(useAfter, { initialProps: from });
    result.current.begin(async () => '7');
    const goes = (to: Partial<typeof HERE>) => rerender({ ...HERE, ...to });
    return { end: (did?: AfterV1['did']) => result.current.end(did), goes };
  };
  const touch = (html: string) => {
    document.body.innerHTML = html;
    document.querySelector('button')!.click();
  };
  const told = async () => {
    await act(async () => undefined);
    return tellAfter.mock.calls.map(([id, { did, to }]) => [id, did, to]);
  };
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    tellAfter.mockClear();
  });
  afterEach(() => void vi.useRealTimers());
  it('is told once the next request begins: where they went by hand, over having closed it', async () => {
    const { end, goes } = start();
    touch('<div class="ta"><button aria-label="Fechar"></button></div>');
    expect(await told()).toEqual([]);
    touch('<nav><button>Mapa de Sala</button></nav>');
    goes({ page: 'mapa' });
    end();
    end();
    expect(await told()).toEqual([['7', 'went', { page: 'mapa', class: '6A', student: false }]]);
  });
  it('is to see a student, and not to close the one that was open', async () => {
    const closes = start({ ...HERE, student: '10004' });
    touch('<button aria-label="Fechar"></button>');
    closes.goes({ student: null });
    closes.end();
    expect(await told()).toEqual([]);
    const opens = start();
    touch('<button>Davi</button>');
    opens.goes({ student: '10004' });
    opens.end();
    expect(await told()).toEqual([['7', 'went', { page: 'notas', class: '6A', student: true }]]);
  });
  it('is that it was wrong, when they undo it, by a button or by saying so', async () => {
    const first = start();
    touch('<button>Desfazer</button>');
    touch('<nav><button>Sala</button></nav>');
    first.goes({ page: 'sala' });
    first.end();
    start().end('undid');
    expect(await told()).toEqual([
      ['7', 'undid', null],
      ['7', 'undid', null],
    ]);
  });
  it('is nothing when it is the robot that goes, nor after its time', async () => {
    const { goes, end } = start();
    goes({ page: 'sala', class: '8A' });
    end();
    const late = start();
    vi.advanceTimersByTime(30_000);
    touch('<button>Desfazer</button>');
    late.end();
    expect(await told()).toEqual([]);
  });
  it('is of the whole request, when it went on after it was done: the first one is replaced', async () => {
    const { result } = renderHook(useAfter, { initialProps: HERE });
    const tell = vi.fn(async (_: AbortSignal, before: Promise<string | null> | null) =>
      before ? `${await before}, inteiro` : '7',
    );
    result.current.begin(tell);
    touch('<button>Desfazer</button>');
    result.current.goesOn();
    result.current.begin(tell);
    result.current.end('closed');
    // And the next one is another.
    result.current.begin(tell);
    result.current.end('closed');
    expect(new Set((await told()).map(([id]) => id))).toEqual(new Set(['7, inteiro', '7']));
  });
  it('is not told of a request that the school did not keep', async () => {
    const { result } = renderHook(useAfter, { initialProps: HERE });
    result.current.begin(async () => null);
    result.current.end('undid');
    expect(await told()).toEqual([]);
  });
});
