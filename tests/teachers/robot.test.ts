import './invented-school';
import { describe, expect, it } from 'vitest';
import { gestureOf } from '../../src/teachers/home/assistant';
import {
  AT_REST,
  bagOf,
  JOINTS,
  TOUCHED,
  WAYS,
  type Mood,
  type Pose,
} from '../../src/teachers/home/robot/moods';
import { NOTHING, type Reading } from '../../src/teachers/home/understand';

const MOODS = Object.keys(WAYS) as Mood[];
const poses = (acts: readonly ((seconds: number, luck: number) => Partial<Pose>)[]) =>
  acts.flatMap((act) =>
    [0.1, 0.9].flatMap((luck) =>
      Array.from({ length: 40 }, (_, step) => ({ ...AT_REST, ...act(step * 0.2, luck) })),
    ),
  );

describe('the robot', () => {
  it.each(MOODS)('%s: every joint has a place its body can reach', (mood) => {
    for (const pose of poses(WAYS[mood].acts)) {
      for (const joint of JOINTS) expect(Number.isFinite(pose[joint])).toBe(true);
      for (const [x, y, z] of [
        [pose.lx + 0.204, pose.ly - 0.342, pose.lz],
        [pose.rx - 0.204, pose.ry - 0.342, pose.rz],
      ])
        expect(Math.hypot(x!, y!, z!)).toBeLessThan(0.5);
      expect(pose.near).toBeGreaterThanOrEqual(0);
      expect(pose.near).toBeLessThanOrEqual(1);
    }
  });
  it('brings into sight whatever it holds', () => {
    for (const mood of MOODS.filter((one) => WAYS[one].props))
      for (const pose of poses(WAYS[mood].acts)) expect(pose.near).toBeGreaterThan(0.6);
  });
  it('does everything once before it repeats, and never the same twice in a row', () => {
    const next = bagOf(TOUCHED);
    let last: unknown;
    for (let round = 0; round < 30; round += 1) {
      const all = TOUCHED.map(() => next());
      expect(new Set(all).size).toBe(TOUCHED.length);
      expect(all[0]).not.toBe(last);
      last = all.at(-1);
    }
  });
  it.each<[string, Partial<Reading>, Mood | undefined]>([
    ['who needs help', { lens: 'ajuda', page: 'sala' }, 'care'],
    ['who has no grade', { lens: 'falta' }, 'call'],
    ['the ruler', { lens: 'regua' }, 'measure'],
    ['who is almost there', { page: 'sala', found: [{ number: 1, text: '−1,5' }] }, 'foresee'],
    ['who was away', { page: 'sala', found: [{ number: 1, text: '4 faltas' }] }, 'call'],
    ['who has something else', { found: [{ number: 1, text: 'Simulado' }] }, 'seek'],
    ['one student', { file: 4 }, 'seek'],
    ['another page', { page: 'semana' }, 'lead'],
    ['a plain question', { line: 'A média é 14,2.' }, undefined],
  ])('answers in its own way: %s', (_, reading, mood) => {
    expect(gestureOf({ ...NOTHING, ...reading })).toBe(mood);
  });
});
