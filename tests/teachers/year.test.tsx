// @vitest-environment jsdom
import { claudeSays, understood } from './invented-claude';
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import type { AssistantRequestV1 } from '../../shared/teachers/assistant-v1';
import type { FinalV1, TeachersPortalV1 } from '../../shared/teachers/portal-v1';
import { standingOf } from '../../src/teachers/home/standing';
import { classYear, openSchool, SCHOOL, type Student } from '../../src/teachers/school';
import { readAgain } from '../../src/teachers/server';

// The robot is not drawn here: there is no 3D in the page of a test.
vi.mock('../../src/teachers/home/robot/scene', () => ({
  mountRobot: () => ({
    feel: vi.fn(),
    touch: vi.fn(),
    tick: vi.fn(),
    look: vi.fn(),
    live: vi.fn(),
    dispose: vi.fn(),
  }),
}));

/** The first trimester is over, the second goes on and the third did not begin. The first student of each class
 * has every point of the second. */
const inSecond = (): TeachersPortalV1 => {
  const school = invented({
    terms: [
      { id: 1, from: '2027-02-08', to: '2027-05-14', closesOn: '2027-05-14', state: 'closed' },
      { id: 2, from: '2027-05-17', to: '2027-09-03', closesOn: '2027-09-03', state: 'open' },
      { id: 3, from: '2027-09-06', to: '2027-12-17', closesOn: null, state: 'ahead' },
    ],
  });
  const second = (id: string, { number, marks }: { number: number; marks: object }) =>
    number === 1 ? { ...marks, [`${id}21`]: 8.5, [`${id}22`]: 5 } : marks;
  return {
    ...school,
    classes: school.classes.map((group) => ({
      ...group,
      students: group.students.map((one) => ({
        ...one,
        marks: second(group.id, one) as typeof one.marks,
      })),
    })),
  };
};
/** The same year, over: 1001 passed in the final recovery and 1002 did not. */
const over = (): TeachersPortalV1 => ({
  ...inSecond(),
  terms: inSecond().terms.map((term) => ({ ...term, state: 'closed' as const })),
  recovery: { closesOn: '2027-12-29', state: 'closed' },
});
const ENDS: Record<string, FinalV1> = {
  1001: { result: 'passed', total: 61, taken: [{ term: 3, mark: 30 }] },
  1002: { result: 'missed', total: 11, taken: [{ term: 1, mark: 'NC' }] },
};
let finals: object | null = { 1: ENDS };
let absences: object | null = { 1001: 12 };
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  const url = String(address);
  const answer = (value: object | null) =>
    value ? Response.json(value) : new Response(null, { status: 503 });
  if (url.includes('finais')) return answer(finals);
  if (url.includes('faltas-do-ano=1')) return answer(absences);
  if (url.includes('registro')) return Response.json({ state: 'kept' });
  if (url.includes('pedido')) {
    const its = understood((JSON.parse(String(options!.body)) as AssistantRequestV1).text);
    return Response.json(its ? claudeSays(its) : { state: 'off' });
  }
  return url.includes('teachers-portal') ? Response.json({}) : new Response(null, { status: 404 });
});

let Portal: ComponentType<{ now: number; onLeave: () => void }>;
beforeAll(async () => {
  window.matchMedia = (query: string) =>
    ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }) as unknown as MediaQueryList;
  window.scrollTo = () => undefined;
  Element.prototype.scrollIntoView = () => undefined;
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Portal = (await import('../../src/teachers/home/portal')).HomePortal;
});
beforeEach(async () => {
  [finals, absences] = [{ 1: ENDS }, { 1001: 12 }];
  // How the year ended is read once until the school is.
  await readAgain();
  localStorage.clear();
  history.replaceState(null, '', '#notas');
});
afterEach(cleanup);

const soon = () => act(async () => void (await new Promise((done) => setTimeout(done, 0))));
/** The portal on the grades of the 6A, with the year chosen. */
const openYear = async (school = inSecond()) => {
  openSchool(school);
  render(<Portal now={NOW} onLeave={() => undefined} />);
  fireEvent.click(screen.getByRole('radio', { name: /^6A/u }));
  fireEvent.click(screen.getByRole('radio', { name: 'Ano' }));
  await soon();
};
const isOn = (name: string | RegExp) =>
  screen.getByRole('radio', { name }).getAttribute('aria-checked') === 'true';
/** What the line of a student has, one cell after the other. */
const line = (id: string) =>
  [...document.querySelectorAll(`.ts-year tr[data-student="${id}"] td`)]
    .slice(1)
    .map(({ textContent }) => textContent);
const ask = async (text: string) => {
  const field = screen.getByLabelText('Peça ao portal');
  fireEvent.change(field, { target: { value: text } });
  await act(async () => {
    fireEvent.submit(field.closest('form')!);
    await new Promise((done) => setTimeout(done, 60));
  });
  // The first one waits for what is only brought once somebody asks.
  await waitFor(() =>
    expect(document.querySelector('.ta-answer')?.textContent ?? '').not.toMatch(/^Entendendo/u),
  );
};

describe('a student in the whole year', () => {
  const inYear = (number: number, change: Partial<Student> = {}) => {
    const { parts, students } = SCHOOL.classes[0]!;
    return standingOf({ ...students[number - 1]!, ...change }, classYear(parts));
  };
  it('has the sum of the trimesters, and what is missing to the least of the year', () => {
    openSchool(inSecond());
    // 7,0 of the first trimester, which closed, and 13,5 of 13,5 in the second.
    expect(inYear(1)).toMatchObject({ sum: 20.5, missing: 39.5, level: 'below' });
    // What a trimester that closed left blank is over, and the third is still whole.
    expect(inYear(1).left).toBe(16.5 + 40);
    expect(inYear(2)).toMatchObject({ sum: 11, missing: 49, left: 30 + 40 });
  });
  it('is not below for a trimester with no grade yet, nor for the one to come', () => {
    openSchool(inSecond());
    const { parts } = SCHOOL.classes[0]!;
    const full = Object.fromEntries(
      parts
        .filter(({ term, kind }) => term === 1 && kind !== 'paralela')
        .map(({ id, max }) => [id, max!]),
    );
    expect(inYear(3, { marks: full })).toMatchObject({ level: 'passing', needsHelp: false });
    expect(inYear(3, { marks: {} })).toMatchObject({ sum: null, level: 'none', needsHelp: false });
  });
});

describe('under the marks of a card', () => {
  /** With nothing graded in these trimesters. */
  const without = (...terms: readonly number[]): TeachersPortalV1 => {
    const school = inSecond();
    return {
      ...school,
      classes: school.classes.map((group) => {
        const blank = new Set(
          group.parts.filter(({ term }) => terms.includes(term)).map(({ id }) => String(id)),
        );
        const left = (marks: object) =>
          Object.fromEntries(Object.entries(marks).filter(([id]) => !blank.has(id)));
        return {
          ...group,
          students: group.students.map((one) => ({
            ...one,
            marks: left(one.marks) as typeof one.marks,
          })),
        };
      }),
    };
  };
  const titles = async (school: TeachersPortalV1, term: RegExp) => {
    openSchool(school);
    render(<Portal now={NOW} onLeave={() => undefined} />);
    fireEvent.click(screen.getByRole('radio', { name: /^6A/u }));
    fireEvent.click(screen.getByRole('radio', { name: term }));
    await soon();
    fireEvent.click(document.querySelector('tr[data-student="1001"] th button')!);
    const card = document.querySelector('.sc-card[data-at="now"]')!;
    return [...card.querySelectorAll('h3')].map(({ textContent }) => textContent);
  };
  it('has the year until now and the class, in the trimester that has a grade', async () => {
    expect(await titles(inSecond(), /^2º/u)).toEqual(['No ano', 'Na turma']);
  });
  it('has the class as it was, while there is no grade', async () => {
    expect(await titles(without(2), /^2º/u)).toEqual(['No ano', 'Na turma, no 1º trimestre']);
  });
  it('says to who hears the page of which assessment each grade is', async () => {
    await titles(inSecond(), /^2º/u);
    const card = document.querySelector('.sc-card[data-at="now"]')!;
    const parts = [...card.querySelectorAll('.tr-marks li > span')].map((one) => one.textContent);
    const name = card.querySelector('h2')!.textContent;
    const said = [...card.querySelectorAll('.tp-field')].map((one) =>
      one.getAttribute('aria-label'),
    );
    expect(said).toEqual(parts.map((part) => `${part}, nota de ${name}`));
  });
  it('has nothing at the beginning of the year, and is lower', async () => {
    expect(await titles(without(1, 2), /^1º/u)).toEqual([]);
    expect(document.querySelector('.sc')!.getAttribute('data-low')).toBe('true');
  });
});

describe('the year in the grades', () => {
  it('has a line for each student, which is only seen', async () => {
    await openYear();
    expect(screen.getByRole('region', { name: 'Notas do 6A no ano' })).toBeTruthy();
    expect(line('1001')).toEqual(['7,0', '13,5', '–', '20,5', '39,5', '12', 'Abaixo']);
    expect(screen.queryByRole('textbox', { name: /Prova/u })).toBeNull();
    const heads = screen.getAllByRole('columnheader').map(({ textContent }) => textContent);
    expect(heads.slice(2, 6)).toEqual([
      '1º trifechado',
      '2º triem andamento',
      '3º tricomeça 06/09',
      'Anode 100,0',
    ]);
  });
  it('goes into a trimester, on the student it was touched in', async () => {
    await openYear();
    const row = document.querySelector<HTMLElement>('tr[data-student="1002"]')!;
    fireEvent.click(within(row).getByRole('button', { name: /^1º trimestre: 11,0/u }));
    expect(isOn(/^1º/u)).toBe(true);
    expect(screen.getByRole('region', { name: 'Notas do 6A' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: /^Breno/u })).toBeTruthy();
  });
  it('stays with another class, and in another page', async () => {
    await openYear();
    fireEvent.click(screen.getByRole('radio', { name: /^8A/u }));
    expect(screen.getByRole('region', { name: 'Notas do 8A no ano' })).toBeTruthy();
    await act(async () => {
      location.hash = '#sala';
      await new Promise((done) => setTimeout(done, 20));
    });
    expect(isOn('Ano')).toBe(true);
    // What is still to be typed is of a trimester.
    expect(screen.queryByRole('radio', { name: 'Falta nota' })).toBeNull();
    expect(screen.getByText('falta para 60,0')).toBeTruthy();
  });
  it('says how it ended, with the final recovery apart from the sum', async () => {
    await openYear(over());
    expect(line('1001')).toEqual([
      '7,0',
      '13,5',
      '–rec. 30,0',
      '20,5depois 61,0',
      '✓',
      '12',
      'Passou',
    ]);
    expect(line('1002').slice(-4)).toEqual(['11,0', '49,0', '–', 'N/C']);
    expect(line('1002')[0]).toBe('11,0rec. N/C');
    // Whoever has no end has it by their status: nothing is said of them.
    expect(line('1003').at(-1)).toBe('–');
    fireEvent.click(screen.getByRole('row', { name: /Não passaram/u }));
    expect(document.querySelectorAll('.ts-year tbody tr')).toHaveLength(1);
  });
  it('says that it could not be read, and nobody passes nor fails by that', async () => {
    [finals, absences] = [null, null];
    await openYear(over());
    expect(screen.getByText(/não deu para ler como o ano terminou/u)).toBeTruthy();
    expect(line('1001').slice(-2)).toEqual(['–', '–']);
  });
});

describe('the robot with the year', () => {
  it('opens it, answers of it, and goes back to a trimester', async () => {
    openSchool(inSecond());
    history.replaceState(null, '', '#hoje');
    render(<Portal now={NOW} onLeave={() => undefined} />);
    await ask('mostra o ano todo do 8A');
    await soon();
    expect(screen.getByRole('region', { name: 'Notas do 8A no ano' })).toBeTruthy();
    await ask('quem tá abaixo?');
    expect(screen.getByText(/^Abaixo de 60% no ano, no 8A/u)).toBeTruthy();
    expect(document.querySelectorAll('.ts-year tr[data-found="true"]').length).toBeGreaterThan(0);
    await ask('volta pro primeiro trimestre');
    expect(isOn(/^1º/u)).toBe(true);
  });
  it('takes a grade to its trimester, and asks there', async () => {
    await openYear();
    await ask('o 3 tirou 6 na prova');
    expect(isOn(/^2º/u)).toBe(true);
    expect(screen.getByText(/Prova, 2º tri/u)).toBeTruthy();
  });
});
