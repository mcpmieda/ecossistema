import { invented, NOW } from './invented-school';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Known } from '../../src/teachers/home/answers';
import { drafted, lineOf, NOTHING_SAID, type Draft } from '../../src/teachers/home/new-work/draft';
import { replyIn } from '../../src/teachers/home/new-work/replies';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';

/* The school's day is a Wednesday, the 10th of March. */
const CODES = ['6A', '6B', '7A', '7B', '7C', '8A', '9A', '9B'];
let known: Known;
beforeAll(() => {
  const [first] = invented().classes;
  openSchool(
    invented({
      classes: CODES.map((code, at) => ({ ...first!, id: String(at + 1), classId: code, code })),
      daysOff: [
        { day: '2027-04-21', kind: 'feriado', text: 'Tiradentes' },
        { day: '2027-04-23', kind: 'evento', text: null },
      ],
      saturdays: ['2027-03-20'],
    }),
  );
  const termOf = (id: string) =>
    classTerm(SCHOOL.terms[0]!, SCHOOL.classes.find((group) => group.id === id)!.parts);
  known = {
    grades: Object.fromEntries(SCHOOL.classes.map((group) => [group.id, [...group.students]])),
    termOf,
    group: SCHOOL.classes.find(({ label }) => label === '7A')!,
    inSight: true,
    now: NOW,
    booked: [],
    partOf: () => undefined,
  };
});

it('is saved or given up in a few words, and anything else is for Claude', () => {
  const all = (wanted: string | null, said: readonly string[]) =>
    expect(said.map((one) => [one, replyIn(one)])).toEqual(said.map((one) => [one, wanted]));
  all('save', ['sim', 'Grava!', 'pode gravar', 'isso mesmo', 'sim, pode criar', 'ok, grava aí']);
  all('save', ['salva a atividade', 'pode ser', 'tá bom', 'aham', 'com certeza']);
  all('drop', ['cancela', 'não quero mais', 'deixa pra lá', 'descarta a atividade']);
  all(null, ['não', 'tá errado', 'não grava', 'grava 8 pro Davi', 'sim, muda pra 3', '5 pontos']);
  all(null, ['criar outra', 'é sábado mesmo', 'no feriado?', 'Mapa do relevo']);
});

describe('the one that waits', () => {
  const ready = (from: string, to: string | null = null): Draft => ({
    term: 1,
    classes: ['3'],
    name: 'CAED',
    worth: '5',
    from,
    to,
    told: 1,
  });
  it('asks before it goes on a weekend', () => {
    expect(lineOf(ready('2027-03-12'))).toBe(
      '“CAED”, 5 pontos, sexta, 12 de março, para o 7A. Posso gravar?',
    );
    expect(lineOf(ready('2027-03-13'))).toBe(
      '“CAED”, 5 pontos, sábado, 13 de março, para o 7A. Cai num sábado. Gravo assim mesmo?',
    );
    expect(lineOf(ready('2027-03-13', '2027-03-14'))).toContain(
      'Cai num sábado e num domingo. Gravo assim mesmo?',
    );
  });
  it('asks nothing more on a Saturday with lessons', () => {
    expect(lineOf(ready('2027-03-20'))).toBe(
      '“CAED”, 5 pontos, sábado letivo, 20 de março, para o 7A. Posso gravar?',
    );
    // The Sunday after it is still asked of.
    expect(lineOf(ready('2027-03-20', '2027-03-21'))).toContain(
      'Cai num domingo. Gravo assim mesmo?',
    );
  });
  it('asks before it goes on a day without lessons', () => {
    expect(lineOf(ready('2027-04-21'))).toBe(
      '“CAED”, 5 pontos, quarta, 21 de abril, para o 7A. Nesse dia não tem aula (Tiradentes). Gravo assim mesmo?',
    );
    expect(lineOf(ready('2027-04-23', '2027-04-24'))).toContain(
      'Cai num sábado. Dia 23 de abril não tem aula. Gravo assim mesmo?',
    );
    // Only the days it begins and ends on: the ones between are of who is at home with it.
    expect(lineOf(ready('2027-04-20', '2027-04-22'))).toContain('Posso gravar?');
  });
  it('keeps what was there', () => {
    const one = drafted({ do: 'activity', ...NOTHING_SAID }, known, null);
    expect(one).toMatchObject({ classes: ['3'], name: '', worth: '', from: null, term: 1 });
  });
});
