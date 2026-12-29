import { describe, expect, it } from 'vitest';
import { isOver, placeFor, type Booking, type ResourceId } from '../../src/teachers/home/bookings';
import { tipsFor } from '../../src/teachers/home/tips';
import {
  guess,
  instructions,
  marksSoFar,
  read,
  withoutNames,
} from '../../src/teachers/home/understand';
import {
  CLASSES,
  classOf,
  LESSONS,
  TERMS,
  TODAY,
  type Student,
} from '../../src/teachers/sample-data';

const student = (number: number, name: string, marks: Partial<Student['marks']> = {}): Student => ({
  id: `s${number}`,
  number,
  name,
  sex: 'F',
  absences: 0,
  marks: { atividades: null, avaliacao: null, simulado: null, ...marks },
});
const people = [
  student(1, 'Ana Clara Dantas', { avaliacao: 7 }),
  student(2, 'Ana Luíza Prado'),
  student(3, 'Davi de Moura'),
  student(4, 'João Pedro Lima', { avaliacao: 'NF' }),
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
    const [group] = CLASSES;
    const sent = instructions({
      request: withoutNames('Davi de Moura tirou 7', people),
      group: group!,
      students: people,
      term: TERMS[0]!,
      mark: 'avaliacao',
      page: 'sala',
      waiting: '',
    });
    for (const { name } of people)
      for (const word of name.split(' ').filter((part) => part.length > 2))
        expect(sent).not.toMatch(new RegExp(`\\b${word}\\b`, 'u'));
  });
});

describe('grades said without Claude', () => {
  it('gives the rest only to whoever has no grade', () => {
    expect(guess('3 tirou 4 e o resto 5', people)?.marks).toEqual([
      { number: 3, value: 4 },
      { number: 2, value: 5 },
    ]);
  });
  it('gives everyone the same when all are said', () => {
    expect(guess('todos tiraram 5', people)?.marks.map(({ number }) => number)).toEqual([
      1, 2, 3, 4,
    ]);
  });
  it('waits for the teacher when a name is of two', () => {
    expect(guess('#1|#2 tirou 8', people)?.doubt).toEqual({ numbers: [1, 2], value: 8 });
  });
  it('does not invent what it did not understand', () => {
    expect(guess('bom dia', people)).toBeNull();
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
  const noon = 12 * 60;
  const held = (time: string, at: Partial<Record<ResourceId, Booking>>) => ({
    at: (asked: string) => (asked === time ? at : {}),
  });
  const free = { at: () => ({}) };
  const [first] = LESSONS.filter((lesson) => !isOver(lesson, noon));
  const group = first!.group.id;

  it('understands the thing and the day', () => {
    expect(guess('Reserve o projetor 2 para quinta', people)?.booking).toEqual({
      wish: 'projetor-2',
      weekday: 4,
    });
    expect(guess('quero a sala de vídeo amanhã', people)?.booking).toEqual({
      wish: 'video',
      weekday: TODAY.weekday + 1,
    });
    expect(guess('agendar um projetor', people)?.booking).toEqual({
      wish: 'projetor',
      weekday: null,
    });
    expect(guess('o projetor queimou', people)).toBeNull();
  });
  it('takes the next lesson of the class, and never one that is over', () => {
    const place = placeFor(free, 'video', { group, weekday: null, now: noon });
    expect(place).toEqual({ lesson: first, resource: 'video' });
  });
  it('goes to the next projector when the first is taken', () => {
    const taken = held(first!.id, { 'projetor-1': { label: '6A', teacher: 'Marcos' } });
    expect(placeFor(taken, 'projetor', { group, weekday: null, now: noon })).toEqual({
      lesson: first,
      resource: 'projetor-2',
    });
  });
  it('says when there is no lesson and when all is taken', () => {
    expect(placeFor(free, 'video', { group, weekday: 1, now: noon })).toBe('none');
    const all = { at: () => ({ video: { label: '6A', teacher: 'Marcos' } }) };
    expect(placeFor(all, 'video', { group, weekday: null, now: noon })).toBe('taken');
  });
});

describe('what the robot has to tell', () => {
  const nothing = () => undefined;
  const grades = Object.fromEntries(CLASSES.map(({ id, students }) => [id, students]));
  const current = LESSONS.find(({ weekday }) => weekday === TODAY.weekday)!;
  const tell = (page: string, now = current.start + 5, term = TERMS[0]!) =>
    tipsFor({
      now,
      page,
      group: classOf(current.group.id),
      grades,
      term,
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
    expect(tell('semana')).not.toContain('prazo');
  });
  it('has nothing of grades while the trimester is closed', () => {
    const closed = tell('hoje', 19 * 60, TERMS[1]!);
    expect(closed).toEqual([]);
  });
});
