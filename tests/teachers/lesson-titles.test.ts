import './invented-school';
import { describe, expect, it } from 'vitest';
import {
  classesIn,
  columnOf,
  fileNameOf,
  gradedOf,
  nextActivity,
  officialOf,
  roomsOf,
  termIn,
  termOfPlace,
  titled,
  titleOf,
} from '../../src/teachers/home/lesson/titles';
import { SCHOOL } from '../../src/teachers/school';

const group = { ...SCHOOL.classes[0]!, label: '6A', subject: 'arte' };
const of = { group, term: 2 };

describe('the title of the school', () => {
  it.each([
    ['I atividade do I trimestre', 'I ATIVIDADE DE ARTE DO I TRIMESTRE – 6º ANO'],
    ['Avaliação do III trimestre', 'AVALIAÇÃO DE ARTE DO III TRIMESTRE – 6º ANO'],
    ['segunda atividade do primeiro trimestre', 'II ATIVIDADE DE ARTE DO I TRIMESTRE – 6º ANO'],
    // Any other is as it was said, whatever it has in it.
    ['Cria da Ladeira', 'Cria da Ladeira'],
    ['Avaliação do trimestre das águas', 'Avaliação do trimestre das águas'],
    ['AVALIAÇÃO DE ARTE DO II TRIMESTRE – 6º ANO', 'AVALIAÇÃO DE ARTE DO II TRIMESTRE – 6º ANO'],
  ])('%s', (text, title) => expect(officialOf(text, of)).toBe(title));
  it('goes to the name of the file with a hyphen, and none of what a name may not have', () => {
    expect(fileNameOf(titleOf({ kind: 'test' }, of))).toBe(
      'AVALIAÇÃO DE ARTE DO II TRIMESTRE - 6º ANO',
    );
    expect(fileNameOf('Cores: o que é? 1/2')).toBe('Cores o que é 1 2');
  });
  it('counts on from the activities of the same subject and year that are in the folder', () => {
    const names = [
      'I ATIVIDADE DE ARTE DO II TRIMESTRE - 6º ANO.docx',
      'III Atividade avaliativa de Arte do II Trimestre - 6º ano.docx',
      'V ATIVIDADE DE ARTE DO II TRIMESTRE - 7º ANO.docx',
      'VI ATIVIDADE DE HISTÓRIA DO II TRIMESTRE - 6º ANO.docx',
      'Lista de livros.docx',
    ];
    expect(nextActivity(names, of)).toBe(4);
    expect(nextActivity([], of)).toBe(1);
  });
  it('says the classes it is for only when it is not for all of the year', () => {
    const { classes } = SCHOOL;
    const own = { ...group, label: '6C' };
    const labels = ['6A', '6C', '6D'];
    const others = [
      { ...group, label: '7C' },
      { ...group, label: '6B', subject: 'historia' },
    ];
    Object.assign(SCHOOL, {
      classes: [...labels.map((label) => ({ ...group, label })), ...others],
    });
    expect(roomsOf([], own)).toBe('');
    expect(roomsOf(labels, own)).toBe('');
    expect(roomsOf(['6C', '6D', '7C'], own)).toBe('C e D');
    const its = { group: own, term: 1, rooms: 'C e D' };
    const title = titleOf({ kind: 'test' }, its);
    expect(title).toBe('AVALIAÇÃO DE ARTE DO I TRIMESTRE – 6º ANO C e D');
    expect(classesIn(title, own)).toEqual(['6C', '6D']);
    expect(classesIn('Cores do Brasil', own)).toEqual(labels);
    Object.assign(SCHOOL, { classes });
  });
  it('tells its trimester and what the column of its grade is called', () => {
    expect(termIn('II ATIVIDADE DE ARTE DO III TRIMESTRE – 6º ANO')).toBe(3);
    expect(termIn('Cores do Brasil')).toBeNull();
    expect(termOfPlace('ATIVIDADES 2027 › II TRIMESTRE › Artes')).toBe(2);
    expect(termOfPlace('Provas')).toBeNull();
    expect(columnOf('II ATIVIDADE DE ARTE DO III TRIMESTRE – 6º ANO')).toBe('II Atividade');
    expect(columnOf('Cores do Brasil')).toBe('Atividade');
  });
  it('tells what it is of, however it is written', () => {
    for (const title of [
      'II ATIVIDADE DE ARTE',
      'atividade de maio',
      'Primeira atividade',
      '2ª atividade',
    ])
      expect(gradedOf(title)).toBe('activity');
    for (const title of ['AVALIAÇÃO DE ARTE', 'prova de maio', 'Avaliação', 'Simulado de junho'])
      expect(gradedOf(title)).toBe('test');
    for (const title of ['Cores do Brasil', 'Provavelmente', 'Texto para a prova'])
      expect(gradedOf(title)).toBeNull();
    const plan = { is: 'title', text: 'Aula', of: 'plan' } as const;
    expect(titled(plan, 'Atividade em grupo').of).toBe('plan');
  });
  it('makes a name that the OneDrive takes', () => {
    expect(fileNameOf(`Prova: ${'muito '.repeat(60)}`).length).toBeLessThanOrEqual(150);
  });
});
