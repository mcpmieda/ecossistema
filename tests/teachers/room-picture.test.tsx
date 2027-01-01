// @vitest-environment jsdom
import './invented-school';
import { readFileSync } from 'node:fs';
import { cleanup, render } from '@testing-library/react';
import { Gauge } from 'lucide-react';
import { afterEach, expect, it, vi } from 'vitest';
import { desksOf, planOf, seatsFor } from '../../src/teachers/home/plans';
import { RoomPicture } from '../../src/teachers/home/room';
import { LitRoom } from '../../src/teachers/home/stage';
import { classTerm, SCHOOL } from '../../src/teachers/school';
import { DeskStatV1 } from '../../src/shared/ui/desk-v1';

afterEach(cleanup);
const bared = () =>
  [...document.querySelectorAll('.tr-photo:first-child i')].flatMap((desk, seat) =>
    (desk as HTMLElement).dataset.free === 'true' ? [seat] : [],
  );

it('bares the desks nobody sits at, and only them', () => {
  const plan = planOf(3, 'phone');
  const { rerender } = render(<RoomPicture plan={plan} free={[0, 7, 35]} />);
  expect(bared()).toEqual([0, 7, 35]);
  // Somebody goes from one desk to another: what is on them goes along.
  rerender(<RoomPicture plan={plan} free={[0, 8, 35]} />);
  expect(bared()).toEqual([0, 8, 35]);
});

it('says that it is there only once both of its pictures are', () => {
  const onCome = vi.fn();
  const files = new Set<Element>();
  const complete = vi
    .spyOn(HTMLImageElement.prototype, 'complete', 'get')
    .mockImplementation(function (this: HTMLImageElement) {
      return files.has(this);
    });
  const plan = planOf(3, 'phone');
  render(<RoomPicture plan={plan} free={[0]} onCome={onCome} />);
  for (const file of document.querySelectorAll('.tr-photo img')) {
    expect(onCome).not.toHaveBeenCalled();
    files.add(file);
    file.dispatchEvent(new Event('load'));
  }
  expect(onCome).toHaveBeenCalledWith(plan.light);
  complete.mockRestore();
});

it('has nobody at the sheriff’s desk in the room of who needs help', () => {
  const group = { ...SCHOOL.classes[0]!, room: 3, seats: [] };
  const term = classTerm(SCHOOL.terms[0]!, group.parts);
  render(<LitRoom group={group} students={group.students} term={term} />);
  const { sheriff } = desksOf(3);
  const [x, y] = seatsFor(planOf(3, 'door'), 36)[sheriff]!;
  const places = [...document.querySelectorAll<HTMLElement>('.th-room > i')].map(({ style }) => [
    style.left,
    style.top,
  ]);
  expect(places).toHaveLength(group.students.length);
  expect(places).not.toContainEqual([`${x}%`, `${y}%`]);
  expect(bared()).toContain(sheriff);
});

it('leaves what is put over a number see-through, as the light the robot points with', () => {
  const style = document.head.appendChild(document.createElement('style'));
  const [rule] = /\.desk-stat[^{}]*\{[^{}]*grid-template-rows: 1fr[^{}]*\}/u.exec(
    readFileSync('src/shared/ui/desk-v1.css', 'utf8'),
  )!;
  style.textContent = rule;
  render(<DeskStatV1 icon={Gauge} label="Total" value="6,0" />);
  const stat = document.querySelector('.desk-stat')!;
  const light = stat.appendChild(document.createElement('span'));
  expect(getComputedStyle(stat.querySelector('.desk-stat__tile')!).textAlign).toBe('left');
  expect(getComputedStyle(light).textAlign).not.toBe('left');
  style.remove();
});
