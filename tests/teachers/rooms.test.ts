import './invented-school';
import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import {
  bareDesk,
  besideSeats,
  desksOf,
  planOf,
  seatsFor,
  type Point,
} from '../../src/teachers/home/plans';
import { CAMERA, landingIn, SCHOOL_ROOMS } from '../../src/teachers/home/school-rooms';
import {
  freeDesks,
  onSeat,
  placed,
  seated,
  seatName,
  seatOf,
  swapped,
} from '../../src/teachers/home/seating';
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
  it.each(ROOMS)('room %i has a chair for everyone in the largest class', (room) => {
    const desks = desksOf(room);
    const seats = seated([], students(35), desks);
    expect(seats).toHaveLength(desks.seats);
    expect(seats.filter(Boolean)).toHaveLength(35);
    expect(seats[desks.sheriff]).toBeNull();
    for (const view of ['door', 'phone'] as const) {
      const plan = planOf(room, view);
      expect(plan.seats).toHaveLength(desks.seats);
      expect(Math.min(...plan.seats.flat())).toBeGreaterThan(0);
      expect(Math.max(...plan.seats.flat())).toBeLessThan(100);
    }
  });
  /** The flight over the school ends on the picture: the same camera sees the walls at its edges. */
  it.each(ROOMS.flatMap((room) => [[room, 'door'] as const, [room, 'phone'] as const]))(
    'room %i is seen from its door by the camera of its picture (%s)',
    (room, view) => {
      const { corners, y } = SCHOOL_ROOMS[room]!;
      const { facing, over, side, shift, across, ratio } = landingIn(room, view === 'phone');
      const { around, grown, width, height } = planOf(room, view);
      const [front, deep] = [corners[1], corners[3]].map(([x, z]) =>
        Math.hypot(x - corners[0][0], z - corners[0][1]),
      );
      const isAcross = facing === 'front' || facing === 'back';
      const wide = (isAcross ? front! : deep!) * grown[0];
      const long = (isAcross ? deep! : front!) * grown[1];
      const [up, turn] = [(over * Math.PI) / 180, (side * Math.PI) / 180];
      const camera = new PerspectiveCamera(
        (2 * Math.atan(across / ratio / 2 / CAMERA.away) * 180) / Math.PI,
        ratio,
      );
      camera.setViewOffset(1, 1 / ratio, 0, -shift, 1, 1 / ratio);
      camera.position
        .set(Math.sin(turn) * Math.cos(up), Math.sin(up), Math.cos(turn) * Math.cos(up))
        .multiplyScalar(CAMERA.away)
        .setY(Math.sin(up) * CAMERA.away + CAMERA.height);
      camera.lookAt(0, CAMERA.height, 0);
      camera.updateMatrixWorld();
      const frame = { wide: (around[2] / 100) * width, x: around[0] / 100, y: around[1] / 100 };
      const seen = [-1, 1].flatMap((x) =>
        [-1, 1].flatMap((z) =>
          [0, 2.7].map((high) => {
            const at = new Vector3((x * wide) / 2, high, (z * long) / 2).project(camera);
            return [
              frame.x + ((at.x + 1) / 2) * (frame.wide / width),
              frame.y + ((1 - at.y) / 2) * (frame.wide / ratio / height),
            ] as const;
          }),
        ),
      );
      expect(y).toBeLessThan(0);
      const [across1, down] = [seen.map(([x]) => x), seen.map(([, z]) => z)];
      // The walls are up to 0.25 m thick, and the school grows with them.
      expect(Math.min(...across1)).toBeCloseTo(0.02, 1);
      expect(Math.max(...across1)).toBeCloseTo(0.98, 1);
      expect(Math.min(...down)).toBeCloseTo(0.02, 1);
      expect(Math.max(...down)).toBeCloseTo(0.98, 1);
    },
  );
  it.each(ROOMS)('room %i has each seat beside another as they are on the screen', (room) => {
    for (const view of ['door', 'phone'] as const) {
      const { seats } = planOf(room, view);
      const { right, down } = besideSeats(seats);
      const middle = 14;
      const [x, y] = seats[middle]!;
      const [toRight, under] = [right, down].map(({ step }) => seats[middle + step]!) as [
        Point,
        Point,
      ];
      expect(toRight[0] - x).toBeGreaterThanOrEqual(right.near);
      expect(Math.abs(toRight[1] - y)).toBeLessThan(down.near);
      expect(under[1] - y).toBeGreaterThanOrEqual(down.near);
      expect(Math.abs(under[0] - x)).toBeLessThan(right.near);
      // From the door of the first four the rows go from left to right, and of the others from the top down.
      expect(Math.abs(right.step)).toBe(room < 5 ? 6 : 1);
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

describe('the desks nobody sits at', () => {
  it('are all but the ones with a student, and the sheriff’s is always one of them', () => {
    const desks = desksOf(3);
    const free = freeDesks(seated([], students(24), desks));
    expect(free).toHaveLength(desks.seats - 24);
    expect(free).toContain(desks.sheriff);
    expect(freeDesks(seated([], students(40), desks))).toEqual([desks.sheriff]);
  });
  it('are bare from wherever a room with desks is seen, each one in its own place', () => {
    for (const room of ROOMS)
      for (const view of ['door', 'phone'] as const) {
        const plan = planOf(room, view);
        // The chairs of rooms 7 and 8 never had anything on them.
        expect(Boolean(plan.bare)).toBe(room < 7);
        expect(Boolean(plan.cell)).toBe(room < 7);
        if (!plan.bare) continue;
        plan.seats.forEach(([x, y], seat) => {
          const { column, row, left, top, wide, high } = bareDesk(plan, seat);
          expect(row * 6 + column).toBe(seat);
          // It is drawn in whole points, over the desk of whoever would sit there.
          expect([left, top].every(Number.isInteger)).toBe(true);
          expect((x / 100) * plan.width).toBeGreaterThan(left);
          expect((x / 100) * plan.width).toBeLessThan(left + wide);
          expect((y / 100) * plan.height).toBeGreaterThan(top);
          expect((y / 100) * plan.height).toBeLessThan(top + high);
        });
      }
  });
});

describe('a class larger than its room', () => {
  it.each(ROOMS)('puts nobody over anybody in room %i, from wherever it is seen', (room) => {
    for (const view of ['door', 'phone'] as const) {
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
  it('is the alphabetical order, accents and all, until somebody is moved', () => {
    const names = ['Davi Rocha', 'Ágata Lima', 'Zeca Melo', 'Alana Prado', 'Érica Sá'];
    const called = (count: number) =>
      students(count).map((student, index) => ({ ...student, name: names[index]! }));
    const first = seated([], called(3), desks);
    expect(first.filter(Boolean)).toEqual(['s1', 's0', 's2']);
    expect(seated([], called(5), desks).filter(Boolean)).toEqual(['s1', 's3', 's0', 's4', 's2']);
    // Once arranged, whoever comes takes a free desk, and nobody leaves theirs for them.
    const { seats: arranged } = swapped({ seats: first, sharing: [] }, 's1', 's2');
    const four = seated(arranged, called(4), desks);
    const five = seated(arranged, called(5), desks);
    for (const id of ['s0', 's1', 's2', 's3']) expect(five.indexOf(id)).toBe(four.indexOf(id));
  });
  it('is shared by who goes to it and who is there, until one of them leaves', () => {
    const all = { seats: seated([], students(4), desks), sharing: [] };
    const [one, two] = [seatOf(all, 's1'), seatOf(all, 's2')];
    const both = placed(all, 's0', one);
    expect(onSeat(both, one)).toEqual(['s1', 's0']);
    expect(freeDesks(both.seats)).toContain(seatOf(all, 's0'));
    const three = placed(both, 's2', one);
    expect(onSeat(three, one)).toEqual(['s1', 's0', 's2']);
    // Whoever had it goes: it is of the first who came.
    const left = placed(three, 's1', two);
    expect([onSeat(left, one), onSeat(left, two)]).toEqual([['s0', 's2'], ['s1']]);
    expect(placed(left, 's2', seatOf(all, 's0')).sharing).toEqual([]);
    // In the place of each other, also from a shared one.
    const swap = swapped(both, 's0', 's3');
    expect([onSeat(swap, one), seatOf(swap, 's0')]).toEqual([['s1', 's3'], seatOf(all, 's3')]);
  });
  it('moves nobody when someone enrols, and frees the desk of who left', () => {
    const before = seated([], students(10), desks);
    const after = seated(before, students(11), desks);
    expect(after.filter((id, seat) => id !== before[seat])).toEqual(['s10']);
    const left = seated(before, students(10).slice(1), desks);
    expect(left[before.indexOf('s0')]).toBeNull();
  });
  it('has a place of its own for everyone in a class larger than the room', () => {
    const seats = seated([], students(40), desks);
    expect(seats).toHaveLength(41);
    expect(seats.filter(Boolean)).toHaveLength(40);
    const names = seats.map((_, seat) => seatName(seat, desks));
    expect(new Set(names).size).toBe(41);
    expect(names.at(-1)).toBe('5ª vaga à frente das carteiras');
  });
  it('counts the lines from the door, wherever it is', () => {
    expect(seatName(0, desksOf(3))).toBe('1ª carteira da fila da porta');
    expect(seatName(0, desksOf(8))).toBe('1ª carteira da 6ª fila');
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
