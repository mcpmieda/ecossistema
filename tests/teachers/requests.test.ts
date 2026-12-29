import { NOW } from './invented-school';
import { describe, expect, it } from 'vitest';
import { isOver, placeFor, type Booking } from '../../src/teachers/home/bookings';
import { tipsFor } from '../../src/teachers/home/tips';
import {
  classIn,
  guess,
  instructions,
  marksSoFar,
  partIn,
  read,
  withoutNames,
} from '../../src/teachers/home/understand';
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
  ...{ id: `s${number}`, number, name, sex: 'F', absences: 0 },
  marks,
});
const people = [
  student(1, 'Ana Clara Dantas', { [PROVA]: 7 }),
  student(2, 'Ana Luíza Prado'),
  student(3, 'Davi de Moura'),
  student(4, 'João Pedro Lima', { [PROVA]: 'NF' }),
];

describe('what leaves the school in a request', () => {
  it('changes each name for the number in the call', () => {
    expect(withoutNames('Davi tirou 7 e joão pedro 8', people)).toBe('#3 tirou 7 e #4 8');
    expect(withoutNames('Ana Luíza tirou 5', people)).toBe('#2 tirou 5');
  });
  it('keeps every student a name may be of', () => {
    expect(withoutNames('Ana tirou 5', people)).toBe('#1|#2 tirou 5');
  });
  it('sends no name, with the class and the request together', () => {
    const sent = instructions({
      request: withoutNames('Davi de Moura tirou 7', people),
      ...{ group: first, students: people, term: TERM, part: TERM.parts[1] },
      ...{ page: 'sala', waiting: '' },
    });
    for (const { name } of people)
      for (const word of name.split(' ').filter((part) => part.length > 2))
        expect(sent).not.toMatch(new RegExp(`\\b${word}\\b`, 'u'));
  });
});

describe('what a request is about', () => {
  it('is the class it names, or the open one', () => {
    expect(classIn('prova do 9a: 3 tirou 7', first)).toBe(third);
    expect(classIn('do 6 a 9 tiraram 5', second)).toBe(second);
  });
  it('is the assessment by its name or by what teachers call it', () => {
    const named = (text: string) => partIn(text, TERM)?.id;
    expect(named('o caderno do 3 é 4')).toBe(CADERNO);
    expect(named('a avaliação 2 do 3 é 4')).toBe(SIMULADO);
    expect(named('no teste o 3 tirou 4')).toBe(PROVA);
    expect(named('o 3 tirou 4')).toBeUndefined();
  });
});

describe('grades said without Claude', () => {
  it('gives the rest only to whoever has no grade', () => {
    expect(guess('na prova 3 tirou 4 e o resto 5', people, TERM)?.marks).toEqual([
      { number: 3, value: 4 },
      { number: 2, value: 5 },
    ]);
  });
  it('gives everyone the same when all are said', () => {
    expect(guess('todos tiraram 5', people, TERM)?.marks.map(({ number }) => number)).toEqual([
      1, 2, 3, 4,
    ]);
  });
  it('waits for the teacher when a name is of two', () => {
    expect(guess('#1|#2 tirou 8', people, TERM)?.doubt).toEqual({ numbers: [1, 2], value: 8 });
  });
  it('does not invent what it did not understand', () => {
    expect(guess('bom dia', people, TERM)).toBeNull();
  });
});

describe('what Claude answers', () => {
  it('reads the grades that have come before the end', () => {
    expect(marksSoFar('{"notas":[{"n":1,"v":7.5},{"n":2,"v":"NF"},{"n":3')).toEqual([
      { number: 1, value: 7.5 },
      { number: 2, value: 'NF' },
    ]);
  });
  it('drops what is not in the format', () => {
    const reading = read(
      '{"tela":"cofre","notas":[{"n":1,"v":-2},{"n":2,"v":6}],"reserva":{"o":"piscina","dia":3}}',
    );
    expect(reading).toMatchObject({
      page: null,
      marks: [{ number: 2, value: 6 }],
      booking: null,
    });
    expect(read('sem formato')).toBeNull();
  });
  it('reads a booking and only a day of the week', () => {
    const booking = (dia: unknown) =>
      read(JSON.stringify({ reserva: { o: 'projetor-2', dia } }))?.booking;
    expect(booking(4)).toEqual({ wish: 'projetor-2', weekday: 4 });
    expect(booking(9)).toEqual({ wish: 'projetor-2', weekday: null });
  });
});

describe('bookings', () => {
  const free = { at: () => ({}) };
  const all = (booking: Booking, ...things: string[]) => ({
    at: () => Object.fromEntries(things.map((id) => [id, booking])),
  });
  const marcos: Booking = { id: 'b', label: '7B', teacher: 'Marcos' };
  const ask = (text: string) => guess(text, people, TERM)?.booking;

  it('understands the thing and the day', () => {
    expect(ask('Reserve o projetor 2 para quinta')).toEqual({ wish: 'projetor-2', weekday: 4 });
    expect(ask('quero a sala de vídeo amanhã')).toEqual({ wish: 'sala', weekday: 4 });
    expect(ask('agendar um projetor')).toEqual({ wish: 'projetor', weekday: null });
    expect(ask('o projetor queimou')).toBeUndefined();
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
});

describe('what the robot has to tell', () => {
  const nothing = () => undefined;
  const grades = Object.fromEntries(SCHOOL.classes.map(({ id, students }) => [id, students]));
  const tell = (page: string, now = NOW, term = SCHOOL.terms[0]!) =>
    tipsFor({
      ...{ now, page, group: first, grades, termOf: (id) => termOf(id, term) },
      ...{ onClassroom: nothing, onGrades: nothing, onStudent: nothing },
      ...{ onWeek: nothing, onAlmost: nothing },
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
