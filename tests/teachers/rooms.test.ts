import './invented-school';
import { describe, expect, it } from 'vitest';
import { desksOf, planOf, seatsFor, type Point } from '../../src/teachers/home/plans';
import { SCHOOL_ROOMS } from '../../src/teachers/home/school-rooms';
import { seated, seatName } from '../../src/teachers/home/seating';
import {
  hasStarted,
  levelIn,
  meanOf,
  nameIn,
  parallelOf,
  standingOf,
} from '../../src/teachers/home/standing';
import { classTerm, SCHOOL, type Student } from '../../src/teachers/school';

const ROOMS = Object.keys(SCHOOL_ROOMS).map(Number);
const students = (count: number): Student[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `s${index}`,
    number: index + 1,
    name: `Aluno ${index + 1}`,
    sex: 'M',
    absences: 0,
    marks: {},
  }));

describe('the eight rooms', () => {
  it.each(ROOMS)('room %i has the same desks from the door and on a phone', (room) => {
    const door = planOf(room, 'door');
    const phone = planOf(room, 'phone');
    expect(phone.seats).toHaveLength(door.seats.length);
    expect(phone.across).toBe(door.across);
    expect(door.seats.length % door.across).toBe(0);
    for (const [x, y] of [...door.seats, ...phone.seats]) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(100);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(100);
    }
  });
  it('draws a class without a room in one of them', () => {
    expect(planOf(undefined, 'door').light).toBeTruthy();
    expect(planOf(99, 'phone').light).toBeTruthy();
  });
  it('finds a place on the floor for a class larger than its room', () => {
    for (const room of ROOMS) {
      const plan = planOf(room, 'door');
      const many = seatsFor(plan, plan.seats.length + 7);
      expect(many.length).toBeGreaterThanOrEqual(plan.seats.length + 7);
      expect(many.slice(0, plan.seats.length)).toEqual(plan.seats);
      expect(new Set(many.map(String)).size).toBe(many.length);
      for (const [x, y] of many) {
        expect(x).toBeGreaterThan(-5);
        expect(x).toBeLessThan(105);
        expect(y).toBeGreaterThan(0);
        expect(y).toBeLessThan(105);
      }
    }
  });
});

describe('a class larger than its room', () => {
  it.each(ROOMS)('puts nobody over anybody in room %i, from wherever it is seen', (room) => {
    for (const view of ['door', 'above', 'phone'] as const) {
      const plan = planOf(room, view);
      const closest = (points: readonly Point[]) =>
        Math.min(
          ...points.flatMap(([x, y], at) =>
            points
              .slice(at + 1)
              .map(([left, top]) => Math.hypot((x - left) * plan.width, (y - top) * plan.height)),
          ),
        );
      const many = seatsFor(plan, plan.seats.length + 8);
      expect(many).toHaveLength(plan.seats.length + 8);
      expect(closest(many)).toBeGreaterThan(closest(plan.seats) * 0.75);
    }
  });
});

describe('the name over each student', () => {
  const shown = (...names: string[]) => {
    const all = students(names.length).map((student, at) => ({ ...student, name: names[at]! }));
    return all.map((student) => nameIn(student, all));
  };
  it('is the first one, and one more only for who shares it', () => {
    expect(shown('Alana de Moura Prado', 'Breno Lima', 'Breno Prado Reis')).toEqual([
      'Alana',
      'Breno Lima',
      'Breno Prado',
    ]);
  });
  it('tells apart two with the same second name too', () => {
    expect(shown('Alana de Moura Prado', 'Alana Moura Reis')).toEqual([
      'Alana Prado',
      'Alana Reis',
    ]);
    expect(shown('Alana Moura', 'Alana Moura Reis')).toEqual(['Alana Moura', 'Alana Reis']);
  });
});

describe('who sits where', () => {
  const desks = desksOf(3);

  it('keeps the sheriff’s desk empty and seats everyone', () => {
    const seats = seated([], students(24), desks);
    expect(seats[desks.sheriff]).toBeNull();
    expect(seats.filter(Boolean)).toHaveLength(24);
  });
  it('moves nobody when someone enrols, and frees the desk of who left', () => {
    const before = seated([], students(10), desks);
    const after = seated(before, students(11), desks);
    expect(after.filter((id, seat) => id !== before[seat])).toEqual(['s10']);
    const left = seated(before, students(10).slice(1), desks);
    expect(left[before.indexOf('s0')]).toBeNull();
  });
  it('has a place of its own for everyone in a class larger than the room', () => {
    const seats = seated([], students(32), desks);
    expect(seats).toHaveLength(33);
    expect(seats.filter(Boolean)).toHaveLength(32);
    const names = seats.map((_, seat) => seatName(seat, desks));
    expect(new Set(names).size).toBe(33);
    expect(names.at(-1)).toBe('8ª vaga à frente das carteiras');
  });
  it('counts the lines from the door, wherever it is', () => {
    expect(seatName(0, desksOf(3))).toBe('1ª carteira da fila da porta');
    expect(seatName(0, desksOf(8))).toBe('1ª carteira da 5ª fila');
    expect(seatName(desksOf(8).across * 2 - 1, desksOf(8))).toBe('2ª carteira da fila da porta');
  });
});

describe('one grade by itself', () => {
  const term = classTerm(SCHOOL.terms[0]!, SCHOOL.classes[0]!.parts);
  const [, prova, simulado] = term.parts;

  it('is below under the minimum of the year, and "Não fez" is zero', () => {
    const level = (mark: Parameters<typeof levelIn>[0]) => levelIn(mark, prova!, term);
    expect(level(5.1)).toBe('passing');
    expect(level(5)).toBe('below');
    expect(level('NF')).toBe('below');
    expect(level(0)).toBe('below');
    expect(level(null)).toBe('none');
    expect(levelIn(3, { ...prova!, max: null }, term)).toBe('none');
  });
  it('averages only whoever has one', () => {
    const [a, b, c] = students(3) as [Student, Student, Student];
    const graded = [
      { ...a, marks: { [prova!.id]: 8 } },
      { ...b, marks: { [prova!.id]: 'NF' as const } },
      c,
    ];
    expect(meanOf(graded, prova!)).toBe(4);
    expect(meanOf(graded, simulado!)).toBeNull();
    expect(hasStarted(graded, simulado!.id)).toBe(false);
  });
});

describe('where a student stands in the trimester', () => {
  const term = classTerm(SCHOOL.terms[0]!, SCHOOL.classes[0]!.parts);
  const [caderno, prova, simulado] = term.parts.map(({ id }) => id) as [string, string, string];
  const of = (marks: Student['marks'], more: Partial<Student> = {}) =>
    standingOf({ ...students(1)[0]!, marks, ...more }, term);

  it('is measured only against what was graded', () => {
    // 4 + 7 of the 5 + 8,5 there are; 18 of 30 to pass.
    expect(of({ [caderno]: 4, [prova]: 7 })).toMatchObject({
      sum: 11,
      level: 'passing',
      missing: 7,
    });
    expect(of({})).toMatchObject({ sum: null, level: 'none', needsHelp: false });
  });
  it('takes the parallel test in the place of the assessments when it is more', () => {
    const marks = { [caderno]: 4, [prova]: 2, [simulado]: 1 };
    expect(of(marks).sum).toBe(7);
    expect(of({ ...marks, [term.parallel!.id]: 10 }).sum).toBe(14);
    expect(of({ ...marks, [term.parallel!.id]: 2 }).sum).toBe(7);
  });
  it('says nothing of the parallel test of whoever did not need it', () => {
    // The workbooks have a "Não fez" in it for the whole class.
    const parallel = term.parallel!;
    const student = (marks: Student['marks'], test: number | 'NF' = 'NF') => ({
      ...students(1)[0]!,
      marks: { ...marks, [parallel.id]: test },
    });
    const enough = { [caderno]: 4, [prova]: 7, [simulado]: 4 };
    const little = { [caderno]: 4, [prova]: 2, [simulado]: 1 };
    const isSpared = (one: Student) => standingOf(one, term).spared;
    expect(isSpared(student(enough))).toBe(true);
    expect(isSpared(student(little))).toBe(false);
    expect(isSpared(student(enough, 9))).toBe(false);
    expect(parallelOf([student(enough)], term)).toBeUndefined();
    expect(parallelOf([student(enough), student(little)], term)).toBe(parallel);
    // Its average is of who did it.
    expect(meanOf([student(enough), student(little), student(little, 9)], parallel)).toBe(9);
    expect(meanOf([student(enough)], parallel)).toBeNull();
  });
  it('adds what came from the other class, up to what the part is worth', () => {
    const elsewhere = [{ term: 1 as const, part: 'first' as const, points: 6, worth: 8.5 }];
    expect(of({ [prova]: 2 }, { elsewhere }).sum).toBe(8);
    expect(of({ [prova]: 5 }, { elsewhere })).toMatchObject({ sum: 8.5, stopped: ['first'] });
  });
});
