// @vitest-environment jsdom
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readShowV1 } from '../../shared/teachers/shown-v1';
import type { Known } from '../../src/teachers/home/answers';
import { compose, isPage } from '../../src/teachers/home/composed/compose';
import { AnswerPage } from '../../src/teachers/home/composed/answer-page';
import { ComposedPage } from '../../src/teachers/home/composed/page';
import { outlineNow } from '../../src/teachers/home/composed/pages';
import { growPage, showPage, stopsGrowing } from '../../src/teachers/home/composed/show';
import { plainOf } from '../../src/teachers/home/composed/truth';
import { nameIn, partToType, standingOf } from '../../src/teachers/home/standing';
import { classTerm, openSchool, pointsText, SCHOOL, type Grades } from '../../src/teachers/school';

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
const FROM = { asked: 'como está o 8A?', told: [] as string[] };
const SUM = { of: 'sum', classes: ['8A'], when: '1', top: 3 };
/** What is left of a text, of a page with these things counted. */
const left = (text: string, from = FROM, data: object = { a: SUM }) => {
  const own = known();
  const made = compose(readShowV1({ title: 'Uma', data, page: [{ text }] }), from, own);
  return { said: made.page.length ? plainOf(made.says(text)) : '', lost: made.lost };
};
/** The students of the 8A, the ones with more points first, as the page counts them. */
const inOrder = () => {
  const own = known();
  const group = SCHOOL.classes.find(({ label }) => label === '8A')!;
  const students = own.grades[group.id]!;
  const term = own.termOf(group.id);
  return students
    .map((student) => ({
      student,
      name: nameIn(student, students),
      sum: standingOf(student, term).sum,
    }))
    .filter(({ sum }) => sum !== null)
    .sort((one, other) => other.sum! - one.sum!);
};

beforeAll(() => {
  window.matchMedia = (media: string) =>
    ({ matches: true, media, addEventListener() {}, removeEventListener() {} }) as never;
  Element.prototype.animate ??= () => ({ cancel() {} }) as never;
});
beforeEach(() => openSchool(invented()));
afterEach(cleanup);

describe('what Claude writes on a page', () => {
  it('has its names and its numbers from the page', () => {
    const [first] = inOrder();
    const group = SCHOOL.classes.find(({ label }) => label === '8A')!;
    expect(left('{a.1} tem {a.1.v} e são {a.n} de {a.all}.').said).toBe(
      `${first!.name} tem ${pointsText(first!.sum!)} e são 3 de ${group.students.length}.`,
    );
  });
  it('loses only the sentence with a number that nobody has, and Claude is told why', () => {
    const { said, lost } = left('O 8A vai bem. Faltam 777 alunos. Fale com eles.');
    expect(said).toBe('O 8A vai bem. Fale com eles.');
    expect(lost).toEqual([
      {
        text: 'Faltam 777 alunos.',
        why: '777 não é de nada que se contou: use a referência, como {a.1.v}',
      },
    ]);
  });
  it('takes a number in words as the same number', () => {
    expect(left('São quarenta e nove alunos abaixo.').said).toBe('');
    expect(left('São três alunos.').said).toBe('São três alunos.');
  });
  it('does not give to a student the number of another', () => {
    const own = known();
    const { id } = SCHOOL.classes.find(({ label }) => label === '8A')!;
    own.grades[id] = own.grades[id]!.map((one) =>
      one.number === 4 ? { ...one, absences: 53 } : one,
    );
    const shown = readShowV1({
      title: 'Uma',
      page: ['{8A:4} tem 53 faltas.', '{8A:5} tem 53 faltas.', 'São 53 faltas.'].map((text) => ({
        text,
      })),
    });
    const { page } = compose(shown, { ...FROM, told: ['{8A:4}: faltas no mês 53'] }, own);
    expect(page.map(({ text }) => text)).toEqual(['{8A:4} tem 53 faltas.', 'São 53 faltas.']);
  });
  it('speaks of one as of one', () => {
    const one = { a: { ...SUM, top: 1 } };
    expect(left('Só **{a.n} alunos** aqui.', FROM, one).said).toBe('Só **1 aluno** aqui.');
  });
  it('keeps what was read or asked, and how a lesson goes', () => {
    expect(left('São 54 nisso.', { ...FROM, told: ['há 54 em branco'] }).said).not.toBe('');
    expect(left('Os 54 que você disse.', { asked: 'e os 54?', told: [] }).said).not.toBe('');
    expect(left('Dê 15 minutos, em grupos de 4.').said).toBe('Dê 15 minutos, em grupos de 4.');
    expect(left('Ele ficou 15 minutos e tem 13 faltas.').said).toBe('');
    expect(left('Os dois se abraçam.').said).toBe('Os dois se abraçam.');
  });
  it('names nobody by itself', () => {
    const { name } = SCHOOL.classes[0]!.students[0]!;
    expect(left(`Fale com ${name.split(' ')[0]} hoje.`).said).toBe('');
    expect(left('Fale com {8A:999} hoje.').said).toBe('');
  });
});

describe('what it draws', () => {
  const page = (box: object, data: object = { a: SUM }) =>
    compose(readShowV1({ title: 'Uma', data, page: [box] }), FROM, known());
  it('is not there when there is nothing of it, and the rest stays', () => {
    expect(page({ draw: 'bars', of: 'z', text: 'Fica.' }).page).toMatchObject([
      { draw: null, text: 'Fica.' },
    ]);
    expect(page({ draw: 'podium', of: 'c' }, { c: { by: 'classes', of: 'share' } }).page).toEqual(
      [],
    );
    expect(page({ draw: 'cross', of: 'a' }).page).toEqual([]);
    // Of a class that the teacher has not.
    expect(page({ draw: 'bars', of: 'a' }, { a: { ...SUM, classes: ['9H'] } }).page).toEqual([]);
  });
  it('counts as the answers of the robot do', () => {
    const { data } = page({ draw: 'bars', of: 'a' });
    expect(data.get('a')!.sets[0]!.rows.map(({ text }) => text)).toEqual(
      inOrder()
        .slice(0, 3)
        .map(({ sum }) => pointsText(sum!)),
    );
    expect(data.get('a')!.source).toBe('Soma no 1º trimestre, 8A');
  });
  it.each(['students', 'classes', 'terms', 'parts', 'bands', 'lessons'])(
    'takes %s in any drawing, and never fails',
    (by) => {
      const data = { a: { by, of: 'share', when: '1' }, b: { by, of: 'sum', when: '1' } };
      const draws = `number bars columns lines dots ring people way cross heat table faces podium
        wall school day`.split(/\s+/u);
      const shown = readShowV1({
        title: 'Tudo',
        data,
        page: draws.map((draw) => ({ draw, of: ['a', 'b'], title: 'Uma' })),
      });
      const props = { from: FROM, known: known(), light: 'manha' as const };
      render(
        <ComposedPage shown={shown} {...props} onOpen={() => undefined} onAsk={() => undefined} />,
      );
      expect(screen.getByRole('region', { name: 'Tudo' })).toBeTruthy();
    },
  );
});

describe('a page in sight', () => {
  const showing = (page: object[], more: object = {}) => {
    const onAsk = vi.fn();
    const onOpen = vi.fn();
    const shown = readShowV1({ title: 'Uma página', data: { a: SUM }, page, ...more });
    render(
      <ComposedPage
        shown={shown}
        from={FROM}
        known={known()}
        light="manha"
        onOpen={onOpen}
        onAsk={onAsk}
      />,
    );
    return { onAsk, onOpen };
  };
  const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

  it('sends what was answered as soon as it is, when it is the only question', () => {
    const { onAsk } = showing([{ text: 'E agora?', ways: ['Isto', 'Aquilo'] }]);
    press('Aquilo');
    expect(onAsk).toHaveBeenCalledWith('Aquilo');
    press('Isto');
    expect(onAsk).toHaveBeenCalledTimes(1);
  });
  it('sends many answers together, each with its question', () => {
    const { onAsk } = showing([
      { title: 'Para quem?', ways: ['6º ano', '7º ano'] },
      { title: 'O quê?', ways: ['Texto', 'Gramática', 'Imagem'], many: true },
    ]);
    expect(screen.getByRole('button', { name: 'Responder' })).toHaveProperty('disabled', true);
    press('7º ano');
    press('6º ano');
    press('Texto');
    press('Gramática');
    press('Texto');
    press('Imagem');
    expect(onAsk).not.toHaveBeenCalled();
    press('Responder');
    expect(onAsk).toHaveBeenCalledWith('Para quem? 6º ano\nO quê? Gramática; Imagem');
  });
  it('has what may come next, which goes as soon as it is touched', () => {
    const { onAsk } = showing([
      { title: 'Para quem?', ways: ['6º ano', '7º ano'] },
      { ways: ['Outra ideia', 'Mais curto'] },
    ]);
    press('Mais curto');
    expect(onAsk).toHaveBeenCalledWith('Mais curto');
    press('7º ano');
    expect(onAsk).toHaveBeenLastCalledWith('7º ano');
  });
  it('turns the steps, and chooses, with nothing asked of anybody', () => {
    const { onAsk } = showing([
      {
        flow: 'steps',
        has: [
          { title: 'Um', text: 'primeiro' },
          { title: 'Dois', text: 'segundo' },
        ],
      },
      {
        flow: 'choose',
        has: [
          { title: 'Azul', text: 'do céu' },
          { title: 'Verde', text: 'da mata' },
        ],
      },
    ]);
    expect(screen.getByRole('button', { name: 'Anterior' })).toHaveProperty('disabled', true);
    press('Próxima');
    expect([screen.queryByText('primeiro'), screen.queryByText('segundo')?.tagName]).toEqual([
      null,
      'P',
    ]);
    press('Verde');
    expect([screen.queryByText('do céu'), screen.queryByText('da mata')?.tagName]).toEqual([
      null,
      'P',
    ]);
    expect(onAsk).not.toHaveBeenCalled();
  });
  it('opens whoever is touched, and says where it came from', () => {
    const { onOpen } = showing([{ draw: 'faces', of: 'a' }]);
    const [first] = inOrder();
    press(new RegExp(first!.name, 'u'));
    expect(onOpen.mock.calls[0]![0]).toMatchObject({ student: { number: first!.student.number } });
    expect(screen.getByText('Soma no 1º trimestre, 8A')).toBeTruthy();
  });
});

describe('the page Claude asks for', () => {
  const action = (show: object) => readShowV1({ title: 'Uma', data: { a: SUM }, ...show });
  const mounted = () => {
    location.hash = '#hoje';
    render(<AnswerPage known={known()} onOpen={() => undefined} onAsk={() => undefined} />);
  };
  it('opens, and it is told what is there and what was left out', () => {
    mounted();
    let done = { isDone: false, told: '' };
    act(() => {
      done = showPage(
        action({ page: [{ draw: 'bars', of: 'a' }, { text: 'Bom. Faltam 777.' }] }),
        FROM,
        known(),
      );
    });
    expect(done.isDone).toBe(true);
    expect(done.told).toContain('1) bars de a');
    expect(done.told).toContain('“Faltam 777.”: 777 não é de nada que se contou');
    const [first] = inOrder();
    expect(done.told).toContain(`{8A:${first!.student.number}} ${pointsText(first!.sum!)}`);
    expect(location.hash).toMatch(/^#resposta-\d+$/u);
    expect(screen.getByRole('region', { name: 'Uma' })).toBeTruthy();
    expect(outlineNow()).toEqual([
      'A página que você desenhou com show: Uma',
      '1) bars de a',
      '2) “Bom. Faltam 777.”',
    ]);
  });
  it('changes where it is, with what stays as it was', () => {
    mounted();
    act(
      () =>
        void showPage(
          action({ page: [{ title: 'Um', text: 'Só.' }, { title: 'Dois' }] }),
          FROM,
          known(),
        ),
    );
    const [hash, one] = [location.hash, screen.getByText('Um')];
    act(
      () =>
        void showPage(
          readShowV1({ page: [{ n: 2, title: 'Outro' }, { title: 'Novo' }] }),
          FROM,
          known(),
        ),
    );
    expect(location.hash).toBe(hash);
    expect(screen.getByText('Um')).toBe(one);
    // What goes before it does not make it another one.
    act(() => void showPage(readShowV1({ page: [{ after: 0, title: 'Zero' }] }), FROM, known()));
    expect(screen.getByText('Um')).toBe(one);
    const page = within(screen.getByRole('region', { name: 'Uma' }));
    expect(page.getAllByRole('heading', { level: 3 }).map((each) => each.textContent)).toEqual([
      'Zero',
      'Um',
      'Outro',
      'Novo',
    ]);
  });
  it('is not opened when nothing of it may be shown, for the page of always to answer', () => {
    mounted();
    const done = showPage(
      action({ data: {}, page: [{ draw: 'bars', of: 'a' }, { text: 'São 777.' }] }),
      FROM,
      known(),
    );
    expect(done.isDone).toBe(false);
    expect(location.hash).toBe('#hoje');
    expect(isPage(compose(action({ page: [{ title: 'Só um título' }] }), FROM, known()))).toBe(
      false,
    );
  });
  it('comes while it is written, and is the same page once it is done', () => {
    mounted();
    const json = JSON.stringify({
      title: 'Uma',
      data: { a: SUM },
      page: [{ text: 'Um' }, { text: 'Dois' }],
    });
    const grows = (until: string) =>
      act(() => growPage(json.slice(0, json.indexOf(until)), FROM, known()));
    grows('Um');
    expect(location.hash).toBe('#hoje');
    grows('Dois');
    const [hash, one] = [location.hash, screen.getByText('Um')];
    expect(hash).not.toBe('#hoje');
    expect(screen.queryByText('Dois')).toBeNull();
    expect(screen.getByRole('region', { name: 'Uma' }).ariaBusy).toBe('true');
    act(() => void showPage(readShowV1(JSON.parse(json)), FROM, known()));
    act(stopsGrowing);
    expect([location.hash, screen.getByText('Um') === one]).toEqual([hash, true]);
    expect(screen.getByText('Dois')).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Uma' }).ariaBusy).toBe('false');
  });
  it('goes on being what came, when nothing more comes', () => {
    mounted();
    act(() => growPage('{"title":"Uma","page":[{"text":"Um"},{"text":"Do', FROM, known()));
    act(stopsGrowing);
    expect(screen.getByRole('region', { name: 'Uma' }).ariaBusy).toBe('false');
  });
  it('is called by what it counts when what Claude called it may not be said', () => {
    const { title } = compose(
      action({ title: 'O 8A tem 777 alunos', page: [{ draw: 'bars', of: 'a' }] }),
      FROM,
      known(),
    );
    expect(plainOf(title)).toBe('Soma no 1º trimestre, 8A');
  });
});
