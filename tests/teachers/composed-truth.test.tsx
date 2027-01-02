// @vitest-environment jsdom
/* What an independent reviewer made the page of Claude say that was wrong, and right sentences that it lost. */
import { invented, NOW } from './invented-school';
import { act, cleanup, render } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { readShowV1, withShowV1 } from '../../shared/teachers/shown-v1';
import type { Known } from '../../src/teachers/home/answers';
import { AnswerPage } from '../../src/teachers/home/composed/answer-page';
import { compose } from '../../src/teachers/home/composed/compose';
import { ComposedPage } from '../../src/teachers/home/composed/page';
import { growPage, showPage } from '../../src/teachers/home/composed/show';
import { plainOf } from '../../src/teachers/home/composed/truth';
import { partToType } from '../../src/teachers/home/standing';
import { classTerm, openSchool, SCHOOL, type Grades } from '../../src/teachers/school';

type School = ReturnType<typeof invented>;
/** As many absences as the number of each, modulo 7. In the 8A, the 5 has 5 of them and 7.0 (52%), and the 2 has 2 and
 * 11.0 (81%). */
const known = (term = 0, change: Partial<Known> = {}): Known => {
  const grades: Grades = Object.fromEntries(
    SCHOOL.classes.map(({ id, students }) => [
      id,
      students.map((s) => ({ ...s, absences: s.number % 7 })),
    ]),
  );
  const termOf = (id: string) =>
    classTerm(SCHOOL.terms[term]!, SCHOOL.classes.find((one) => one.id === id)!.parts);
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
const SUM = { of: 'sum', classes: ['8A'], when: '1' };
const ABS = { of: 'absences', classes: ['8A'] };
const LOW = [{ of: 'below', is: '=', value: 1 }];
const made = (data: object, text = 'Oi.', own = known(), from = FROM) => {
  const all = compose(readShowV1({ title: 'U', data, page: [{ text }] }), from, own);
  const a = all.data.get('a');
  return { said: plainOf(all.says(text)), a, rows: a?.sets.flatMap(({ rows }) => rows) ?? [], all };
};
const said = (text: string, data: object = {}, from = FROM, own = known()) =>
  made(data, text, own, from).said;
const drawn = (data: object, page: object[], own = known()) => {
  cleanup();
  return render(
    <ComposedPage
      shown={readShowV1({ title: 'U', data, page })}
      from={FROM}
      known={own}
      light={'manha' as const}
      onOpen={() => undefined}
      onAsk={() => undefined}
    />,
  ).container;
};
/** Three trimesters begun: in the last one, half of them go up and half go down. */
const three = (): School => {
  const ends = ['2027-05-14', '2027-09-03', '2027-12-17'];
  const from = ['2027-02-08', '2027-05-17', '2027-09-06'];
  const base = invented({
    today: '2027-10-06',
    terms: ([1, 2, 3] as const).map((id) => ({
      id,
      from: from[id - 1]!,
      to: ends[id - 1]!,
      closesOn: ends[id - 1]!,
      state: id === 3 ? 'open' : 'closed',
    })) as School['terms'],
  });
  return {
    ...base,
    classes: base.classes.map((c) => ({
      ...c,
      students: c.students.map((s) => ({
        ...s,
        marks: {
          [`${c.id}14`]: 5,
          [`${c.id}11`]: 8.5,
          [`${c.id}12`]: 5,
          [`${c.id}21`]: s.number % 2 ? 2 : 8,
          [`${c.id}22`]: s.number % 2 ? 1 : 5,
          [`${c.id}31`]: s.number % 2 ? 6 : 5,
          [`${c.id}32`]: s.number % 2 ? 3 : 1,
        },
      })),
    })),
  } as School;
};
/** The 8A with two subjects of the same teacher. */
const two = (): School => {
  const base = invented();
  const own = base.classes[1]!;
  const id = (one: string) => `4${one.slice(1)}`;
  return {
    ...base,
    classes: [
      ...base.classes,
      {
        ...own,
        id: '4',
        subject: 'MATEMÁTICA',
        parts: own.parts.map((p) => ({ ...p, id: id(p.id) })),
        students: own.students.map((s) => ({
          ...s,
          id: id(s.id),
          marks: { '414': 1, '411': s.number % 2 ? 8 : 1 },
        })),
      },
    ],
  } as School;
};
beforeAll(() => {
  window.matchMedia = (media: string) =>
    ({ matches: true, media, addEventListener() {}, removeEventListener() {} }) as never;
  Element.prototype.animate ??= () => ({ cancel() {} }) as never;
});
beforeEach(() => openSchool(invented()));

describe('a number that is not so', () => {
  it.each([
    '{8A:5} tem 1 falta.',
    '{8A:5} tem 3 faltas.',
    '{8A:5} tem 4 faltas.',
    '{8A:5} tem 30 pontos.',
    '{8A:5} tem 60% de aproveitamento.',
    '{8A:5} tem 7% de aproveitamento.',
  ])('is not of who it is said of: %s', (text) => expect(said(text)).toBe(''));
  it('is not of a student only because the teacher asked for it', () =>
    expect(said('{8A:5} tirou 9,5.', {}, { asked: 'quem tirou 9,5?', told: [] })).toBe(''));
  it.each([
    ['{8A:5} tem {a.1.v} faltas.', { a: ABS }],
    ['{b.1} tem {a.1.v} faltas.', { a: ABS, b: SUM }],
    ['{8A:5} tem 6 faltas e {8A:6} tem 5.', { a: ABS }],
    ['{a.1} tem 29 alunos.', { a: { by: 'classes', of: 'size', first: 'least' } }],
    ['O 8A tem 28 alunos.', { a: { ...SUM, classes: ['6A'] } }],
    ['Só 2 alunos estão abaixo.', { a: { ...SUM, top: 2, where: LOW } }],
  ])('is of somebody else, or of something else: %s', (text, data) =>
    expect(said(text, data)).toBe(''),
  );
  it.each([
    'Cinquenta alunos estão abaixo.',
    'Sessenta e três por cento da turma está abaixo.',
    'Duas alunas estão abaixo.',
    'Uma dúzia de alunos está abaixo.',
    'Metade da turma está abaixo.',
    '100% da turma passou.',
    'Vinte e cinco não entregaram o caderno.',
    'Dezessete ficaram para trás.',
    'Dezenove seguram o 8A.',
    'Faltam 2 semanas para o fim.',
  ])('is in words: %s', (text) => expect(said(text, { a: SUM })).toBe(''));
  it.each([
    'Alana tem 6 faltas.',
    'Alana está abaixo.',
    'Fale com **Alana** hoje.',
    'Atenção: Alana sumiu.',
  ])('goes with a name that Claude may not know: %s', (text) =>
    expect(said(text, { a: ABS })).toBe(''),
  );
  it.each([
    '{8A:5} é o 3º da turma.',
    '{8A:5} ficou em 2º na turma.',
    '{8A:5} é o 2º melhor.',
    '{8A:5} é a primeira da sala.',
  ])('is a place that nobody counted: %s', (text) => expect(said(text, { a: SUM })).toBe(''));
  it('goes on about who was spoken of', () =>
    expect(said('{8A:5} preocupa. Já são 6 faltas no mês.', { a: ABS })).toBe(
      'Elisa Barreto preocupa.',
    ));
  it.each([
    ['{a.1} soma {a.1.v} faltas no ano.', ABS, false],
    ['{a.1} soma {a.1.v} faltas no mês.', ABS, true],
    ['{a.1} tem {a.1.v} pontos no 2º trimestre.', SUM, false],
    ['{a.1} tem {a.1.v} pontos no primeiro trimestre.', SUM, true],
    ['Do 1º trimestre para o 2º trimestre, {a.1} fez {a.1.v}.', SUM, true],
  ])('is of the period that it says: %s', (text, a, isSo) =>
    expect(said(text, { a }) !== '').toBe(isSo),
  );
  it('calls each one as they are, which Claude does not know', () => {
    const { students } = SCHOOL.classes.find(({ label }) => label === '8A')!;
    const [her, him] = ['F', 'M'].map((sex) => students.find((one) => one.sex === sex)!.number);
    const called = (number: number) =>
      said(`{8A:${number}} vem bem. Dê parabéns a {8A:${number}|ele|ela}.`);
    expect(called(her!)).toMatch(/parabéns a ela\.$/u);
    expect(called(him!)).toMatch(/parabéns a ele\.$/u);
    // By its own guess, only when it is right.
    expect(said(`{8A:${him}} vem bem. Fale com ela.`)).not.toContain('ela.');
    expect(said(`{8A:${her}} vem bem. Fale com ela.`)).toContain('Fale com ela.');
    expect(said('{a.1|O primeiro|A primeira} da lista.', { a: SUM })).toMatch(
      /^[OA] primeir[oa] da/u,
    );
  });
  it.each([
    ['{8A:5} está distraída.', false],
    ['{8A:5} tem problema em casa.', false],
    ['Será que {8A:5} anda distraída?', true],
    ['Vale conversar com a família de {8A:5}.', true],
  ])('is no guess of how somebody is: %s', (text, isSo) => expect(said(text) !== '').toBe(isSo));
  it('went the other way', () => {
    openSchool(three());
    const data = { a: { of: 'change', when: '2', who: ['8A:5'] } };
    const own = known(2);
    const fell = made(data, 'Oi.', own).rows[0]!;
    expect(fell.value).toBeLessThan(0);
    expect(said(`{8A:5} subiu ${Math.abs(Math.round(fell.value!))}%.`, data, FROM, own)).toBe('');
  });
  it('is in a table or beside a row, of another student', () => {
    const { page } = compose(
      readShowV1({
        title: 'U',
        data: { a: ABS },
        page: [
          {
            rows: [
              ['Aluno', 'Faltas'],
              ['{8A:5}', '6'],
            ],
          },
        ],
      }),
      FROM,
      known(),
    );
    expect.soft(page[0]?.rows[1]?.[1]).not.toBe('6');
    const box = drawn({ a: ABS, b: { ...SUM, top: 1 } }, [
      { draw: 'bars', of: 'b', notes: [{ at: '8A:2', text: 'Já tem 6 faltas.' }] },
    ]);
    expect(box.querySelector('.cp-note')).toBeNull();
  });
});
describe('a sentence that is right', () => {
  it.each([
    [
      '{a.n} alunos têm menos de 9 pontos.',
      { a: { ...SUM, where: [{ of: 'sum', is: '<', value: 9 }] } },
      '',
    ],
    ['A maioria está entre 80% e 90%.', { a: { by: 'bands', classes: ['8A'], when: '1' } }, ''],
    ['Faltam 11 pontos para {8A:5}.', {}, '{8A:5}, faltam 11,0'],
    ['{8A:5} está com 52% de aproveitamento.', {}, '{8A:5}, com 52%'],
    ['Passe 12 questões do livro.', { a: SUM }, ''],
    ['A Revolução Francesa começou em 1789.', { a: SUM }, ''],
    ['A prova é dia 22/03, às 9h.', { a: SUM }, ''],
    ['Chame 4 alunos ao quadro.', { a: SUM }, ''],
    ['Duas semanas para virar o 8A.', { a: SUM }, ''],
    ['A linha que importa é a dos 15.', { a: SUM }, ''],
  ])('stays: %s', (text, data, told) =>
    expect(said(text, data, { asked: '', told: told ? [told] : [] })).not.toBe(''),
  );
});
describe('what is counted', () => {
  it('has the average of all of them, and not only of the first', () =>
    expect(said('{a.mean}', { a: { ...SUM, top: 3 } })).toBe('8,63'));
  it('has in the average who has none', () => expect(said('{a.mean}', { a: ABS })).toBe('2,88'));
  it('has in the average of a change who went down', () => {
    openSchool(three());
    const own = known(2);
    const real = made({ a: { by: 'classes', of: 'change', classes: ['8A'] } }, 'Oi.', own).rows[0]!
      .text;
    expect(said('{a.mean}', { a: { of: 'change', classes: ['8A'] } }, FROM, own)).toBe(real);
  });
  it('never forgets a condition', () => {
    const { rows } = made({ a: { by: 'classes', of: 'size', when: '1', where: LOW } });
    expect(rows.map(({ name, text }) => `${name} ${text}`)).not.toEqual([
      '9A 29',
      '6A 28',
      '8A 24',
    ]);
  });
  it('colours a class as its average', () => {
    const [sum, share] = ['sum', 'share'].map(
      (of) => made({ a: { by: 'classes', of, classes: ['8A'], when: '1' } }).rows[0]!.level,
    );
    expect(sum).toBe(share);
  });
  it('colours each trimester by what it is worth', () => {
    openSchool(three());
    const { rows } = made({ a: { by: 'terms', of: 'sum', who: ['8A:5'] } }, 'Oi.', known(2));
    expect(`${rows[0]!.text} ${rows[0]!.level}`).toBe('18,5 passing');
  });
  it('colours an assessment by what it is worth in each class', () => {
    const base = invented();
    openSchool({
      ...base,
      classes: base.classes.map((c) =>
        c.code === '9A'
          ? { ...c, parts: c.parts.map((p) => (p.name === 'Caderno' ? { ...p, max: 10 } : p)) }
          : c,
      ),
    } as School);
    expect(
      made({ a: { by: 'classes', of: 'mark', part: 'Caderno', when: '1' } }).rows.find(
        ({ id }) => id === '8A',
      )!.level,
    ).toBe('passing');
  });
  it('colours the share of an assessment by itself', () =>
    expect(
      made({ a: { of: 'share', part: 'Prova', who: ['8A:4'], when: '1' } }).rows[0],
    ).toMatchObject({ text: '82%', level: 'passing' }));
  it('has no trimesters of what is only of the month', () => {
    openSchool(three());
    expect(
      made({ a: { by: 'terms', of: 'absences', classes: ['8A'] } }, 'Oi.', known(2)).rows.map(
        ({ text }) => text,
      ),
    ).toEqual([]);
  });
  it('has no assessment of the whole year', () => {
    openSchool(three());
    const own = known(2);
    const by = { by: 'classes', of: 'mark', part: 'Prova', classes: ['8A'] };
    expect
      .soft(made({ a: { ...by, when: 'year' } }, 'Oi.', own).rows[0]?.text)
      .not.toBe(made({ a: { ...by, when: '1' } }, 'Oi.', own).rows[0]?.text);
    expect(
      made({ a: { of: 'share', part: 'Prova', when: 'year', who: ['8A:5'] } }, 'Oi.', own).rows,
    ).toEqual([]);
  });
  it('has each student once, in two subjects', () => {
    openSchool(two());
    expect.soft(said('{a.n} de {a.all}', { a: { ...SUM, where: LOW } })).toMatch(/de 24$/u);
    const box = drawn({ a: { ...SUM, where: [{ of: 'sum', is: '=', value: 9 }] }, b: SUM }, [
      { draw: 'table', of: ['a', 'b'] },
    ]);
    // 9.0 in one of them and 11.0 in the other are of two rows.
    expect(box.querySelectorAll('tbody tr')[1]!.textContent).not.toMatch(/Camila Barreto9,011,0/u);
  });
  it('takes who was said as any others', () => {
    const who = ['8A:5', '8A:2'];
    expect.soft(said('{a.n}', { a: { ...SUM, classes: [], who, where: LOW } })).toBe('1');
    expect(made({ a: { ...SUM, classes: [], who, top: 1 } }).rows[0]!.text).toBe('11,0');
  });
  it('says what it is of', () => {
    expect
      .soft(made({ a: { by: 'classes', of: 'undone', when: '1' } }).a!.source)
      .toMatch(/^Alunos/u);
    expect.soft(said('{a.mean}', { a: { by: 'classes', of: 'below', when: '1' } })).toBe('9,67');
    expect
      .soft(made({ a: { ...SUM, of: 'mark', part: 'Caderno', who: ['8A:4'] } }).rows[0]!.text)
      .toBe('não fez');
    expect.soft(said('{a.n} de {a.all}', { a: { by: 'parts', when: '1' } })).toBe('2 de 2');
    expect(said('{a.n} de {a.all}', { a: { by: 'classes', of: 'share', when: '1', top: 1 } })).toBe(
      '1 de 3',
    );
  });
  it('has as the grade of no assessment the sum of the school', () => {
    const base = invented();
    openSchool({
      ...base,
      classes: base.classes.map((c) => ({
        ...c,
        students: c.students.map((s) =>
          s.number === 5 ? { ...s, marks: { ...s.marks, [`${c.id}12`]: 1, [`${c.id}13`]: 13 } } : s,
        ),
      })),
    } as School);
    const own = { classes: [], who: ['8A:5'], when: '1' };
    expect(made({ a: { ...own, of: 'mark' } }).rows[0]!.text).toBe(
      made({ a: { ...own, of: 'sum' } }).rows[0]!.text,
    );
  });
});
describe('what is drawn, and what Claude is told', () => {
  it('crosses only what is known of both', () => {
    const lit = (a: object) =>
      drawn({ a, b: SUM }, [{ draw: 'cross', of: ['a', 'b'], lit: ['8A:5'] }]).querySelector('b')
        ?.textContent;
    expect.soft(lit({ ...ABS, top: 3 })).not.toBe('Elisa Barreto0 · 7,0');
    expect(lit({ of: 'absences', classes: ['6A'] })).not.toBe('Elisa Barreto0 · 7,0');
  });
  it('puts on the podium who has more', () =>
    expect(
      drawn({ a: { ...SUM, classes: [], who: ['8A:5', '8A:2'] } }, [
        { draw: 'podium', of: 'a' },
      ]).querySelector('li')!.textContent,
    ).toContain('11,0'));
  it('tells two trimesters apart', () => {
    openSchool(three());
    const of = { of: 'share', classes: ['8A'] };
    const heads = [
      ...drawn(
        { a: { ...of, when: '1' }, b: { ...of, when: '2' } },
        [{ draw: 'table', of: ['a', 'b'] }],
        known(2),
      ).querySelectorAll('th[scope=col]'),
    ].map((one) => one.textContent);
    expect(new Set(heads).size).toBe(2);
  });
  it('draws as people only people, and as a part only a part', () => {
    const box = drawn(
      { a: { by: 'bands', classes: ['8A'], when: '1' }, b: { by: 'parts', when: '1' } },
      [
        { draw: 'people', of: 'a' },
        { draw: 'ring', of: 'b' },
      ],
    );
    expect.soft(box.querySelector('.cp-people .sr-only')?.textContent).not.toBe('10 de 24');
    expect(box.querySelector('.cp-ring')?.textContent).not.toBe('6de 2');
  });
  it('has no ruler for who went down', () => {
    openSchool(three());
    const text = drawn(
      { a: { of: 'change', classes: ['8A'], when: '2', first: 'least' } },
      [{ draw: 'dots', of: 'a' }],
      known(2),
    ).querySelector('.cp-dots');
    expect(text).toBeNull();
  });
  it('tells Claude how many there are, and of which class each one is', () => {
    const { told } = showPage(
      readShowV1({
        title: 'U',
        data: {
          a: { ...SUM, top: 2, where: LOW },
          b: { by: 'parts', classes: ['6A', '8A'], when: '1' },
        },
        page: [{ draw: 'bars', of: 'a' }],
      }),
      FROM,
      known(),
    );
    expect.soft(told).not.toContain('2 de 24');
    expect(told).not.toContain('Caderno 3,4; Prova 5,9; Caderno 3,5; Prova 5,9');
  });
  it('keeps what was said when a letter comes again', () => {
    const one = readShowV1({
      title: 'U',
      data: { a: SUM },
      page: [{ text: '{a.1} tem a maior soma: {a.1.v}.' }],
    });
    const next = withShowV1(
      one,
      readShowV1({ data: { a: ABS }, page: [{ after: 1, text: '{a.1} falta mais.' }] }),
    );
    const all = compose(next, FROM, known());
    expect(plainOf(all.says(all.page[0]!.text))).toBe('Breno Barreto tem a maior soma: 11,0.');
  });
  it('says what the number on a face is of', () =>
    expect(
      drawn({ a: { by: 'parts', who: ['8A:5'], when: '1' } }, [{ draw: 'faces', of: 'a' }])
        .textContent,
    ).toMatch(/Prova3,0/u));
  it('tells Claude of what it wrote beside a row', () =>
    expect(
      compose(
        readShowV1({
          title: 'U',
          data: { a: SUM },
          page: [{ draw: 'bars', of: 'a', notes: [{ at: '1', text: 'São 777.' }] }],
        }),
        FROM,
        known(),
      ).lost,
    ).toHaveLength(1));
  it('does not fall before the end of the year is read', () => {
    openSchool(invented({ recovery: { closesOn: null, state: 'open' } as School['recovery'] }));
    location.hash = '#hoje';
    expect(() => {
      render(<AnswerPage known={known()} onOpen={() => undefined} onAsk={() => undefined} />);
      act(() => growPage('{"title":"U","page":[{"text":"{8A:5} tem 5 faltas."},', FROM, known()));
    }).not.toThrow();
  });
});
