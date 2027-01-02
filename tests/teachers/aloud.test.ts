import { invented } from './invented-school';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ALOUD_COUNTED_V1,
  ALOUD_DAYS_V1,
  ALOUD_LINES_V1,
  ALOUD_PAGES_V1,
  ALOUD_PERIODS_V1,
  ALOUD_STANDINGS_V1,
  aloudCalledV1,
  aloudTextV1,
  aloudWaysV1,
  numberAloudV1,
  type AloudGradeV1,
  type AloudV1,
} from '../../shared/teachers/aloud-v1';
import { earsBeside, echoOf, withoutEcho, type Echo } from '../../src/teachers/home/aloud/echo';
import type { Mouth } from '../../src/teachers/home/aloud/mouth';
import { aloudOrderIn, type Voice } from '../../src/teachers/home/aloud/orders';
import { phraseOf, type OnPage } from '../../src/teachers/home/aloud/say';
import { toldSaid } from '../../src/teachers/home/aloud/told';
import type { Heard, LiveEars } from '../../src/teachers/home/live/ears';
import { orderIn } from '../../src/teachers/home/live/orders';
import { moveIn } from '../../src/teachers/home/moves';
import type { Draft } from '../../src/teachers/home/new-work/draft';
import { replyIn } from '../../src/teachers/home/new-work/reading';
import { agreedIn } from '../../src/teachers/home/replies';
import { openSchool, SCHOOL } from '../../src/teachers/school';

beforeAll(() => openSchool(invented()));

const COUNTS = [1, 2, 8, 21];
const GRADES: AloudGradeV1[] = [0, 0.5, 7, 7.5, 7.25, 56, 'NF', null];
const PHRASES: AloudV1[] = [
  ...(Object.keys(ALOUD_LINES_V1) as (keyof typeof ALOUD_LINES_V1)[]).map((say) => ({ say })),
  ...ALOUD_COUNTED_V1.flatMap((say) => COUNTS.map((many) => ({ say, many }))),
  ...ALOUD_DAYS_V1.flatMap((day): AloudV1[] => [
    { say: 'lesson', class: '7B', day, at: 555 },
    ...[0, 1, 6].map((many) => ({ say: 'day' as const, day, many, first: 420 })),
  ]),
  ...ALOUD_STANDINGS_V1.flatMap((of) =>
    [0, ...COUNTS].flatMap((many): AloudV1[] => [
      { say: 'class', of, many },
      { say: 'class', of, many, class: '7D' },
      { say: 'class', of, many, class: '9E', isFew: true },
    ]),
  ),
  { say: 'size', class: '8A', many: 28 },
  { say: 'opened', class: '8A' },
  ...ALOUD_PAGES_V1.flatMap((page): AloudV1[] => [
    { say: 'opened', page },
    { say: 'opened', page, class: '6C' },
  ]),
  { say: 'which', among: ['7C', '7D', '9A'] },
  { say: 'which', among: [...ALOUD_PERIODS_V1] },
  ...(['year', 'term', 'mark'] as const).flatMap((of) =>
    GRADES.flatMap((has) =>
      [undefined, 0, 1, 4.5].map((left): AloudV1 => ({
        say: 'student',
        who: ['4'],
        of,
        has,
        left,
      })),
    ),
  ),
  ...GRADES.flatMap((from) => GRADES.map((to): AloudV1 => ({ say: 'mark', who: ['4'], from, to }))),
  ...ALOUD_STANDINGS_V1.flatMap((of): AloudV1[] => [
    { say: 'list', of, who: ['4'] },
    { say: 'list', of, who: ['4', '1', '12'] },
  ]),
  { say: 'who', who: ['4'] },
  { say: 'who', who: ['4', '1', '12'] },
];
/** An invented class, where two are called Ana. */
const CLASS = [
  { id: '1', name: 'ANA PRADO', number: 1, sex: 'F' as const },
  { id: '4', name: 'DAVI ESTEVES LIMA', number: 4, sex: 'M' as const },
  { id: '7', name: 'ANÁ LIMA', number: 7, sex: 'F' as const },
  { id: '9', name: 'ELISA', number: 9, sex: null },
  { id: '12', name: 'BRENO', number: 12, sex: 'M' as const },
];
const called = (id: string) =>
  aloudCalledV1(
    CLASS.find((one) => one.id === id)!,
    CLASS,
  );
const text = (phrase: AloudV1, isBrief = false) => aloudTextV1(phrase, isBrief, called);
/** In every way it is said. */
const everyWay = (phrase: AloudV1, isBrief = false) =>
  Array.from({ length: aloudWaysV1(phrase, isBrief) }, (_, way) =>
    text({ ...phrase, way }, isBrief),
  );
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
    expect(everyWay({ say: 'students', many: 8 })).toEqual([
      'São oito alunos.',
      'Achei oito alunos.',
    ]);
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
  it('tells the answer as somebody would, in more than one way', () => {
    const said = (phrase: AloudV1) => everyWay(phrase);
    expect(said({ say: 'class', of: 'below', many: 2, class: '7D', isFew: true })).toEqual([
      'O sétimo dê está bem, só dois abaixo da média.',
      'No sétimo dê, só dois abaixo da média.',
    ]);
    expect(said({ say: 'class', of: 'blank', many: 1, class: '7D' })[0]).toBe(
      'No sétimo dê, um está sem nota.',
    );
    expect(said({ say: 'class', of: 'below', many: 0, class: '7D' })[1]).toBe(
      'Boa notícia: ninguém abaixo da média no sétimo dê.',
    );
    expect(said({ say: 'class', of: 'recovery', many: 12 })[0]).toBe('Doze estão de recuperação.');
    expect(said({ say: 'day', day: 'hoje', many: 3, first: 420 })).toEqual([
      'Você tem três aulas hoje, a primeira às sete.',
      'Hoje você tem três aulas, a primeira às sete.',
    ]);
    expect(said({ say: 'day', day: 'na segunda', many: 1, first: 555 })[0]).toBe(
      'Você tem uma aula na segunda, às nove e quinze.',
    );
    expect(said({ say: 'day', day: 'amanhã', many: 0 })[0]).toBe('Você está sem aula amanhã.');
    expect(said({ say: 'opened', class: '7D', page: 'notas' })[0]).toBe(
      'Abri as notas do sétimo dê.',
    );
    expect(said({ say: 'opened', class: '7D', page: 'semana' })[0]).toBe('Abri a semana.');
    expect(said({ say: 'which', among: ['7C', '7D'] })).toEqual([
      'Sétimo cê ou sétimo dê?',
      'É o sétimo cê ou o sétimo dê?',
    ]);
    expect(said({ say: 'which', among: ['term3', 'year'] })[0]).toBe(
      'Terceiro trimestre ou ano todo?',
    );
    expect(said({ say: 'saved-grades', many: 8 })).toEqual(['Guardei as oito notas.']);
  });
  it('has the first name and the grade of a student, as they are said', () => {
    const grade = (from: AloudGradeV1, to: AloudGradeV1, id = '4') =>
      text({ say: 'mark', who: [id], from, to });
    expect([
      grade(7, 8),
      grade(7.5, 10, '9'),
      grade(null, 6.25),
      grade('NF', 8),
      grade(7, 'NF'),
      grade(null, 'NF'),
      grade(7.05, null),
      // Two are called Ana.
      grade(7, 8, '1'),
    ]).toEqual([
      'Quer que eu troque o sete do Davi por oito?',
      'Quer que eu troque o sete e meio de Elisa por dez?',
      'O Davi tirou seis vírgula vinte e cinco. Quer que eu lance?',
      'O Davi estava sem fazer. Quer que eu ponha oito?',
      'O Davi ficou sem fazer. Quer que eu tire o sete?',
      'O Davi ficou sem fazer. Quer que eu lance?',
      'Quer que eu tire o sete vírgula zero cinco do Davi?',
      'Quer que eu troque o sete do número um por oito?',
    ]);
    const has = (more: object) =>
      text({ say: 'student', who: ['4'], of: 'year', has: 56, ...more } as AloudV1);
    expect([has({ left: 4 }), has({ left: 1.5 }), has({ left: 0.5 }), has({ left: 0 })]).toEqual([
      'O Davi está com cinquenta e seis no ano, faltam quatro.',
      'O Davi está com cinquenta e seis no ano, falta um e meio.',
      'O Davi está com cinquenta e seis no ano, falta meio ponto.',
      'O Davi está com cinquenta e seis no ano e já tem o mínimo.',
    ]);
    expect(has({ of: 'mark', has: 7.3 })).toBe('O Davi tirou sete vírgula três.');
    expect(text({ say: 'student', who: ['4'], of: 'year', has: 56 }, true)).toBe(
      'Davi, cinquenta e seis.',
    );
    expect(everyWay({ say: 'list', of: 'below', who: ['4', '9'] })).toEqual([
      'O Davi e Elisa estão abaixo da média.',
      'Só o Davi e Elisa estão abaixo da média.',
    ]);
    expect(text({ say: 'who', who: ['1', '7'] })).toBe('Ana ou Aná?');
    expect(text({ say: 'who', who: ['4'] })).toBe('Qual Davi?');
  });
  it('is short: one breath', () => {
    const long = PHRASES.flatMap((phrase) => everyWay(phrase)).filter(({ length }) => length > 90);
    expect(long).toEqual([]);
  });
  it('has no piece that the robot would obey, when it hears itself', () => {
    const texts = [false, true].flatMap((isBrief) =>
      PHRASES.flatMap((phrase) => everyWay(phrase, isBrief)),
    );
    // "É", alone, is also the letter of a class.
    const isLetter = (piece: string) => /^[eé]\P{L}*$/iu.test(piece);
    const obeyed = [...new Set(texts)].flatMap((one) => {
      const words = one.split(' ');
      const pieces = words.flatMap((_, from) =>
        words.slice(from).map((__, more) => words.slice(from, from + more + 1).join(' ')),
      );
      return pieces.filter(
        (piece) =>
          (!isLetter(piece) &&
            agreedIn([piece], { line: 'Posso?', cards: [{ label: 'Sim' }] }) !== null) ||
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
    draft: null,
    ...more,
  });
  const asks = (...labels: string[]) =>
    page({ mood: 'ask', line: 'De qual?', cards: labels.map((label) => ({ label })) });
  const said = (one: OnPage) => {
    const phrase = phraseOf(one);
    return phrase && aloudTextV1(phrase, false, called);
  };
  it('is the answer itself, when the page counted it, and only what it is when it did not', () => {
    expect([
      said(page({ says: { say: 'class', of: 'below', many: 8, class: '7D' } })),
      // It is a page of its own.
      said(page({ kind: 'rest', says: { say: 'opened', class: '7D' } })),
      said(page({})),
      said(page({}, { found: 8 })),
      said(page({ line: 'Ninguém está abaixo.' })),
      // What else may be seen is not asked.
      said(page({ cards: [{ label: 'Ano todo' }] })),
      said(page({ kind: 'saved', line: '8 notas lançadas' })),
      said(page({ kind: 'saved', line: 'Nota corrigida' })),
      said(page({ kind: 'failed', line: 'Não ouvi um pedido. Pode repetir?' })),
      // Claude heard no request either.
      said(page({ line: 'Não ouvi um pedido. Pode repetir?' })),
      said(page({ kind: 'failed', line: 'Ainda não há nota no 3º trimestre.' })),
      said(page({ kind: 'said', line: 'Oi, Helena! Diga as notas.', tip: true })),
      said(page({ kind: 'rest' }, { marks: 2 })),
      said(page({ kind: 'rest' }, { marks: 1, mark: { student: '4', from: 7, to: 8 } })),
      said(page({ kind: 'rest' }, { marks: 2, isMoved: true })),
      said(
        page({
          lesson: {
            day: '2027-03-11',
            id: SCHOOL.lessons.find(({ weekday }) => weekday === 4)!.id,
          },
        }),
      ),
    ]).toEqual([
      'No sétimo dê, oito estão abaixo da média.',
      'Abri o sétimo dê.',
      'Está na tela.',
      'São oito alunos.',
      'Ninguém.',
      'Está na tela.',
      'Guardei as oito notas.',
      'Tudo guardado.',
      'Repita, por favor.',
      'Repita, por favor.',
      'Essa eu fico devendo. O motivo está na tela.',
      'Oi! Em que eu ajudo?',
      'São duas notas. Quer que eu lance?',
      'Quer que eu troque o sete do Davi por oito?',
      'Quer que eu troque essa nota?',
      expect.stringMatching(/^(?:Sexto|Oitavo|Nono) á, amanhã, às /u),
    ]);
  });
  it('is what Claude wrote, unless a piece of it would hush the robot', () => {
    const own = (text: string) => said(page({ says: { say: 'own', text, seal: 'selo' } }));
    expect(own('O Davi vai bem e faltou uma vez.')).toBe('O Davi vai bem e faltou uma vez.');
    expect(own('A turma pediu silêncio na aula.')).toBe('Está na tela.');
    // Nor when it is of what is written on a page of its own.
    const beside = (text: string) =>
      said(page({ kind: 'rest', says: { say: 'own', text, seal: 'selo' } }));
    expect(beside('Com 6 na prova o Davi passa.')).toBe('Com 6 na prova o Davi passa.');
    expect(beside('Com 6 na prova o Davi já chega na média.')).toBe('Está na tela.');
    // It may not be said: only of how many it is.
    expect(toldSaid('O {7B:4} e a {7B:9} mudaram de turma; o {7B:4}, ontem.')).toEqual({
      say: 'students',
      many: 2,
    });
    expect(toldSaid('O {7B:4} mudou de turma.')).toBeUndefined();
  });
  it('asks what the page asks, with what there is to choose from', () => {
    expect([
      said(asks('7C', '7D')),
      said(asks('1º trimestre', 'Ano todo')),
      said(asks('7C', '7D', 'Outra coisa')),
      said(asks('6A', '7C', '7D', '9A')),
      said(asks('Mapa do relevo', 'Relevo')),
      said(asks('Sim, mudar', 'Não')),
      said(asks('Sim, reservar', 'Não')),
    ]).toEqual([
      'Sétimo cê ou sétimo dê?',
      'Primeiro trimestre ou ano todo?',
      'Sétimo cê ou sétimo dê?',
      'Qual você quer?',
      'Qual você quer?',
      'Olhe na tela. Quer que eu faça?',
      'Esse horário está livre. Quer que eu marque?',
    ]);
    const group = SCHOOL.classes[0]!;
    const [alana, breno] = group.students;
    const whom = (doubt: NonNullable<OnPage['doubt']>) =>
      phraseOf(page({ kind: 'rest' }, { doubt }));
    expect(whom([alana!, { ...breno!, name: alana!.name }])).toEqual({
      say: 'who',
      who: [breno!.id],
    });
    expect(whom(group.students.slice(0, 4))).toEqual({ say: 'whom' });
    // One in each class: it is the class that says which.
    const each = SCHOOL.classes.slice(0, 2).map(({ label }) => ({ label, who: `{${label}:4}` }));
    expect(said(page({ mood: 'ask', line: 'De quem você fala?', cards: each }))).toBe(
      'Sexto á ou oitavo á?',
    );
    const cards = [alana!, breno!].map(({ number }) => ({
      label: `aluno ${number}`,
      who: `{${group.label}:${number}}`,
    }));
    expect(phraseOf(page({ mood: 'ask', line: 'De quem você fala?', cards }))).toEqual({
      say: 'who',
      who: [alana!.id, breno!.id],
    });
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

const AT_9_15 = 'Sétimo bê, hoje, às nove e quinze.';
const EIGHT = 'São oito alunos. Estão na tela.';
const CHOOSE = 'Escolha na tela.';
const CONFIRM = 'Olhe na tela. Quer que eu faça?';
const LANCE = 'São oito notas. Quer que eu lance?';
describe('its own voice, among what is heard', () => {
  const isName = (word: string) => ['davi', 'ana', 'elisa', 'breno'].includes(word);
  /** What is left of it, while the phrase is said, or cut, and once it is over. */
  const during = (phrase: string, heard: string) =>
    withoutEcho(heard, echoOf(phrase, isName), false);
  const after = (phrase: string, heard: string) => withoutEcho(heard, echoOf(phrase, isName), true);

  it('is nothing, until each word of it, whatever it says', () => {
    const texts = new Set(
      [false, true].flatMap((isBrief) => PHRASES.flatMap((phrase) => everyWay(phrase, isBrief))),
    );
    const left = [...texts].flatMap((one) => {
      const words = one.split(' ');
      const until = words.map((_, at) => during(one, words.slice(0, at + 1).join(' ')));
      return [...until, after(one, one)].filter(Boolean).map((some) => [one, some]);
    });
    expect(left).toEqual([]);
  });
  it.each([
    [EIGHT, 'são 8 alunos estão na tela'],
    [AT_9_15, '7º B hoje às 9h15'],
    [AT_9_15, 'sétimo bê hoje às 9:15'],
    [CHOOSE, 'escola na tela'],
    [CONFIRM, 'olha na tela quero que eu faço'],
    // "Lança" and "quero", alone, are orders.
    [LANCE, 'são 8 notas quer que eu lança'],
    [CONFIRM, 'quero'],
    ['Quer que eu troque o sete e meio do Davi por oito?', 'quer que eu troca o 7,5 do Davi por 8'],
    [
      'O Davi está com cinquenta e seis no ano, faltam quatro.',
      'O Davi está com 56 no ano faltam 4',
    ],
    [
      'O Davi tirou seis vírgula vinte e cinco. Quer que eu lance?',
      'O Davi tirou 6,25 quer que eu lança',
    ],
    ['No sétimo dê, oito estão abaixo da média.', 'no 7º D 8 estão abaixo da média'],
    ['Sétimo cê ou sétimo dê?', '7C ou 7D'],
    ['Primeiro trimestre ou ano todo?', '1º trimestre ou ano todo'],
    ['Você tem três aulas hoje, a primeira às sete.', 'você tem 3 aulas hoje a primeira às 7h'],
    ['Guardei as vinte e duas notas.', 'guardei as 22 notas'],
  ] as const)('is known as a microphone writes it: %o, %s', (phrase, heard) => {
    expect(during(phrase, heard)).toBe('');
  });
  it.each([
    [CHOOSE, 'sétimo D', 'sétimo D'],
    [CHOOSE, 'escolha sétimo D', 'sétimo D'],
    [CHOOSE, 'escolha na tela o primeiro', 'o primeiro'],
    [EIGHT, 'são 8 alunos quem são eles', 'quem são eles'],
    [CONFIRM, 'olhe na tela quer que eu faça sim', 'sim'],
    // The class that a lesson begins with is no beginning of its own.
    [AT_9_15, 'sétimo D', 'sétimo D'],
    [
      'Quer que eu troque o sete do Davi por oito?',
      'quer que eu troque o 7 do Davi por 8 não',
      'não',
    ],
    ['Quer que eu troque o sete do Davi por oito?', 'o Davi tirou 9', 'o Davi tirou 9'],
    ['Quer que eu troque o sete do Davi por oito?', 'o 7 tirou 9', 'o 7 tirou 9'],
    ['Qual Davi?', 'qual Davi o do 7B', 'o do 7B'],
    // A name that it begins with is no beginning of its own either.
    ['Davi, cinquenta e seis.', 'Davi tirou 8', 'Davi tirou 8'],
    ['Davi ou Breno?', 'Davi do 7B', 'Davi do 7B'],
    ['Dez abaixo da média no sétimo dê.', 'quem são eles', 'quem são eles'],
  ] as const)('leaves what is said over it: %o, %s', (phrase, heard, left) => {
    expect(during(phrase, heard)).toBe(left);
  });
  it.each([
    [EIGHT, 'na tela', ''],
    [EIGHT, 'estão na tela abre o 7B', 'abre o 7B'],
    [EIGHT, '8', '8'],
    [EIGHT, 'alunos do 7B', 'alunos do 7B'],
    [EIGHT, 'mostra na tela', 'mostra na tela'],
    [EIGHT, 'na prova o 3 tirou 8', 'na prova o 3 tirou 8'],
    [LANCE, 'lança', 'lança'],
    [CONFIRM, 'quero', 'quero'],
  ] as const)('is only the end of it once it is over: %o, %s', (phrase, heard, left) => {
    expect(after(phrase, heard)).toBe(left);
  });
});

describe('the microphone while it speaks', () => {
  let heard: Parameters<LiveEars['on']>[0];
  let quiet: () => void;
  let beside: LiveEars;
  let isSpeaking = false;
  let echo: Echo | null = null;
  const mouth = {
    isSpeaking: () => isSpeaking,
    echo: () => echo,
    isAnswer: (text: string) => text === 'sétimo bê',
    obey: vi.fn(),
    hush: vi.fn(() => {
      isSpeaking = false;
      quiet();
    }),
    onQuiet: (tell: () => void) => void (quiet = tell),
  };
  const next = vi.fn();
  const awake = vi.fn();
  const told = { open: vi.fn(), voice: vi.fn(), heard: vi.fn(), lost: vi.fn() };
  const hear = (text: string, others: string[] = []) =>
    heard.heard({ text, others, isWhole: true, isOver: false, cost: 0 } satisfies Heard);
  const taken = () => told.heard.mock.calls.map(([{ text }]) => text as string);
  /** It says all of it, and the room is quiet. */
  const end = () => {
    isSpeaking = false;
    quiet();
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.stubGlobal('window', globalThis);
    [isSpeaking, echo] = [true, echoOf(EIGHT)];
    const ears = {
      next,
      awake,
      stop: vi.fn(),
      on: (handlers: typeof heard) => void (heard = handlers),
    };
    beside = earsBeside(ears as unknown as LiveEars, mouth as unknown as Mouth);
    beside.on(told);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  it('takes nothing of its own voice, and obeys what it is told of it', () => {
    heard.voice();
    for (const text of ['são', 'são 8 alunos', 'são 8 alunos estão na tela']) hear(text);
    vi.advanceTimersByTime(2000);
    expect([taken(), told.voice.mock.calls.length, mouth.hush.mock.calls.length]).toEqual([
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
  it('is quiet for who speaks over it, and hears all of it', () => {
    hear('são 8 alunos');
    hear('são 8 alunos abre o');
    vi.advanceTimersByTime(300);
    expect(mouth.hush).not.toHaveBeenCalled();
    hear('são 8 alunos abre o 7D', ['são 8 alunos abre o 7B']);
    vi.advanceTimersByTime(100);
    expect([mouth.hush.mock.calls.length, told.voice.mock.calls.length, taken()]).toEqual([
      1,
      1,
      ['abre o 7D'],
    ]);
    expect(told.heard.mock.calls[0]![0]).toMatchObject({ others: ['abre o 7B'] });
    // They go on, and the microphone with them: nothing of the request is forgotten.
    expect(next).not.toHaveBeenCalled();
    hear('são 8 alunos abre o 7D na sala');
    expect(taken().at(-1)).toBe('abre o 7D na sala');
  });
  it('does not stop for the request that it answers, which the microphone writes again', () => {
    isSpeaking = false;
    echo = null;
    hear('abre o 7D');
    [isSpeaking, echo] = [true, echoOf('Está na tela.')];
    for (const text of ['abre o 7 D', 'Abre o sétimo D', 'abre o 7D está na tela']) {
      hear(text, ['abre o 7D na']);
      vi.advanceTimersByTime(2000);
    }
    expect([mouth.hush.mock.calls.length, taken()]).toEqual([0, ['abre o 7D']]);
    // And who goes on with it is heard.
    hear('abre o 7D está na tela quem faltou');
    vi.advanceTimersByTime(400);
    expect(mouth.hush).toHaveBeenCalledOnce();
    hear('abre o 7D está na tela quem faltou hoje');
    expect(taken()).toEqual(['abre o 7D', 'abre o 7D quem faltou', 'abre o 7D quem faltou hoje']);
  });
  it('keeps what is said over it when the request before ends meanwhile', () => {
    isSpeaking = false;
    echo = null;
    hear('abre o 8A');
    [isSpeaking, echo] = [true, echoOf('Pronto.')];
    hear('abre o 8 A pronto abre');
    beside.next();
    expect(next).not.toHaveBeenCalled();
    hear('abre o 8 A pronto abre o 9A');
    vi.advanceTimersByTime(400);
    hear('abre o 8 A pronto abre o 9A na sala');
    expect(taken()).toEqual(['abre o 8A', 'abre o 9A', 'abre o 9A na sala']);
    // And that one ends as any other.
    beside.next();
    expect(next).toHaveBeenCalledOnce();
  });
  it('does not stop for a word of its own that was written wrong, and then right', () => {
    hear('sobre');
    vi.advanceTimersByTime(300);
    hear('são 8');
    vi.advanceTimersByTime(2000);
    hear('sobre oito', ['são oito']);
    vi.advanceTimersByTime(2000);
    end();
    expect([mouth.hush.mock.calls.length, taken()]).toEqual([0, []]);
  });
  it('waits for the end of the phrase with a yes, which saves grades', () => {
    hear('isso');
    vi.advanceTimersByTime(300);
    hear('são 8 alunos');
    end();
    expect(taken()).toEqual([]);
    [isSpeaking, echo] = [true, echoOf(CONFIRM)];
    hear('olhe na tela sim');
    vi.advanceTimersByTime(2000);
    expect([mouth.hush.mock.calls.length, taken()]).toEqual([0, []]);
    end();
    expect(taken()).toEqual(['sim']);
  });
  it('still ends the live voice when it is told to, at once', () => {
    const order = ENDS.find((one) => orderIn(one) === 'end')!;
    hear(`são oito alunos ${order}`);
    expect([taken(), mouth.hush.mock.calls.length]).toEqual([[order], 1]);
  });
  it('says no more of what was over it once the live voice ends', () => {
    hear('abre o 7D');
    beside.stop();
    vi.advanceTimersByTime(2000);
    expect(taken()).toEqual([]);
  });
  it('begins again when it ends, and knows what comes late', () => {
    end();
    expect([next.mock.calls.length, awake.mock.calls.length]).toEqual([1, 1]);
    for (const text of ['na tela', 'estão na tela']) hear(text);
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
  it('takes back what turns out to be of its own', () => {
    end();
    for (const text of ['8', '8 alunos']) hear(text);
    expect(taken()).toEqual(['8', '']);
  });
  it('hears an answer also in the words of what it said', () => {
    echo = echoOf(AT_9_15);
    end();
    hear('sétimo bê');
    expect(taken()).toEqual(['sétimo bê']);
  });
  it('keeps the beginning of a request that has a word of the robot in it', () => {
    end();
    next.mockClear();
    for (const text of ['na', 'na prova', 'na prova o 3 tirou 8']) hear(text);
    expect(taken()).toEqual(['na', 'na prova', 'na prova o 3 tirou 8']);
    expect(next).not.toHaveBeenCalled();
  });
  it('tells with the next request what it took for its own voice', () => {
    for (const text of ['são', 'são 8', 'são 8 alunos']) hear(text);
    end();
    hear('na tela');
    beside.next();
    echo = null;
    hear('abre o 7B');
    expect(told.heard.mock.calls.at(-1)![0]).toMatchObject({
      text: 'abre o 7B',
      dropped: ['são 8 alunos', 'na tela'],
    });
    beside.next();
    hear('abre o 7D');
    expect(told.heard.mock.calls.at(-1)![0]).toMatchObject({ dropped: [] });
  });
});
