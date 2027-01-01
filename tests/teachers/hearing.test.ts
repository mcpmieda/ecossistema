import { invented, NOW } from './invented-school';
import { beforeAll, describe, expect, it } from 'vitest';
import type { AssistantActionV1 } from '../../shared/teachers/assistant-v1';
import type { Known } from '../../src/teachers/home/answers';
import { readAction } from '../../src/teachers/home/actions';
import { hear, listener } from '../../src/teachers/home/hearing';
import { chosenIn } from '../../src/teachers/home/replies';
import { alikeIn, learn } from '../../src/teachers/home/soundalikes';
import { apart, soundsOf } from '../../src/teachers/home/sounds';
import type { Reading } from '../../src/teachers/home/understand';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';

/*
 * What the microphone wrote for real, in Portuguese, when these requests were said to it: slowly, fast,
 * slurred or with a class talking around.
 */
const CODES = ['6A', '6B', '6C', '7A', '7B', '7C', '7D', '8A', '8B', '8C', '8D', '9A', '9B', '9C'];
let known: Known;
beforeAll(() => {
  const [first] = invented().classes;
  const names: Record<number, string> = { 9: 'THESSALYA PRADO', 10: 'JHENNY LIMA' };
  // Ten of them, each with a name of their own.
  const students = first!.students
    .slice(0, 10)
    .map((one) => ({ ...one, name: names[one.number] ?? one.name }));
  openSchool(
    invented({
      classes: CODES.map((code, at) => ({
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
/** What is made of what was heard: the class it opens, the question, the grades or what may be touched. */
const made = (heard: string | string[], last: AssistantActionV1 | null = null, more = {}) => {
  const talk = { last, isGoingOn: last !== null };
  const {
    alone,
    heard: found,
    is,
    choices,
  } = hear([heard].flat(), 'heard', { ...known, ...more }, talk);
  const { reading, did, isRead } = alone;
  const marks = typeof reading === 'object' ? reading?.marks : undefined;
  return {
    opens: is !== 'doubt' && isRead && !did && found.said.named ? found.target.label : null,
    did,
    marks: marks?.map(({ number, value }) => `${number}=${value}`),
    isRead: isRead && is !== 'doubt',
    is,
    choices: choices.map(({ label }) => label),
    says: choices.map(({ says }) => says),
  };
};

describe('what a request sounds like', () => {
  it('is the same however it is written', () => {
    expect(soundsOf('cesto a')).toBe(soundsOf('sexto A'));
    expect(soundsOf('9º c')).toBe(soundsOf('nono cê'));
    expect(soundsOf('abriu')).toBe(soundsOf('abre o'));
    const far = (said: string) => apart(soundsOf('eu não sei'), soundsOf(said));
    expect(far('nono c')).toBeLessThan(far('nono b'));
    expect(far('nono c')).toBeLessThan(far('oitavo c'));
  });
  it.each([
    ['Abre pra mim o nono ano c.', '9C'],
    ['Abre pra mim o nono ano ser.', '9C'],
    ['Abre o cesto a.', '6A'],
    ['Abre o cisto, há.', '6A'],
    ['Abriu cesto ano c.', '6C'],
    ['Abril, oitavo ano, seg.', '8C'],
    ['Abre as notas do Itaú b?', '8B'],
    ['Eu quero ouvir o sétimo ano a.', '7A'],
  ])('opens the class: %s', (heard, label) =>
    expect(made(heard)).toMatchObject({ is: 'sure', opens: label }),
  );
  it.each([
    ['abre pra mim eu não sei', '9C', []],
    ['Abriu o 71 b.', '7B', ['7D']],
    ['Vai para oitavo dia.', '8D', ['8B']],
    ['Abre o Setúbal.', '7B', ['6B']],
  ])('opens the nearest class, with the next one there: %s', (heard, opens, choices) =>
    expect(made(heard)).toMatchObject({ is: 'guess', opens, choices }),
  );
  it('opens the whole year, which is not a year of the school', () => {
    const opened = (heard: string) => {
      const { alone } = hear([heard], 'heard', known, { last: null, isGoingOn: false });
      return typeof alone.reading === 'string' ? alone.reading : alone.reading?.open?.term;
    };
    expect(opened('mostra o ano todo do 9A')).toBe(5);
    expect(opened('sai do ano, volta pro primeiro tri')).toBe(1);
    expect(opened('abre o 9A')).toBeUndefined();
    expect(opened('muda o ano')).toBeUndefined();
  });
  it('asks which one when only the year was heard, or when two are as near', () => {
    const year = made('Abre o nono ano.');
    expect(year).toMatchObject({ is: 'doubt', opens: null });
    expect(year.choices).toEqual(['9A', '9B', '9C']);
    expect(year.says).toEqual(['Abre o 9A.', 'Abre o 9B.', 'Abre o 9C.']);
    const { is, choices } = made('Quem precisa de ajuda no sexto verde?');
    expect(is).toBe('doubt');
    expect(choices).toContain('6B');
  });
  it('is the question it sounds like', () => {
    const below = { do: 'students', classes: ['7C'], of: 'missing' };
    expect(made('Quinta abaixo da média no sétimo c.').did).toMatchObject(below);
    expect(made('Quem um fez a prova?').did).toMatchObject({ of: 'undone', part: 'Prova' });
    expect(made('Quem não fez o simulador?').did).toMatchObject({ part: 'Simulado' });
    expect(made('Qual turma tapioca?').choices).toEqual(['Qual turma tá pior?']);
  });
  it('is of the student it sounds like, and the teacher says so when it is not so near', () => {
    expect(made('Tessaria tirou 6.').marks).toEqual(['9=6']);
    expect(made('Dini tirou 4 e meio.')).toMatchObject({
      is: 'doubt',
      choices: ['Jhenny', 'Davi'],
      says: ['Jhenny tirou 4 e meio.', 'Davi tirou 4 e meio.'],
    });
  });
});

describe('what is heard right', () => {
  it('stays as it is: the grade is not a class, nor a class where none is said', () => {
    expect(made('na prova o Davi tirou sete e meio').marks).toEqual(['4=7.5']);
    for (const said of [
      'na prova o Davi tirou set e meio',
      'bom dia robô',
      'apaga tudo aí',
      'bota todo mundo na mesa',
      'que dia eu tenho aula com essa turma mesmo',
      'sexta eu largo antes de vocês',
      // Said to who is in the room: it does not sound like "sem nota".
      'número 4 senta por favor',
    ])
      expect(made(said)).toMatchObject({ is: 'sure', isRead: false, choices: [] });
  });
  it.each([
    // Of the number in the call, or of anything.
    'mostra o número 6',
    'abre a ficha do 9',
    'e a outra turma?',
    'nota 8',
    'põe 8',
    'o certo é 8',
    'dá 8 pra ele',
    'vem cá',
    'silêncio',
    'cancela',
    'quem é o diretor?',
    'qual é a minha turma mais falante',
    'quem mais faltou no nome lá',
    'Irnitrou 9,6.',
  ])('is not taken for a class, nor for a student: %s', (said) => {
    const { opens, marks = [], choices, isRead, did } = made(said);
    expect({ opens, marks, choices }).toEqual({ opens: null, marks: [], choices: [] });
    // The sixth of the class is somebody.
    expect(isRead).toBe(did !== null);
  });
  it.each([
    // They are what they are, and none sounds like a class of theirs.
    'Abre os avisos.',
    'Abre o sistema.',
    'Muda de turma.',
    'Tenta de novo.',
    '8 pros dois.',
    'O 6 é do Davi.',
    'O Davi tirou 8 não 9.',
    'Quero o projeto pronto na sexta.',
    'Preciso do projeto de ciências amanhã.',
    // Said to him.
    'Entendeu, Davi?',
    'Peraí, Davi.',
    // One of them is of the class that was said, and the other is not.
    'O 3 tirou 8 e no 7A o 5 tirou 9.',
    'Todo mundo tirou 10, no 7A também.',
  ])('is left for Claude: %s', (said) =>
    expect(made(said)).toMatchObject({ opens: null, did: null, isRead: false }),
  );
  it('is of the class that was said, and not of the page of today', () => {
    expect(made('Abre o 7A hoje.')).toMatchObject({ opens: '7A', isRead: true });
    const { alone } = hear(['abre o 7A hoje'], 'typed', known, { last: null });
    expect(alone.reading).toBeNull();
    expect(made('Como tá o nono a hoje?').did).toMatchObject({ do: 'classes', classes: ['9A'] });
  });
  it('is booked for the class that was said or is in sight, and for none without one', () => {
    const booked = (said: string, inSight = true) => {
      const { alone, heard } = hear([said], 'typed', { ...known, inSight }, { last: null });
      const { reading, isRead } = alone;
      const booking = typeof reading === 'object' ? reading?.booking : null;
      return isRead && booking ? [heard.target.label, booking.weekday] : null;
    };
    expect(booked('reserva o projetor pra amanhã')).toEqual(['6A', 4]);
    expect(booked('reserva o projetor pro nono a amanhã')).toEqual(['9A', 4]);
    expect(booked('reserva o projetor pra amanhã', false)).toBeNull();
    expect(booked('reserva o projetor pro 7B amanhã', false)).toEqual(['7B', 4]);
  });
  it('is a grade of nobody without a class, or after a list', () => {
    expect(made('O 5 tirou 8.').marks).toEqual(['5=8']);
    expect(made('O 5 tirou 8.', null, { inSight: false }).isRead).toBe(false);
    expect(made('O Davi do 7A tirou 8.', null, { inSight: false }).marks).toEqual(['4=8']);
    const list = made('Quem não fez a prova?').did;
    expect(made('Bota zero pra todos.').marks).toHaveLength(10);
    expect(made('Bota zero pra todos.', list).isRead).toBe(false);
    // Nor after another class than the one in sight, unless it is said.
    const other = made('Falta nota no 8A?').did;
    expect(made('Então lança zero pra todos.', other).isRead).toBe(false);
    expect(made('Então lança zero pra todos.').marks).toHaveLength(10);
  });
  it('is of whoever has the number in the call', () => {
    expect(made('como está o número 4?').did).toMatchObject({ do: 'student', who: ['{6A:4}'] });
    expect(made('o aluno 4 passou?').did).toMatchObject({ do: 'student', who: ['{6A:4}'] });
    expect(made('o número 4 tirou 8').marks).toEqual(['4=8']);
    expect(made('quantas faltas o 4 tem?').did).toMatchObject({ do: 'student', who: ['{6A:4}'] });
    // There are ten of them.
    expect(made('como está o número 14?')).toMatchObject({ did: null, isRead: false });
  });
  it('is asked of which class, when none is in sight', () => {
    const away = made('me mostra o número 3', null, { inSight: false }).did;
    expect(away).toMatchObject({ do: 'ask', line: 'O número 3 de qual turma?' });
    expect(away).toHaveProperty('choices.0', 'Me mostra o número 3 do 6A');
    expect(made('me mostra o número 45', null, { inSight: false }).did).toBeNull();
    expect(made('o número 3 tirou 8', null, { inSight: false }).did).toBeNull();
  });
  it('opens all the grades, however much of the page they take', () => {
    for (const said of ['ver todas as notas na tela toda', 'quero ver todas as notas']) {
      const { alone } = hear([said], 'heard', known, { last: null });
      expect([said, alone.reading]).toMatchObject([said, { page: 'notas' }]);
    }
    expect(made('mostra as notas de todas as turmas').isRead).toBe(false);
  });
  it('is the grade of who was just told, and of nobody after anything else', () => {
    const last = made('me fala do número 5').did;
    for (const said of [
      'avaliação ela tirou dois',
      'na prova ele tirou 2',
      'a prova dela foi 2',
      'coloca dois na nota da prova',
    ])
      expect([said, made(said, last).did]).toMatchObject([
        said,
        { do: 'grade', marks: [{ who: '{6A:5}', value: 2 }] },
      ]);
    for (const said of ['coloca 2 pra todo mundo na prova', 'coloca 2 no número 3 na prova'])
      expect([said, made(said, last).did]).toEqual([said, null]);
    const list = made('quem mais faltou?').did;
    for (const before of [null, list])
      expect(made('coloca dois na nota da prova', before)).toMatchObject({ isRead: false });
    // Of this class is of the one in sight.
    expect(made('no simulado dessa turma todo mundo tirou três').marks).toHaveLength(10);
  });
  it('lights who is asked about in the grades, and not in a page of their own', () => {
    const last = made('me fala do número 5').did;
    const seen = (said: string, before: AssistantActionV1 | null, more = {}) => {
      const talk = { last: before, isGoingOn: before !== null };
      const { reading } = hear([said], 'heard', { ...known, ...more }, talk).alone;
      return typeof reading === 'object' ? reading : null;
    };
    for (const more of [{}, { inSight: false }]) {
      const there = { page: 'notas', found: [{ number: 5 }] };
      expect(seen('deixa eu ver ele nas notas', last, more)).toMatchObject(there);
      expect(seen('mostra o número 5 do 6A na tabela de notas', null, more)).toMatchObject(there);
      expect(seen('deixa eu ver ele nas notas', last, more)).not.toHaveProperty('draws');
    }
    expect(seen('como ele tá nas notas?', last)?.page).not.toBe('notas');
  });
  it.each([
    ['mostra o nono a não ser', '9C'],
    ['mostra o sétimo a não sê', '7C'],
    ['abre o oitavo a no c', '8C'],
    ['mostra o sexto anos é', '6C'],
    ['mostra o nono a não ser na tela', '9C'],
    ['abre o oitavo a noite', '8D'],
    ['abre o sétimo a não dê', '7D'],
    ['abre o sétimo ano de', '7D'],
    ['abre o nono a não vê', '9B'],
    ['abre o nono anu a', '9A'],
  ])('is the class that the microphone spread over other words: %s', (heard, label) =>
    expect(made(heard)).toMatchObject({ opens: label }),
  );
  it('is no class when something is left out of it', () => {
    expect(made('quem passou no nono a não ser').did).toMatchObject({ classes: ['9C'] });
    for (const said of [
      'mostra o nono a não ser o 9B',
      'abre o nono a não ser que chova',
      'mostra o nono a não ser quem passou',
      'a sala do sétimo a não sei',
    ])
      expect([said, made(said).isRead]).toEqual([said, false]);
  });
  it('is the same grade asked and told: the page says what there is, or takes it', () => {
    for (const said of ['O Davi tirou 8?', 'O Davi tirou 8'])
      expect(made(said)).toMatchObject({ is: 'sure', marks: ['4=8'] });
    expect(made('O Davi não fez a prova?').did).toMatchObject({ do: 'student', part: 'Prova' });
    expect(made('O Davi não fez a prova').marks).toEqual(['4=NF']);
  });
  it('is the first guess of the microphone that makes sense', () => {
    expect(made(['abre pra mim eu não sei', 'abre pra mim o nono C'])).toMatchObject({
      is: 'sure',
      opens: '9C',
    });
    // The likeliest comes first, when it does.
    expect(made(['Davi tirou 4', 'Davi tirou 3']).marks).toEqual(['4=4']);
    // A grade is the number, and of who was named, in what was thought of first.
    expect(made(['Davi tirou 7 na prósita', 'Davi tirou 6 na prova'])).toMatchObject({
      isRead: false,
    });
    expect(made(['Davi tirou 7 na prósita', 'Davi tirou 7 na prova']).marks).toEqual(['4=7']);
    expect(made(['Dafi tiro 7 na prósita', 'Jhenny tirou 7 na prova']).marks).toEqual(['10=7']);
    expect(made(['Davi tiro 7 na prósita', 'Jhenny tirou 7 na prova']).isRead).toBe(false);
  });
  it('is never of a class of somebody else without asking', () => {
    const { is, choices } = made('abre o 9D');
    expect(is).toBe('doubt');
    expect(choices).toContain('9B');
  });
  it('goes on from the answer that is on the page, and opens none for it', () => {
    const last = made('quem mais faltou?').did;
    const next = (isGoingOn: boolean) =>
      hear(['e hoje?'], 'typed', known, { last, isGoingOn }).alone;
    expect(next(true)).toMatchObject({ isRead: false, reading: null });
    expect(next(false).reading).toMatchObject({ page: 'hoje' });
  });
  it('is not changed when it was typed, nor when the teacher said it was something else', () => {
    const typed = hear(['abre o cesto a'], 'typed', known, { last: null });
    expect(typed.alone.isRead).toBe(false);
    const other = hear(['abre pra mim eu não sei'], 'else', known, { last: null });
    expect(other).toMatchObject({ is: 'sure', choices: [], alone: { isRead: false } });
    // Who reads it next knows what else it sounds like, and none of what it is not.
    expect(other.near).not.toContain('9C');
    // Not even where another piece of it sounds like that too.
    const [asks, refuses] = (['heard', 'else'] as const).map((how) =>
      hear(['quem precisa de ajuda no sexto verde?'], how, known, { last: null }),
    );
    const labels = asks!.choices.map(({ label }) => label);
    expect(labels).toContain('6B');
    expect(refuses!.near).not.toHaveLength(0);
    expect(refuses!.near.filter((name) => labels.includes(name))).toEqual([]);
  });
  it('gives nobody a second grade by the sound', () => {
    expect(made('Thessalya tirou 8').marks).toEqual(['9=8']);
    expect(made('Tessaria tirou 3').marks).toEqual(['9=3']);
    expect(made('Thessalya tirou 8 Tessaria tirou 3').marks).toEqual([]);
  });
  it('is not lost with what the device does not know how to read', () => {
    localStorage.setItem(`portal-do-professor-nomes ${SCHOOL.teacher.oid}`, 'lixo');
    expect(made('Tessaria tirou 6.').marks).toEqual(['9=6']);
    localStorage.clear();
  });
});

describe('several classes at once', () => {
  const alone = (said: string, last: AssistantActionV1 | null = null) =>
    hear([said], 'typed', known, { last, isGoingOn: last !== null }).alone;
  const asked = (said: string, last: AssistantActionV1 | null = null) => {
    const { did } = alone(said, last);
    return did && 'classes' in did ? `${did.do} ${(did.classes ?? []).join(' ')}` : did;
  };
  it.each([
    ['onde ficam o 7A e o 7B?', 'rooms 7A 7B'],
    ['qual a sala do 6A, 7B e 9C', 'rooms 6A 7B 9C'],
    ['qual sala fica o 6A o 6B o 6C e o 7D', 'rooms 6A 6B 6C 7D'],
    ['a sala do 7A e a do 7B', 'rooms 7A 7B'],
    ['O 7ºA, B E C FICAM ONDE', 'rooms 7A 7B 7C'],
    ['qual a sala do sétimo a e do sétimo b', 'rooms 7A 7B'],
    // What is asked of each of them is said again.
    ['a sala do 7A, a sala do 7B e a sala do 8C', 'rooms 7A 7B 8C'],
    ['em que sala fica o 7A e em que sala fica o 7B', 'rooms 7A 7B'],
    ['o 7C e o 7D são na mesma sala?', 'rooms 7C 7D'],
    ['quais as salas dos oitavos e dos nonos', 'rooms 8A 8B 8C 8D 9A 9B 9C'],
    ['quem tá abaixo no 7A, no 7B e no 8A?', 'students 7A 7B 8A'],
    ['quem mais faltou no 7a e b', 'students 7A 7B'],
    ['quem passou no sexto, sétimo e nono ano', 'students 6A 6B 6C 7A 7B 7C 7D 9A 9B 9C'],
    ['quantos alunos tem o 6A e o 6B?', 'classes 6A 6B'],
    ['quantos alunos tem o sexto ano e o nono', 'classes 6A 6B 6C 9A 9B 9C'],
    ['o que falta lançar no 6a e no 7a', 'classes 6A 7A'],
    ['como estão o 7A e o 7B?', 'classes 7A 7B'],
    ['compara o 7A, o 7B e o 7C', 'classes 7A 7B 7C'],
    // Whatever is between them, none is left out.
    ['qual é melhor, 7A, 7B ou 7C?', 'classes 7A 7B 7C'],
    ['o 7A tá melhor que o 7B e o 7C?', 'classes 7B 7C 7A'],
    ['compara o 7A com o 7B', 'classes 7A 7B'],
    ['7A x 7B quem tá melhor', 'classes 7A 7B'],
    // An "a" at the end is one of them, and before the next one it is not.
    ['quem tá abaixo no 8B e A?', 'students 8B 8A'],
    ['a sala do 8B e a do 9A', 'rooms 8B 9A'],
    ['quem tá abaixo na sétima a e na oitava b', 'students 7A 8B'],
    // The years, and only the ones that were said.
    ['onde ficam as turmas do 8 ano', 'rooms 8A 8B 8C 8D'],
    ['a sala de cada turma do sexto e do nono', 'rooms 6A 6B 6C 9A 9B 9C'],
    ['quem tá abaixo em todos os sextos?', 'students 6A 6B 6C'],
    ['médias dos nonos', 'classes 9A 9B 9C'],
    ['quem tá abaixo do 6B ao 7B?', 'students 6B 6C 7A 7B'],
    // Who is the best there, and which of them is.
    ['quem é o melhor do 6A e do 6B?', 'students 6A 6B'],
    ['quem tá melhor, o 6A ou o 6B?', 'classes 6A 6B'],
    ['total de alunos do 8a e 8b juntos', 'classes 8A 8B'],
    ['onde é que ficam o 7A e o 7B', 'rooms 7A 7B'],
    ['me diz uma coisa, como que tá o 7A e o 7B', 'classes 7A 7B'],
  ])('is of all of them: %s', (said, wanted) => expect(asked(said)).toBe(wanted));
  it('goes on to others, and from them', () => {
    const { did } = alone('quem tá abaixo no 7B?');
    expect(asked('e no 8A e no 8B?', did)).toBe('students 8A 8B');
    expect(asked('8A e 8B', did)).toBe('students 8A 8B');
    expect(asked('e o 7C e o 7D?', alone('onde fica o 7B?').did)).toBe('rooms 7C 7D');
    expect(asked('e quem mais faltou?', alone('quem tá abaixo no 7A e no 7B?').did)).toBe(
      'students 7A 7B',
    );
    // Also with another one in sight, unless it is of that one.
    expect(asked('quem são os piores?', alone('como estão o 7A e o 7B?').did)).toBe(
      'students 7A 7B',
    );
    expect(asked('quem falta mais aqui?', did)).toBe('students ');
    const { did: rooms } = alone('qual a sala do 7D e do 8A?');
    expect(asked('e a média deles?', rooms)).toBe('classes 7D 8A');
    expect(asked('quem tá abaixo nessas duas?', rooms)).toBe('students 7D 8A');
    expect(asked('e no total?', alone('quantos alunos tem o 7A e o 7B?').did)).toBe(
      'classes 7A 7B',
    );
    expect(asked('e com o 7C?', alone('compara o 7A e o 7B').did)).toBe('classes 7A 7B 7C');
    // In the same trimester, but in the final recovery there is none.
    const second = alone('quem tá abaixo no 7A e no 7B no 2º trimestre?').did;
    expect(alone('e a média?', second).did).toMatchObject({ when: '2', of: 'share' });
  });
  it.each([
    ['compara o 7A, o 7B e o 7E', '7E'],
    ['faz um resumo do 7B e do 9D pra reunião', '9D'],
    ['do 6A ao 6D quem está abaixo', '6D'],
    ['o 7A tá melhor que o 6D?', '6D'],
    ['o sexto d e o 7A', '6D'],
    ['7A: o 3 tirou 8 e o 9 faltou', null],
    ['quem faltou na 8a aula', null],
  ])('is of none when one of them is not theirs, and says which: %s', (text, label) => {
    for (const how of ['typed', 'heard'] as const) {
      const { heard } = hear([text], how, known, { last: null });
      expect(heard.isLost ? heard.label : null).toBe(label);
    }
  });
  it('is no grade and no page after them, but for whom it is said', () => {
    const { did } = alone('quantos alunos tem o 7A e o 7B?');
    expect(alone('todo mundo tirou dez', did)).toMatchObject({ isRead: false });
    expect(alone('e pro 7B', did)).toMatchObject({ isRead: false, did: null });
    expect(alone('7B', did)).toMatchObject({ isRead: true, did: null });
  });
  it('is not of somebody who sounds like it, when the class was heard', () => {
    const [here, other] = [SCHOOL.classes[4]!, SCHOOL.classes[3]!];
    const students = known.grades[here.id]!.map((one, at) =>
      at ? one : { ...one, name: 'Mikaelly Prado' },
    );
    const grades = { ...known.grades, [here.id]: students };
    expect(other.label).toBe('7A');
    const { marks } = made('a mikaelly do sétimo a tirou oito', null, { grades, group: here });
    expect(marks ?? []).toEqual([]);
  });
  it.each([
    ['falta nota no sétimo a e no b', ['7A', '7B']],
    ['quem tá abaixo no sétimo a b c e d', ['7A', '7B', '7C', '7D']],
    ['qual a média do 9 a e do b', ['9A', '9B']],
    ['média do sétimo cê com o dê', ['7C', '7D']],
    ['quem tá abaixo do sétimo a ao dê', ['7A', '7B', '7C', '7D']],
    ['quem tá abaixo no 7-A e 7-B', ['7A', '7B']],
  ])('is of all of them out loud: %s', (said, classes) =>
    expect(made(said)).toMatchObject({ is: 'sure', did: { classes } }),
  );
  it.each([
    'o três tirou oito no nono a e no b',
    'o três do oitavo a e do b tirou oito',
    'o três tirou oito no sétimo b e no a',
    'todo mundo do nono a e b tirou dez',
    'o três tirou oito no sexto a ou no c',
    'reserva o projetor pro sétimo a e c amanhã',
    'reserva o projetor pro oitavo a não pro b',
    'cancela o projetor do nono a e do c',
    'reserva o projetor pra minha turma e pro 7A amanhã',
    'reserva o projetor no 7A e no C amanhã',
    'abre o sexto a e o c',
    'mostra as notas do oitavo a e do b',
    'quando é a aula do nono a e do c',
    // The letter as it is said, and years.
    'reserva o projetor pro sétimo cê e pro dê amanhã',
    'todo mundo do sétimo cê e do dê tirou oito',
    'reserva o projetor pro sexto e pro sétimo amanhã',
    'todo mundo do sexto e sétimo ano tirou oito',
    // Two orders, and a "sexta" that is the 6A or the day.
    'cancela o projetor do 7A e reserva na sexta',
    'cancela o projetor da sexta A',
  ])('is of none of them alone: %s', (said) => {
    expect(made(said)).toMatchObject({ isRead: false, did: null, choices: [], opens: null });
    expect(alone(said)).toMatchObject({ isRead: false, did: null });
  });
  it.each([
    'reserva o projetor pro sétimo amanhã',
    'reserva o projetor pro sétimo ano na terça',
    'o três tirou oito no sétimo na prova',
    // What comes after the year is a word, and no letter.
    'nota oito pra todo mundo do sétimo na prova',
    'todo mundo da sétima série tirou oito na prova',
    'todo mundo da sétima tirou oito na prova',
    'cancela o projetor da sétima',
    'abre o sétimo pra lançar nota',
    'quantos alunos o sétimo tem',
  ])('is asked which one, when only the year was said: %s', (said) =>
    expect(made(said, null, { inSight: false })).toMatchObject({
      is: 'doubt',
      choices: ['7A', '7B', '7C', '7D'],
    }),
  );
  it('is still one class, with other letters and numbers around', () => {
    expect(made('7A: o 3 tirou 8 e o 5 tirou 7')).toMatchObject({
      opens: '7A',
      marks: ['3=8', '5=7'],
    });
    expect(made('o 6 e o 7 do 7B tiraram 8')).toMatchObject({ opens: '7B', marks: ['6=8', '7=8'] });
    expect(made('abre o sétimo a')).toMatchObject({ opens: '7A' });
  });
  it.each([
    // Never more than one class for a grade, a booking or a page.
    'todos do 7A e do 7B tiraram 10',
    'o 3 do 7A e o 5 do 7B tiraram 8',
    'reserva o projetor pro 7A e pro 7B',
    'abre o 7A e o 7B',
    'que dia eu dou aula no 7A e no 7B?',
    // Each of them has its own question, or something else is between them.
    'quem passou no 7A e quem reprovou no 7B',
    'qual a sala do 7A e a média do 7B?',
    'quem saiu do 7A e foi pro 7B',
    'não é a sala do 7B é a do 8A',
    'quem tá abaixo nos sextos e quem passou nos nonos',
    'quem tá abaixo no 7A e aqui?',
    'quem tá abaixo na turma A do sexto e do sétimo?',
    'quem tá abaixo no 7A D?',
    // Of how many they are, or of somebody, and not of how they are.
    'qual é a maior turma, o 7A ou o 7B?',
    'a maior nota é do 7A ou do 7B?',
    '7A ou 7B?',
    // It is a grade, or the place in the call.
    'quem tirou 7 e 8 no sexto ano',
  ])('is for Claude: %s', (said) =>
    expect(alone(said)).toMatchObject({ isRead: false, did: null }),
  );
});

describe('a name as the microphone writes it', () => {
  it('is asked about when it was spread over words of every day, and only then', () => {
    const spread = (said: string) =>
      seen(said, 'heard', { here: ['Luana da Raíça', 'Davi Reis', 'Mirela Anaí'], there: [] });
    for (const said of [
      'me mostra a lua na raiz aí',
      'deixa eu ver a lua na raça aí',
      // A grade too: the teacher says whose it is.
      'a lua na raça tirou 8 na prova',
    ]) {
      const { is, choices, missed } = spread(said);
      const labels = choices.map(({ label }) => label);
      expect([said, is, labels]).toEqual([said, 'doubt', ['Luana Raíça']]);
      expect(missed).toMatch(/^lua na ra/u);
    }
    for (const said of [
      'deixa eu ver as minhas turmas',
      'deixa eu ver os meus documentos',
      'como está a lua?',
      'fala com as meninas',
    ])
      expect([said, spread(said).choices]).toEqual([said, []]);
  });
  it('tells whoever reads it next who sounds like a piece of it, and how much', () => {
    const people = (names: string[]) =>
      names.map((name, at) => ({ ...SCHOOL.classes[0]!.students[at]!, number: at + 1, name }));
    const nobody = Object.fromEntries(SCHOOL.classes.map(({ id }) => [id, []]));
    const [six, nine] = ['6A', '9A'].map((one) =>
      SCHOOL.classes.find(({ label }) => label === one)!,
    );
    const grades = {
      ...nobody,
      [nine!.id]: people(['Luana da Raíça', 'Davi Reis']),
      [six!.id]: people(['Luan Lima']),
    };
    const alike = (said: string, more = {}) => {
      const at = { ...known, group: nine!, grades, ...more };
      return alikeIn(listener(at, true).listen(said), at);
    };
    const [who, ...others] = alike('põe a lua na raça pra conversar com a diretora');
    expect(who).toMatchObject({ of: '{9A:1}', piece: 'lua na raça' });
    expect(who!.alike).toBeGreaterThan(0.6);
    expect(others).toEqual([]);
    // Without a class in sight they are of all of theirs, and a class may be what was said.
    expect(alike('chama o loano aí', { inSight: false }).map(({ of }) => of)).toContain('{6A:1}');
    expect(alike('leva o cesto há pra quadra')).toContainEqual(
      expect.objectContaining({ of: '6A', piece: 'cesto há' }),
    );
    // Who was heard right is in it already, and no name goes.
    expect(JSON.stringify(alike('põe o Davi pra conversar'))).not.toMatch(/davi/iu);
    expect(alike('quem tá abaixo da média?')).toEqual([]);
  });
  it('is at once whoever the teacher said that it was, but for a grade', () => {
    const own = (said: string) => seen(said, 'heard', { here: ['Luana Raíça', 'Davi Reis'] });
    learn(own('me mostra a lua na raça').choices[0]!.teaches!);
    expect(own('me mostra a lua na raça')).toMatchObject({ is: 'sure', who: ['{9A:1}'] });
    expect(own('a lua na raça tirou 8 na prova')).toMatchObject({ is: 'doubt' });
  });
  /** Of the 9A, in sight, and of the 6A. */
  const HERE = ['Walisson Prado', 'Mikael Lima', 'Ruan Reis', 'Tales Moura', 'Thalles Prado'];
  const THERE = ['Alisson Reis', 'Juan Moura', 'Michel Lima'];
  const seen = (
    heard: string,
    how: 'heard' | 'else' | 'typed' = 'heard',
    {
      here: own = HERE,
      there: others = THERE,
      inSight = true,
      shown = undefined as string[] | undefined,
      last = null as AssistantActionV1 | null,
    } = {},
  ) => {
    const [there, here] = [SCHOOL.classes[0]!, SCHOOL.classes.find(({ label }) => label === '9A')!];
    const peopleOf = (names: string[]) =>
      names.map((name, at) => ({ ...there.students[at]!, id: name, number: at + 1, name }));
    const nobody = Object.fromEntries(SCHOOL.classes.map(({ id }) => [id, []]));
    const grades = { ...nobody, [there.id]: peopleOf(others), [here.id]: peopleOf(own) };
    const at = { ...known, group: here, grades, inSight, shown };
    const { is, choices, alone, near, missed } = hear([heard], how, at, { last });
    const { did, reading } = alone;
    const cards = typeof reading === 'object' ? reading?.cards : undefined;
    const marks = typeof reading === 'object' ? reading?.marks : undefined;
    const doubts = typeof reading === 'object' ? reading?.doubts : undefined;
    const who = did?.do === 'student' ? did.who : (marks ?? []);
    return { is, choices, who, doubts, near, did, cards, missed, isRead: alone.isRead };
  };
  it('is first of who is in the class in sight, and then of another one', () => {
    const { is, choices } = seen('Como está o Alisson?');
    expect(is).toBe('doubt');
    expect(choices.map(({ label }) => label)).toEqual(['Walisson', 'Alisson de outra turma']);
    expect(choices.map(({ says }) => says)).toEqual([
      'Como está o Walisson?',
      'Como está o Alisson?',
    ]);
    // The same with a grade: nothing goes in before the teacher says whose it is.
    expect(seen('Alisson tirou 8').choices[0]).toMatchObject({ says: 'Walisson tirou 8' });
  });
  it('is at once who the teacher said it was the last time, in that class', () => {
    learn(seen('Como está o Alisson?').choices[0]!.teaches!);
    expect(seen('Como está o Alisson?')).toMatchObject({ is: 'sure', who: ['{9A:1}'] });
    expect(seen('Alisson tirou 8')).toMatchObject({ is: 'sure', who: [{ number: 1, value: 8 }] });
    localStorage.clear();
    expect(seen('Como está o Alisson?').is).toBe('doubt');
  });
  it('is whoever sounds the same, however it is written', () => {
    expect(seen('Como está o Juan?')).toMatchObject({ is: 'sure', who: ['{9A:3}'] });
    expect(seen('Rua antiro 8').who).toEqual([{ number: 3, value: 8 }]);
    // Of two who sound the same, the teacher always says which.
    expect(seen('Como está o Tales?').who).toEqual(['{9A:4}|{9A:5}']);
    expect(seen('Tales tirou 8').doubts).toEqual([{ numbers: [4, 5], value: 8 }]);
    // Also when only one of them was touched.
    const [choice] = seen('Pales tirou 8').choices;
    expect(choice).toMatchObject({ label: 'Tales ou Thalles', how: 'heard' });
    expect(seen(choice!.says).doubts).toEqual([{ numbers: [4, 5], value: 8 }]);
  });
  it('is of nobody any more once the teacher says that it is something else', () => {
    const { who, near, choices } = seen('Alisson tirou 8', 'else');
    expect({ who, choices }).toEqual({ who: [], choices: [] });
    expect(near).not.toContain('Walisson');
  });
  /** With a W, a KS and an N at the end, one that is said as it is not written, and two that are nearly one. */
  const HARD = [
    'Wadikson Prado',
    'Hamilson Lima',
    'Valdemi Reis',
    'Valdemir Moura',
    'Eduardo Reis',
  ];
  const hard = (heard: string, how: 'heard' | 'typed' = 'heard') =>
    seen(heard, how, { here: HARD, there: ['Mikaelly Prado', 'Gislan Reis'] });
  it.each([
    // The W is said as a V and as a U, the KS is written as an X, and nobody hears where it ends.
    ['me fala sobre o adixo', 1],
    ['como está o Vadikson?', 1],
    ['Uadiquisson', 1],
    // An H that is blown.
    ['me mostra o Ramilson', 2],
  ])('is who is there, by each way the name is said: %s', (heard, number) =>
    expect(hard(heard)).toMatchObject({ is: 'sure', who: [`{9A:${number}}`] }),
  );
  it('is of both, when nobody hears the difference', () => {
    expect(hard('como está o Valdemir?').who).toEqual(['{9A:3}|{9A:4}']);
    expect(hard('Valdemir tirou 8').doubts).toEqual([{ numbers: [3, 4], value: 8 }]);
    // Typed, it is who was written.
    expect(hard('Valdemir tirou 8', 'typed').who).toEqual([{ number: 4, value: 8 }]);
  });
  it('is asked about when it is only near, or may be a girl of almost the same name', () => {
    const labels = (heard: string) => hard(heard).choices.map(({ label }) => label);
    expect(labels('me fala sobre o Banixo')[0]).toBe('Wadikson');
    expect(labels('Eduarda tirou 8')).toEqual(['Eduardo']);
    // Who is not in the class is told apart by the one they are in.
    expect(labels('me fala sobre a Mirraeli')).toEqual(['Mikaelly, 6A']);
  });
  it.each([
    'o mundo tirou 8',
    'me fala sobre o projetor',
    'como está a série?',
    'o oitavo tirou 8',
  ])('is nobody in what is no name: %s', (heard) => expect(hard(heard).choices).toEqual([]));
  it('says which name was heard, when it is of nobody, and none of what is no name', () => {
    expect(hard('me fala sobre o Banixo')).toMatchObject({ is: 'doubt', missed: 'Banixo' });
    expect(seen('Como está o Alisson?').missed).toBeUndefined();
    expect(hear(['Abre o nono ano.'], 'heard', known, { last: null }).missed).toBeUndefined();
  });
  /** Drawn in an answer: two of the 9A and one of the 6A, on a page of no class. */
  const DRAWN = { inSight: false, shown: ['{9A:3}', '{6A:3}', '{9A:5}'] };
  it.each([
    ['o 5', ['{9A:5}']],
    ['me mostra o número 5', ['{9A:5}']],
    ['abre o 3 do 6A', ['{6A:3}']],
    ['e o aluno 3 do nono a?', ['{9A:3}']],
    // Of two of them, the teacher says which.
    ['o três', ['{9A:3}|{6A:3}']],
  ])('is who has the number, of who is drawn: %s', (said, who) => {
    for (const how of ['typed', 'heard'] as const)
      expect(seen(said, how, DRAWN)).toMatchObject({ is: 'sure', who });
  });
  it('is of the trimester of the answer, and a number that is not there is something else', () => {
    const last = made('quem tá abaixo no 2º trimestre?').did;
    expect(seen('o 5', 'typed', { ...DRAWN, last }).did).toMatchObject({ when: '2' });
    for (const said of ['o 9', 'o 5 tirou 8', 'os 5 melhores', '5', 'o 5 do 7A'])
      expect([said, seen(said, 'typed', DRAWN).who]).toEqual([
        said,
        expect.not.arrayContaining(['{9A:5}']),
      ]);
  });
  it('is first of who is drawn, and then of any of theirs, with the class', () => {
    const two = { here: ['Gislan Reis'], there: ['Mikaelly Prado', 'Gislan Lima'], inSight: false };
    expect(seen('como está o Gislan?', 'heard', two).who).toEqual(['{6A:2}|{9A:1}']);
    const drawn = { ...two, shown: ['{9A:1}'] };
    expect(seen('como está o Gislan?', 'heard', drawn).who).toEqual(['{9A:1}']);
    expect(
      seen('me fala sobre a Mirraeli', 'heard', drawn).choices.map(({ label }) => label),
    ).toEqual(['Mikaelly, 6A']);
  });
  it('has the grade of a name of two classes, once the teacher says which', () => {
    const two = { here: ['Gislan Reis'], there: ['Ana Prado', 'Gislan Lima'], inSight: false };
    for (const how of ['typed', 'heard'] as const) {
      const { did, cards, isRead } = seen('Gislan tirou 8 na prova', how, two);
      expect(did).toMatchObject({ do: 'grade', marks: [{ who: '{6A:2}|{9A:1}', value: 8 }] });
      expect(isRead).toBe(true);
      expect(cards!.map(({ who }) => who)).toEqual(['{6A:2}', '{9A:1}']);
    }
    // With anything that is not understood, it is not taken.
    expect(seen('Gislan tirou 8 e meio a mais', 'typed', two)).toMatchObject({ isRead: false });
    expect(seen('Gislan e Ana tiraram 8', 'typed', two)).toMatchObject({ isRead: false });
  });
});

describe('a year alone', () => {
  /** With no class in sight, as in the school in 3D. */
  const alone = (said: string, more: Partial<Known> = { inSight: false }) => {
    const { is, alone: its } = hear([said], 'heard', { ...known, ...more }, { last: null });
    const { reading } = its;
    return is === 'sure' && its.isRead && reading && typeof reading === 'object'
      ? [reading.line, ...reading.cards.map(({ label }) => label)]
      : [];
  };
  it.each(['7', 'sete', 'sétimo', 'o sétimo', '7º ano', 'abre o 7', 'turma do sétimo'])(
    'is one of the classes that the teacher has in it: %s',
    (said) => {
      expect(alone(said)).toEqual(['7º A, 7º B, 7º C ou 7º D?', '7A', '7B', '7C', '7D']);
    },
  );
  it('says what they have when it is none of theirs', () => {
    const { classes } = SCHOOL;
    SCHOOL.classes = classes.filter(({ label }) => !label.startsWith('7'));
    const told = alone('sétimo');
    SCHOOL.classes = classes;
    expect(told).toEqual([expect.stringMatching(/^Você não dá aula no 7º ano\. As suas são /u)]);
  });
  it.each(['7', 'o 7', 'o sétimo'])('may be somebody of the class in sight: %s', (said) => {
    expect(alone(said, { inSight: true })).not.toContain('7A');
  });
  it.each(['sexta', '12', 'o 7 tirou 8', 'sétimo D', 'às 7'])('is not %s', (said) => {
    expect(alone(said)).not.toContain('7A');
  });
  it('is answered with the letter', () => {
    const cards = ['7A', '7C', '7D'].map((label) => ({ label }));
    const meant = (said: string) => chosenIn([said], cards, known, { isSpoken: true });
    expect(['D', 'o dê', 'é o D', 'letra C', 'a', 'sétimo D', 'o segundo'].map(meant)).toEqual([
      [2],
      [2],
      [2],
      [1],
      [0],
      [2],
      [1],
    ]);
    expect(['B', 'abre o D', 'Davi'].map(meant)).toEqual([null, null, null]);
  });
});
it('offers no class that is not of the teacher, whatever Claude thinks of', () => {
  const choices = ['Abre o 7A', 'Abre o 7E', 'Notas do 7B e do 7F', 'Ver quem é o 7 do 6A'];
  const { cards } = readAction({ do: 'ask', line: 'Qual?', choices }, known) as Reading;
  expect(cards.map(({ label }) => label)).toEqual(['Abre o 7A', 'Ver quem é o 7 do 6A']);
});
