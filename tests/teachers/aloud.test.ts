import { invented } from './invented-school';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ALOUD_COUNTED_V1,
  ALOUD_DAYS_V1,
  ALOUD_LINES_V1,
  aloudTextV1,
  numberAloudV1,
  type AloudV1,
} from '../../shared/teachers/aloud-v1';
import { earsBeside, echoOf, isEcho } from '../../src/teachers/home/aloud/echo';
import type { Mouth } from '../../src/teachers/home/aloud/mouth';
import { aloudOrderIn, type Voice } from '../../src/teachers/home/aloud/orders';
import { phraseOf, type OnPage } from '../../src/teachers/home/aloud/say';
import type { Heard, LiveEars } from '../../src/teachers/home/live/ears';
import { orderIn } from '../../src/teachers/home/live/orders';
import { moveIn } from '../../src/teachers/home/moves';
import type { Draft } from '../../src/teachers/home/new-work/draft';
import { replyIn } from '../../src/teachers/home/new-work/reading';
import { openSchool, SCHOOL } from '../../src/teachers/school';

beforeAll(() => openSchool(invented()));

const PHRASES: AloudV1[] = [
  ...(Object.keys(ALOUD_LINES_V1) as (keyof typeof ALOUD_LINES_V1)[]).map((say) => ({ say })),
  ...ALOUD_COUNTED_V1.flatMap((say) => [1, 2, 8, 21].map((many) => ({ say, many }))),
  ...ALOUD_DAYS_V1.map((day) => ({ say: 'lesson' as const, class: '7B', day, at: 555 })),
];
/** As it is said, before and after "desligar" is the only word for it. */
const ENDS = ['desligar', 'encerra a conversa'];
const draft = (more: Partial<Draft> = {}): Draft => ({
  term: 1,
  classes: ['1'],
  name: 'CAED',
  worth: '5',
  from: '2027-03-12',
  to: null,
  told: 1,
  ...more,
});

describe('a phrase', () => {
  it('has its numbers, classes and hours as they are said', () => {
    expect([1, 2, 14, 21, 100, 102, 999].map((many) => numberAloudV1(many, true))).toEqual([
      'uma',
      'duas',
      'catorze',
      'vinte e uma',
      'cem',
      'cento e duas',
      'novecentas e noventa e nove',
    ]);
    const lesson = (code: string, at: number) =>
      aloudTextV1({ say: 'lesson', class: code, day: 'amanhã', at });
    expect([lesson('7B', 555), lesson('9A', 780), lesson('6C', 730), lesson('8E', 60 * 7)]).toEqual(
      [
        'Sétimo bê, amanhã, às nove e quinze.',
        'Nono á, amanhã, às treze.',
        'Sexto cê, amanhã, ao meio-dia e dez.',
        'Oitavo é, amanhã, às sete.',
      ],
    );
    expect(aloudTextV1({ say: 'students', many: 8 })).toBe('São oito alunos. Estão na tela.');
    expect(aloudTextV1({ say: 'grades', many: 1 })).toBe('É uma nota. Quer que eu lance?');
  });
  it('says only what has to be said when the school wants it brief', () => {
    const brief: AloudV1[] = [
      { say: 'students', many: 21 },
      { say: 'students', many: 1 },
      { say: 'grades', many: 2 },
      { say: 'confirm' },
      { say: 'weekend' },
      { say: 'saved' },
    ];
    expect(brief.map((phrase) => aloudTextV1(phrase, true))).toEqual([
      'Vinte e um alunos.',
      'Um aluno.',
      'Duas notas. Quer que eu lance?',
      'Quer que eu faça?',
      'É fim de semana. Quer que eu faça?',
      'Tudo guardado.',
    ]);
  });
  it('has no piece that the robot would obey, when it hears itself', () => {
    const texts = [false, true].flatMap((isBrief) =>
      PHRASES.map((phrase) => aloudTextV1(phrase, isBrief)),
    );
    const obeyed = texts.flatMap((text) => {
      const words = text.split(' ');
      const pieces = words.flatMap((_, from) =>
        words.slice(from).map((__, more) => words.slice(from, from + more + 1).join(' ')),
      );
      return pieces.filter(
        (piece) =>
          replyIn(piece, {} as never, draft()) !== null ||
          ['hold', 'stop', 'end'].includes(orderIn(piece) ?? '') ||
          moveIn(piece.toLowerCase().replace(/[.,]/gu, '')) !== null ||
          (['off', 'on', 'speaking'] as const).some((voice) => aloudOrderIn(piece, voice, true)),
      );
    });
    expect(obeyed).toEqual([]);
  });
});

describe('an order', () => {
  const of = (said: readonly string[], voice: Voice, isNear = true) =>
    said.filter((text) => aloudOrderIn(text, voice, isNear) === null);
  const TO_SPEAK = ['fale em voz alta', 'responde falando', 'pode falar', 'Lê pra mim!'];
  const TO_HUSH = ['fica calado', 'faz silêncio', 'silêncio', 'para de falar', 'cala a boca'];
  TO_HUSH.push('não precisa falar', 'fala baixo', 'robô, fica quieto', 'desliga a voz');

  it('makes it speak only when it is quiet, and be quiet only when it speaks', () => {
    expect(of(TO_SPEAK, 'off')).toEqual([]);
    expect(of([...TO_HUSH, 'para', 'pode parar', 'chega'], 'speaking')).toEqual([]);
    expect(of(TO_HUSH, 'on')).toEqual([]);
    expect(of(TO_SPEAK, 'on')).toEqual(TO_SPEAK);
    expect(of(TO_HUSH, 'off')).toEqual(TO_HUSH);
    // In silence "pode parar" ends the live voice, and that is not of here.
    expect(of(['para', 'pode parar'], 'on')).toHaveLength(2);
  });
  it('is not what is said to the class', () => {
    const toClass = [
      'gente, silêncio',
      'leiam em silêncio',
      'turma, fica quieta',
      'não fala a nota',
    ];
    expect(of(toClass, 'on')).toEqual(toClass);
    expect(aloudOrderIn('gente, silêncio!', 'speaking', true)).toBeNull();
    // "Pode falar" is said to a student too.
    expect(aloudOrderIn('pode falar', 'off', false)).toBeNull();
    expect(aloudOrderIn('robô, pode falar', 'off', false)).toBe('speak');
  });
  it('is how fast it speaks, what it has just said and whose its voice is, as people ask it', () => {
    const asked = {
      slower: ['fala mais devagar', 'mais devagar, por favor', 'você está falando muito rápido'],
      faster: ['pode falar mais rápido?', 'tá muito lento', 'acelera a fala'],
      usual: ['volta à velocidade normal', 'fala normal'],
      who: ['muda a sua voz', 'quero voz de mulher', 'que voz é essa?', 'fala menos'],
    };
    for (const [order, ways] of Object.entries(asked))
      for (const text of ways)
        expect(
          (['off', 'on', 'speaking'] as const).map((voice) => aloudOrderIn(text, voice, true)),
          text,
        ).toEqual([order, order, order]);
    for (const text of ['repete', 'fala de novo', 'não ouvi direito', 'o que você disse?'])
      expect(
        (['off', 'on', 'speaking'] as const).map((voice) => aloudOrderIn(text, voice, true)),
        text,
      ).toEqual([null, 'again', 'again']);
    // In silence, to the class or of something else.
    expect(aloudOrderIn('mais devagar', 'off', false)).toBeNull();
    for (const text of ['gente, mais devagar', 'quem foi mais rápido', 'muda a nota do Davi'])
      expect(aloudOrderIn(text, 'on', true), text).toBeNull();
  });
});

describe('what is said of an answer', () => {
  const page = (answer: Partial<OnPage['answer']>, more: Partial<OnPage> = {}): OnPage => ({
    answer: { kind: 'said', line: 'Davi: 4,5 de 30.', ...answer },
    found: 0,
    marks: 0,
    changed: 0,
    draft: null,
    ...more,
  });
  const said = (one: OnPage) => {
    const phrase = phraseOf(one);
    return phrase && aloudTextV1(phrase);
  };
  it('is short, with no name and no grade', () => {
    expect([
      said(page({})),
      said(page({}, { found: 8 })),
      said(page({ line: 'Ninguém está abaixo.' })),
      said(page({ cards: [{ label: '7A' }] })),
      said(page({ cards: [{ label: 'Sim, mudar' }, { label: 'Não' }] })),
      said(page({ kind: 'saved' })),
      said(page({ kind: 'failed', line: 'Não ouvi um pedido. Pode repetir?' })),
      // Claude heard no request either.
      said(page({ line: 'Não ouvi um pedido. Pode repetir?' })),
      said(page({ kind: 'failed', line: 'Ainda não há nota no 3º trimestre.' })),
      said(page({ kind: 'rest' }, { marks: 2 })),
      said(page({ kind: 'rest' }, { marks: 1, changed: 1 })),
      said(
        page({
          lesson: {
            day: '2027-03-11',
            id: SCHOOL.lessons.find(({ weekday }) => weekday === 4)!.id,
          },
        }),
      ),
    ]).toEqual([
      'Está na tela.',
      'São oito alunos. Estão na tela.',
      'Ninguém.',
      'Escolha na tela.',
      'Olhe na tela. Quer que eu faça?',
      'Tudo guardado.',
      'Repita, por favor.',
      'Repita, por favor.',
      'Está na tela.',
      'São duas notas. Quer que eu lance?',
      'Quer que eu mude essa nota?',
      expect.stringMatching(/^(?:Sexto|Oitavo|Nono) á, amanhã, às /u),
    ]);
  });
  it('is of the new activity that waits, unless the teacher writes in it', () => {
    const rest = { kind: 'rest' as const, line: '' };
    const of = (more: Partial<Draft>) => said(page(rest, { draft: draft(more) }));
    expect([of({}), of({ name: '' }), of({ from: '2027-03-13' }), of({ isTyped: true })]).toEqual([
      'O cartão está na tela. Quer que eu faça?',
      'Falta completar o cartão.',
      'É fim de semana. Quer que eu faça?',
      null,
    ]);
  });
  it('is nothing for what the robot tells by itself', () => {
    expect([
      said(page({ tip: true })),
      said(page({ kind: 'reading' })),
      said(page({ kind: 'rest' })),
    ]).toEqual([null, null, null]);
  });
});

describe('the microphone while it speaks', () => {
  let heard: Parameters<LiveEars['on']>[0];
  let quiet: () => void;
  let beside: LiveEars;
  let isSpeaking = false;
  let echo: ReadonlySet<string> | null = null;
  const mouth = {
    isSpeaking: () => isSpeaking,
    echo: () => echo,
    obey: vi.fn(),
    hush: vi.fn(),
    onQuiet: (tell: () => void) => void (quiet = tell),
  };
  const next = vi.fn();
  const awake = vi.fn();
  const told = { open: vi.fn(), voice: vi.fn(), heard: vi.fn(), lost: vi.fn() };
  const hear = (text: string, others: string[] = []) =>
    heard.heard({ text, others, isWhole: true, isOver: false, cost: 0 } satisfies Heard);
  const taken = () => told.heard.mock.calls.map(([{ text }]) => text as string);

  beforeEach(() => {
    vi.clearAllMocks();
    [isSpeaking, echo] = [true, echoOf({ say: 'students', many: 8 })];
    const ears = { next, awake, on: (handlers: typeof heard) => void (heard = handlers) };
    beside = earsBeside(ears as unknown as LiveEars, mouth as unknown as Mouth);
    beside.on(told);
  });
  it('takes nothing but the orders of its own voice', () => {
    heard.voice();
    for (const text of ['são 8 alunos estão na tela', 'abre o 7B', 'grava']) hear(text);
    expect([taken(), told.voice.mock.calls.length, mouth.obey.mock.calls.length]).toEqual([
      [],
      0,
      0,
    ]);
    hear('são 8 alunos para de falar');
    hear('são oito chega');
    hear('são oito alunos tela', ['silêncio']);
    hear('são 8 alunos mais devagar');
    expect(mouth.obey.mock.calls.flat()).toEqual(['hush', 'hush', 'hush', 'slower']);
  });
  it('still ends the live voice when it is told to', () => {
    const order = ENDS.find((one) => orderIn(one) === 'end')!;
    hear(`são oito alunos ${order}`);
    expect([taken(), mouth.hush.mock.calls.length]).toEqual([[order], 1]);
  });
  it('begins again when it ends, and knows what comes late', () => {
    isSpeaking = false;
    quiet();
    expect([next.mock.calls.length, awake.mock.calls.length]).toEqual([1, 1]);
    for (const text of ['são 8 alunos estão na tela', 'alunos na tela']) hear(text);
    expect(taken()).toEqual([]);
    // The end of it, and a request right after.
    hear('estão na tela abre o 7B', ['estão na tela abre o 7D']);
    echo = null;
    hear('estão na tela abre o 7B agora');
    expect(taken()).toEqual(['abre o 7B', 'abre o 7B agora']);
    expect(told.heard.mock.calls[0]![0]).toMatchObject({ others: ['abre o 7D'] });
    beside.next();
    hear('na tela');
    expect(taken().at(-1)).toBe('na tela');
  });
  it('keeps the beginning of a request that has a word of the robot in it', () => {
    isSpeaking = false;
    quiet();
    next.mockClear();
    for (const text of ['na', 'na prova', 'na prova o 3 tirou 8']) hear(text);
    expect(taken()).toEqual(['na prova', 'na prova o 3 tirou 8']);
    expect(next).not.toHaveBeenCalled();
  });
  it('knows a class and an hour as a microphone writes them', () => {
    const lesson = echoOf({ say: 'lesson', class: '7B', day: 'hoje', at: 555 });
    expect(isEcho('7º B hoje às 9h15', lesson)).toBe(true);
    expect(isEcho('sétimo bê hoje às nove e quinze', lesson)).toBe(true);
    expect(isEcho('quem está abaixo no 7B', lesson)).toBe(false);
  });
});
