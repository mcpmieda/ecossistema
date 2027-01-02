// @vitest-environment jsdom
import { invented, NOW } from './invented-school';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ActionV1 } from '../../shared/teachers/assistant-v1';
import { readAction } from '../../src/teachers/home/actions';
import {
  classesTold,
  studentsTold,
  studentTold,
  type Known,
} from '../../src/teachers/home/answers';
import { moreIn } from '../../src/teachers/home/living/called';
import { drawn } from '../../src/teachers/home/living/drawn';
import { askIn, isOfTerm, LivingPage } from '../../src/teachers/home/living/page';
import { openAnswer, shownNow, tellBesides } from '../../src/teachers/home/living/steps';
import { tabNow } from '../../src/teachers/home/pages';
import { partToType } from '../../src/teachers/home/standing';
import { classTerm, openSchool, SCHOOL, type Grades } from '../../src/teachers/school';

const known = (change: Partial<Known> = {}): Known => {
  const grades: Grades = Object.fromEntries(
    SCHOOL.classes.map(({ id, students }) => [
      id,
      students.map((student) => ({ ...student, absences: student.number % 7 })),
    ]),
  );
  const termOf = (id: string) =>
    classTerm(SCHOOL.terms[0]!, SCHOOL.classes.find((one) => one.id === id)!.parts);
  return {
    grades,
    termOf,
    group: SCHOOL.classes[0]!,
    inSight: false,
    now: NOW,
    booked: [],
    partOf: (one) => partToType(grades[one.id]!, termOf(one.id)),
    ...change,
  };
};
const STUDENTS: ActionV1<'students'> = {
  do: 'students',
  classes: ['todas'],
  when: '1',
  of: 'absences',
  part: '',
  first: 'most',
  top: 0,
  where: [{ of: 'absences', part: '', is: '>=', value: 6 }],
  open: false,
};
const CLASSES: ActionV1<'classes'> = {
  do: 'classes',
  classes: ['todas'],
  when: '1',
  of: 'share',
  part: '',
  first: 'most',
  why: false,
  open: false,
};
const STUDENT: ActionV1<'student'> = {
  do: 'student',
  who: ['8A:4'],
  when: '',
  part: '',
  of: '',
  open: true,
};
const manyOf = (draws: ReturnType<typeof studentsTold>['draws']) => {
  if (!draws || draws.kind === 'student') throw new Error('not of many');
  return drawn(draws);
};

beforeAll(() => {
  window.matchMedia = (media: string) =>
    ({ matches: false, media, addEventListener() {}, removeEventListener() {} }) as never;
  Element.prototype.animate ??= () => ({ cancel() {} }) as never;
});
beforeEach(() => openSchool(invented()));
afterEach(cleanup);

describe('an answer that is drawn', () => {
  it('has whoever fits in their class, the largest class first, and how many they are of all', () => {
    const { title, line, big, blocks, tone } = manyOf(studentsTold(STUDENTS, known()).draws);
    expect(title).toBe('11 alunos com 6 ou mais faltas no mês');
    expect(line).toBe(
      '11 de 81 alunos (14%), nas suas 3 turmas. As do ano estão em Notas, no botão Ano.',
    );
    expect([big, tone]).toEqual(['11', 'low']);
    expect(blocks.map(({ label, people }) => [label, people.length])).toEqual([
      ['6A', 4],
      ['9A', 4],
      ['8A', 3],
    ]);
    expect(blocks[0]!.people[0]!.lines).toMatchObject([{ value: '6', after: 'faltas' }]);
  });
  it('is not for one class that is there to be seen: its room lights them', () => {
    const inRoom = known({ inSight: true });
    expect(studentsTold({ ...STUDENTS, classes: [] }, inRoom).draws).toBeUndefined();
    expect(studentsTold(STUDENTS, inRoom).draws).toBeDefined();
  });
  it('keeps the order of a list, with what the first has in large', () => {
    const { title, blocks, big, isRanked } = manyOf(
      studentsTold({ ...STUDENTS, of: 'sum', where: [], top: 4 }, known()).draws,
    );
    expect(title).toBe('Os 4 com mais pontos no 1º trimestre');
    expect([isRanked, blocks.length, blocks[0]!.people.length]).toEqual([true, 1, 4]);
    expect(blocks[0]!.people[0]!.lines[0]!.value).toBe(big);
  });
  it('has a student of two subjects once, with what they have in each', () => {
    const school = invented();
    const [first] = school.classes;
    openSchool({
      ...school,
      classes: [first!, { ...first!, id: '9', subject: 'REDAÇÃO' }, ...school.classes.slice(1)],
    });
    const below = {
      ...STUDENTS,
      of: 'missing',
      where: [{ of: 'below', part: '', is: '=', value: 1 }],
    } as const;
    const { blocks } = manyOf(
      studentsTold({ ...below, where: [...below.where], classes: ['6A'] }, known()).draws,
    );
    expect(blocks).toHaveLength(1);
    const { people } = blocks[0]!;
    expect(new Set(people.map(({ student }) => student.number)).size).toBe(people.length);
    expect(people[0]!.lines.map(({ subject }) => subject)).toEqual(['Português', 'Redação']);
  });
  it('has the classes in their order, each with who is the furthest behind', () => {
    const { big, title, blocks, front } = manyOf(classesTold(CLASSES, known()).draws);
    // Its room is the one that is lit.
    expect(front!.label).toBe(big);
    expect(title).toBe(`${big}: maior aproveitamento no 1º trimestre`);
    const shares = blocks.map(({ text }) => Number.parseInt(text!, 10));
    expect(shares).toEqual([...shares].sort((a, b) => b - a));
    for (const { people } of blocks) expect(people.length).toBeLessThanOrEqual(3);
  });
  it.each([
    ['share', /^8A: aproveitamento de \d+% no 1º trimestre$/u, / e \d+ abaixo/u],
    ['absences', /^8A: \d+ faltas no mês$/u, /^\d+ de \d+ alunos faltaram\./u],
    ['size', /^8A: \d+ alunos$/u, / e \d+ abaixo/u],
  ] as const)('has one class by itself, unless it is the one in sight: %s', (of, titled, lined) => {
    const asked = { ...CLASSES, of, classes: ['8A'] };
    const own = SCHOOL.classes.find(({ label }) => label === '8A')!;
    const { draws } = classesTold(asked, known());
    const { title, line, big, front, blocks } = manyOf(draws);
    expect([big, front, blocks.length]).toEqual(['8A', own, 1]);
    expect(title).toMatch(titled);
    expect(line).toMatch(lined);
    // Counted again, as the page does, it is the same.
    const again = classesTold(draws!.action as typeof asked, known()).draws;
    expect(JSON.stringify(again)).toBe(JSON.stringify(draws));
    expect(classesTold(asked, known({ inSight: true })).draws).toBeDefined();
    expect(classesTold(asked, known({ inSight: true, group: own })).draws).toBeUndefined();
    expect(classesTold({ ...asked, open: true }, known()).draws).toBeUndefined();
  });
});

describe('a student that is asked for', () => {
  const draws = (change: Partial<Known>, action = STUDENT) =>
    studentTold(action, known(change)).draws;
  const own = () => SCHOOL.classes.find(({ label }) => label === '8A')!;
  it('has a page of their own, but beside the sheet of their own class', () => {
    expect(draws({})).toMatchObject({ kind: 'student', student: { number: 4 } });
    expect(draws({ inSight: true, group: own() })).toBeDefined();
    expect(draws({ inSight: true, inSheet: true, group: own() })).toBeUndefined();
    expect(draws({ inSight: true, inSheet: true })).toBeDefined();
  });
  it('is of another class in the sheet of this one, also when that class is said', () => {
    const at = known({ inSight: true, inSheet: true });
    const said = (who: string, named: string) => {
      const reading = readAction(
        { ...STUDENT, who: [who] },
        at,
        SCHOOL.classes.find(({ label }) => label === named)!,
      );
      return typeof reading === 'string' ? reading : reading.draws;
    };
    expect(said('8A:4', '8A')).toBeDefined();
    expect(said('6A:4', '6A')).toBeUndefined();
  });
  it('is only lit in the room when one grade of theirs is asked there', () => {
    const grade = { ...STUDENT, open: false, part: 'Prova' };
    expect(draws({ inSight: true, group: own() }, grade)).toBeUndefined();
    expect(draws({}, grade)).toBeDefined();
  });
});

describe('the page of an answer', () => {
  const moving = (move: () => void) =>
    act(async () => {
      const moved = new Promise((done) => addEventListener('hashchange', done, { once: true }));
      move();
      await moved;
    });
  /** Each one is looked at for a while, unless it is not. */
  let clock = 0;
  const open = (action: Parameters<typeof openAnswer>[0], after = 10_000) => {
    clock += after;
    vi.spyOn(performance, 'now').mockReturnValue(clock);
    return moving(() => openAnswer(action));
  };
  const back = () => moving(() => history.back());
  /** What is on the stage and not leaving it. */
  const tile = (id: string) =>
    document.querySelector(`[data-state="in"] [data-tile="${id}"] h3`)?.textContent;
  const onStage = () =>
    document.querySelector('.th-scene[data-state="in"] h2')?.textContent ?? null;
  /** The first two trimesters are open, and the portal is on the second. */
  const onSecond = () => {
    openSchool({
      ...invented(),
      terms: invented().terms.map((one, at) => ({ ...one, state: at === 2 ? 'ahead' : 'open' })),
    });
    return known({
      termOf: (id) =>
        classTerm(SCHOOL.terms[1]!, SCHOOL.classes.find((one) => one.id === id)!.parts),
    });
  };
  const choose = (
    action: Parameters<typeof askIn>[0],
    term: Parameters<typeof askIn>[1],
    at: Known,
  ) => act(async () => expect(askIn(action, term, at)).toBe(true));
  /** What a choice is called by who can see and by who cannot. */
  const choice = (words: RegExp) =>
    [...document.querySelectorAll<HTMLElement>('[data-state="in"] .la-choice')].find((one) =>
      words.test(one.getAttribute('aria-label')!),
    );
  const touch = (words: RegExp) => act(async () => choice(words)!.click());
  const cards = () =>
    [...document.querySelectorAll('.la-blocks[data-state="in"] .la-card')].map((card) =>
      card.getAttribute('data-who')!,
    );
  const seenOnly = () =>
    document.querySelector('[data-state="in"] .la-only output')?.textContent ?? null;
  const BELOW: ActionV1<'students'> = {
    ...STUDENTS,
    of: 'missing',
    where: [{ of: 'below', part: '', is: '=', value: 1 }],
  };
  it('has only the students of the part that is touched, as many as it says, and all of them again', async () => {
    await open(BELOW);
    render(<LivingPage known={known()} onOpen={() => undefined} />);
    const all = cards();
    const everyone = shownNow();
    const [step, pages] = [location.hash, history.length];
    const stage = document.querySelector('.th-scene[data-state="in"]');
    const first = document.querySelector('.la-choice')!;
    const [label, many] = ['span', 'b'].map((one) => first.querySelector(one)!.textContent);
    // Of so many, the page has the first ones of each class.
    const own = everyone.filter((who) => who.startsWith(`{${label}:`));
    expect(own).toHaveLength(Number(many));
    expect(own.length).toBeLessThan(everyone.length);
    const inSight = all.find((id) => id.startsWith(`${label} `));
    const kept = document.querySelector(`.la-card[data-who="${inSight}"]`);

    await touch(new RegExp(`só o ${label},`, 'u'));
    expect(cards().map((id) => `{${id.replace(' ', ':')}}`)).toEqual(own);
    expect(seenOnly()).toBe(`Só o ${label}, ${many} alunos.`);
    expect(first.getAttribute('aria-pressed')).toBe('true');
    // Who is asked for by the number is who is seen.
    expect(shownNow()).toEqual(own);
    // It is the same page: nothing of it was drawn again, and back is not of each touch.
    expect(document.querySelector('.th-scene[data-state="in"]')).toBe(stage);
    expect(document.querySelector(`.la-card[data-who="${inSight}"]`)).toBe(kept);
    expect([location.hash, history.length]).toEqual([step, pages]);

    await touch(new RegExp(`só o ${label},`, 'u'));
    expect([cards(), seenOnly()]).toEqual([all, null]);
    await touch(/faltas ou mais/u);
    expect(cards()).toHaveLength(
      Number(/^\d+/u.exec(document.querySelector('.la-some strong')!.textContent)![0]),
    );
    await act(async () => screen.getByRole('button', { name: 'Ver todos' }).click());
    expect(cards()).toEqual(all);
    expect(document.activeElement).toBe(choice(/faltas ou mais/u));
  });
  it('keeps the place of each one in a list, and has nothing to touch where nobody is apart', async () => {
    await open({ ...STUDENTS, of: 'sum', where: [], top: 5 });
    render(<LivingPage known={known()} onOpen={() => undefined} />);
    const places = () =>
      [...document.querySelectorAll('.la-card .la-name')].map((one) => parseInt(one.textContent));
    expect(places()).toEqual([1, 2, 3, 4, 5]);
    const all = cards();
    await touch(/./u);
    const some = cards();
    expect(some.length).toBeLessThan(all.length);
    expect(places()).toEqual(some.map((id) => all.indexOf(id) + 1));
    expect(document.querySelector('[data-tile="against"] button')).toBeNull();
  });
  it('has everybody of a class that is touched, and not only the first ones', async () => {
    await open(CLASSES);
    render(<LivingPage known={known()} onOpen={() => undefined} />);
    await touch(/só o 8A,/u);
    const students = SCHOOL.classes.find((one) => one.label === '8A')!.students;
    expect(cards().sort()).toEqual(students.map(({ number }) => `8A ${number}`).sort());
  });
  it('does by words what a touch does', async () => {
    await open(BELOW);
    const at = known();
    render(<LivingPage known={at} onOpen={() => undefined} />);
    const all = cards();
    const [label] = all[0]!.split(' ');
    const say = async (words: string) => {
      const more = moreIn(words, at.group);
      if (more) await act(async () => tellBesides(more.more));
      return more?.told ?? null;
    };
    // There is nobody to bring back.
    expect(await say('volta todo mundo')).toBeNull();
    expect(await say(`só os do ${label}`)).toMatch(
      new RegExp(`^Só o ${label}, \\d+ alunos\\.$`, 'u'),
    );
    expect(choice(new RegExp(`só o ${label},`, 'u'))!.getAttribute('aria-pressed')).toBe('true');
    expect(shownNow().every((who) => who.startsWith(`{${label}:`))).toBe(true);
    expect(shownNow()).toHaveLength(cards().length);
    expect(await say('agora mostra só quem tem falta')).toMatch(/^Só quem tem 5 faltas/u);
    expect(await say('volta todo mundo')).toBe('Todo mundo de volta na página.');
    expect(cards()).toEqual(all);
    expect(await say('mais detalhes')).toBe('Os detalhes de cada um estão na página.');
    // These are other questions.
    for (const other of [
      'só os do 7H',
      `só os do ${label} e abre as notas`,
      'volta todo mundo e abre o 8A',
      `só as notas de ${label} na prova`,
      'quem faltou?',
      label!,
    ])
      expect(await say(other)).toBeNull();
  });
  it('has who went up and who went down apart, and lets go of them where there is nobody like them', async () => {
    // Everybody but the last three did better in the second.
    openSchool({
      ...invented(),
      terms: invented().terms.map((one, at) => ({ ...one, state: at === 2 ? 'ahead' : 'open' })),
      classes: invented().classes.map((group) => ({
        ...group,
        students: group.students.map((student, at) => ({
          ...student,
          marks: { ...student.marks, [`${group.id}21`]: at < group.students.length - 3 ? 12 : 1 },
        })),
      })),
    });
    const at = known();
    const action: ActionV1<'students'> = {
      ...STUDENTS,
      of: 'sum',
      where: [],
      top: 200,
      when: '2',
    };
    await open(action);
    render(<LivingPage known={at} onOpen={() => undefined} />);
    const all = shownNow();
    const more = moreIn('só quem caiu', at.group)!;
    await act(async () => tellBesides({ ...more.more, isWhole: true }));
    expect(seenOnly()).toBe(more.told);
    expect(cards()).toHaveLength(shownNow().length);
    expect(cards().length).toBeLessThan(all.length);
    for (const card of document.querySelectorAll('.la-card'))
      expect(card.textContent).toMatch(/Caiu \d+% no último trimestre/u);
    await choose(action, 1, at);
    expect(seenOnly()).toBeNull();
  });
  it('goes back to the answer before, with the grades as they are now', async () => {
    const at = known();
    await open(STUDENT);
    const { rerender } = render(<LivingPage known={at} onOpen={() => undefined} />);
    const name = at.grades['2']![3]!.name;
    expect(onStage()).toBe(name);
    await open(CLASSES);
    expect(onStage()).toMatch(/maior aproveitamento/u);
    // The one before leaves, and is not touched any more.
    expect(document.querySelector('.th-scene[data-state="out"]')?.hasAttribute('inert')).toBe(true);

    const grades = {
      ...at.grades,
      2: at.grades['2']!.map((one) => (one.number === 4 ? { ...one, absences: 9 } : one)),
    };
    rerender(<LivingPage known={{ ...at, grades }} onOpen={() => undefined} />);
    await back();
    expect(onStage()).toBe(name);
    expect(tile('absences')).toBe('9 faltas no mês: vale uma conversa.');
  });
  it('opens all there is of each student when more is asked, and keeps it for who comes back', async () => {
    await open({ ...STUDENTS, of: 'sum', where: [], top: 4 });
    render(<LivingPage known={known()} onOpen={() => undefined} />);
    const opened = () =>
      [...document.querySelectorAll('.la-blocks[data-state="in"] .la-card')].map((card) =>
        card.getAttribute('data-open'),
      );
    expect(opened()).toEqual(['false', 'false', 'false', 'false']);
    const before = onStage();
    await act(async () => tellBesides({ isWhole: true }));
    expect([onStage(), opened()]).toEqual([before, ['true', 'true', 'true', 'true']]);
    // Each is closed by itself.
    await act(async () =>
      document.querySelector<HTMLElement>('[data-state="in"] .la-card button')!.click(),
    );
    expect(opened()).toEqual(['false', 'true', 'true', 'true']);
    await open(CLASSES);
    expect(opened()).not.toContain('true');
    await back();
    expect(opened()).toContain('true');
  });
  it('puts what Claude wrote where it is of, and takes it out with the trimester', async () => {
    const at = onSecond();
    await open({ ...STUDENTS, of: 'sum', where: [], top: 3 });
    render(<LivingPage known={at} onOpen={() => undefined} />);
    const [who] = shownNow();
    const [, label, number] = /^\{(\w+):(\d+)\}$/u.exec(who!)!;
    await act(async () =>
      tellBesides({ line: `São os que puxam a turma. ${who} só precisa do Simulado.` }),
    );
    const lead = () => document.querySelector('[data-state="in"] .th-info p')?.textContent;
    const its = () =>
      document.querySelector(`[data-who="${label} ${number}"] .la-more`)!.textContent;
    expect(lead()).toBe('São os que puxam a turma.');
    // With the name, and not the mark of it.
    expect(its()).toMatch(/[A-Z]\S* só precisa do Simulado\./u);
    await choose({ ...STUDENTS, of: 'sum', where: [], top: 3 }, 'year', at);
    expect(document.body.textContent).not.toContain('puxam a turma');
  });
  it('has the students who were named side by side, the one with the most first', async () => {
    const action = { ...STUDENT, who: ['8A:5', '6A:6'], when: '1' as const };
    const { draws } = studentTold(action, known());
    expect(draws).toMatchObject({ kind: 'students', action: { who: ['6A:6', '8A:5'] } });
    const { title, line, big, blocks } = manyOf(draws);
    expect(title).toBe('Felipe e Elisa no 1º trimestre');
    expect(line).toBe('Felipe tem 4,0 a mais que Elisa.');
    expect([big, blocks[0]!.people.map(({ id }) => id)]).toEqual(['11,0', ['6A 6', '8A 5']]);
    await open(draws!.action);
    render(<LivingPage known={known()} onOpen={() => undefined} />);
    expect(onStage()).toBe(title);
    // In the sheet, the grades that are being typed stay in sight.
    expect(studentTold(action, known({ inSight: true, inSheet: true })).draws).toBeUndefined();
  });
  it('has the number in the call of each one, to be asked for by it', async () => {
    await open(STUDENTS);
    render(<LivingPage known={known()} onOpen={() => undefined} />);
    const cards = [...document.querySelectorAll('.la-card')];
    const calls = cards.map((card) => card.querySelector('.la-call')!.textContent);
    // The class is over them, and only the number is here.
    expect(calls).toEqual(
      cards.map((card) => `nº ${card.getAttribute('data-who')!.split(' ')[1]}`),
    );
    expect(shownNow()).toEqual(
      cards.map((card) => `{${card.getAttribute('data-who')!.replace(' ', ':')}}`),
    );
    cleanup();
    // In the order of a list, with the class and apart from the place.
    await open({ ...STUDENTS, of: 'sum', where: [], top: 4 });
    render(<LivingPage known={known()} onOpen={() => undefined} />);
    const [first] = document.querySelectorAll('.la-card');
    const [label, number] = first!.getAttribute('data-who')!.split(' ');
    expect(first!.querySelector('.la-call')!.textContent).toBe(`${label} · nº ${number}`);
    expect(first!.querySelector('.la-name')!.textContent).toMatch(/^1º /u);
  });
  it('does not go back to an answer that gave way to the next before it was read', async () => {
    await open(CLASSES);
    await open(STUDENT);
    await open(STUDENTS, 900);
    render(<LivingPage known={known()} onOpen={() => undefined} />);
    expect(onStage()).toMatch(/^11 alunos/u);
    await back();
    expect(onStage()).toMatch(/maior aproveitamento/u);
  });
  it('is of its own trimester, whatever the portal is on, and opens the pages on it', async () => {
    const at = onSecond();
    const onOpen = vi.fn();
    await open({ ...STUDENT, when: '1' });
    render(<LivingPage known={at} onOpen={onOpen} />);
    const inTile = () => document.querySelector('[data-tile="marks"] small')?.textContent;
    expect(inTile()).toBe('Notas do 1º trimestre');
    await choose({ ...STUDENT, when: '1' }, 2, at);
    expect(inTile()).toMatch(/2º trimestre$/u);
    await open(CLASSES);
    expect(onStage()).toMatch(/no 1º trimestre/u);
    // Gone back to, it is as it was left.
    await back();
    expect(inTile()).toMatch(/2º trimestre$/u);
    await act(async () => screen.getByText('Abrir nas Notas').click());
    expect(onOpen).toHaveBeenCalledWith('2', 'notas', expect.any(String), 2);
  });
  it('has those of one class only when they are of another trimester than the one the pages are on', async () => {
    const at = onSecond();
    const below = { of: 'below', part: '', is: '=', value: 1 } as const;
    const asked = {
      ...STUDENTS,
      of: 'missing' as const,
      where: [below],
      classes: ['8A'],
      when: '1' as const,
    };
    const { draws } = studentsTold(asked, at);
    expect(manyOf(draws).title).toMatch(/abaixo de 60% no 1º trimestre$/u);
    await open(draws!.action);
    const onOpen = vi.fn();
    render(<LivingPage known={at} onOpen={onOpen} />);
    expect(onStage()).toBe(manyOf(draws).title);
    await act(async () => screen.getByText('Ver na Sala').click());
    expect(onOpen).toHaveBeenCalledWith('2', 'sala', null, 1);
    // Where the pages are on it already, or the class is in sight, they are lit there.
    const own = SCHOOL.classes.find(({ label }) => label === '8A')!;
    expect(studentsTold(asked, known()).draws).toBeUndefined();
    expect(studentsTold(asked, { ...at, inSight: true, group: own }).draws).toBeUndefined();
  });
  it('opens a class that the teacher has two subjects in, which is one class', async () => {
    const school = invented();
    const [first] = school.classes;
    openSchool({ ...school, classes: [first!, { ...first!, id: '9', subject: 'REDAÇÃO' }] });
    const below = { of: 'below', part: '', is: '=', value: 1 } as const;
    await open({ ...STUDENTS, of: 'missing', where: [below], classes: ['6A'], when: '1' });
    const onOpen = vi.fn();
    render(<LivingPage known={known()} onOpen={onOpen} />);
    await act(async () => screen.getByText('Abrir nas Notas').click());
    expect(onOpen).toHaveBeenCalledWith(first!.id, 'notas', null, 1);
  });
  it('stays as it was asked when there is nothing in the trimester that is chosen', async () => {
    const at = onSecond();
    await open(CLASSES);
    render(<LivingPage known={at} onOpen={() => undefined} />);
    expect(askIn(CLASSES, 2, at)).toBe(false);
    expect(askIn(CLASSES, 3, at)).toBe(false);
    expect(onStage()).toMatch(/no 1º trimestre/u);
    // The absences are of the month, and how the year ended is of the year.
    expect([isOfTerm(CLASSES), isOfTerm(STUDENT)]).toEqual([true, true]);
    expect(isOfTerm({ ...CLASSES, of: 'absences', when: '' })).toBe(false);
  });
  it('gives way to the page of the day when it can no longer be shown', async () => {
    await open({ ...STUDENT, who: ['8A:99'] });
    expect(tabNow()).toBe('resposta');
    await act(async () => void render(<LivingPage known={known()} onOpen={() => undefined} />));
    expect(location.hash).toBe('#hoje');
    // Of a visit before, there is nothing to draw it from.
    history.replaceState(null, '', '#resposta-99');
    expect(tabNow()).toBe('hoje');
  });
});
