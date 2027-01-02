import './invented-school';
import { describe, expect, it } from 'vitest';
import {
  classesIn,
  columnOf,
  fileNameOf,
  gradedIn,
  gradedOf,
  nextActivity,
  roomsOf,
  termIn,
  termOfPlace,
  titled,
  titleGiven,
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
    ['cria uma atividade chamada Vírgula com três questões sobre uso da vírgula', 'Vírgula'],
    ['faz uma prova chamada Cores do Brasil para o 6C', 'Cores do Brasil'],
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
  describe('is as it was answered', () => {
    const said = (text: string, more = {}) => titleSaid(text, { kind: 'activity', of, ...more });
    it.each([
      ['a opção um', 0],
      ['a primeira', 0],
      ['é essa primeira aí', 0],
      ['quero a segunda', 1],
      ['a opção 2', 1],
      ['a última', 1],
      ['o título é o segundo', 1],
    ])('by the place of a button: %s', (text, at) => expect(said(text)).toEqual({ at }));
    it.each([
      ['a terceira', 'III ATIVIDADE DE ARTE DO II TRIMESTRE – 6º ANO'],
      ['a primeira atividade', 'I ATIVIDADE DE ARTE DO II TRIMESTRE – 6º ANO'],
      ['a avaliação do trimestre', 'AVALIAÇÃO DE ARTE DO II TRIMESTRE – 6º ANO'],
      ['Folclore brasileiro', 'Folclore brasileiro'],
      ['o título é Cores do Brasil', 'Cores do Brasil'],
      ['bota revisão geral', 'Revisão geral'],
      ['o título é treino de maio não é nenhum desses que você mostrou', 'Treino de maio'],
      ['chama de Revisão geral, não é nenhum desses', 'Revisão geral'],
      ['não quero essas duas, o nome vai ser Revisão geral, tá bom?', 'Revisão geral'],
      ['nenhum desses. Bota Revisão geral por favor', 'Revisão geral'],
      ['Bullying não é brincadeira', 'Bullying não é brincadeira'],
      ['Botânica e uso da água', 'Botânica e uso da água'],
    ])('clean: %s', (text, title) => expect(said(text)).toEqual({ title }));
    it('left to the robot, and by the number when it is what was asked', () => {
      expect(said('tanto faz')).toEqual({ title: null });
      const title = 'II ATIVIDADE DE ARTE DO II TRIMESTRE – 6º ANO';
      expect(said('a segunda', { isNumber: true })).toEqual({ title });
    });
    it.each([
      'não gostei de nenhum',
      'quais eram as opções?',
      'aquele que a gente falou antes',
      'pode ser um parecido com o segundo que você sugeriu',
      'então, eu estava pensando em algo que fale das festas juninas e da comida',
      'abre as notas',
    ])('and only Claude can tell: %s', (text) => expect(said(text)).toBeNull());
    it('said of the sheet that is there, only when it is the title that is said', () => {
      expect(titleGiven('o título é Cores do Brasil', of)).toBe('Cores do Brasil');
      expect(titleGiven('muda o título para segunda atividade', of)).toMatch(/^II ATIVIDADE DE/u);
      expect(titleGiven('a questão 2 tem o título errado', of)).toBeNull();
      expect(titleGiven('bota Cores do Brasil', of)).toBeNull();
    });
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
    // Of another year, the classes of this one are not said.
    expect(titleOf({ kind: 'test', year: '9' }, its)).toMatch(/– 9º ANO$/u);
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
