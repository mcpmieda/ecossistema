import { invented, NOW } from './invented-school';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Known } from '../../src/teachers/home/answers';
import { hear } from '../../src/teachers/home/hearing';
import { orderIn } from '../../src/teachers/home/live/orders';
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
const waits = (text: string, its: Partial<Parameters<typeof waitsFor>[0]> = {}, pace = 1) =>
  waitsFor({ text, heard: hear(text, true, known), isOver: false, ...its }, pace);
const after = (text: string, pace = 1) => waits(text, {}, pace);

describe('the silence that ends a request', () => {
  it.each([
    'quem está abaixo da média no sexto a',
    'quem mais faltou no 7B?',
    'quem tá abaixo no 7B né',
    'espera aí',
    'pode parar',
  ])('is short after the class, and after an order: %s', (text) => {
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

  it('is longer where it is not known to be all', () => {
    expect(after('quem é que')).toBe(2600);
    expect(after('me mostra os alunos')).toBe(1600);
    expect(after('o Davi tirou 7')).toBe(1600);
  });

  it('is short once the browser says that the sentence is over, and not in a list of grades', () => {
    expect(waits('pode parar', { isOver: true })).toBe(300);
    expect(waits('me mostra os alunos', { isOver: true })).toBe(900);
    expect(waits('o 1 tirou 8, o 2 tirou 7', { isOver: true })).toBe(3500);
  });

  it('is the longest while grades are read from a paper, and not for the whole class', () => {
    expect(after('o 1 tirou 8, o 2 tirou 7')).toBe(3500);
    expect(after('o 1 tirou 8, o 2')).toBe(3500);
    expect(after('todo mundo tirou 10')).toBeLessThan(3500);
  });

  it('is short after an answer to the robot', () => {
    expect(waits('não', { heard: null })).toBe(1000);
  });
});

describe('what goes on from the request that had just ended', () => {
  it.each(['no 7C', 'da média', 'e meio', 'pra quinta', '9º ano B', 'abaixo de 60'])(
    'is the end of it: %s',
    (text) => {
      expect(goesOn(text)).toBe(true);
    },
  );

  it.each([
    'quem faltou',
    'na prova o Davi tirou 7',
    'abre o 7C',
    'a Lara tirou 8',
    'média da turma',
    'nota do Davi',
  ])('is another one: %s', (text) => {
    expect(goesOn(text)).toBe(false);
  });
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
    expect(after('quem está abaixo no 7B', 1.4)).toBe(1400);
    expect(after('o 1 tirou 8, o 2 tirou 7', 2)).toBe(5000);
  });
});

describe('what is said to the live voice itself', () => {
  it.each(['espera aí', 'só um minuto', 'peraí que chegou gente aqui', 'já volto', 'robô, calma'])(
    'asks for a moment: %s',
    (text) => {
      expect(orderIn(text)).toBe('hold');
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
    expect(orderIn(text)).toBe('end');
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
    expect(orderIn(text)).toBe('stop');
  });
  it.each(['', '...', 'hum', 'Legendas pela comunidade Amara.org', 'Obrigado por assistir!'])(
    'is nothing that anybody said: "%s"',
    (text) => {
      expect(orderIn(text)).toBe('noise');
    },
  );
  it.each([
    'pera, quem faltou na prova',
    'espera, mostra o Davi',
    'não, pera, era o Davi',
    'desliga o projetor pra mim',
    'já terminei de lançar',
    'quem faltou ontem',
  ])('is none of it: %s', (text) => {
    expect(orderIn(text)).toBeNull();
  });
});
