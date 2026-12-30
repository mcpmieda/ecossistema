// @vitest-environment jsdom
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, within } from '@testing-library/react';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import type { TeachersPortalChangeV1, TeachersPortalV1 } from '../../shared/teachers/portal-v1';
import type { Value } from '../../src/teachers/home/keeper';
import { openSchool, pointsText } from '../../src/teachers/school';
import { InventedServer, luck, placeOf } from './invented-server';

/*
 * A teacher who knows only what is on the screen: they read the class, the student and the assessment
 * there, and press the keys. On the computer, in the student's own panel and on the phone, one by one,
 * while the internet comes and goes, answers get lost, the session ends, the page closes and opens, and
 * the office changes the same grades. In the end the school has to have, of each student they saw, the
 * grade they typed. `NOTAS_RODADAS` runs more of them than the few of every day.
 */
const RUNS = Number(process.env.NOTAS_RODADAS ?? 1);
const FIRST = Number(process.env.NOTAS_DESDE ?? 1);
const STEPS = 45;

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

let isPhone = false;
let visibility: DocumentVisibilityState = 'visible';
let Portal: ComponentType<{ now: number; onLeave: () => void }>;
beforeAll(async () => {
  window.matchMedia = (query: string) =>
    ({
      get matches() {
        return query.includes('reduce') || (isPhone && query.includes('759px'));
      },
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
  Object.defineProperty(document, 'visibilityState', { get: () => visibility });
  Portal = (await import('../../src/teachers/home/portal')).HomePortal;
});
afterAll(() => vi.useRealTimers());

const SCHOOL = invented();
const TITLE = (name: string) =>
  name
    .toLowerCase()
    .split(' ')
    .map((word) => (word === 'de' ? word : word[0]!.toUpperCase() + word.slice(1)))
    .join(' ');
/** What the school calls the parallel test, where there is little room. */
const inFull = (part: string) => (part === 'PRL' ? 'Paralela' : part);
/** The place of a grade by what is written on the screen. */
const placeBy = (label: string, name: string, part: string) => {
  const group = SCHOOL.classes.find(({ code }) => code === label)!;
  const student = group.students.find((item) => TITLE(item.name) === name)!;
  return placeOf(
    group.id,
    group.parts.find((item) => item.term === 1 && item.name === part)!.id,
    student.id,
  );
};
const GRADES: Record<string, readonly Value[]> = {
  Caderno: [null, 'NF', 0, 2.5, 4, 4.5, 5],
  Prova: [null, 'NF', 0, 3, 3.5, 6, 7, 7.5, 8],
  Simulado: [null, 'NF', 0, 2, 2.5, 4, 5],
  Paralela: [null, 'NF', 1, 4, 7.5, 10, 12.5],
};
const keysOf = (value: Value) =>
  typeof value === 'number' ? [...String(value).replace('.', ',')] : [];
const textOf = (value: Value) => {
  if (value === null) return '';
  return typeof value === 'number' ? pointsText(value) : 'Não fez';
};
/** What a field shows, by its letters alone where there is little room. */
const seenIn = ({ value }: HTMLInputElement) => (value === 'N/F' ? 'Não fez' : value);
/** The grade that is read in a field. */
const markIn = (text: string): Value => {
  if (text === '') return null;
  return text === 'Não fez' ? 'NF' : Number(text.replace(',', '.'));
};
/** The comma goes in by itself in what is more than the most: the 75 of a 7,5. */
const withComma = (text: string, max: number) =>
  /^\d+[1-9]$/u.test(text) && Number(text) > max ? `${text.slice(0, -1)},${text.at(-1)!}` : text;

const put = (field: HTMLInputElement, text: string) =>
  actOn(() => {
    // The cursor goes after it, also where the text is the same.
    field.setSelectionRange(text.length, text.length);
    fireEvent.input(field, { target: { value: text } });
  });
/** A key as the browser takes it: in the place of what is selected, and told also when it changes nothing,
 * as the 7 of a 7,5 over a 7. */
const strike = (field: HTMLInputElement, key: string) =>
  put(
    field,
    field.value.slice(0, field.selectionStart!) + key + field.value.slice(field.selectionEnd!),
  );
/** What is selected goes or, with nothing selected, the letter before; and what that leaves. */
const erase = async (field: HTMLInputElement) => {
  const [from, to] = [field.selectionStart!, field.selectionEnd!];
  const left = field.value.slice(0, from === to ? from - 1 : from) + field.value.slice(to);
  const isWord = seenIn(field) === 'Não fez';
  await put(field, left);
  return isWord ? '' : left;
};

async function run(seed: number) {
  const random = luck(seed);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(random() * list.length)]!;
  const told = `seed ${seed}`;
  isPhone = seed % 2 === 0;
  const server = new InventedServer();
  for (const { id, students } of SCHOOL.classes)
    for (const student of students)
      for (const [part, mark] of Object.entries(student.marks))
        server.values.set(placeOf(id, part, student.id), mark);
  const portal = (): TeachersPortalV1 => ({
    ...SCHOOL,
    classes: SCHOOL.classes.map((group) => ({
      ...group,
      students: group.students.map((student) => ({
        ...student,
        marks: Object.fromEntries(
          group.parts.flatMap(({ id }) => {
            const now = server.at(placeOf(group.id, id, student.id));
            return now === null ? [] : [[id, now as number]];
          }),
        ),
      })),
    })),
  });

  /** What was typed in each place, also on the way to it, and what stays in the end. */
  const typed = new Map<string, Set<Value>>();
  const last = new Map<string, { value: Value; since: number }>();
  const note = (place: string, since: number, ...values: Value[]) => {
    typed.set(place, new Set([...(typed.get(place) ?? []), ...values]));
    last.set(place, { value: values.at(-1)!, since });
  };
  let internet: 'ok' | 'down' | 'lost' | 'out' = 'ok';
  let ticks = 0;
  let page = 0;
  let line = Promise.resolve();
  const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
  globalThis.fetch = async (address: RequestInfo | URL, options?: RequestInit) => {
    if (!String(address).includes('/teachers-portal')) return new Response(null, { status: 404 });
    const [mine, how] = [page, internet];
    /** Nothing of a page goes on once it is closed. */
    const alive = <V,>(value: V) => (mine === page ? value : new Promise<V>(() => undefined));
    await alive(await wait(random() * 200));
    if (how === 'down') throw new TypeError('offline');
    if (how === 'out') return new Response(null, { status: 401 });
    if (options?.method !== 'POST')
      return Response.json(String(address).includes('faltas') ? {} : portal());
    const change = JSON.parse(String(options.body)) as TeachersPortalChangeV1;
    const arrives = line.then(() => server.take(change));
    line = arrives.then(() => undefined);
    const answer = await arrives;
    await alive(await wait(random() * 900));
    if (how === 'lost') throw new TypeError('the answer did not come');
    return Response.json(answer);
  };
  const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
  const press = (element: Element) => act(async () => void fireEvent.click(element));
  const open = async () => {
    page += 1;
    openSchool(portal());
    location.hash = 'notas';
    render(<Portal now={NOW} onLeave={() => undefined} />);
    await pass(300);
  };
  const close = () => {
    page += 1;
    cleanup();
  };

  const labelNow = () => document.querySelector('.ts-sheet h1')!.firstChild!.textContent!;
  /** Every field of the table, by the line and the column it is seen in. */
  const inTable = () =>
    [...document.querySelectorAll('.ts-grades')].flatMap((table) => {
      // After the number and the name.
      const heads = [null, null, ...document.querySelectorAll('.ts-head [data-part] small')].map(
        (worth) => worth?.previousElementSibling?.textContent,
      );
      return [...table.querySelectorAll('tbody tr')].flatMap((row) => {
        const name = row.querySelector('th button > span:not([class])')!.textContent!;
        return [...row.children].flatMap((cell, index) => {
          const field = cell.querySelector('input');
          return field
            ? [
                {
                  field,
                  place: placeBy(labelNow(), name, inFull(heads[index]!)),
                  part: inFull(heads[index]!),
                },
              ]
            : [];
        });
      });
    });
  /** What has a tick on the screen is what the school has, and never what it does not take. */
  const checkTicks = () => {
    for (const tick of document.querySelectorAll('.tr-field .tp-answer[data-kind="saved"]')) {
      const field = tick.parentElement!.querySelector('input')!;
      const place = field.dataset.grade!;
      const has = server.had(place, markIn(seenIn(field)));
      expect(has, `${told}: a tick in ${place}`).toBe(true);
      ticks += 1;
    }
  };
  /** The fields of the student whose panel is open. */
  const inPanel = () => {
    const panel = document.querySelector('.tr-marks')?.closest('aside, .desk-panel, .tr-drawer');
    if (!panel) return [];
    const name = panel.querySelector('h1, h2, h3')!.textContent!;
    return [...panel.querySelectorAll('.tr-marks li')].map((item) => {
      const part = item.querySelector('span')!.firstChild!.textContent!;
      return { field: item.querySelector('input')!, place: placeBy(labelNow(), name, part), part };
    });
  };
  /** Types a grade key by key in a field, as it is on the screen. */
  const typeIn = async ({ field, place, part }: ReturnType<typeof inTable>[number]) => {
    const all = GRADES[part]!;
    // Often one that begins as the one that is there: the first key of a 7,5 changes nothing over a 7.
    const alike = all.filter((one) => keysOf(one)[0] === field.value[0]);
    const value = pick(alike.length && random() < 0.4 ? alike : all);
    const since = server.writes.length;
    // What is there already, typed again, is no typing: nothing changes on the screen.
    const isThere = seenIn(field) === textOf(value) && keysOf(value).length < 2;
    await act(async () => field.focus());
    // Some browsers leave the cursor at the end of what the page had selected.
    if (random() < 0.3) field.setSelectionRange(field.value.length, field.value.length);
    const steps: Value[] = [];
    /** Whether the key went in. It does not with somebody else's grade just come into the place: the
     * teacher, who sees it there, stops. */
    const went = (text: string) => {
      const seen = seenIn(field);
      const here = markIn(seen);
      if (seen === text) steps.push(here);
      else expect(server.had(place, here), `${told}: ${seen} in ${place}`).toBe(true);
      return seen === text;
    };
    let goes = true;
    if (value === 'NF') {
      await strike(field, 'n');
      goes = went('Não fez');
    }
    while (goes && value === null && field.value) goes = went(await erase(field));
    const { max } = SCHOOL.classes[0]!.parts.find((item) => item.name === part)!;
    const hasComma = random() < 0.5;
    let text = '';
    for (const key of keysOf(value).filter((one) => hasComma || one !== ',')) {
      if (!goes) break;
      expect(document.activeElement, `${told}: the field left while it was typed in`).toBe(field);
      await strike(field, key);
      text += key;
      goes = went(withComma(text, max!));
      await pass(random() < 0.1 ? 1400 : random() * 200);
    }
    if (!isThere && steps.length) note(place, since, ...steps);
    await act(async () => field.blur());
    if (goes) expect(seenIn(field), `${told}: ${place}`).toBe(textOf(value));
  };
  /** One student at a time: whoever is on the card, and the assessment chosen over it. */
  const typeOnCard = async () => {
    const card = document.querySelector('.tp-one__card')!;
    const name = card.querySelector('h1')!.textContent!;
    const part = inFull(
      document.querySelector('.tp-one > header [aria-checked="true"]')!.textContent!,
    );
    // The same under the grade.
    expect(card.querySelector('small')!.textContent, told).toMatch(new RegExp(`^${part}, `, 'u'));
    const place = placeBy(classNow, name, part);
    const value = pick(GRADES[part]!);
    const key = (label: string) =>
      press(within(document.body).getByRole('button', { name: label }));
    const shown = () => card.querySelector('output')!.textContent!;
    const since = server.writes.length;
    const steps: Value[] = [];
    while (shown()) {
      await key('Apagar');
      const left = shown();
      steps.push(left && left !== 'Não fez' ? Number(left.replace(',', '.')) : null);
    }
    if (value === 'NF') await key('Não fez');
    let text = '';
    for (const one of keysOf(value)) {
      await key(one);
      text += one;
      steps.push(Number(text.replace(',', '.')));
      await pass(random() < 0.1 ? 1400 : random() * 200);
    }
    if (steps.length || value) note(place, since, ...steps, value);
    if (typeof value === 'number') expect(shown(), told).toBe(text);
  };
  let classNow = '';

  /** The question of a grade that did not go in: the teacher reads whose it is and says which stays. */
  const answerOne = async () => {
    // It is read before it is answered.
    await pass(600);
    const item = pick([...document.querySelectorAll('.tp-stuck li')]);
    if (!item) return;
    const [group, name, about] = item.querySelector('strong')!.textContent!.split(' · ');
    const place = placeBy(group!.split(' ')[0]!, name!, about!.split(', ')[0]!);
    const [theirs, mine] = item.querySelectorAll('button');
    // It is always about the grade that was typed last there.
    const { value } = last.get(place)!;
    const words =
      value === null ? 'Apagar a nota' : `Usar a minha, ${value === 'NF' ? 'NF' : textOf(value)}`;
    expect(mine!.textContent, told).toBe(words);
    if (random() < 0.5) {
      note(place, server.writes.length, value);
      await press(mine!);
    } else {
      last.delete(place);
      await press(theirs!);
    }
  };

  vi.useFakeTimers({ now: new Date('2027-03-10T08:52:00') });
  localStorage.clear();
  visibility = 'visible';
  await open();
  for (let step = 0; step < STEPS; step += 1) {
    await pass(20);
    checkTicks();
    classNow = document.querySelector('.ts-sheet') ? labelNow() : classNow;
    const isAsked = document.querySelector('.tp-stuck') !== null;
    const isOnCard = document.querySelector('.tp-one') !== null;
    const act = random();
    if (isAsked && random() < 0.7) await answerOne();
    else if (isOnCard && act < 0.6) {
      await typeOnCard();
      const next = within(document.body).getByRole('button', { name: /^Próximo/u });
      if (random() < 0.7 && !(next as HTMLButtonElement).disabled) await press(next);
    } else if (isOnCard && act < 0.66) {
      await press(pick([...document.querySelectorAll('.tp-one > header [role="radio"]')]));
    } else if (isOnCard && act < 0.7) await press(document.querySelector('[aria-label="Voltar"]')!);
    else if (!isOnCard && act < 0.45) await typeIn(pick(inTable()));
    else if (!isOnCard && act < 0.52) {
      const lines = [...document.querySelectorAll('.ts-grades tbody th button')];
      await press(pick(lines));
      await typeIn(pick(inPanel()));
      // On the phone it is over the table until it is closed.
      const shut = isPhone
        ? '.tr-drawer [aria-label="Fechar"]'
        : '[aria-label="Voltar para a turma"]';
      await press(document.querySelector(shut)!);
      await pass(600);
      expect(document.querySelector('.tr-marks'), told).toBeNull();
    } else if (!isOnCard && isPhone && act < 0.62) {
      const one = document.querySelector('[aria-label="Lançar um por um"]');
      if (one) await press(one);
    } else if (act < 0.75) await pass(random() * 4000);
    else if (act < 0.82) internet = pick(['ok', 'ok', 'down', 'lost', 'out']);
    else if (act < 0.87) {
      const group = pick(SCHOOL.classes);
      const part = pick(group.parts.filter(({ term }) => term === 1));
      const place = placeOf(group.id, part.id, pick(group.students).id);
      server.write(place, pick(GRADES[part.name]!), 'office');
    } else if (act < 0.91) {
      close();
      await open();
    } else if (act < 0.95 && !isOnCard)
      await press(pick([...document.querySelectorAll('[aria-label="Turma"] [role="radio"]')]));
    else {
      // The phone goes to the pocket, and comes back after a while.
      visibility = 'hidden';
      await actOn(() => document.dispatchEvent(new Event('visibilitychange')));
      await pass(random() < 0.5 ? 2000 : 70_000);
      visibility = 'visible';
      await actOn(() => document.dispatchEvent(new Event('visibilitychange')));
      await pass(400);
    }
  }
  internet = 'ok';
  for (let round = 0; round < 40; round += 1) {
    await pass(50_000);
    if (!document.querySelector('.tp-stuck')) break;
    await answerOne();
  }
  await pass(50_000);
  expect(document.querySelector('.tp-stuck'), told).toBeNull();
  expect(
    Object.keys(localStorage).filter((name) => name.startsWith('portal-do-professor ')),
    told,
  ).toEqual([]);

  let saved = 0;
  for (const { place, by, after } of server.writes) {
    if (by !== 'self') continue;
    saved += 1;
    expect([...(typed.get(place) ?? [])], `${told}: ${String(after)} in ${place}`).toContain(after);
  }
  for (const [place, { value, since }] of last) {
    const gotThere = server.writes
      .slice(since)
      .some((item) => item.place === place && item.after === value);
    expect(
      server.at(place) === value || gotThere,
      `${told}: ${String(value)} of ${place} is gone`,
    ).toBe(true);
  }
  close();
  // And the page, opened again, shows what the school has.
  await open();
  if (!isPhone)
    for (const { field, place } of inTable())
      expect(seenIn(field), `${told}: ${place}`).toBe(textOf(server.at(place)));
  close();
  vi.useRealTimers();
  return { typed: [...typed.values()].reduce((sum, { size }) => sum + size, 0), saved, ticks };
}
const actOn = (what: () => void) => act(async () => void what());

it(
  'the school has every grade that was typed, of whom it was typed for',
  async () => {
    const all = { typed: 0, saved: 0, ticks: 0 };
    for (let seed = FIRST; seed < FIRST + RUNS * 2; seed += 1) {
      const one = await run(seed);
      all.typed += one.typed;
      all.saved += one.saved;
      all.ticks += one.ticks;
    }
    if (process.env.NOTAS_RODADAS) console.info(JSON.stringify({ rodadas: RUNS * 2, ...all }));
    expect(all.saved).toBeGreaterThan(RUNS);
  },
  Math.max(120_000, RUNS * 60_000),
);
