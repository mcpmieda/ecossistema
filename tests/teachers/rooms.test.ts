import './invented-school';
import { describe, expect, it } from 'vitest';
import { desksOf, planOf, seatsFor } from '../../src/teachers/home/plans';
import { SCHOOL_ROOMS } from '../../src/teachers/home/school-rooms';
import { seated, seatName } from '../../src/teachers/home/seating';
import { hasStarted, levelIn, meanOf, standingOf } from '../../src/teachers/home/standing';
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
  it('brings more rows for a class larger than the room', () => {
    const seats = seated([], students(33), desks);
    expect(seats.filter(Boolean)).toHaveLength(33);
    expect(seats.length % desks.across).toBe(0);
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
  it('adds what came from the other class, up to what the part is worth', () => {
    const elsewhere = [{ term: 1 as const, part: 'first' as const, points: 6, worth: 8.5 }];
    expect(of({ [prova]: 2 }, { elsewhere }).sum).toBe(8);
    expect(of({ [prova]: 5 }, { elsewhere })).toMatchObject({ sum: 8.5, stopped: ['first'] });
  });
});
