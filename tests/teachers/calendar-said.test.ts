// It opens the school, which the pages read as they are loaded.
import { invented } from './invented-school';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { TeachersPortalV1 } from '../../shared/teachers/portal-v1';
import { plainV1 } from '../../shared/teachers/names-v1';
import { calendarIn } from '../../src/teachers/home/calendar-said';
import { openSchool } from '../../src/teachers/school';

type DayOff = TeachersPortalV1['daysOff'][number];
const off = (day: string, text: string | null, kind: DayOff['kind'] = 'feriado'): DayOff => ({
  day,
  kind,
  text,
});
const BREAK = ['21', '22', '23', '24', '25', '28', '29', '30'];
/** Today is Wednesday, 10 March 2027. */
const CALENDAR: Partial<TeachersPortalV1> = {
  saturdays: ['2027-03-13', '2027-04-10'],
  daysOff: [
    off('2027-03-26', 'Paixão de Cristo'),
    off('2027-04-21', 'Tiradentes'),
    off('2027-04-22', null, 'evento'),
    ...BREAK.map((day) => off(`2027-06-${day}`, 'Recesso junino', 'recesso')),
    off('2027-09-07', 'Independência do Brasil'),
    off('2027-10-12', 'Nossa Senhora Aparecida'),
    off('2027-11-02', 'Finados'),
  ],
};
/** As the robot answers it: the page it opens, the day there and what it says. */
const told = (text: string) => {
  const found = calendarIn(plainV1(text.replace(/[?!]/gu, ' ')));
  return found && [found.page, found.lessons?.day ?? '', found.line];
};

describe('the school’s calendar, as anybody asks of it', () => {
  beforeEach(() => openSchool(invented(CALENDAR)));
  afterEach(() => {
    openSchool(invented());
    location.hash = '';
  });
  it.each([
    ['que dia é o próximo feriado?', 'O próximo é 26 de março, sexta: Paixão de Cristo.'],
    ['qual o próximo dia sem aula?', 'O próximo é 26 de março, sexta: Paixão de Cristo.'],
    ['quando começa o recesso?', 'O próximo vai de 21 a 30 de junho: Recesso junino.'],
    ['quando são as férias?', 'O próximo vai de 21 a 30 de junho: Recesso junino.'],
    ['próximo sábado letivo', 'O próximo é 13 de março.'],
    ['tem feriado esse mês?', 'Em março há 1 dia de feriado: 26/03 (Paixão de Cristo).'],
    ['que dia cai o feriado de abril?', 'Em abril há 1 dia de feriado: 21/04 (Tiradentes).'],
    [
      'quantos dias sem aula tem em junho?',
      'Em junho há 8 dias sem aula: 21/06 a 30/06 (Recesso junino).',
    ],
    [
      'quantos feriados tem no ano?',
      'Em 2027 há 5 dias de feriado. O próximo é 26 de março, sexta: Paixão de Cristo.',
    ],
    [
      'quantos dias de recesso tem?',
      'Em 2027 há 8 dias de recesso: 21/06 a 30/06 (Recesso junino).',
    ],
    [
      'quais são os sábados eletivos?',
      'Em 2027 há 2 sábados letivos: 13/03 e 10/04. O próximo é 13 de março.',
    ],
    ['tem sábado letivo em maio?', 'Em maio não há sábado letivo. O próximo é 13 de março.'],
    ['quando começaram as aulas?', 'As aulas de 2027 começaram em 8 de fevereiro.'],
    [
      'quando acaba o ano letivo?',
      'As aulas de 2027 terminam em 17 de dezembro, daqui a 282 dias.',
    ],
    ['abre o calendário do ano', ''],
    ['como eu vejo o calendário?', ''],
  ])('%s', (text, line) => {
    expect(told(text)).toEqual(['calendario', '', line]);
  });
  it.each([
    ['dia 12 tem aula?', '2027-03-12', 'Sexta, 12 de março. Você tem 1 aula.'],
    ['amanhã é feriado?', '2027-03-11', 'Quinta, 11 de março, não é feriado. Você tem 1 aula.'],
    [
      'o que tem no dia 21 de abril?',
      '2027-04-21',
      'Quarta, 21 de abril: Feriado · Tiradentes. Não há aula.',
    ],
    [
      'esse sábado é letivo?',
      '2027-03-13',
      'Sábado, 13 de março: Sábado letivo. O horário deste dia não está aqui.',
    ],
    ['vai pra semana que vem', '2027-03-15', ''],
    ['mostra a semana passada', '2027-03-01', ''],
    ['abre a agenda de sexta que vem', '2027-03-19', ''],
    ['mostra a agenda do dia 12', '2027-03-12', ''],
    ['me leva pro dia 21/04', '2027-04-21', ''],
    ['agenda de hoje', '2027-03-10', ''],
  ])('%s', (text, day, line) => {
    expect(told(text)).toEqual(['semana', day, line]);
  });
  it('opens the calendar on a month, and not for how "abre" may be heard', () => {
    expect(told('mostra o calendário de outubro')).toEqual(['calendario', '2027-10-01', '']);
    expect(told('abril o calendário')).toEqual(['calendario', '', '']);
  });
  it('goes back to today in the agenda only from there: elsewhere it is a page', () => {
    expect(told('volta pra hoje')).toBeNull();
    location.hash = '#semana';
    expect(told('volta pra hoje')).toEqual(['semana', '2027-03-10', '']);
  });
  it.each([
    'cria uma atividade para o feriado',
    'quem faltou no sábado letivo?',
    'o recesso conta como falta?',
    'reserva o projetor dia 12',
    'marca prova pro dia 12',
    'ver as notas de abril',
    // The grades of the year have a button of their own.
    'mostra o ano todo',
    'o 12 tirou 8',
    'dia 12',
    // After a break, or joined to a weekend: nobody here works that out.
    'quando voltam as aulas?',
    'quando é o próximo feriado prolongado?',
  ])('is something else: %s', (text) => {
    expect(told(text)).toBeNull();
  });
  it('says so when the school has no calendar yet', () => {
    openSchool(invented());
    const none = 'O calendário de 2027 ainda não foi cadastrado.';
    for (const text of ['quais são os feriados?', 'sábado letivo', 'abre o calendário'])
      expect([text, told(text)]).toEqual([text, ['calendario', '', none]]);
  });
});
