import { NOW } from './invented-school';
import { describe, expect, it } from 'vitest';
import {
  isOver,
  otherFor,
  placeFor,
  type Booking,
  type Free,
} from '../../src/teachers/home/bookings';
import { maskerV1, type NamedV1 } from '../../shared/teachers/names-v1';
import { tipsFor } from '../../src/teachers/home/tips';
import { classIn, partIn } from '../../src/teachers/home/named';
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
/** With each name of the class changed for the number in the call, and "#1|#2" when it is of both. */
const withoutNames = (text: string, students: readonly NamedV1[], { heard = false } = {}) =>
  maskerV1([students], { refOf: ({ number }) => `#${number}`, heard })(text);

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
    // Nor does anybody hear how a name ends, an "e" from an "i" or a W from a U or a V.
    const ends = [
      student(1, 'Davi Reis'),
      student(2, 'Sibelyn Lima'),
      student(3, 'Wanderley Prado'),
    ];
    for (const [said, number] of [
      ['David', 1],
      ['Sibely', 2],
      ['Uanderlei', 3],
      ['Vanderlei', 3],
    ])
      expect(withoutNames(`${said} tirou 8`, ends, { heard: true })).toBe(`#${number} tirou 8`);
    expect(withoutNames('David tirou 8', ends)).toBe('David tirou 8');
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

describe('bookings', () => {
  const free = { at: () => ({}) };
  const all = (booking: Booking, ...things: string[]) => ({
    at: () => Object.fromEntries(things.map((id) => [id, booking])),
  });
  const marcos: Booking = { id: 'b', label: '7B', teacher: 'Marcos' };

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
