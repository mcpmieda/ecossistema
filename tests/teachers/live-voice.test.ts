import { invented, NOW } from './invented-school';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Known } from '../../src/teachers/home/answers';
import { hear } from '../../src/teachers/home/hearing';
import { isOfRoom, meantBy, orderIn, type Now } from '../../src/teachers/home/live/for-robot';
import { goesOn, ownPace, waitsFor } from '../../src/teachers/home/live/turn';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';

let known: Known;
beforeAll(() => {
  const [first] = invented().classes;
  const names = ['ANA ROCHA', 'DAVI REIS', 'BRUNO LIMA', 'CAIO REIS', 'LARA LIMA'];
  const students = names.map((name, at) => ({ ...first!.students[at]!, name }));
  openSchool(
    invented({
      classes: ['6A', '7B'].map((code, at) => ({
        ...first!,
        id: String(at + 1),
        classId: code,
        code,
        students,
      })),
    }),
  );
  const termOf = (id: string) =>
    classTerm(SCHOOL.terms[0]!, SCHOOL.classes.find((group) => group.id === id)!.parts);
  known = {
    grades: Object.fromEntries(SCHOOL.classes.map((group) => [group.id, [...group.students]])),
    termOf,
    group: SCHOOL.classes[0]!,
    inSight: true,
    now: NOW,
    booked: [],
    partOf: ({ id }) => termOf(id).parts[1],
  };
});
const heard = (text: string) => hear([text], 'heard', known, { last: null });
const waits = (text: string, its: Partial<Parameters<typeof waitsFor>[0]> = {}, pace = 1) =>
  waitsFor({ text, hearing: heard(text), isFree: false, isOver: false, ...its }, pace);
const after = (text: string, pace = 1) => waits(text, {}, pace).ends;
const QUIET: Now = { isAsked: false, isWaiting: false, sinceLast: Infinity };
const ANSWERED = { sinceLast: 5000 };
const ASKED = { isAsked: true };
const meant = (text: string, now: Partial<Now> = {}) =>
  meantBy(text, heard(text), { ...QUIET, ...now });

describe('the silence that ends a request', () => {
  it.each([
    'quem está abaixo da média',
    'quem está abaixo da média no sexto a',
    'quem mais faltou no 7B?',
    'quem tá abaixo no 7B né',
    'espera aí',
    'pode parar',
  ])('is short after what is whole: %s', (text) => {
    expect(after(text)).toBe(1000);
  });

  it.each([
    'quem está abaixo da média no',
    'quem está abaixo da média e',
    'quem está abaixo da média, é...',
    'quem está abaixo hum',
    'o Davi tirou',
    'na prova coloca',
  ])('is long after what cannot end there: %s', (text) => {
    expect(after(text)).toBe(2600);
  });

  it('is longer while it is not understood, and when a grade may go on', () => {
    expect(after('quem é que')).toBe(2600);
    expect(after('me mostra os alunos')).toBe(1600);
    expect(after('notas')).toBe(1400);
    expect(after('o Davi tirou 7')).toBe(1400);
  });

  it('is not waited for by what changes nothing, unless it cannot end there', () => {
    expect(waits('abre o 7B', { isFree: true })).toEqual({ acts: 400, ends: 1000 });
    expect(waits('notas', { isFree: true })).toEqual({ acts: 650, ends: 1400 });
    expect(waits('quem está abaixo da média no', { isFree: true }).acts).toBe(2600);
    // What puts a grade in waits for all of it.
    expect(waits('o Davi tirou 7').acts).toBe(1400);
  });

  it('is short once the browser says that the sentence is over, and not in a list of grades', () => {
    expect(waits('quem está abaixo da média', { isOver: true }).ends).toBe(300);
    expect(waits('me mostra os alunos', { isOver: true }).ends).toBe(900);
    expect(waits('o 1 tirou 8, o 2 tirou 7', { isOver: true }).ends).toBe(3500);
  });

  it('is the longest while grades are read from a paper, and not for the whole class', () => {
    expect(after('o 1 tirou 8, o 2 tirou 7')).toBe(3500);
    expect(after('o 1 tirou 8, o 2')).toBe(3500);
    expect(after('todo mundo tirou 10')).toBeLessThan(3500);
  });

  it('is short after an answer to the robot', () => {
    expect(waits('não, o outro', { hearing: null }).ends).toBe(1000);
  });
});

describe('what goes on from the request that had just ended', () => {
  it.each(['no 7C', 'da média', 'e meio', 'pra quinta', '9º ano B', 'abaixo de 60'])(
    'is the end of it: %s',
    (text) => {
      expect(goesOn(text)).toBe(true);
    },
  );

  it.each(['quem faltou', 'abre o 7C', 'a Lara tirou 8', 'média da turma', 'nota do Davi'])(
    'is another one: %s',
    (text) => {
      expect(goesOn(text)).toBe(false);
    },
  );
});

describe('the pace of who speaks', () => {
  const after5 = (ms: number, many = 5) => {
    const own = ownPace();
    for (let at = 0; at < many; at += 1) own.paused(ms);
    return own.factor();
  };

  it('changes nothing before it is known', () => {
    expect(after5(3000, 4)).toBe(1);
  });

  it('goes up and down with the stops, never by more than a quarter', () => {
    expect(after5(1000)).toBeGreaterThan(1);
    expect(after5(500)).toBeLessThan(1);
    expect(after5(60_000, 50)).toBe(1.25);
    expect(after5(450, 50)).toBeCloseTo(0.75);
  });

  it('does not count what is only between two words', () => {
    expect(after5(300, 50)).toBe(1);
  });

  it('changes the silence, which never goes over five seconds', () => {
    expect(after('quem está abaixo da média', 1.4)).toBe(1400);
    expect(after('o 1 tirou 8, o 2 tirou 7', 2)).toBe(5000);
  });
});

describe('whom something said in the classroom is for', () => {
  it.each([
    'compara a nota do Davi com a da Lara',
    'o que eu faço com os alunos que estão abaixo',
    'alguém gabaritou a prova',
    'bota dez pra todo mundo que fez a maquete',
    'como é que eu apago uma nota que lancei errado',
    'a outra professora saiu de licença, me diz quem são os que estão com menos de 60%',
    'queria o projetor amanhã depois do recreio',
    'robô, me ajuda aqui com uma coisa',
    'qual é a capital da Bahia, robô',
    'pera, quais alunos do 7B eu preciso chamar pra conversar sobre a nota',
  ])('goes to Claude: %s', (text) => {
    expect(meant(text)).toBe('ask');
  });

  it.each([
    'gente, silêncio',
    'abre o livro na página 30',
    'senta aí',
    'posso ir ao banheiro?',
    'pró, quanto eu tirei',
    'Davi, mostra a tabela pra turma',
    'Lara, você tirou sete na prova',
    'quem terminou a prova pode sair',
    'a recuperação é na segunda',
    'vale quantos pontos',
    'espera o colega voltar',
    'você viu o jogo ontem',
    'meu irmão ganhou um robô',
  ])('stays in the room: %s', (text) => {
    expect(meant(text)).toBe('room');
    expect(meant(text, ANSWERED)).toBe('room');
    expect(meant(text, ASKED)).toBe('room');
  });

  it.each(['e nas outras matérias', 'não, oito e meio', 'repete o último', 'só as meninas'])(
    'goes on from an answer, and only from one: %s',
    (text) => {
      expect(meant(text)).toBe('room');
      expect(meant(text, ANSWERED)).toBe('ask');
    },
  );

  it.each(['tá', 'aham', 'é isso mesmo', 'certo'])('is a yes only to a question: %s', (text) => {
    expect(meant(text)).toBe('murmur');
    expect(meant(text, ASKED)).toBe('ask');
  });

  it.each(['espera aí', 'só um minuto', 'peraí que chegou gente aqui', 'já volto', 'robô, calma'])(
    'asks for a moment: %s',
    (text) => {
      expect(meant(text)).toBe('hold');
    },
  );

  it.each([
    'desligar',
    'Desliga.',
    'desligar ao vivo',
    'pode desligar o ao vivo',
    'robô, desliga',
    'desliga o microfone',
    'encerra a voz ao vivo',
    'para de ouvir agora',
  ])('ends the conversation: %s', (text) => {
    expect(meant(text, ASKED)).toBe('end');
  });

  it.each([
    'pode parar',
    'encerra',
    'tchau robô',
    'robô, para',
    'é só isso, obrigado',
    'desliga a voz',
    'não desliga',
    'desliga não',
  ])('goes on, and says how to end it: %s', (text) => {
    expect(meant(text, ASKED)).toBe('stop');
  });

  it.each([
    'para, menino',
    'tchau',
    'já terminei',
    'para de correr',
    'desliga o celular',
    'desliga isso',
    'desliga o projetor pra mim',
  ])('is no order to the live voice: %s', (text) => {
    expect(['end', 'stop']).not.toContain(meant(text));
  });

  it.each([
    '',
    '...',
    'Legendas pela comunidade Amara.org',
    'Obrigado por assistir!',
    'Tchau, tchau.',
  ])('is nothing that anybody said: "%s"', (text) => {
    expect(meant(text)).toBe('noise');
  });

  it('knows a sound, and a request that begins by asking for a moment', () => {
    expect(meant('hum', ASKED)).toBe('murmur');
    expect(orderIn('pera, quem faltou na prova')).toBeNull();
  });

  it('takes who is to sit where, and not a student who is told to move', () => {
    const isToRoom = (text: string) => isOfRoom(text, heard(text));
    expect(isToRoom('põe o Davi do lado da Ana')).toBe(false);
    expect(isToRoom('troca o Davi de lugar com a Ana')).toBe(false);
    expect(isToRoom('Davi, troca de lugar com a Ana')).toBe(true);
    expect(isToRoom('Davi, senta do lado da Ana')).toBe(true);
    expect(meant('muda o Davi de lugar')).toBe('ask');
    expect(meant('muda de lugar, menino')).toBe('room');
    expect(meant('pode mudar', ASKED)).toBe('ask');
  });

  it('tells the class from a request that the robot would understand alone', () => {
    for (const text of ['gente, quem faltou hoje', 'estudem pra recuperação'])
      expect(isOfRoom(text, heard(text))).toBe(true);
    for (const text of ['turma com mais faltas', 'quem tá bem na minha matéria', 'Davi na prova'])
      expect(isOfRoom(text, heard(text))).toBe(false);
  });
});
