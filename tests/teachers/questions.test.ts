import { invented } from './invented-school';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { ActionV1, AssistantActionV1 } from '../../shared/teachers/assistant-v1';
import { questionIn } from '../../src/teachers/home/questions';
import { fluent } from '../../src/teachers/home/speech';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';

const shown = classTerm(SCHOOL.terms[0]!, SCHOOL.classes[0]!.parts);
const asked = (said: string, last: AssistantActionV1 | null = null, named = '') =>
  questionIn(said, { named, shown, last });
/** The question in a few words. */
const brief = (said: string, last: AssistantActionV1 | null = null, named = '') => {
  const action = asked(said, last, named);
  if (!action) return null;
  if (action.do === 'student') return ['student', action.who.join(), action.when, action.part];
  if (action.do === 'lessons') return ['lessons', action.day, action.class];
  if (action.do !== 'students' && action.do !== 'classes') return [action.do];
  const { classes, when, of, part, first } = action;
  const where =
    'where' in action ? action.where.map((one) => `${one.of}${one.is}${one.value}`) : [];
  return [action.do, classes.join(), when, of, part, first, ...where];
};

describe('a question that needs nobody else', () => {
  it.each([
    ['quais alunos tiveram a maior nota?', ['students', '', '', 'sum', '', 'most']],
    ['quem são os piores do ano', ['students', '', 'year', 'sum', '', 'least']],
    ['notas mais altas da prova', ['students', '', '', 'mark', 'Prova', 'most']],
    ['quem mais faltou esse mês', ['students', '', '', 'absences', '', 'most']],
    [
      'tem alguém com mais de 5 faltas?',
      ['students', '', '', 'absences', '', 'most', 'absences>5'],
    ],
    ['quem tá no vermelho no 2º tri', ['students', '', '2', 'missing', '', 'most', 'below=1']],
    ['quem passou direto?', ['students', '', 'year', 'sum', '', 'most', 'below=0']],
    ['quem foi aprovado em 2027', ['students', '', 'year', 'sum', '', 'most', 'below=0']],
    ['quem não foi aprovado no 1º tri', ['students', '', '1', 'missing', '', 'most', 'below=1']],
    ['quem vai ficar de recuperação?', ['students', '', '', 'missing', '', 'most', 'below=1']],
    ['qual turma tem mais gente de recuperação', ['classes', 'todas', '', 'below', '', 'most']],
    ['quem num fez o simulado', ['students', '', '', 'undone', 'Simulado', 'most', 'undone>0']],
    ['quem tá sem nota no caderno', ['students', '', '', 'blank', 'Caderno', 'most', 'blank>0']],
    ['de todas as turmas, quem é o melhor aluno', ['students', 'todas', '', 'sum', '', 'most']],
    // What changed since the trimester before.
    ['quem aumentou mais a nota?', ['students', '', '', 'change', '', 'most']],
    ['quem melhorou mais do 1º pro 2º tri', ['students', '', '2', 'change', '', 'most']],
    ['quem subiu de nota', ['students', '', '', 'change', '', 'most', 'change>0']],
    ['quem piorou no 2º trimestre', ['students', '', '2', 'change', '', 'least', 'change<0']],
    ['que turma mais cresceu', ['classes', 'todas', '', 'change', '', 'most']],
    ['qual turma caiu do primeiro pro segundo', ['classes', 'todas', '2', 'change', '', 'least']],
    ['quem tirou mais de 8 na prova', ['students', '', '', 'mark', 'Prova', 'most', 'mark>8']],
    [
      'quantos ficaram com menos de 5,5 no simulado',
      ['students', '', '', 'mark', 'Simulado', 'least', 'mark<5.5'],
    ],
    ['quem tirou nota 10 na prova', ['students', '', '', 'mark', 'Prova', 'most', 'mark=10']],
    ['quem zerou o caderno', ['students', '', '', 'mark', 'Caderno', 'most', 'mark=0']],
    [
      'quem está quase nos 18,0?',
      ['students', '', '', 'missing', '', 'least', 'missing>0', 'missing<=2'],
    ],
    ['qual turma tá pior?', ['classes', 'todas', '', 'share', '', 'least']],
    ['qual turma mais faltou?', ['classes', 'todas', '', 'absences', '', 'most']],
    ['qual turma tem a maior nota?', ['classes', 'todas', '', 'share', '', 'most']],
    ['que turma tem mais alunos no vermelho', ['classes', 'todas', '', 'below', '', 'most']],
    ['qual a média da turma na prova', ['classes', '', '', 'mark', 'Prova', 'least']],
    ['quantas aulas tenho na segunda?', ['lessons', 1, '']],
    ['qual minha próxima aula', ['lessons', 0, '']],
  ])('%s', (said, wanted) => expect(brief(said)).toEqual(wanted));
  it('is of every class of a year, and of how the one it names is', () => {
    expect(brief('quem mais faltou no nono ano')?.slice(1, 4)).toEqual(['9A', '', 'absences']);
    // Of a year they do not have, it is not of the class in sight.
    expect(brief('quem mais faltou no sétimo ano')?.[1]).toBe('7º ano');
    expect(brief('qual a melhor turma do sexto ano')?.slice(0, 2)).toEqual(['classes', '6A']);
    expect(brief('quem tá abaixo no 8º ano no 1º tri')?.slice(1, 3)).toEqual(['8A', '1']);
    expect(brief('como está o ?', null, '8A')).toEqual(['classes', '8A', '', 'share', '', 'least']);
    expect(brief('qual a média do no 1º tri', null, '8A')?.slice(1, 4)).toEqual([
      '8A',
      '1',
      'share',
    ]);
    expect(brief('qual a média da prova')?.slice(3, 5)).toEqual(['mark', 'Prova']);
    expect(brief('quem tá abaixo da média do', null, '8A')?.[0]).toBe('students');
    // Which class is it, and not which students.
    expect(brief('qual dos sextos mais faltou')).toBeNull();
    const best = asked('quem tirou a maior nota?')!;
    expect(brief('só dos oitavos', best)?.slice(1, 4)).toEqual(['8A', '', 'sum']);
    // The year of the school is another one.
    expect(brief('quem tirou a maior nota do ano')?.slice(1, 3)).toEqual(['', 'year']);
  });
  it('is of who it names, and of the class it names', () => {
    expect(brief('como tá o {6A:4}?')).toEqual(['student', '{6A:4}', '', '']);
    expect(brief('quanto a {6A:4} tirou na prova')).toEqual(['student', '{6A:4}', '', 'Prova']);
    expect(brief('quem mais faltou no', null, '8A')?.[1]).toBe('8A');
    expect(asked('os 10 melhores alunos')).toMatchObject({ top: 10 });
    expect(asked('qual turma tá pior e por quê?')).toMatchObject({ do: 'classes', why: true });
    // Of one class it is not of all of them.
    expect(asked('como estão minhas turmas do', null, '8A')).toBeNull();
  });
});

describe('how the year ended', () => {
  beforeAll(() => openSchool(invented({ recovery: { closesOn: null, state: 'closed' } })));
  afterAll(() => openSchool(invented()));
  const [took, passed, failed] = ['recovery=1', 'failed=0', 'failed=1'];
  const ended = (...where: string[]) => [
    ...['students', '', '', 'final', '', where.at(-1) === failed ? 'least' : 'most'],
    ...where,
  ];
  it.each([
    ['quantos alunos ficaram de recuperação em 2027', ended(took)],
    ['e os de recuperação?', ended(took)],
    ['quem foi pra recuperação e quem não passou e quem passou', ended(took)],
    ['quem passou na recuperação final?', ended(took, passed)],
    ['quem não conseguiu passar na recuperação', ended(took, failed)],
    ['quais alunos foram aprovados depois da prova de recuperação', ended(took, passed)],
    ['quem passou?', ended(passed)],
    ['quantos eu reprovei no ano', ended(failed)],
    ['quem não foi aprovado', ended(failed)],
    ['quem repetiu de ano', ended(failed)],
    ['como foi a recuperação?', ended(took)],
    ['quem passou direto', ended('recovery=0', passed)],
    ['quem passou por média', ended('recovery=0', passed)],
    ['quem foi aprovado sem recuperação', ended('recovery=0', passed)],
    ['quem tá sem nota na recuperação', ended('pending=1')],
    ['quem num fez a recuperação', ended('pending=1')],
    ['quem ainda não tem a nota da recuperação', ended('pending=1')],
    [
      'qual turma teve mais alunos de recuperação?',
      ['classes', 'todas', '', 'recovery', '', 'most'],
    ],
    ['que turma mais reprovou', ['classes', 'todas', '', 'failed', '', 'most']],
    ['qual turma teve mais aprovados', ['classes', 'todas', '', 'failed', '', 'least']],
    // Of a trimester it is who was below in it.
    ['quem passou no 1º trimestre', ['students', '', '1', 'sum', '', 'most', 'below=0']],
    [
      'quem ficou de recuperação no 1º tri',
      ['students', '', '1', 'missing', '', 'most', 'below=1'],
    ],
    ['qual turma teve mais recuperação no 1º tri', ['classes', 'todas', '1', 'below', '', 'most']],
    ['a {6A:4} passou na recuperação?', ['student', '{6A:4}', '', '']],
    ['a {6A:4} fez a prova de recuperação?', ['student', '{6A:4}', '', '']],
  ])('%s', (said, wanted) => expect(brief(said)).toEqual(wanted));
  it('is not of an assessment, nor of what is only to be opened', () => {
    for (const said of [
      'quem passou na prova',
      'mostra a recuperação do 8A',
      'qual a maior nota da recuperação',
      'a {6A:4} passou na recuperação do simulado',
    ])
      expect(asked(said)).toBeNull();
  });
  it('is of whoever the question before is of, when that is said', () => {
    const recovery = asked('quantos alunos ficaram de recuperação')!;
    const best = asked('desses alunos aí quem foi aprovado', recovery)!;
    expect(brief('desses alunos aí quem foi aprovado', recovery)).toEqual(ended(took, passed));
    // Who failed is not one of those who passed: it is of the ones before.
    expect(brief('e desses, quem reprovou?', best)).toEqual(ended(took, failed));
    // "E", after who took it, is of them too; and not after somebody else.
    expect(brief('e quem não passou?', recovery)).toEqual(ended(took, failed));
    expect(brief('quem não passou?', recovery)).toEqual(ended(failed));
    expect(brief('e quem não passou?', asked('quem passou direto')!)).toEqual(ended(failed));
    expect(brief('e quem mais faltou?', recovery)?.slice(3)).toEqual(['absences', '', 'most']);
    const below = asked('quem ficou abaixo no 1º tri', null, '8A')!;
    expect(brief('deles, quem passou?', below)).toEqual([
      ...['students', '8A', '1', 'final', '', 'most'],
      ...['below=1', passed],
    ]);
    expect(brief('desses quem mais faltou', below)?.slice(3)).toEqual([
      ...['absences', '', 'most'],
      'below=1',
    ]);
    // Of two trimesters at once, or of nobody that was said, Claude reads it.
    expect(asked('desses, quem ficou abaixo no ano', below)).toBeNull();
    expect(asked('desses, quem passou', asked('quem tirou a maior nota')!)).toBeNull();
    expect(asked('desses, quem passou')).toBeNull();
    // The year ends in no trimester.
    expect(asked('e no 1º trimestre', recovery)).toBeNull();
    expect(brief('e no', recovery, '9A')).toEqual([
      ...['students', '9A', '', 'final', '', 'most'],
      took,
    ]);
  });
});

describe('what goes on from the question before', () => {
  const best = asked('quais alunos tiveram a maior nota?')!;
  it('changes only what is said', () => {
    expect(brief('eu falo assim, em relação a nota do ano', best)?.slice(1, 4)).toEqual([
      '',
      'year',
      'sum',
    ]);
    expect(brief('e no', best, '9A')?.slice(1, 3)).toEqual(['9A', '']);
    expect(brief('e a menor', best)?.at(5)).toBe('least');
    expect(brief('e na prova', best)?.slice(3, 5)).toEqual(['mark', 'Prova']);
    const undone = asked('quem não fez a prova')!;
    expect(brief('e o simulado', undone)?.slice(3)).toEqual([
      'undone',
      'Simulado',
      'most',
      'undone>0',
    ]);
  });
  it('is another question when it has a measure of its own', () => {
    const absent = asked('quem mais faltou?')!;
    expect(brief('qual a maior nota?', absent)?.slice(1)).toEqual(['', '', 'sum', '', 'most']);
    const undone = asked('quem não fez a prova?')!;
    const best = ['students', '', '', 'mark', 'Prova', 'most'];
    expect(brief('maior nota da prova', undone)).toEqual(best);
    expect(brief('melhores notas da prova', asked('quem está abaixo da média?')!)).toEqual(best);
    expect(brief('qual a maior nota na prova?', asked('como tá o {6A:4}?')!)).toEqual(best);
    expect(brief('e o melhor?', asked('quem está abaixo da média?')!)).toEqual([
      'students',
      '',
      '',
      'sum',
      '',
      'most',
    ]);
  });
  it('is not when it is a class or a page to open', () => {
    const best = asked('quem tirou a maior nota?')!;
    for (const said of ['', ' 1 tri', 'quero ver as notas do', 'quais as notas do'])
      expect(asked(said, best, '8A')).toBeNull();
    expect(asked('quais as notas do', asked('aulas de segunda')!, '8A')).toBeNull();
    // But it goes on when that is what is said.
    expect(brief('eu falo das notas do', best, '8A')?.slice(1, 3)).toEqual(['8A', '']);
  });
  it('is of somebody else, or of another day', () => {
    const one = asked('como tá o {6A:4} no 2º trimestre?')!;
    expect(brief('e a {6A:7}?', one)).toEqual(['student', '{6A:7}', '2', '']);
    expect(brief('e na terça', asked('aulas de segunda')!)).toEqual(['lessons', 2, '']);
  });
  it('is of whoever is of the class, when a name was of students of several', () => {
    const doubt = asked('como tá o {6A:4}|{8A:2}|{8A:9}?')!;
    expect(brief('do', doubt, '8A')).toEqual(['student', '{8A:2}|{8A:9}', '', '']);
    const marks = [{ who: '6A:4|8A:2', value: 7 }];
    const grade: Omit<ActionV1<'grade'>, 'marks'> = {
      do: 'grade',
      class: '',
      part: '',
      when: '',
      rest: null,
      all: false,
      except: [],
      doubt: '',
    };
    expect(asked('é do', { ...grade, marks }, '8A')).toEqual({
      ...grade,
      marks: [{ who: '8A:2', value: 7 }],
    });
    // Of nobody there, or with nothing to be told apart, it is only a class.
    expect(asked('do', doubt, '9A')).toBeNull();
    expect(asked('', asked('como tá o {8A:4}?')!, '8A')).toBeNull();
  });
  it('is nothing without one before', () => {
    expect(asked('do ano')).toBeNull();
    expect(asked('e na terça')).toBeNull();
  });
});

describe('a teacher who thinks out loud', () => {
  it.each([
    ['éeee quem tirou a maior nota', 'quem tirou a maior nota'],
    ['hum, deixa eu ver... quem tá tá abaixo', ', ... quem tá abaixo'],
    ['quem quem é que tá abaixo né', 'quem é que tá abaixo'],
    ['Quem tirou a maior nota? Quem tirou a maior nota?', 'Quem tirou a maior nota?'],
    [
      'peraí tipo assim na na prova o o Davi tirou é sete e meio',
      'na prova o Davi tirou é 7 e meio',
    ],
    // What may be somebody's number and then the grade stays, and so do the lines of a list.
    ['o 8 8, o dois dois', 'o 8 8, o 2 2'],
    ['o 1 tirou 8\no 2 tirou 7', 'o 1 tirou 8\no 2 tirou 7'],
    // Words that only look like it.
    ['é a Ana, há uma e o Beto não fez', 'é a Ana, há uma e o Beto não fez'],
    ['éeee... hum', '...'],
  ])('%s', (said, clean) => expect(fluent(said).replace(/ +/gu, ' ')).toBe(clean));
  it.each<[said: string, ...unknown[]]>([
    [
      'éeee quem quem tirou a maior nota no ano, a maior nota do ano',
      '',
      'year',
      'sum',
      '',
      'most',
    ],
    ['quem foi o melhor, quem tirou a maior nota', '', '', 'sum', '', 'most'],
    ['quem tá abaixo, quem não passou', '', '', 'missing', '', 'most', 'below=1'],
  ])('%s', (said, ...question) => expect(brief(fluent(said))).toEqual(['students', ...question]));
  it.each([
    // Something else was said in the middle, or it was put right.
    'quem tirou a maior nota não a menor',
    'quem tirou a maior nota no 1º trimestre no 2º trimestre',
    'quem fecha a porta menino tirou a maior nota',
  ])('leaves the rest for Claude: %s', (said) => expect(brief(fluent(said))).toBeNull());
});

describe('what is left for Claude', () => {
  it.each([
    // It asks for something else, or for less.
    'quem faltou hoje',
    'a novata tirou 7 na prova',
    'quem mais faltou do nome lá',
    'quem tirou mais de 8',
    'quem tirou mais de 8 na prova e faltou',
    'quem tirou mais de 60% na prova',
    'quem melhorou na prova',
    'quem melhorou no ano',
    'quem melhorou do 1º pro 3º trimestre',
    'quem faltou mais do 1º pro 2º trimestre',
    'quem é o melhor aluno, menos os do conselho',
    'qual a melhor forma de estudar',
    'quem está na média na prova',
    'maior nota do mês',
    'compara a turma com a de maior nota',
    'quem não está abaixo da média?',
    'quem está acima da média da turma?',
    'em que turma está o melhor aluno?',
    'qual a melhor aluna?',
    'falta mais alguém?',
    'o que mais falta?',
    'qual a minha segunda aula?',
    'quem está abaixo e por quê?',
    'pode tirar a nota da prova do {6A:4}',
    // It is a grade, and not a question.
    '{6A:4} tirou 8',
    '{6A:4} faltou',
    '{6A:4} não fez',
    'apaga a nota do {6A:4}',
  ])('%s', (said) => expect(asked(said)).toBeNull());
});
