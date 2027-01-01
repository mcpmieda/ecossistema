import type { SlotId, Worn } from './catalog';
import type { Look } from './look';

/*
 * The dates of the year. Outside them the robot is as the teacher made it; on one of them it borrows
 * only what the date needs, over the teacher's own look, and gives it back by itself when it is over.
 * Nothing here is kept: which date is on is asked again each day.
 */

export type DateId =
  | 'volta-as-aulas' | 'mulher' | 'pascoa' | 'matematica' | 'maes' | 'meio-ambiente' | 'copa'
  | 'sao-joao' | 'dois-de-julho' | 'pais' | 'folclore' | 'setembro-amarelo' | 'independencia'
  | 'outubro-rosa' | 'professor' | 'novembro-azul' | 'natal' | 'ano-novo';
/** Who the teacher is, for the dates that are only of some. */
export type Person = { isWoman?: boolean; teachesMath?: boolean };

const DAY = 86_400_000;
/** Days are counted without hours, as they are on a calendar. */
const on = (year: number, month: number, day: number) => Date.UTC(year, month - 1, day);
const plus = (day: number, days: number) => day + days * DAY;
/** The nth Sunday of a month. */
const sunday = (year: number, month: number, nth: number) => {
  const first = on(year, month, 1);
  return plus(first, ((7 - new Date(first).getUTCDay()) % 7) + (nth - 1) * 7);
};
/** Easter, by the rule of the Gregorian calendar. */
const easter = (year: number) => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - (c % 4)) % 7;
  const f = Math.floor((a + 11 * d + 22 * e) / 451);
  const g = d + e - 7 * f + 114;
  return on(year, Math.floor(g / 31), (g % 31) + 1);
};
/** From a week before until its own day. */
const week = (day: number): Span => [plus(day, -7), day];
type Span = readonly [from: number, to: number];

export type SchoolDate = {
  id: DateId;
  name: string;
  /** Its first and its last day in a year. */
  when: (year: number) => Span | null;
  only?: keyof Person;
  /** What it borrows, over the teacher's; with more than one, they take turns through the day. */
  worn: readonly Partial<Record<SlotId, Worn>>[];
};
export const DATES: readonly SchoolDate[] = [
  {
    id: 'volta-as-aulas', name: 'Volta às aulas',
    // Three weeks from the first of February, when classes come back.
    when: (year) => [on(year, 2, 1), on(year, 2, 21)],
    worn: [{ costas: ['mochila', '#2f6fe0', '#ffd43b', 'liso'], mao: ['livro', '#b8140b', '#f3b93b', 'liso'] }],
  },
  {
    id: 'mulher', name: 'Dia da Mulher', only: 'isWoman', when: (year) => week(on(year, 3, 8)),
    worn: [{ antena: ['flor', '#b79bff', '#ffd43b', 'liso'], mao: ['buque', '#b79bff', '#ff6f9f', 'liso'] }],
  },
  {
    id: 'pascoa', name: 'Páscoa', when: (year) => week(easter(year)),
    worn: [{ chapeu: ['coelho', '#ffffff', '#ffb3cf', 'liso'], bicho: ['coelho', '#f4f0ea', '#ffffff', 'liso'] }],
  },
  {
    id: 'matematica', name: 'Dia da Matemática', only: 'teachesMath', when: (year) => week(on(year, 5, 6)),
    worn: [{ mao: ['regua', '#ffd43b', '#17181f', 'liso'], broche: ['matematica', '#d32f3e', '#f3b93b', 'liso'] }],
  },
  {
    id: 'maes', name: 'Dia das Mães', when: (year) => week(sunday(year, 5, 2)),
    worn: [{ mao: ['buque', '#e0384a', '#ff6f9f', 'liso'], broche: ['coracao', '#e0384a', '#f3b93b', 'liso'] }],
  },
  {
    id: 'meio-ambiente', name: 'Meio Ambiente', when: (year) => week(on(year, 6, 5)),
    worn: [{ bicho: ['plantinha', '#4da35e', '#ff6f9f', 'liso'], broche: ['flor', '#27a567', '#f3b93b', 'liso'] }],
  },
  {
    id: 'copa', name: 'Copa Feminina',
    // Only in Brazil's year: from a month before the first game to the last one.
    when: (year) => (year === 2027 ? [on(2027, 5, 24), on(2027, 7, 25)] : null),
    worn: [{ cima: ['time', '#ffd43b', '#27a567', 'liso'], mao: ['bola', '#ffffff', '#17181f', 'liso'] }],
  },
  {
    id: 'sao-joao', name: 'São João', when: (year) => week(on(year, 6, 24)),
    worn: [{ chapeu: ['palha', '#e8c173', '#b8140b', 'liso'], pescoco: ['lenco', '#b8140b', '#ffffff', 'liso'], mao: ['bandeirinha', '#e0384a', '#ffd43b', 'liso'] }],
  },
  {
    id: 'dois-de-julho', name: 'Independência da Bahia', when: (year) => week(on(year, 7, 2)),
    worn: [{ pescoco: ['bahia', '', '', 'liso'], mao: ['bandeirinha', '#2f6fe0', '#d1152f', 'liso'] }],
  },
  {
    id: 'pais', name: 'Dia dos Pais', when: (year) => week(sunday(year, 8, 2)),
    worn: [{ pescoco: ['gravata', '#2d3290', '#ffffff', 'liso'], mao: ['cafe', '#2d3290', '#ffffff', 'liso'] }],
  },
  {
    id: 'folclore', name: 'Folclore', when: (year) => week(on(year, 8, 22)),
    // Whoever lives in the woods and in the rivers, one after the other on the same day.
    worn: [
      { chapeu: ['saci', '#d1152f', '#ffffff', 'liso'] },
      { chapeu: ['nenhum', '', '', 'liso'], cabelo: ['espetado', '#ff5a1f', '', 'liso'], bicho: ['plantinha', '#4da35e', '#ff6f9f', 'liso'] },
      { chapeu: ['flores', '#19b5c4', '#ffffff', 'liso'], cabelo: ['ondulado', '#0f5c46', '', 'liso'], bicho: ['peixinho', '#ff7a2e', '#ffffff', 'liso'] },
      { chapeu: ['panama', '#ffffff', '#17181f', 'liso'], cima: ['blazer', '#ffffff', '#b8140b', 'liso'] },
    ],
  },
  {
    id: 'setembro-amarelo', name: 'Setembro Amarelo', when: (year) => [on(year, 8, 25), on(year, 9, 30)],
    worn: [{ broche: ['fita', '#ffd43b', '', 'liso'] }],
  },
  {
    id: 'independencia', name: 'Independência do Brasil', when: (year) => week(on(year, 9, 7)),
    worn: [{ chapeu: ['quepe', '#27a567', '#ffd43b', 'liso'], mao: ['bandeirinha', '#27a567', '#ffd43b', 'liso'] }],
  },
  {
    id: 'outubro-rosa', name: 'Outubro Rosa', when: (year) => [on(year, 9, 24), on(year, 10, 31)],
    worn: [{ broche: ['fita', '#ff6f9f', '', 'liso'] }],
  },
  {
    id: 'professor', name: 'Dia do Professor', when: (year) => week(on(year, 10, 15)),
    worn: [{ mao: ['maca', '#d1152f', '#3f9e55', 'liso'], broche: ['livro', '#2d3290', '#f3b93b', 'liso'] }],
  },
  {
    id: 'novembro-azul', name: 'Novembro Azul', when: (year) => [on(year, 10, 25), on(year, 11, 30)],
    worn: [{ broche: ['fita', '#4fb4ff', '', 'liso'] }],
  },
  {
    id: 'natal', name: 'Natal', when: (year) => [on(year, 12, 1), on(year, 12, 25)],
    worn: [{ chapeu: ['natal', '#d1152f', '#ffffff', 'liso'], pescoco: ['cachecol', '#27a567', '#ffffff', 'liso'] }],
  },
  {
    id: 'ano-novo', name: 'Ano Novo', when: (year) => [on(year, 12, 26), on(year, 12, 31)],
    worn: [{ cima: ['social', '#ffffff', '#ffffff', 'liso'], chapeu: ['festa', '#f3b93b', '#ffffff', 'liso'] }],
  },
];
export const dateOf = (id: string) => DATES.find((date) => date.id === id);

/** What the school decided by itself in its administration: a date from one day to another, or none at
 * all in those days. Days are written as 2027-06-24. */
export type SchoolChoice = { date: DateId | null; from: string; to: string };
const read = (day: string) => {
  const [year = 0, month = 1, one = 1] = day.split('-').map(Number);
  return on(year, month, one);
};

/** The date that is on in a day, for whoever is there. When two are on, the shorter one shows: a
 * holiday inside the month of a campaign takes its week and gives it back. What the school chose comes
 * before everything. */
export function dateOn(
  day: string,
  person: Person = {},
  chosen: readonly SchoolChoice[] = [],
): SchoolDate | null {
  const today = read(day);
  const choice = chosen.find(({ from, to }) => read(from) <= today && today <= read(to));
  if (choice) return choice.date ? (dateOf(choice.date) ?? null) : null;
  const year = new Date(today).getUTCFullYear();
  return (
    DATES.filter(({ only }) => !only || person[only])
      .flatMap((date) => {
        const span = date.when(year);
        return span && span[0] <= today && today <= span[1] ? [{ date, span }] : [];
      })
      .sort(({ span: a }, { span: b }) => a[1] - a[0] - (b[1] - b[0]) || a[1] - b[1])[0]?.date ?? null
  );
}
/** The teacher's look with what a date borrows over it; with none, the teacher's own. */
export const lookOn = (look: Look, date?: SchoolDate | null, turn = 0): Look =>
  date ? { ...look, worn: { ...look.worn, ...date.worn[turn % date.worn.length] } } : look;
