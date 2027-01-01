import './invented-school';
import { describe, expect, it } from 'vitest';
import {
  fileNameOf,
  gradedIn,
  nextActivity,
  titleIn,
  titleOf,
  titleSaid,
} from '../../src/teachers/home/lesson/titles';
import { SCHOOL } from '../../src/teachers/school';

const group = { ...SCHOOL.classes[0]!, label: '6A', subject: 'arte' };
const of = { group, term: 2 };

describe('the title of the school', () => {
  it.each([
    [
      'monta a primeira atividade de arte do sexto ano',
      'I ATIVIDADE DE ARTE DO II TRIMESTRE – 6º ANO',
    ],
    [
      'cria a 2ª atividade do terceiro trimestre sobre cores',
      'II ATIVIDADE DE ARTE DO III TRIMESTRE – 6º ANO',
    ],
    [
      'faz a atividade número 3 com cinco questões',
      'III ATIVIDADE DE ARTE DO II TRIMESTRE – 6º ANO',
    ],
    ['a primeira atividade avaliativa', 'I ATIVIDADE AVALIATIVA DE ARTE DO II TRIMESTRE – 6º ANO'],
    ['uma atividade diagnóstica de arte', 'ATIVIDADE DIAGNÓSTICA DE ARTE DO II TRIMESTRE – 6º ANO'],
    ['faz a avaliação do trimestre', 'AVALIAÇÃO DE ARTE DO II TRIMESTRE – 6º ANO'],
    ['monta a prova do 1º trimestre do sétimo ano', 'AVALIAÇÃO DE ARTE DO I TRIMESTRE – 7º ANO'],
    ['avaliação de arte do III trimestre', 'AVALIAÇÃO DE ARTE DO III TRIMESTRE – 6º ANO'],
    ['cria a avaliação paralela', 'AVALIAÇÃO PARALELA DE ARTE DO II TRIMESTRE – 6º ANO'],
    ['faz uma prova chamada Folclore brasileiro, dez questões', 'Folclore brasileiro'],
    ['uma atividade com o título "Cores e formas"', 'Cores e formas'],
  ])('%s', (text, title) => expect(titleIn(text, of)).toBe(title));
  it.each([
    'faz uma atividade sobre o folclore, cinco questões',
    'monta uma prova de cores, dez de marcar',
    'quero 5 questões para o sexto ano',
  ])('is asked for when it is not said: %s', (text) => expect(titleIn(text, of)).toBeNull());
  it('is of a test or an activity, and not of a plan or a text', () => {
    expect(gradedIn('monta uma avaliação de arte')).toBe('test');
    expect(gradedIn('quero cinco questões de arte')).toBe('activity');
    expect(gradedIn('um plano de aula para antes da prova')).toBeNull();
    expect(gradedIn('um texto sobre cores')).toBeNull();
  });
  it('is as it was answered, in the way of the school only when it is one of those', () => {
    const said = (text: string, kind: 'test' | 'activity' = 'activity') =>
      titleSaid(text, kind, of);
    expect(said('é a primeira')).toBe('I ATIVIDADE DE ARTE DO II TRIMESTRE – 6º ANO');
    expect(said('a avaliação do trimestre', 'test')).toBe(
      'AVALIAÇÃO DE ARTE DO II TRIMESTRE – 6º ANO',
    );
    expect(said('Folclore brasileiro')).toBe('Folclore brasileiro');
    expect(said('o título é Cores do Brasil')).toBe('Cores do Brasil');
    expect(said('tanto faz')).toBeNull();
  });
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
});
