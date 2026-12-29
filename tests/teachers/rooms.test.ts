import { describe, expect, it } from 'vitest';
import { desksOf, planOf, seatsFor } from '../../src/teachers/home/plans';
import { SCHOOL_ROOMS } from '../../src/teachers/home/school-rooms';
import { seated, seatName } from '../../src/teachers/home/seating';
import { hasStarted, levelIn, meanOf } from '../../src/teachers/home/standing';
import { CLASSES, type Student } from '../../src/teachers/sample-data';

const ROOMS = Object.keys(SCHOOL_ROOMS).map(Number);
const students = (count: number): Student[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `s${index}`,
    number: index + 1,
    name: `Aluno ${index + 1}`,
    sex: 'M',
    absences: 0,
    marks: { atividades: null, avaliacao: null, simulado: null },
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
  it('fits every invented class in its room', () => {
    for (const { room, students: all } of CLASSES)
      expect(all.length).toBeLessThan(desksOf(room).seats);
  });
});

describe('one grade by itself', () => {
  it('is below under 60% of what it is worth, and "Não fez" is zero', () => {
    expect(levelIn(5.1, 8.5)).toBe('passing');
    expect(levelIn(5, 8.5)).toBe('below');
    expect(levelIn('NF', 8.5)).toBe('below');
    expect(levelIn(0, 8.5)).toBe('below');
    expect(levelIn(null, 8.5)).toBe('none');
  });
  it('averages only whoever has one', () => {
    const [a, b, c] = students(3) as [Student, Student, Student];
    const graded = [
      { ...a, marks: { ...a.marks, avaliacao: 8 } },
      { ...b, marks: { ...b.marks, avaliacao: 'NF' as const } },
      c,
    ];
    expect(meanOf(graded, 'avaliacao')).toBe(4);
    expect(meanOf(graded, 'simulado')).toBeNull();
    expect(hasStarted(graded, 'simulado')).toBe(false);
  });
});
