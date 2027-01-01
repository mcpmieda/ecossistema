import { NOW } from './invented-school';
import { afterEach, describe, expect, it } from 'vitest';
import {
  isOver,
  otherFor,
  placeFor,
  type Booking,
  type Free,
} from '../../src/teachers/home/bookings';
import { withoutNamesV1 as withoutNames } from '../../shared/teachers/names-v1';
import { fluent } from '../../src/teachers/home/speech';
import { tipsFor } from '../../src/teachers/home/tips';
import { classIn, partIn, understand, type Reading } from '../../src/teachers/home/understand';
import { classTerm, comingLessons, SCHOOL, type Student } from '../../src/teachers/school';

const [first, second, third] = SCHOOL.classes as [
  (typeof SCHOOL.classes)[number],
  (typeof SCHOOL.classes)[number],
  (typeof SCHOOL.classes)[number],
];
const termOf = (id: string, term = SCHOOL.terms[0]!) =>
  classTerm(term, SCHOOL.classes.find((group) => group.id === id)!.parts);
const TERM = termOf(first.id);
const [CADERNO, PROVA, SIMULADO] = TERM.parts.map(({ id }) => id) as [string, string, string];
const student = (number: number, name: string, marks: Student['marks'] = {}): Student => ({
  id: `s${number}`,
  number,
  name,
  sex: 'F',
  absences: 0,
  marks,
});
const people = [
  student(1, 'Ana Clara Dantas', { [PROVA]: 7 }),
  student(2, 'Ana Luíza Prado'),
  student(3, 'Davi de Moura'),
  student(4, 'João Pedro Lima', { [PROVA]: 'NF' }),
  student(12, 'Zilda Rocha', { [PROVA]: 5 }),
];
/** The request understood with the Prova chosen on the page. */
const said = (text: string, heard = false) => {
  const { reading, part } = understand(fluent(text), people, TERM, TERM.parts[1], heard);
  return { ...(reading ?? ({} as Partial<Reading>)), part: part?.id, isNone: reading === null };
};
/** Each grade as "student=grade". */
const gradesOf = (text: string, heard = false) =>
  said(text, heard).marks?.map(({ number, value }) => `${number}=${value}`) ?? [];

describe('who a request is about', () => {
  it('is each student by their name', () => {
    expect(withoutNames('Davi tirou 7 e joão pedro 8', people)).toBe('#3 tirou 7 e #4 8');
    expect(withoutNames('Ana Luíza tirou 5', people)).toBe('#2 tirou 5');
  });
  it('is found by the sound when the name is written another way', () => {
    const heard = [
      student(5, 'Thessalya Reis'),
      student(6, 'Jhenny Lima'),
      student(7, 'Raissa Prado'),
      student(8, 'Rayssa Moura'),
    ];
    expect(withoutNames('Tessália tirou 7 e Jeni 8', heard)).toBe('#5 tirou 7 e #6 8');
    // Of two, the one written like that; heard as both, the teacher says which.
    expect(withoutNames('Rayssa tirou 7', heard)).toBe('#8 tirou 7');
    expect(withoutNames('Raíça tirou 7', heard)).toBe('Raíça tirou 7');
    expect(withoutNames('Raysa tirou 7', heard)).toBe('#7|#8 tirou 7');
  });
  it.each([
    ['Micael', 'Michael'],
    ['Nicolas', 'Nicholas'],
    ['Raquel', 'Rachel'],
    ['Kauan', 'Kauã'],
  ])('is found also as %s, of who is called %s', (said, name) => {
    expect(withoutNames(`${said} tirou 7`, [student(5, `${name} Lima`)])).toBe('#5 tirou 7');
  });
  it('is nobody in a word that everybody says', () => {
    const like = [student(5, 'Caio Lima'), student(6, 'Eli Reis'), student(7, 'Mel Prado')];
    for (const text of ['quem caiu?', 'ele tirou 8', 'meu horário'])
      expect(withoutNames(text, like, { heard: true })).toBe(text);
    expect(withoutNames('caio tirou 8', like, { heard: true })).toBe('#5 tirou 8');
  });
  it('is everybody who sounds the same, when the browser is who wrote the name', () => {
    const two = [student(5, 'Sofia Reis'), student(6, 'Sophia Lima'), student(7, 'João Victor')];
    expect(withoutNames('Sofia tirou 8', two)).toBe('#5 tirou 8');
    expect(withoutNames('Sofia tirou 8', two, { heard: true })).toBe('#5|#6 tirou 8');
    expect(withoutNames('Sofia Lima tirou 8', two, { heard: true })).toBe('#6 tirou 8');
    // Nothing of a name is left behind for being written another way.
    expect(withoutNames('João Vitor tirou 8', two)).toBe('#7 tirou 8');
  });
  it('is found with an apostrophe or a hyphen in the name', () => {
    const named = [student(8, "Lia D'Ávila Prado"), student(9, 'Ana-Clara Reis')];
    expect(withoutNames("Lia D'Ávila tirou 8", named)).not.toMatch(/vila|lia/iu);
    expect(withoutNames('Ana Clara tirou 8', named)).toBe('#9 tirou 8');
  });
  it('is not a last name that is also a word, without its capital letter', () => {
    const named = [student(9, 'Melina Rocha Dias'), student(10, 'Hugo Vale')];
    expect(withoutNames('faltam quantos dias? a prova vale 8', named)).toBe(
      'faltam quantos dias? a prova vale 8',
    );
    expect(withoutNames('a Dias tirou 7', named)).toBe('a #9 tirou 7');
  });
  it('is every student a name may be of', () => {
    expect(withoutNames('Ana tirou 5', people)).toBe('#1|#2 tirou 5');
    expect(said('Ana tirou 8 e o Davi 7')).toMatchObject({
      doubts: [{ numbers: [1, 2], value: 8 }],
      marks: [{ number: 3, value: 7 }],
    });
  });
});

describe('what a request is about', () => {
  it('is the class it names, or the open one', () => {
    expect(classIn('prova do 9a: 3 tirou 7', first).group).toBe(third);
    expect(classIn('no sexto A o 3 tirou 7', third).group).toBe(first);
    // As it is typed in a hurry, or as the microphone writes it.
    for (const said of ['abre o sexto a', 'abre o 6º ano a.', 'sexto ano, a?', '6º a'])
      expect(classIn(said, third).group).toBe(first);
    expect(classIn('sétimo ano de?', third).label).toBe('7D');
    expect(classIn('mostra o 6 a', third).group).toBe(first);
    expect(classIn('a média do sexto ano a no 1º tri', third).group).toBe(first);
    expect(classIn('do 6 a 9 tirou 7', third).isSaid).toBe(false);
    expect(classIn('quem do nono e do oitavo passou', third).isSaid).toBe(false);
    expect(classIn('do 6 a 9 tiraram 5', second).group).toBe(second);
    expect(classIn('às 8 h eu tenho aula', first).isSaid).toBe(false);
    expect(classIn('Davi tirou 9,6B', first).isSaid).toBe(false);
  });
  it('is none when the class is not of this teacher, and never the open one', () => {
    expect(classIn('7B: o 3 tirou 7', first)).toMatchObject({ group: undefined, label: '7B' });
    expect(classIn('sétimo B: o 3 tirou 7', first).group).toBeUndefined();
  });
  it('is the assessment by its name or by what teachers call it', () => {
    const named = (text: string) => partIn(text, TERM)?.part.id;
    expect(named('o caderno do 3 é 4')).toBe(CADERNO);
    expect(named('a avaliação 2 do 3 é 4')).toBe(SIMULADO);
    expect(named('no teste o 3 tirou 4')).toBe(PROVA);
    expect(named('o 3 tirou 4')).toBeUndefined();
  });
});

describe('the grades of a request', () => {
  it.each([
    ['o 12 tirou 8', ['12=8']],
    ['o 12 tirou dez', ['12=10']],
    ['o 12 é 7,5', ['12=7.5']],
    ['o 12 tirou sete e meio', ['12=7.5']],
    ['o 3 tirou 7 vírgula 5', ['3=7.5']],
    ['nota 8 para o 12', ['12=8']],
    ['8 para o 12 e 7 para o 3', ['12=8', '3=7']],
    ['1 8, 2 7,5', ['1=8', '2=7.5']],
    ['a nota do Davi é 8 e a do João Pedro é 0', ['3=8', '4=0']],
    ['coloca a nota do 4 para 5', ['4=5']],
    ['o Davi não fez, o 12 faltou', ['3=NF', '12=NF']],
    ['o 3 não o fez', ['3=NF']],
    // As it comes to mind: to change one, or with whose it is at the end.
    ['muda a nota do Davi pra 8', ['3=8']],
    ['corrige o Davi de 6 para 7,5', ['3=7.5']],
    ['muda a nota do 4 de 3 pra 5', ['4=5']],
    ['a nota do Davi agora é 8', ['3=8']],
    ['tirou 8 o Davi', ['3=8']],
    ['o 12 tirou 7, não fez a prova o Davi', ['12=7', '3=NF']],
    ['Davi na prova 8', ['3=8']],
    ['põe 8 na prova do Davi', ['3=8']],
    ['coloca 8 na nota do Davi', ['3=8']],
    ['o doze tirou oito', ['12=8']],
    ['número um tirou vinte e cinco', ['1=25']],
    // The same for several, each named.
    ['o Davi e o 12 tiraram 8', ['3=8', '12=8']],
    ['8 pro Davi e pro 12', ['3=8', '12=8']],
    ['8 pro Davi, João Pedro e pro 12', ['3=8', '4=8', '12=8']],
    ['8 pro Davi e 7 pro 12', ['3=8', '12=7']],
    ['8 na prova do Davi e do João Pedro', ['3=8', '4=8']],
    ['o Davi e o João Pedro não fizeram, o 12 tirou 5', ['3=NF', '4=NF', '12=5']],
    ['o Davi tirou 8 e o João Pedro também', ['3=8', '4=8']],
    // Put right.
    ['o Davi, coloca 8', ['3=8']],
    ['errei a do Davi, troca por 7,5', ['3=7.5']],
    ['a nota do Davi é 6 e não 9', ['3=6']],
    ['coloca 8 no Davi', ['3=8']],
    ['acabei de corrigir a prova: Davi 8, o 12 tirou 7', ['3=8', '12=7']],
  ])('are the ones that were said: %s', (text, grades) => {
    expect(gradesOf(text)).toEqual(grades);
    expect(said(text).unread).toBeNull();
  });
  it('are the same as the microphone writes "tirou", which typed may be to take them away', () => {
    expect(gradesOf('o 3, tiro 8, o 12 tira o 7 e meio', true)).toEqual(['3=8', '12=7.5']);
    for (const text of ['do Davi tira o 7', 'põe o Davi com o 4', 'o Davi foi o 1º'])
      expect(said(text).marks ?? []).toEqual([]);
  });
  // Half of a request may be the grade of somebody else: it is all understood, or none of it is taken.
  it.each([
    'o 1 2 e 3 tiraram 8',
    '1, 2 e 3 tirou 8',
    'do 1 ao 3 tiraram 8',
    'todos menos o 3 tiraram 8',
    'o 3 não tirou 8',
    'o 3 com 2 faltas',
    'Davi Souza tirou 8',
    'Xavier tirou 8 e o 3 tirou 7',
    'no trabalho o 3 tirou 8',
    'na prova o 3 tirou 8 e no caderno o 1 tirou 4',
    'no 2º trimestre o 3 tirou 8',
    'o 3 tirou 8,1 tirou 7',
    // A grade for whom, or whose place?
    'coloca a nota do 4 para o 5',
    '4 para 5',
    'troca 3 com 4',
    'troca o Davi com o João Pedro',
    'Davi, coloca 8 pro João Pedro',
    // Of both, or was the first one not heard?
    'o Davi e o João Pedro 8',
    'menos 2 pro Davi',
    'muda o Davi para o 8',
    // Whose is the one in the middle?
    'tirou 8 o Davi tirou 7',
    'apaga o 8 do Davi',
    // Of the two, or of the last one?
    'todo mundo tirou 4 menos o 3 e o 12 que não fizeram',
    'o 3 tirou menos 5',
    'o 3 tirou 8 e reserva o projetor',
    'Quem está quase nos 18,0?',
    // It is what was wrong, and not what it becomes.
    'errei o 8 do Davi',
    'corrige a nota 8 do Davi',
    'muda o 8 do 12',
    '8 pro Davi, errei, 8 pro 12',
    // "Oito... não, nove".
    'o Davi tirou 8 não 9',
    // How many they are, and not the number of one of them.
    '8 pros dois',
    'a nota dos dois é 8',
    'três faltaram',
    'todo mundo tirou 8 menos dois',
    'todo mundo tirou 8 menos 3 que não fizeram',
    'todo mundo tirou 10, menos na prova',
    // One more, or one less.
    'um ponto pro Davi',
    '1 ponto pra todo mundo',
    'o Davi com 1 ponto a menos',
    'o número do Davi é 1',
    'n coloca 8 p davi',
    '8 p davi, joão pedro n',
  ])('are none when something is not understood: %s', (text) => {
    expect(gradesOf(text)).toEqual([]);
    expect(said(text).unread).toBeTruthy();
  });
  it('are none in what is asked, in what was done nor in what is taken away', () => {
    for (const text of [
      'por que o Davi tirou 8',
      'o Davi faltou por quê',
      'o que o Davi não fez',
      'o Davi fez 2 provas',
    ])
      expect([text, said(text).isNone]).toEqual([text, true]);
    expect(gradesOf('do Davi tira 2 pontos', true)).toEqual([]);
  });
  it('go to the assessment that was named', () => {
    expect(said('simulado: o 3 tirou 5').part).toBe(SIMULADO);
    expect(said('o 3 tirou 5').part).toBe(PROVA);
  });
  it('are of the rest only for whoever has none in that assessment', () => {
    expect(gradesOf('na prova 3 tirou 4 e o resto 5')).toEqual(['3=4', '2=5']);
    expect(gradesOf('caderno: o resto 5')).toHaveLength(people.length);
    // All of them but one, who may have another.
    expect(gradesOf('todo mundo tirou 4, menos o 3')).toEqual(['1=4', '2=4', '4=4', '12=4']);
    expect(gradesOf('todos tiraram 4 menos o 3 e o 12')).toEqual(['1=4', '2=4', '4=4']);
    expect(gradesOf('todo mundo tirou 4, menos o 3, que não fez')).toEqual([
      '3=NF',
      '1=4',
      '2=4',
      '4=4',
      '12=4',
    ]);
  });
  it('are of everyone when all are said', () => {
    expect(gradesOf('todos tiraram 5')).toEqual(people.map(({ number }) => `${number}=5`));
  });
});

describe('what is not of grades', () => {
  it('opens a page or shows the class', () => {
    expect(said('volta para a sala').page).toBe('sala');
    expect(said('mostra a régua, por favor').lens).toBe('regua');
    // With a word that nobody knows it may be anything else.
    expect(said('a escola vai abrir amanhã?').isNone).toBe(true);
    expect(said('vai ter aula hoje?').isNone).toBe(true);
    expect(said('não precisa reservar o projetor').isNone).toBe(true);
  });
  it('is not understood without guessing', () => {
    expect(said('bom dia').isNone).toBe(true);
  });
});

describe('where to go', () => {
  it('is a trimester, with the page when it is said', () => {
    const term = (text: string) => [said(text).open?.term, said(text).page];
    expect(term('2 tri')).toEqual([2, null]);
    expect(term('abre as notas do 1º trimestre')).toEqual([1, 'notas']);
    expect(term('vai para o terceiro trimestre')).toEqual([3, null]);
    expect(term('recuperação final')).toEqual([4, 'notas']);
  });
  it('is a page by what teachers call it', () => {
    for (const [text, page] of [
      ['me leva pra planilha de notas', 'notas'],
      ['quero lançar as notas', 'notas'],
      ['cadê o mapa de sala', 'mapa'],
      ['abre o mapa de salas', 'mapa'],
      ['as notas da sala', 'notas'],
      ['abre a sala', 'sala'],
      ['onde cada aluno senta', 'mapa'],
      ['como faço pra ver a minha agenda', 'semana'],
      // Today is when, and not where.
      ['quero lançar as notas hoje', 'notas'],
      ['abre as notas de novo', 'notas'],
      ['abre o mapa da escola', 'escola'],
    ] as const)
      expect([text, said(text).page]).toEqual([text, page]);
    for (const text of [
      'senta',
      'preciso trocar de sala',
      'a escola abre hoje?',
      'coloca um aluno na sala',
    ])
      expect([text, said(text).isNone]).toEqual([text, true]);
  });
  it('is a page by its name alone, and never one of a question', () => {
    expect(said('mudar as notas do').page).toBe('notas');
    expect(said('a semana').page).toBe('semana');
    expect(said('quem não tem notas').page ?? null).toBeNull();
  });
  it('is not a question about the trimester, nor grades in it', () => {
    expect(said('quem passou no 2º trimestre').open ?? null).toBeNull();
    expect(said('no 1 tri o 3 tirou 8').open ?? null).toBeNull();
  });
});

describe('the calendar of the school', () => {
  const saturdays = SCHOOL.saturdays as Set<string>;
  afterEach(() => saturdays.clear());
  const told = (text: string, heard = false) => {
    const { page, line } = said(text, heard);
    return [page, line];
  };

  it('has its Saturdays told at once, of the year, of a month or the one that comes', () => {
    for (const day of ['2027-02-27', '2027-03-13', '2027-04-10', '2027-04-24']) saturdays.add(day);
    const all =
      'Em 2027 há 4 sábados letivos: 27/02, 13/03, 10/04 e 24/04. O próximo é 13 de março.';
    for (const text of [
      'quais são os sábados letivos?',
      'quantos sábados letivos tem no ano',
      'me mostra os sábados eletivos de 2027',
    ])
      expect([text, ...told(text, true)]).toEqual([text, 'calendario', all]);
    for (const [text, line] of [
      ['tem sábado letivo este mês?', 'Em março há 1 sábado letivo: 13/03.'],
      ['tem sábado letivo mês que vem?', 'Em abril há 2 sábados letivos: 10/04 e 24/04.'],
      [
        'quais os sábados letivos de maio',
        'Em maio não há sábado letivo. O próximo é 13 de março.',
      ],
      ['qual é o próximo sábado letivo?', 'O próximo é 13 de março.'],
      ['esse sábado é letivo?', 'Sábado, 13 de março, é letivo.'],
    ])
      expect([text, ...told(text!)]).toEqual([text, 'calendario', line]);
    saturdays.delete('2027-03-13');
    expect(told('sábado é letivo?')[1]).toBe(
      'Sábado, 13 de março, não é letivo. O próximo é 10 de abril.',
    );
  });
  it('opens by its name, and says so when the school has none yet', () => {
    const none = 'O calendário de 2027 ainda não foi cadastrado.';
    expect(told('quais são os sábados letivos?')).toEqual(['calendario', none]);
    expect(told('mostra o calendário do ano')).toEqual(['calendario', none]);
    saturdays.add('2027-03-13');
    for (const text of ['mostra o calendário do ano', 'calendário escolar', 'abre o calendário'])
      expect([text, ...told(text)]).toEqual([text, 'calendario', '']);
  });
  it('is left alone with a word that is not known, or with something else to do', () => {
    saturdays.add('2027-03-13');
    for (const text of [
      'quem faltou no sábado letivo?',
      'cria uma atividade para o sábado letivo',
      'manda o calendário para os pais',
      'o que vai ter no sábado',
    ])
      expect([text, said(text).page ?? null]).toEqual([text, null]);
  });
});

describe('bookings', () => {
  const free = { at: () => ({}) };
  const all = (booking: Booking, ...things: string[]) => ({
    at: () => Object.fromEntries(things.map((id) => [id, booking])),
  });
  const marcos: Booking = { id: 'b', label: '7B', teacher: 'Marcos' };
  const ask = (text: string) => said(text).booking ?? undefined;

  it('understands the thing and the day', () => {
    const wish = (what: string, weekday: number | null, gives = false) => ({
      wish: what,
      weekday,
      class: null,
      gives,
    });
    expect(ask('Reserve o projetor 2 para quinta')).toEqual(wish('projetor-2', 4));
    expect(ask('quero a sala de vídeo amanhã')).toEqual(wish('sala', 4));
    expect(ask('agendar um projetor')).toEqual(wish('projetor', null));
    // It says "reserva" too, and is the other way round.
    expect(ask('cancela a reserva do projetor de quinta')).toEqual(wish('projetor', 4, true));
    expect(ask('não vou usar a sala de vídeo')).toEqual(wish('sala', null, true));
    expect(ask('n quero mais o projetor')).toEqual(wish('projetor', null, true));
    expect(ask('agenda o projetor pra amanhã')).toEqual(wish('projetor', 4));
    expect(ask('tem como reservar o projetor amanhã?')).toEqual(wish('projetor', 4));
    expect(ask('o projetor queimou')).toBeUndefined();
    // As it is said, and as the microphone writes it.
    expect(ask('oi robô, já reserva o projetor pra amanhã por favor')).toEqual(wish('projetor', 4));
    expect(ask('vou precisar da sala de vídeo na segunda-feira')).toEqual(wish('sala', 1));
    expect(ask('reserva o projeto amanhã')).toEqual(wish('projetor', 4));
    expect(ask('não vou usar o projetor amanhã, pode cancelar')).toEqual(wish('projetor', 4, true));
  });
  it('is only what was ordered, with every word of it known', () => {
    for (const text of [
      // Not yet, not here, or not to the robot.
      'reserva o projetor só se chover amanhã',
      'me lembra de reservar o projetor amanhã',
      'acabei de reservar o projetor pra amanhã',
      'devo reservar o projetor amanhã?',
      'é preciso reservar o projetor?',
      'por que reservar o projetor',
      'fala pra Marta reservar o projetor',
      // Of the thing itself.
      'preciso do cabo do projetor',
      'preciso devolver o projetor amanhã',
      'quero comprar um projetor',
      // Another day, another lesson, or more than one.
      'reserva o projetor pra depois de amanhã',
      'reserva a sala de vídeo na próxima quarta',
      'reserva o projetor pra sexta da semana que vem',
      'preciso do datashow amanhã na segunda aula',
      'reserva o projetor pra prova',
      'preciso da sala de vídeo pro simulado',
      'reserva o projetor pra minha última aula de hoje',
      'reserva o projetor pra amanhã e pra sexta',
      'reserva o projetor e a sala de vídeo pra sexta',
      'não quero o projetor, quero a sala de vídeo amanhã',
      // Kept, and not given back.
      'não cancela o projetor de amanhã',
      'não é pra cancelar o projetor',
      'cancela o projetor da Marta amanhã',
    ])
      expect([text, ask(text)]).toEqual([text, undefined]);
  });
  it('takes nothing when it is only asked about: it shows them', () => {
    for (const text of [
      'quem reservou o projetor?',
      'o projetor 2 tá reservado?',
      'tem projetor livre amanhã?',
      'já reservei a sala de vídeo?',
      'consegui reservar o projetor?',
      'mostra as reservas da sala de vídeo',
      'abre a agenda do projetor',
      'quando eu cancelei a reserva do projetor?',
    ])
      expect([text, said(text).page, ask(text)]).toEqual([text, 'semana', undefined]);
  });
  it('takes the next lesson of the class, and never one that is over', () => {
    const place = placeFor(free, 'sala', { group: second.id, weekday: null, now: NOW });
    expect(place).toMatchObject({ day: '2027-03-10', resource: 'video', lesson: { slot: 5 } });
    const [lesson] = comingLessons(NOW);
    expect(isOver(lesson!, NOW)).toBe(false);
    expect(isOver(lesson!, lesson!.lesson.end)).toBe(true);
    expect(isOver({ ...lesson!, day: '2027-03-09' }, NOW)).toBe(true);
  });
  it('goes to the next projector when the first is taken', () => {
    const taken = all(marcos, 'projetor-1');
    const place = placeFor(taken, 'projetor', { group: second.id, weekday: null, now: NOW });
    expect(place).toMatchObject({ resource: 'projetor-2' });
  });
  it('says when there is no lesson and when all is taken', () => {
    expect(placeFor(free, 'video', { group: third.id, weekday: 1, now: NOW })).toBe('none');
    const taken = all(marcos, 'video');
    expect(placeFor(taken, 'video', { group: third.id, weekday: null, now: NOW })).toBe('taken');
  });
  it('offers the other thing for the same lesson or, with all taken, for the next one', () => {
    const when = { group: second.id, weekday: null, now: NOW };
    const found = placeFor(free, 'projetor', when) as Free;
    const { day, lesson } = found;
    expect(otherFor(free, 'projetor', when, found)).toMatchObject({ resource: 'video', day });
    expect(otherFor(free, 'video', when, found)).toMatchObject({ resource: 'projetor-1', day });
    // Taken in that lesson, it is not offered for another one.
    const once = {
      at: (at: string, { slot }: { slot: number }): Record<string, Booking> =>
        at === day && slot === lesson.slot ? { video: marcos } : {},
    };
    expect(otherFor(once, 'projetor', when, found)).toBeNull();
    expect(otherFor(once, 'projetor', when, 'taken')).toMatchObject({ resource: 'video' });
    expect(otherFor(all(marcos, 'video'), 'projetor', when, 'taken')).toBeNull();
    expect(otherFor(free, 'cabo', when, 'taken')).toBeNull();
  });
});

describe('what the robot has to tell', () => {
  const nothing = () => undefined;
  const grades = Object.fromEntries(SCHOOL.classes.map(({ id, students }) => [id, students]));
  const tell = (page: string, now = NOW, term = SCHOOL.terms[0]!) =>
    tipsFor({
      now,
      page,
      group: first,
      grades,
      termOf: (id) => termOf(id, term),
      onClassroom: nothing,
      onGrades: nothing,
      onStudent: nothing,
      onWeek: nothing,
      onAlmost: nothing,
    }).map(({ id }) => id.split(' ')[0]);

  it('starts with the lesson of now', () => {
    expect(tell('hoje')[0]).toBe('aula');
  });
  it('never leads to where the teacher already is', () => {
    expect(tell('sala')).not.toContain('aula');
    expect(tell('hoje')).toContain('prazo');
    expect(tell('semana')).not.toContain('prazo');
  });
  it('has nothing of grades while the trimester is closed', () => {
    expect(tell('hoje', 19 * 60, SCHOOL.terms[1]!)).toEqual([]);
  });
});
