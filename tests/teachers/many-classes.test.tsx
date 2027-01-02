// @vitest-environment jsdom
import { claudeSays, grades, understood } from './invented-claude';
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import type {
  AssistantAnswerV1,
  AssistantRequestV1,
  AssistantStepV1,
} from '../../shared/teachers/assistant-v1';
import type {
  PartV1,
  TeachersPortalChangeV1,
  TeachersPortalV1,
} from '../../shared/teachers/portal-v1';
import { openSchool } from '../../src/teachers/school';
import { InventedServer, placeOf } from './invented-server';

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

/** The 6A and the 8A have the Jogos, and the 8A has the Jogos Olímpicos too, when it is asked for. */
const activity = (id: string, name: string, at: number, max = 5): PartV1 => ({
  id: `${id}1${at}`,
  term: 1,
  kind: 'atividade',
  name,
  max,
  from: '2027-03-01',
  to: '2027-03-05',
});
let more: Record<string, PartV1[]>;
let server: InventedServer;
/** The classes that take no grade, and the ones that are not reached. */
let shut: Set<string>;
let away: Set<string>;
/** Until when the school takes to answer. */
let slow: Promise<void> | null;
let claude: AssistantAnswerV1;
/** What Claude heard of what came of it. */
const went: AssistantStepV1[] = [];
const school = (): TeachersPortalV1 => {
  const whole = invented();
  return {
    ...whole,
    classes: whole.classes.map((group) => ({
      ...group,
      parts: [...group.parts, ...(more[group.id] ?? [])],
      students: group.students.map((student) => ({
        ...student,
        marks: {
          ...student.marks,
          ...Object.fromEntries(
            (more[group.id] ?? []).flatMap(({ id }) => {
              const now = server.at(placeOf(group.id, id, student.id));
              return now === null || now === 'NC' ? [] : [[id, now]];
            }),
          ),
        },
      })),
    })),
  };
};
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  const url = String(address);
  if (!url.includes('/teachers-portal')) return new Response(null, { status: 404 });
  if (options?.method !== 'POST') return Response.json(url.includes('faltas') ? {} : school());
  if (url.includes('registro')) return Response.json({ state: 'kept' });
  if (url.includes('passo')) {
    went.push(JSON.parse(String(options.body)) as AssistantStepV1);
    return Response.json(claude);
  }
  if (url.includes('pedido')) {
    const its = understood((JSON.parse(String(options.body)) as AssistantRequestV1).text);
    return Response.json(its ? claudeSays(its) : claude);
  }
  const change = JSON.parse(String(options.body)) as TeachersPortalChangeV1 & { id: string };
  await slow;
  if (away.has(change.id)) throw new TypeError('offline');
  if (shut.has(change.id)) return Response.json({ state: 'refused', reason: 'closed' });
  return Response.json(server.take(change));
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
  more = {};
  server = new InventedServer();
  openSchool(invented());
  Portal = (await import('../../src/teachers/home/portal')).HomePortal;
});
beforeEach(() => {
  more = { '1': [activity('1', 'Jogos', 7)], '2': [activity('2', 'Jogos', 7)] };
  server = new InventedServer();
  shut = new Set();
  away = new Set();
  slow = null;
  claude = { state: 'off' };
  went.length = 0;
  localStorage.clear();
});
afterEach(cleanup);
const open = (hash: string) => {
  openSchool(school());
  history.replaceState(null, '', `#${hash}`);
  render(<Portal now={NOW} onLeave={() => undefined} />);
};
const say = async (text: string) => {
  const field = screen.getByLabelText('Peça ao portal');
  fireEvent.change(field, { target: { value: text } });
  await act(async () => fireEvent.submit(field.closest('form')!));
};
const touch = async (name: string) => {
  const button = await screen.findByRole('button', { name }, { timeout: 3000 });
  await act(async () => void fireEvent.click(button));
};
const balloon = () => document.querySelector('.ta-answer')?.textContent ?? '';
const told = (line: RegExp) => vi.waitFor(() => expect(balloon()).toMatch(line), 4000);
/** How many of a class the school has with this grade in the Jogos. */
const has = (id: string, value: number | null, part = `${id}17`) =>
  school()
    .classes.find((one) => one.id === id)!
    .students.filter((one) => server.at(placeOf(id, part, one.id)) === value).length;

/** Every place of the school that a grade of these classes goes to, and of no other: who is in each, in its own activity. */
const placesOf = (...ids: string[]) =>
  ids.flatMap((id) =>
    invented()
      .classes.find((one) => one.id === id)!
      .students.map((student) => placeOf(id, `${id}17`, student.id)),
  );
const written = () => server.writes.map(({ place }) => place).sort();
/** All that the school has, each grade in its place. */
const everything = () =>
  Object.fromEntries([...server.values].filter(([, value]) => value !== null));

describe('one grade in several classes', () => {
  it('asks once with everything it does, saves all of them with one yes, and goes back on all at once', async () => {
    open('hoje');
    await say('coloca 3 para todas as minhas turmas na atividade jogos');
    await told(
      /3,0 em Jogos, 1º trimestre, para todo mundo: 6A, 28 alunos; 8A, 24 alunos\. O 9A não tem Jogos\. Gravo\?/u,
    );
    expect(server.writes).toHaveLength(0);
    await touch('Sim, gravar');
    await told(/^52 notas lançadas em Jogos: no 6A e no 8A\./u);
    expect([has('1', 3), has('2', 3), server.writes.length]).toEqual([28, 24, 52]);
    await say('desfaz');
    await told(/^Desfiz: as 52 notas de Jogos, do 6A e do 8A, voltaram ao que eram\./u);
    await vi.waitFor(() => expect([has('1', null), has('2', null)]).toEqual([28, 24]), 4000);
  });
  it('is one card and one yes also when it is Claude who understood it', async () => {
    claude = claudeSays({
      do: 'grade',
      class: '',
      part: 'jogos',
      when: '',
      marks: [],
      rest: 3,
      all: true,
      except: [],
      doubt: '',
      classes: ['todas'],
    });
    open('hoje');
    await say('a garotada inteira caprichou na quadra, distribui três em tudo que é canto');
    await told(
      /3,0 em Jogos, 1º trimestre, para todo mundo: 6A, 28 alunos; 8A, 24 alunos\..*Gravo\?/u,
    );
    expect(server.writes).toHaveLength(0);
    // Asked to save it in his own words, it is the yes.
    claude = claudeSays({ do: 'save' });
    await say('tá certinho, joga no sistema');
    await told(/^52 notas lançadas em Jogos: no 6A e no 8A\./u);
    expect([has('1', 3), has('2', 3), server.writes.length]).toEqual([28, 24, 52]);
  });
  it('with no class in sight has Claude say where, and never leaves one of them without saying so', async () => {
    open('hoje');
    const where = { part: 'jogos', rest: 3, all: true, classes: ['todas'] };
    claude = claudeSays(grades([], where));
    await say('coloca 3 para todo mundo na atividade dos jogos');
    await told(/6A, 28 alunos; 8A, 24 alunos/u);
    expect(went[0]!.came[0]!.told).toMatch(/Jogos está em 2 turmas suas\. Em qual delas\?/u);
    await say('sim');
    await told(/^52 notas lançadas/u);
  });
  it('in a class is of that one, and of it alone', async () => {
    open('notas');
    await say('abre as notas do 8A');
    await vi.waitFor(() =>
      expect(document.querySelector('.ts-sheet h1, .ts-sheet h2')?.textContent).toMatch(/8A/u),
    );
    await say('coloca 3 para todo mundo na atividade dos jogos');
    await vi.waitFor(() => expect(document.body.textContent).toMatch(/24 notas/u), 4000);
    expect(balloon()).not.toMatch(/6A/u);
    // Given up on, it is said.
    await say('desfaz');
    await told(/^24 notas descartadas\./u);
    expect(server.writes).toHaveLength(0);
  });
  it('tells how many grades change, and may go only to who has none', async () => {
    const [first, second] = invented().classes[0]!.students;
    server.values.set(placeOf('1', '117', first!.id), 2);
    server.values.set(placeOf('1', '117', second!.id), 3);
    open('hoje');
    await say('bota 3 pra todo mundo nos jogos em todas as turmas');
    // Who has a 3 already is not one of them.
    await told(/6A, 27 alunos; 8A, 24 alunos\. 1 nota que já existe vai mudar\./u);
    await touch('Só quem está sem nota');
    await told(/para quem está sem nota: 6A, 26 alunos; 8A, 24 alunos\./u);
    await touch('Sim, gravar');
    await told(/^50 notas lançadas/u);
    expect([has('1', 2), has('1', 3)]).toEqual([1, 27]);
  });
  it('asks which activity it is, in a class and in all of them', async () => {
    more['2']!.push(activity('2', 'Jogos Olímpicos', 8));
    open('hoje');
    await say('coloca 3 para todas as minhas turmas nos jogos');
    await told(/Há mais de uma com esse nome: Jogos e Jogos Olímpicos\. Qual delas\?/u);
    await touch('Jogos Olímpicos');
    await told(
      /^3,0 em Jogos Olímpicos, 1º trimestre, para todo mundo: 8A, 24 alunos\. O 6A e o 9A não têm/u,
    );
    await touch('Sim, gravar');
    await told(/^24 notas lançadas em Jogos Olímpicos: no 8A\./u);
    expect([has('2', null), has('2', 3, '218')]).toEqual([24, 24]);
  });
  it('puts nothing where it is more than the activity is worth, and says where', async () => {
    more['2'] = [activity('2', 'Jogos', 7, 2)];
    open('hoje');
    await say('coloca 3 para todas as minhas turmas nos jogos');
    await told(
      /6A, 28 alunos\. O 9A não tem Jogos\. O 8A fica de fora: lá Jogos vale 2,0\. Gravo\?/u,
    );
    await touch('Sim, gravar');
    await told(/^28 notas lançadas em Jogos: no 6A\./u);
    expect(has('2', null)).toBe(24);
  });
  it('says which class did not take it, and tries again only there', async () => {
    shut.add('2');
    open('hoje');
    await say('coloca 3 para todas as minhas turmas nos jogos');
    await touch('Sim, gravar');
    await told(
      /^28 notas lançadas em Jogos: no 6A\. O 8A não entrou: O prazo já fechou\..*Tento de novo\?/u,
    );
    shut.clear();
    const before = server.writes.length;
    await touch('Tentar de novo');
    await told(/^52 notas lançadas em Jogos: no 6A e no 8A\./u);
    expect([server.writes.length - before, has('2', 3)]).toEqual([24, 24]);
  });
  it('keeps on the device what has no internet to go by, and says so', async () => {
    away.add('2');
    open('hoje');
    await say('coloca 3 para todas as minhas turmas nos jogos');
    await touch('Sim, gravar');
    await told(/^28 notas lançadas em Jogos: no 6A\. Sem conexão: as notas do 8A ficam guardadas/u);
    expect(Object.keys(localStorage).filter((key) => key.includes(' 2 217 '))).toHaveLength(24);
  });
  it('takes “desfaz” for a no while it only asks, and undoes nothing else', async () => {
    open('hoje');
    await say('coloca 3 para todas as minhas turmas nos jogos');
    await touch('Sim, gravar');
    await told(/^52 notas lançadas/u);
    await say('coloca 4 para todas as minhas turmas nos jogos');
    await told(/52 notas que já existem vão mudar\./u);
    await say('desfaz');
    await told(/^Certo: não gravei nada\./u);
    expect([has('1', 3), has('2', 3)]).toEqual([28, 24]);
  });
  it('is undone also while it is on its way, and does not say then that it was saved', async () => {
    open('hoje');
    await say('coloca 3 para todas as minhas turmas nos jogos');
    await told(/Gravo\?/u);
    let answer = () => undefined as void;
    slow = new Promise((done) => (answer = done));
    await touch('Sim, gravar');
    await told(/^Gravando as notas$/u);
    await say('desfaz');
    await told(/^Desfiz: as 52 notas de Jogos/u);
    await act(async () => answer());
    await vi.waitFor(() => expect([has('1', null), has('2', null)]).toEqual([28, 24]), 4000);
    expect(balloon()).toMatch(/^Desfiz: as 52 notas/u);
  });
  it('goes to each student of those classes, in that activity, and to nobody else', async () => {
    // Another of theirs in the same class, and one of the same name in another trimester and in a class left out.
    more['1']!.push(activity('1', 'Mapa', 8), { ...activity('1', 'Jogos', 9), term: 2 });
    more['3'] = [activity('3', 'Jogos', 7)];
    const some = [...placesOf('1', '2', '3')].filter((_, at) => at % 3 === 0);
    for (const [at, place] of some.entries()) server.values.set(place, at % 5);
    for (const place of placesOf('1')) server.values.set(place.replace(' 117 ', ' 118 '), 1);
    const before = everything();
    open('hoje');
    await say('coloca 3 pra todo mundo do 6A e do 8A nos jogos');
    await told(/Gravo\?/u);
    await touch('Sim, gravar');
    await told(/notas lançadas em Jogos: no 6A e no 8A\./u);
    const theirs = placesOf('1', '2');
    expect(everything()).toEqual({
      ...before,
      ...Object.fromEntries(theirs.map((place) => [place, 3])),
    });
    // Nothing else was even sent, and each one only once.
    expect(written()).toEqual(theirs.filter((place) => before[place] !== 3).sort());
    await say('desfaz');
    await told(/^Desfiz/u);
    await vi.waitFor(() => expect(everything()).toEqual(before), 4000);
  });
  it('goes to who has none, and leaves every other grade as it was', async () => {
    const some = [...placesOf('1', '2')].filter((_, at) => at % 4 === 1);
    for (const place of some) server.values.set(place, 'NF');
    const before = everything();
    open('hoje');
    await say('zero pra quem está sem nota nos jogos em todas as minhas turmas');
    await told(/para quem está sem nota/u);
    await touch('Sim, gravar');
    await told(/notas lançadas/u);
    const blank = placesOf('1', '2').filter((place) => !(place in before));
    expect(written()).toEqual(blank.sort());
    expect(everything()).toEqual({
      ...before,
      ...Object.fromEntries(blank.map((place) => [place, 0])),
    });
  });
  it('never goes over what somebody else put there meanwhile, nor takes it back', async () => {
    const [hers, other] = placesOf('2') as [string, string];
    open('hoje');
    await say('coloca 3 para todas as minhas turmas nos jogos');
    await told(/Gravo\?/u);
    server.write(hers, 5, 'office');
    await touch('Sim, gravar');
    await told(
      /^51 notas lançadas em Jogos: no 6A e no 8A\. No 8A, 1 nota não entrou: outra pessoa mudou enquanto isso\. Escolha na tela qual fica\./u,
    );
    // It is asked about on the page, one against the other, and not tried again over hers.
    expect(screen.queryByRole('button', { name: 'Tentar de novo' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Deixar 5,0' })).toBeTruthy();
    expect([server.at(hers), server.at(other)]).toEqual([5, 3]);
    server.write(other, 4, 'office');
    await say('desfaz');
    await told(/^Desfiz/u);
    await vi.waitFor(() => expect(has('1', null)).toBe(28), 4000);
    await vi.waitFor(() => expect(has('2', null)).toBe(22), 4000);
    expect([server.at(hers), server.at(other)]).toEqual([5, 4]);
  });
  it('says so when nothing went in, whatever the reason', async () => {
    shut.add('1').add('2');
    open('hoje');
    await say('coloca 3 para todas as minhas turmas nos jogos');
    await touch('Sim, gravar');
    await told(/^O 6A não entrou: O prazo já fechou\..*O 8A não entrou: O prazo já fechou\./u);
    cleanup();
    localStorage.clear();
    shut.clear();
    open('hoje');
    await say('coloca 3 para todas as minhas turmas nos jogos');
    await told(/Gravo\?/u);
    for (const place of placesOf('1', '2')) server.write(place, 5, 'office');
    await touch('Sim, gravar');
    await told(/^O 6A não entrou: outra pessoa mudou.*O 8A não entrou: outra pessoa mudou/u);
  });
  it('goes back to what somebody else had put there, when the teacher chose theirs over it', async () => {
    const [hers] = placesOf('2') as [string];
    open('hoje');
    await say('coloca 3 para todas as minhas turmas nos jogos');
    await told(/Gravo\?/u);
    server.write(hers, 5, 'office');
    await touch('Sim, gravar');
    await told(/^51 notas lançadas/u);
    // The question takes no answer as it comes.
    await act(async () => void (await new Promise((done) => setTimeout(done, 600))));
    await touch('Usar a minha, 3,0');
    await vi.waitFor(() => expect(server.at(hers)).toBe(3), 4000);
    await say('desfaz');
    await told(/^Desfiz: as 52 notas/u);
    await vi.waitFor(() => expect([has('1', null), has('2', null)]).toEqual([28, 23]), 4000);
    expect(server.at(hers)).toBe(5);
  });
  it('tells one grade as one', async () => {
    for (const place of placesOf('1', '2').slice(1)) server.values.set(place, 4);
    open('hoje');
    await say('coloca 3 pra quem está sem nota nos jogos em todas as minhas turmas');
    await touch('Sim, gravar');
    await told(/^1 nota lançada em Jogos: no 6A\./u);
    await say('desfaz');
    await told(/^Desfiz: a nota de Jogos, do 6A, voltou ao que era\./u);
  });
  it('is of the trimester that was told, and asks again in another', async () => {
    more['1']!.push({ ...activity('1', 'Jogos', 9), term: 2 });
    open('hoje');
    await say('coloca 3 para todas as minhas turmas nos jogos');
    await told(/^3,0 em Jogos, 1º trimestre, para todo mundo: 6A, 28 alunos; 8A, 24 alunos/u);
    fireEvent.click(screen.getByRole('radio', { name: /^2º/u }));
    await say('sim');
    await vi.waitFor(() => expect(balloon()).not.toMatch(/1º trimestre/u), 4000);
    expect(server.writes).toHaveLength(0);
  });
  it('does not choose between two of the very same name', async () => {
    more['1']!.push(activity('1', 'Jogos', 8));
    open('hoje');
    await say('coloca 3 para todas as minhas turmas nos jogos');
    await vi.waitFor(() =>
      expect(went[0]?.came[0]!.told).toMatch(/^O 6A tem duas com o nome Jogos\. Lance na tabela/u),
    );
    expect(server.writes).toHaveLength(0);
  });
  it('saves nothing for a no', async () => {
    open('hoje');
    await say('coloca 3 para todas as minhas turmas nos jogos');
    await told(/Gravo\?/u);
    await touch('Não');
    expect(server.writes).toHaveLength(0);
  });
});
