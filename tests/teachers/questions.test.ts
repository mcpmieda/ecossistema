import { invented } from './invented-school';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { ActionV1, AssistantActionV1 } from '../../shared/teachers/assistant-v1';
import { questionIn } from '../../src/teachers/home/questions';
import { fluent } from '../../src/teachers/home/speech';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';

const shown = classTerm(SCHOOL.terms[0]!, SCHOOL.classes[0]!.parts);
type At = Parameters<typeof questionIn>[1];
const asked = (said: string, last: AssistantActionV1 | null = null, named = '', more = {}) =>
  questionIn(said, { named, shown, last, inSight: true, ...more } satisfies At);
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
    ['quem passou direto?', ['students', '', 'year', 'final', '', 'most', 'passed=1']],
    ['quem foi aprovado em 2027', ['students', '', 'year', 'final', '', 'most', 'passed=1']],
    ['quem não foi aprovado no 1º tri', ['students', '', '1', 'final', '', 'least', 'failed=1']],
    ['quem vai ficar de recuperação?', ['students', '', '', 'final', '', 'most', 'recovery=1']],
    ['qual turma tem mais gente de recuperação', ['classes', 'todas', '', 'recovery', '', 'most']],
    ['quem num fez o simulado', ['students', '', '', 'undone', 'Simulado', 'most', 'undone>0']],
    ['quem tá sem nota no caderno', ['students', '', '', 'blank', 'Caderno', 'most', 'blank>0']],
    ['de quem falta o caderno?', ['students', '', '', 'blank', 'Caderno', 'most', 'blank>0']],
    ['quem tá indo mal?', ['students', '', '', 'missing', '', 'most', 'below=1']],
    ['quem faltou muito esse mês', ['students', '', '', 'absences', '', 'most']],
    ['quem tá pior?', ['students', '', '', 'sum', '', 'least']],
    ['quantas faltas teve esse mês?', ['classes', '', '', 'absences', '', 'most']],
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
    expect(brief('você poderia me dar um resumo do  ?', null, '8A')?.slice(0, 4)).toEqual([
      'classes',
      '8A',
      '',
      'share',
    ]);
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

describe('the many ways of the same question', () => {
  // The first is how it is read, and the others are how teachers say it.
  it.each<[same: string, ...ways: string[]]>([
    [
      'quem está abaixo da média?',
      'quem não atingiu a média',
      'os que tão precisando de reforço',
      'quem tá perdendo na minha matéria',
      'tem muito aluno fraco?',
      'quem tem menos de 60 por cento',
      'mostra todos os que tão com nota baixa, por favor',
      'quem não tá conseguindo acompanhar',
      'alunos c nota vermelha',
    ],
    [
      'quem mais faltou?',
      'quem anda sumido',
      'os faltosos da turma',
      'quem quase não vem pra escola',
      'ranking de faltas',
      'quem mais matou aula',
      'qm ta faltando mt',
      'quem não tá vindo pra aula',
      'quem tem o maior número de faltas',
    ],
    [
      'quem tirou a maior nota?',
      'os destaques da turma',
      'quem tá arrasando',
      'quem pontuou mais',
      'quem ficou em primeiro lugar',
      'o ranking da turma',
      'quem são os mais fortes',
    ],
    [
      'quem tirou a menor nota?',
      'quem tirou menos ponto',
      'quem se saiu pior',
      'quem ficou em último lugar',
      'as notas mais fracas',
    ],
    [
      'quem não fez a prova?',
      'quem faltou na prova',
      'quem perdeu a prova',
      'quem deixou de fazer a prova',
      'quem precisa de segunda chamada da prova',
      'todos fizeram a prova?',
      'qm n fez a prova',
      'quem não compareceu na prova de ontem',
      'faltou quem na prova?',
    ],
    [
      'quem está quase na média?',
      'quem falta pouco pra passar',
      'quem tá por um triz',
      'quem não passou por pouco',
      'quem tá perto de atingir a média',
      'quem precisa de poucos pontos',
      'falta pouco pra quem',
    ],
    [
      'quem subiu de nota?',
      'quem teve melhora',
      'quem tá melhor do que antes',
      'quem cresceu em relação ao trimestre passado',
    ],
    [
      'quem caiu de nota?',
      'quem tá caindo de rendimento',
      'quem teve queda nas notas',
      'quem tava bem e agora tá mal',
    ],
    [
      'quem está sem nota no caderno?',
      'quem ainda não tem nota no caderno',
      'quem tá em branco no caderno',
      'alguém sem pontuação no caderno?',
    ],
    [
      'como está a turma?',
      'como a turma tá indo?',
      'a turma vai bem?',
      'me dá um resumo da turma',
      'panorama geral da turma',
      'como tão os alunos?',
      'como é que tá essa sala',
      'bom dia, tudo bem? como tá a turma hoje?',
      'me fala da turma',
      'fala como tá o desempenho da turma',
    ],
    [
      'qual turma está pior?',
      'qual turma precisa de mais atenção',
      'qual das minhas turmas tem a média mais baixa',
      'compara minhas turmas',
      'qual a turma mais fraca',
    ],
    [
      'qual turma está melhor?',
      'qual das turmas tem a maior média',
      'ranking das minhas turmas',
      'qual sala se saiu melhor',
    ],
    [
      'qual turma mais faltou?',
      'em qual sala o povo falta mais',
      'turma mais faltosa',
      'turma com o maior número de faltas',
    ],
    [
      'o que falta lançar?',
      'minhas pendências de nota',
      'esqueci de lançar alguma nota?',
      'tem alguma nota que eu não lancei ainda',
      'poderia conferir se eu já lancei todas as notas?',
    ],
  ])('%s', (same, ...ways) => {
    const read = brief(same);
    expect(read).not.toBeNull();
    for (const said of ways) expect([said, brief(fluent(said))]).toEqual([said, read]);
  });
  it.each([
    // Of one assessment, below is below what it is worth.
    ['quem foi mal na prova', ['mark', 'Prova', 'least', 'below=1']],
    ['quem perdeu na prova', ['mark', 'Prova', 'least', 'below=1']],
    ['quem está na média na prova', ['mark', 'Prova', 'most', 'below=0']],
    ['quem tirou mais de 60% no simulado', ['mark', 'Simulado', 'most', 'below=0']],
    // More than any of them is worth: it is of the trimester.
    ['quem ficou com menos de 18 pontos', ['mark', '', 'least', 'mark<18']],
    ['quem precisa de até 3 pontos', ['missing', '', 'least', 'missing>0', 'missing<=3']],
    ['falta meio ponto pra quem', ['missing', '', 'least', 'missing>0', 'missing<=0.5']],
    ['quem tá a um ponto da média', ['missing', '', 'least', 'missing>0', 'missing<=1']],
    ['quem nunca faltou', ['absences', '', 'least', 'absences=0']],
    ['quem faltou mais de 3 vezes', ['absences', '', 'most', 'absences>3']],
    ['tem falta na turma?', ['absences', '', 'most']],
  ])('%s', (said, wanted) =>
    expect(brief(said)).toEqual(['students', '', '', ...(wanted as string[])]),
  );
  it('is of as many as were asked for, and of the trimester before', () => {
    expect(asked('3 piores')).toMatchObject({ of: 'sum', first: 'least', top: 3 });
    expect(asked('top 5')).toMatchObject({ of: 'sum', first: 'most', top: 5 });
    const second = { shown: classTerm(SCHOOL.terms[1]!, SCHOOL.classes[0]!.parts) };
    const before = 'quem tá abaixo no trimestre passado';
    expect(asked(before, null, '', second)).toMatchObject({ when: '1' });
    // There is none before the first.
    expect(asked(before)).toBeNull();
  });
  it('is of a class, of its students or of all of them', () => {
    // How much it changed, and not who did.
    expect(brief('a turma melhorou?')).toEqual(['classes', '', '', 'change', '', 'most']);
    expect(brief('quem melhorou na turma?')?.[0]).toBe('students');
    expect(brief('quem mais faltou nas turmas?')?.slice(0, 2)).toEqual(['students', 'todas']);
    expect(brief('qual turma foi bem na prova?')).toEqual([
      'classes',
      'todas',
      '',
      'mark',
      'Prova',
      'most',
    ]);
    // How many have any, and not who has the most.
    expect(brief('quantos têm falta?')?.at(-1)).toBe('absences>0');
  });
  it('is of two classes side by side', () => {
    const both = ['classes', '6A,8A', '', 'share', ''];
    for (const said of [
      'o   tá melhor que o 8A?',
      'compara o   com o 8A',
      '  ou 8A, qual tá melhor?',
    ])
      expect([said, brief(said, null, '6A')]).toEqual([said, [...both, 'most']]);
    expect(brief('o   tá pior que o oitavo A?', null, '6A')).toEqual([...both, 'least']);
    expect(brief('o   foi melhor que o 8A na prova?', null, '6A')?.slice(1, 5)).toEqual([
      '6A,8A',
      '',
      'mark',
      'Prova',
    ]);
    expect(asked('o   e o 8A', null, '6A')).toBeNull();
  });
  it('is of everybody who was told, on the page', () => {
    const last = asked('quem tá abaixo da média?')!;
    for (const said of ['quem são os outros?', 'e os outros 3?', 'mostra todos'])
      expect([said, asked(said, last)]).toEqual([said, { ...last, open: true }]);
  });
  it('is of the class when it is how many absences it has, but not after a student', () => {
    expect(brief('quantas faltas tem a turma')).toEqual([
      'classes',
      '',
      '',
      'absences',
      '',
      'most',
    ]);
    // Of them, when the class is not said.
    const student = asked('como tá o {6A:4}?');
    for (const said of ['quantas faltas?', 'e as faltas?', 'quantas faltas tem?'])
      expect([said, asked(said, student)]).toEqual([said, { ...student, of: 'absences' }]);
    expect(asked('quantas faltas tem a turma?', student)).toMatchObject({
      do: 'classes',
      of: 'absences',
    });
    expect(asked('quem tem mais faltas?', student)).toMatchObject({ do: 'students' });
    expect(brief('qual turma tem menos faltas')?.slice(3)).toEqual(['absences', '', 'least']);
  });
  it('is how somebody is, whatever is asked of them', () => {
    for (const said of [
      'o {6A:4} tá bem na minha matéria?',
      '{6A:4} melhorou?',
      'o {6A:4} tá faltando muito',
      'quantas vezes o {6A:4} faltou',
      'como o {6A:4} tá indo',
      'o {6A:4} sumiu? vê as faltas dele',
      'quanto o {6A:4} precisa tirar pra passar',
      'o {6A:4} já passou?',
      'o {6A:4} conseguiu passar?',
    ])
      expect([said, brief(said)]).toEqual([said, ['student', '{6A:4}', '', '']]);
    expect(brief('o {6A:4} entregou o caderno')).toEqual(['student', '{6A:4}', '', 'Caderno']);
    // That is the grade of somebody.
    expect(asked('o {6A:4} não entregou o caderno')).toBeNull();
  });
  it('is only of the absences of somebody, when nothing else is asked of them', () => {
    const of = (said: string, last: AssistantActionV1 | null = null) => {
      const action = asked(said, last);
      return action?.do === 'student' ? [action.of, action.when, action.part] : action;
    };
    for (const said of [
      'quantas faltas o {6A:4} tem?',
      'faltas do {6A:4}',
      'o {6A:4} tá faltando muito',
      'quantas vezes o {6A:4} faltou',
      'como tá o {6A:4} de falta?',
      'frequência do {6A:4}',
      'o {6A:4} sumiu?',
    ])
      expect([said, of(said)]).toEqual([said, ['absences', '', '']]);
    for (const said of [
      'como tá o {6A:4}, e as faltas dele?',
      'notas e faltas do {6A:4}',
      'o {6A:4} tá bem? ele faltou muito?',
      'quanto falta pro {6A:4}',
    ])
      expect([said, of(said)]).toEqual([said, ['', '', '']]);
    expect(of('quantas faltas o {6A:4} teve no 1º trimestre')).toEqual(['absences', '1', '']);
    // It goes on being so, until an assessment is asked for.
    const absent = asked('quantas faltas o {6A:4} tem?');
    expect(asked('e a {6A:5}?', absent)).toMatchObject({ who: ['{6A:5}'], of: 'absences' });
    expect(of('e na prova?', absent)).toEqual(['', '', 'Prova']);
    expect(of('e a nota?', absent)).toEqual(['', '', '']);
    expect(of('e a nota no 2º trimestre?', absent)).toEqual(['', '2', '']);
    expect(of('e o {6A:4}?', asked('quem mais faltou?'))).toEqual(['absences', '', '']);
    expect(of('e o {6A:4}?', asked('quem tirou a maior nota?'))).toEqual(['', '', '']);
    expect(of('como tá o {6A:4}?', asked('quem mais faltou?'))).toEqual(['', '', '']);
    expect(of('e as faltas dele?', asked('como tá o {6A:4}?'))).toEqual(['absences', '', '']);
  });
  it('is of the lessons', () => {
    for (const [said, day] of [
      ['meu dia amanhã', 4],
      ['minha sexta feira', 5],
      ['amanhã começo em que turma', 4],
    ] as const)
      expect([said, brief(said)]).toEqual([said, ['lessons', day, '']]);
    // Of a day there is the first and the last, and how many: of today or of the one just told.
    const tomorrow = asked('quais aulas eu tenho amanhã?');
    for (const [said, day, last] of [
      ['qual é a minha última aula?', 3, null],
      ['que horas a gente sai?', 3, null],
      ['quais as aulas da tarde?', 3, null],
      ['aula 6a feira', 5, null],
      ['e a última aula?', 4, tomorrow],
      ['quantas aulas são?', 4, tomorrow],
    ] as const)
      expect([said, brief(fluent(said), last)]).toEqual([said, ['lessons', day, '']]);
    // Of a class it is the next one there, and not only today's.
    expect(brief('que horas eu entro no', null, '8A')).toEqual(['lessons', 0, '8A']);
    expect(brief('tenho o   hoje', null, '8A')).toEqual(['lessons', 3, '8A']);
  });
});

describe('more of a list, and what there is to ask for', () => {
  const first = asked('quem mais faltou?');
  it.each([
    ['mostre mais', 15],
    ['mostre mais alunos além desses', 15],
    ['mais', 15],
    ['tem mais alguém?', 15],
    ['mais 3', 8],
    ['e os outros?', 45],
    ['mostra a lista toda', 45],
  ])('goes on down the list: %s', (said, top) =>
    expect(asked(said, first)).toEqual({ ...first, top }),
  );
  it('is everybody again when they all fit, and is nothing without a list', () => {
    const below = asked('quem tá abaixo?');
    expect(asked('mostre mais', below)).toEqual({ ...below, open: true });
    for (const last of [null, asked('como está {6A:4}?'), asked('qual turma tá pior?')])
      expect(asked('mostre mais', last)).toBeNull();
    for (const said of ['mais alto', 'mais 2 pontos pro Davi', 'fala mais baixo'])
      expect([said, asked(said, first)]).toEqual([said, null]);
  });
  it.each([
    'o que você sabe fazer?',
    'o que mais você faz?',
    'no que você consegue fazer por mim?',
    'o que que você pode mostrar aqui da página dinâmica?',
    'ok me mostra alguma coisa então',
    'bom dia, robô, me ajuda com uma coisa',
    'o que eu posso te pedir?',
  ])('says what it does, with what the page answers by itself: %s', (said) => {
    const action = asked(fluent(said));
    expect(action).toMatchObject({ do: 'ask' });
    for (const choice of (action as ActionV1<'ask'>).choices) expect(asked(choice)).not.toBeNull();
  });
  it.each([
    'o que você acha dessa turma?',
    'o que você faz com a nota?',
    'você pode falar mais alto?',
  ])('is something else: %s', (said) => expect(asked(said)).toBeNull());
  it('says that the council is not of this portal', () => {
    for (const said of ['quem o conselho aprovou?', 'quantos foram aprovados no conselho?'])
      expect(asked(said)).toMatchObject({ do: 'say' });
  });
  it('is of who needs help, with how much said in other ways', () => {
    for (const said of [
      'quais alunos estão com a maior dificuldade hoje?',
      'quem tá com mais dificuldade?',
    ])
      expect(brief(said)).toEqual(brief('quem tá no vermelho?'));
  });
});

describe('what teachers asked and nobody here knew', () => {
  afterAll(() => openSchool(invented()));
  const chosen = (action: AssistantActionV1 | null) =>
    action?.do === 'ask' ? [action.line, ...action.choices] : action;
  it('is of who has the best chance, and the worst, in the year', () => {
    const ahead = ['students', '', 'year', 'sum', '', 'most'];
    for (const said of [
      'quem tem mais chance de passar?',
      'quem tem boas chances de ser aprovado?',
      'quem tem menos chance de reprovar?',
    ])
      expect([said, brief(said)]).toEqual([said, ahead]);
    for (const said of ['quem tem menos chance de passar?', 'quem tem mais chance de reprovar?'])
      expect([said, brief(said)]).toEqual([said, ahead.with(-1, 'least')]);
    expect(asked('quem tem mais chance de faltar?')).toBeNull();
  });
  it('talks back to whoever talks to it, and leaves the classes out of it', () => {
    const line = (said: string, more = {}) => {
      const action = asked(fluent(said), null, '', more);
      return action?.do === 'say' ? action.line : action;
    };
    for (const [starts, ...ways] of [
      [
        'Tudo certo por aqui',
        'como você está?',
        'tudo bem?',
        'e aí, robô, tudo certo?',
        'bom dia, tudo bem com você?',
        'como vai você?',
        'oi robô, beleza?',
        'tô bem, e você?',
      ],
      ['Estou aqui', 'você tá aí?', 'robô, tá me ouvindo?', 'tem alguém aí?', 'você me escuta?'],
      [
        'Ainda não me deram um nome',
        'qual é o seu nome?',
        'como você se chama?',
        'como é teu nome?',
      ],
      [
        'Fui feito aqui na escola',
        'quem te fez?',
        'quem foi que te criou?',
        'quem fez você?',
        'quem que te programou?',
      ],
      [
        'Sou o robô',
        'quem é você?',
        'você é um robô?',
        'você é uma pessoa de verdade?',
        'você é o ChatGPT?',
      ],
    ] as const)
      for (const said of ways)
        expect([said, line(said)]).toEqual([said, expect.stringContaining(starts)]);
    // After an answer it only takes it.
    for (const said of ['tudo bem', 'tá certo', 'entendi'])
      expect([said, line(said, { isGoingOn: true })]).toEqual([said, 'Certo! É só chamar.']);
    expect(line('tudo bem?', { isGoingOn: true })).toMatch(/^Tudo certo/u);
    for (const said of [
      'tudo bem com a turma?',
      'tá tudo certo com as notas?',
      'qual é o nome dele?',
      'quem fez a prova?',
      'quem tá aí na sala?',
    ])
      expect([said, line(said)]).not.toEqual([said, expect.any(String)]);
  });
  it('is of how somebody went, after them', () => {
    const last = asked('como está {6A:4}?');
    for (const said of ['como foi o desempenho dela nesse trimestre?', 'e o rendimento dele?'])
      expect([said, brief(said, last)?.slice(0, 2)]).toEqual([said, ['student', '{6A:4}']]);
  });
  it('asks of which class, when none is in sight', () => {
    const away = { inSight: false };
    expect(chosen(asked('quantas faltas tem nessa turma?', null, '', away))).toEqual([
      'De qual turma?',
      'Quantas faltas tem no 6A?',
      'Quantas faltas tem no 8A?',
      'Quantas faltas tem no 9A?',
    ]);
    expect(asked('o que você acha dessa turma?', null, '', away)).toBeNull();
  });
  it('says what the teacher teaches, when it is asked to open something else', () => {
    for (const said of ['abre arte', 'abre redação para mim', 'abrir a disciplina de arte'])
      expect(chosen(asked(said))).toEqual([
        expect.stringMatching(/^Você não dá aula de (?:Arte|Redação), só de Português\./u),
        'Abre o 6A',
        'Abre o 8A',
        'Abre o 9A',
      ]);
    for (const said of ['abre português', 'conta uma história', 'arte foi bem no 6A?'])
      expect([said, asked(said)]).toEqual([said, null]);
  });
  it('shows what was just told and, with nothing before, asks what to show', () => {
    const last = asked('quem tá abaixo?');
    const counted = asked('quantos alunos eu tenho?');
    for (const said of [
      'deixa eu ver na tela',
      'mostre na tela',
      'põe na tela',
      'bota na tela',
      'quero ver isso',
      'desenha isso',
    ])
      for (const before of [last, counted])
        expect([said, asked(said, before)]).toEqual([said, { ...before, open: true }]);
    expect(asked('deixa eu ver na tela')).toMatchObject({
      do: 'ask',
      line: 'O que você quer ver?',
    });
  });
  it('counts on the last trimester only while it has no grades', () => {
    const even = 'quais vão para recuperação mesmo se tirar 40 no terceiro?';
    const openAt = (now: number) =>
      openSchool(
        invented({
          terms: invented().terms.map((term, at) => ({
            ...term,
            state: at < now ? 'open' : 'ahead',
          })),
        }),
      );
    openAt(2);
    const far = ['students', '', 'year', 'missing', '', 'most', 'missing>40'];
    for (const said of [even, 'quem reprova mesmo tirando 40 no 3º trimestre?'])
      expect([said, brief(said)]).toEqual([said, far]);
    expect(asked('quem passa mesmo se tirar 40 no terceiro?')).toBeNull();
    for (const now of [1, 3]) {
      openAt(now);
      expect(asked(even)).toBeNull();
    }
  });
});

describe('the room', () => {
  const said = (text: string, last: AssistantActionV1 | null = null, named = '', more = {}) => {
    const action = asked(fluent(text), last, named, more);
    const there = action && 'floor' in action && action.floor ? `, ${action.floor}` : '';
    if (action?.do === 'rooms')
      return `salas ${action.classes.join() || 'da turma da tela'}${there}`;
    if (action?.do !== 'lessons') return action?.do ?? null;
    return `aulas ${action.day} ${action.class}${action.rooms ? ' com as salas' : ''}${there}`;
  };
  it.each([
    // As he said them: the rooms below are the "porão".
    ['eu tenho alguma aula na sala do porão?', 'aulas 0  com as salas, baixo'],
    ['na sala de baixo?', 'salas todas, baixo'],
    ['dou aula no porão?', 'aulas 0  com as salas, baixo'],
    ['quem eu tenho lá embaixo?', 'salas todas, baixo'],
    ['quais turmas ficam no porão?', 'salas todas, baixo'],
    ['tem alguma turma minha no porão?', 'salas todas, baixo'],
    ['tem turma minha embaixo?', 'salas todas, baixo'],
    ['qual turma minha fica na sala de baixo?', 'salas todas, baixo'],
    ['hoje eu desço pro porão?', 'aulas 3  com as salas, baixo'],
    ['quando eu desço pro porão?', 'aulas 0  com as salas, baixo'],
    ['qual minha primeira aula em cima?', 'aulas 0  com as salas, cima'],
    ['mostra as salas de baixo', 'salas todas, baixo'],
    ['abre o porão', 'salas todas, baixo'],
    ['minhas turmas de cima', 'salas todas, cima'],
  ])('of a floor of the school: %s', (text, meant) => expect(said(text)).toBe(meant));
  it('is of a class there, and goes on from one floor to the other', () => {
    expect(said('o   é no porão?', null, '8A')).toBe('salas 8A, baixo');
    expect(said('e em cima?', asked('quais turmas ficam no porão?'))).toBe('salas todas, cima');
    expect(said('e amanhã?', asked('dou aula no porão?'))).toBe('aulas 4  com as salas, baixo');
  });
  it.each([
    'o que tem embaixo?',
    'embaixo',
    'desce pra baixo',
    'volta pra cima',
    'quem tá embaixo?',
    'bota a nota embaixo',
    'tem goteira no porão',
    'limparam a sala de baixo?',
    'manda os meninos pro porão',
    'quem tirou a maior nota no porão?',
  ])('is not of a floor: %s', (text) => expect(said(text)).toBeNull());
  it.each([
    'qual é a sala do  ?',
    'em que sala fica o  ?',
    'o   fica em que sala?',
    'a sala do   é qual?',
    'a sala do   fica onde?',
    'me diz a sala do  ',
    'me passa a sala do  ',
    'não sei qual é a sala do  ',
    'esqueci a sala do  ',
    'número da sala do  ',
    'onde fica o  ?',
    'aonde fica o  ?',
    'onde é a sala do  ?',
    'em que sala eu dou aula no  ?',
    'em que sala o   tem aula agora?',
    'onde é a aula do  ?',
    // Whether it is that one or not, where it is tells.
    'o   é a sala 1',
    'o   fica na sala 3?',
  ])('of a class: %s', (text) => expect(said(text, null, '8A')).toBe('salas 8A'));
  it.each([
    ['qual é a sala dessa turma?', 'salas da turma da tela'],
    ['que sala é essa?', 'salas da turma da tela'],
    ['qual a sala de cada turma?', 'salas todas'],
    ['me fala as salas das minhas turmas', 'salas todas'],
    ['onde ficam as minhas turmas?', 'salas todas'],
    ['em que sala ficam as turmas?', 'salas todas'],
    ['em que salas eu dou aula?', 'salas todas'],
    ['onde eu dou aula essa semana?', 'salas todas'],
    ['quais são as salas?', 'salas todas'],
    ['em que sala ficam os oitavos anos?', 'salas 8A'],
    ['sala dos nonos', 'salas 9A'],
    ['em que sala eu dou aula na segunda?', 'aulas 1  com as salas'],
    ['em que sala eu to na segunda que vem?', 'aulas 1  com as salas'],
    ['onde eu dou aula hoje?', 'aulas 3  com as salas'],
    ['em que sala é minha aula de tarde?', 'aulas 3  com as salas'],
    ['sala da primeira aula de amanhã', 'aulas 4  com as salas'],
    ['meu horário de amanhã com as salas', 'aulas 4  com as salas'],
    ['que aulas eu tenho amanhã e em que sala?', 'aulas 4  com as salas'],
    ['amanhã eu to em que sala?', 'aulas 4  com as salas'],
    ['pra que sala eu vou na sexta?', 'aulas 5  com as salas'],
    ['em que sala eu dou aula agora?', 'aulas 0  com as salas'],
    ['pra que sala eu vou agora?', 'aulas 0  com as salas'],
    ['onde eu vou depois?', 'aulas 0  com as salas'],
    ['onde vai ser minha próxima aula?', 'aulas 0  com as salas'],
    ['qual é a minha próxima sala?', 'aulas 0  com as salas'],
  ])('of all of them, or of the lessons: %s', (text, meant) => expect(said(text)).toBe(meant));
  it('has whoever is there, by its number', () => {
    for (const text of ['qual turma fica na sala 6?', 'quem fica na sala 6', 'a sala 6 é de quem?'])
      expect([text, said(text)]).toEqual([text, 'salas 6A']);
    expect(asked('quais turmas ficam na sala 1?')).toEqual({
      do: 'say',
      line: 'Nenhuma turma sua fica na sala 1.',
    });
  });
  it('is told with when it is, when both are asked', () => {
    for (const text of ['em que sala eu dou aula no   e que dia?', 'quando é a aula do   e onde?'])
      expect([text, said(text, null, '8A')]).toEqual([text, 'aulas 0 8A com as salas']);
    expect(said('amanhã eu dou aula no   em que sala?', null, '8A')).toBe(
      'aulas 4 8A com as salas',
    );
    // And with anything else, nobody here answers half of it.
    for (const text of ['qual a sala do   e a média da turma?', 'qual a sala do   e as faltas?'])
      expect([text, said(text, null, '8A')]).toEqual([text, null]);
  });
  it('goes on from what was just talked about', () => {
    const room = asked('qual é a sala do  ?', null, '8A');
    const day = asked('em que sala eu dou aula na segunda?');
    expect(said('e o  ?', room, '9A')).toBe('salas 9A');
    expect(said('e a sala do  ?', room, '9A')).toBe('salas 9A');
    expect(said('e os nonos?', room)).toBe('salas 9A');
    expect(said('e na terça?', day)).toBe('aulas 2  com as salas');
    expect(said('e quais horários?', day)).toBe('aulas 1  com as salas');
    expect(said('e amanhã?', asked('em que sala eu to agora?'))).toBe('aulas 4  com as salas');
    expect(said('que dia eu dou aula lá?', room)).toBe('aulas 0 8A');
    for (const text of ['e as salas?', 'e em que sala?', 'onde fica?'])
      expect([text, said(text, asked('aulas de segunda'), '', { isGoingOn: true })]).toEqual([
        text,
        'aulas 1  com as salas',
      ]);
    // Of the class before, and not of the one in sight.
    const before = { isGoingOn: true };
    expect(said('em que sala fica?', asked('como tá o  ?', null, '8A'), '', before)).toBe(
      'salas 8A',
    );
    expect(asked('e quem tá abaixo?', room)).toMatchObject({ do: 'students', classes: ['8A'] });
    expect(said('quais são as minhas turmas?', room)).toBe('classes');
    expect(said('em quantas turmas?', asked('quem reprovou?'))).toBeNull();
    // After "quem falta mais?" and what Claude answered, it is of that.
    for (const last of [asked('qual turma mais faltou?'), { do: 'say', line: 'Às 14h.' } as const])
      expect(said('em que sala?', last, '', before)).toBeNull();
    // On a page of all of them "essa turma" is nobody's before one was talked about.
    expect(said('que sala é essa?', null, '', { inSight: false })).toBeNull();
  });
  it('is not asked for where "sala" is the class, a page or something else', () => {
    for (const [text, meant] of [
      ['qual é a melhor sala?', 'classes'],
      ['qual sala tem mais faltas?', 'classes'],
      ['quantas salas eu tenho?', 'classes'],
      ['em quantas salas eu dou aula?', 'classes'],
      ['dou aula em quantas salas?', 'classes'],
      ['quais são as minhas salas?', 'classes'],
    ] as const)
      expect([text, said(text)]).toEqual([text, meant]);
    for (const text of [
      'onde fica a sala de vídeo?',
      'onde fica o mapa de sala?',
      'onde fica?',
      'onde eu entro?',
      'qual a sala da prova?',
      'que sala bagunceira!',
      'que sala tá livre agora?',
      'em que sala o {6A:4} senta?',
      'que sala eu tenho na segunda aula?',
    ])
      expect([text, said(text)]).toEqual([text, null]);
    for (const text of ['abre a sala do  ', 'sala do  ', 'que sala eu vou depois do  ?'])
      expect([text, said(text, null, '8A')]).toEqual([text, null]);
  });
  it('is of the class, and asked of it too, where "sala" is one of another question', () => {
    const [mean, absent] = [asked('qual a média do  ?', null, '6A'), asked('quem mais faltou?')];
    expect(asked('e a sala do  ?', mean, '8A')).toMatchObject({ do: 'classes', classes: ['8A'] });
    expect(asked('e na sala do  ?', absent, '8A')).toMatchObject({
      of: 'absences',
      classes: ['8A'],
    });
  });
});

describe('what the page knows by heart', () => {
  const line = (text: string, named = '') => {
    const action = asked(fluent(text), null, named);
    return action?.do === 'say' ? action.line : (action?.do ?? null);
  };
  it.each([
    ['que data é hoje', /^Hoje é quarta-feira, .+ de 2027\.$/u],
    ['hoje é que dia', /^Hoje é quarta-feira/u],
    ['que dia da semana é amanhã?', /^Amanhã é quinta-feira/u],
    ['que dia foi ontem', /^Ontem foi terça-feira/u],
    ['você aprende o que eu ensino', /^Aprendo o que a Secretaria/u],
    ['se eu te ensinar uma coisa você aprende também', /^Aprendo/u],
  ])('the date, and itself: %s', (text, told) => expect(line(text)).toMatch(told));
  it.each(['que dia é a prova', 'que dia é a aula de amanhã', 'eles aprendem rápido'])(
    'and not what only sounds like it: %s',
    (text) => expect(String(line(text))).not.toMatch(/^(?:Hoje|Amanhã|Aprendo)/u),
  );
  it.each([
    'uma pergunta, quantas turmas eu tenho?',
    'deixa eu te perguntar uma coisa, quantas turmas eu tenho',
    'deixa eu ver as notas dos alunos quais turmas eu tenho',
  ])('whatever is said before it: %s', (text) => expect(line(text)).toBe('classes'));
  it.each([
    ['quantas turmas eu tenho?', 'todas'],
    ['qtas turma eu tenho', 'todas'],
    ['quais são as minhas turmas', 'todas'],
    ['que disciplina eu dou?', 'todas'],
    ['dou aula pra quantos alunos', 'todas'],
    ['quantos alunos eu tenho ao todo', 'todas'],
    ['quantos alunos tem em cada turma', 'todas'],
    ['qual turma tem mais alunos?', 'todas'],
    ['quantos alunos tem na turma?', ''],
    ['quantos alunos tem no sexto ano', '6A'],
    ['tenho quantas turmas de 8 ano', '8A'],
    ['essa sala tem quantos?', ''],
    ['qts turmas eu pego esse ano', 'todas'],
    ['quais turmas são minhas?', 'todas'],
    ['quantos tem no sexto ano', '6A'],
  ])('how many there are: %s', (said, classes) =>
    expect(brief(fluent(said))).toEqual(['classes', classes, '', 'size', '', 'most']),
  );
  it.each([
    ['o que falta eu lançar?', ''],
    ['já lancei tudo?', ''],
    ['tem alguma nota em branco?', ''],
    ['quais notas ainda faltam', ''],
    ['o que falta pra fechar o trimestre?', ''],
    ['qual turma falta nota?', 'todas'],
    ['onde falta lançar nota', 'todas'],
    ['falta lançar quantas notas?', ''],
    ['quais turmas ainda têm nota pra lançar', 'todas'],
    ['tô devendo nota em alguma turma?', 'todas'],
    ['o que tá faltando de nota?', ''],
  ])('what is still to be typed: %s', (said, classes) =>
    expect(brief(said)).toEqual(['classes', classes, '', 'blank', '', 'most']),
  );
  it.each([
    'quando fecha o trimestre?',
    'até quando posso lançar nota',
    'qual o prazo das notas?',
    'em que trimestre a gente está?',
    'quanto tempo falta pra acabar o trimestre',
    'quando começa a recuperação final?',
    'o 2º trimestre já começou?',
    'o 2º tri fecha quando?',
    'até que dia que eu tenho pra lançar as notas',
    'quantos dias faltam pra fechar?',
  ])('when a trimester closes: %s', (said) => expect(brief(said)).toEqual(['say']));
  it.each([
    ['que horas começa minha aula hoje?', 3],
    ['que horas eu saio na sexta', 5],
    ['quais turmas eu tenho amanhã?', 4],
    ['com qual turma eu estou agora?', 0],
    ['quantas aulas eu dou por semana', 0],
    ['sexta eu entro que horas', 5],
    ['hoje eu dou aula pra quem?', 3],
    ['tô com quem agora?', 0],
    ['qual turma agora', 0],
  ])('the hours: %s', (said, day) => expect(brief(said)).toEqual(['lessons', day, '']));
  it('is how much of everybody a count is, and not how much of something', () => {
    expect(brief('quantos por cento está abaixo da média?')).toEqual(
      brief('quantos estão abaixo?'),
    );
    expect(brief('qual a taxa de aprovação?')).toEqual(brief('quantos foram aprovados?'));
    expect(brief('quantos % não fez a prova')).toEqual(brief('quantos não fizeram a prova'));
    for (const said of ['quantos por cento a turma melhorou', 'quantos por cento vale a prova'])
      expect(asked(said)).toBeNull();
  });
  it('is seen on the page when that is asked for', () => {
    expect(asked('quero ver a nota da {6A:4}')).toMatchObject({ do: 'student', open: true });
    expect(asked('quanto a {6A:4} tirou?')).toMatchObject({ do: 'student', open: false });
    const below = asked('quem está abaixo da média?')!;
    expect(asked('mostra na tela', below)).toEqual({ ...below, open: true });
    expect(asked('mostra na tela quem está abaixo')).toMatchObject({ do: 'students', open: true });
    expect(asked('mostra na tela a nota da prova do {6A:4}')).toMatchObject({
      do: 'student',
      open: true,
    });
  });
  it('is of another trimester after one of them', () => {
    const now = asked('quando fecha o trimestre?')!;
    const last = asked('quando abre a recuperação final?');
    expect(asked('e a recuperação?', now)).toEqual(last);
    // Without it, that is a page to open.
    expect(asked('e a recuperação?')).toBeNull();
    expect(asked('e o terceiro?', now)).toEqual(asked('quando começa o 3º trimestre?'));
  });
  it('is of the class that is pointed at, in sight or just talked about', () => {
    const here = 'quantos alunos eu tenho nessa turma?';
    expect(brief(here)?.slice(1, 4)).toEqual(['', '', 'size']);
    const [away, at8A] = [{ inSight: false }, asked('como está o', null, '8A')!];
    expect(asked(here, null, '', away)).toMatchObject({ do: 'ask', line: 'De qual turma?' });
    expect(asked(here, at8A, '', away)).toMatchObject({ classes: ['8A'], of: 'size' });
    const there = { ...away, isGoingOn: true };
    expect(asked('quantos alunos tem?', at8A, '', there)).toMatchObject({ classes: ['8A'] });
    expect(asked('onde falta nota nessa turma?')).toMatchObject({ classes: [], of: 'blank' });
    // Only the subject was said of it: it is of every class.
    const subject = { isOfSubject: true };
    expect(asked('quantas turmas eu tenho?', null, '8A', subject)).toMatchObject({
      classes: ['todas'],
    });
  });
  it('goes on in the class of an answer that is still on the page of them all', () => {
    const at8A = asked('quem está abaixo da média no', null, '8A')!;
    const there = { inSight: false, isGoingOn: true };
    for (const said of [
      'quem mais faltou?',
      'quem passou?',
      'o que falta lançar?',
      'como tá a turma?',
    ])
      expect(asked(said, at8A, '', there)).toMatchObject({ classes: ['8A'] });
    // Of all of them again: once it is gone, with a class in sight or when that is said.
    expect(asked('quem mais faltou?', at8A, '', { inSight: false })).toMatchObject({ classes: [] });
    expect(asked('quem mais faltou?', at8A, '', { isGoingOn: true })).toMatchObject({
      classes: [],
    });
    const all = 'quem mais faltou nas minhas turmas?';
    expect(asked(all, at8A, '', there)).toMatchObject({ classes: ['todas'] });
    expect(asked('quantas turmas eu tenho?', at8A, '', there)).toMatchObject({
      classes: ['todas'],
    });
  });
  it('is not what it sounds like after something else', () => {
    const failed = asked('quem reprovou no', null, '6A')!;
    expect(asked('e em todas as minhas turmas?', failed)).toEqual({
      ...failed,
      classes: ['todas'],
    });
    for (const said of ['em quais turmas?', 'em que trimestre foi?'])
      expect(asked(said, failed)).toBeNull();
    const deadline = asked('quando fecha o trimestre?')!;
    expect(asked('abre o 3º trimestre', deadline)).toBeNull();
    const size = asked('quantos alunos tem no', null, '6A')!;
    expect(brief('e como ficou o', size, '8A')?.slice(1, 4)).toEqual(['8A', '', 'share']);
    expect(asked('e no 1º trimestre?', size)).toBeNull();
    const ana = asked('como está a {6A:4}?')!;
    for (const said of ['quanto falta no 1º trimestre?', 'já fechou a nota?', 'ainda falta nota?'])
      expect(asked(said, ana)).toBeNull();
  });
  it('is another question after another one', () => {
    const below = asked('quem está abaixo da média?')!;
    expect(asked('quantos alunos?', below)).toBeNull();
    const count = asked('quantos alunos tem no', null, '6A')!;
    expect(brief('e no', count, '8A')).toEqual(['classes', '8A', '', 'size', '', 'most']);
    // Which they are is to be seen, and how many students they have is only told.
    for (const [said, open] of [
      ['quais são as minhas turmas?', true],
      ['quantas turmas eu tenho?', true],
      ['quantos alunos eu tenho?', false],
      ['quantos alunos tem nas minhas turmas?', false],
      ['qual é a minha maior turma?', false],
    ] as const)
      expect([said, asked(said)]).toEqual([said, expect.objectContaining({ of: 'size', open })]);
    const ana = asked('como está a {6A:4}?')!;
    expect(asked('o que falta?', ana)).toBeNull();
    expect(brief('o que falta lançar?', ana)?.[3]).toBe('blank');
  });
  it.each([
    'quantos alunos faltaram hoje',
    'quantas alunas eu tenho',
    'quantas turmas estão abaixo da média?',
    'fecha o trimestre',
    'qual a nota do trimestre?',
    'quando é a prova?',
    'quando é a recuperação paralela?',
    'quando é a recuperação do trimestre?',
    'depois da aula eu vou lá',
    'lancei a nota errada',
    'quem falta?',
    // The same words, in another order.
    'quem falta na aula de hoje?',
    'tenho que colocar falta na turma',
    'até quando posso lançar falta?',
    'o que eu já lancei?',
    'quantas notas eu já lancei?',
    'qual turma não tem pendência?',
    'quando fecha o trimestre e o que falta lançar?',
    'me mostra os alunos da minha turma',
    'qual a nota pra fechar o trimestre?',
    'quando acabam as aulas?',
    'preciso colocar mais uma atividade',
    'falta muito pra você fechar a nota',
    'não é nota que falta',
    'fala pra turma que amanhã tem aula',
    'gente a aula acaba agora',
    // Two of them, or of something else that passes and ends.
    'quantas turmas eu tenho e que horas entro amanhã?',
    'quantos por cento do trimestre já passou?',
    'a turma tá melhor que no 1º trimestre?',
    'quantos por cento das notas eu já lancei?',
  ])('is not: %s', (said) => expect(asked(said)).toBeNull());
});

describe('how the year ended', () => {
  beforeAll(() => openSchool(invented({ recovery: { closesOn: null, state: 'closed' } })));
  afterAll(() => openSchool(invented()));
  const [took, none, passed, failed] = ['recovery=1', 'recovery=0', 'passed=1', 'failed=1'];
  const [waits, missed] = ['pending=1', 'missed=1'];
  const ended = (where: string[], when = '', named = '') => [
    ...['students', named, when, 'final', '', where.at(-1) === failed ? 'least' : 'most'],
    ...where,
  ];
  const all = (named = '') => ['classes', named, '', 'final', '', 'most'];
  const byClass = (of: string, first = 'most') => ['classes', 'todas', '', of, '', first];
  it.each([
    ['quantos alunos ficaram de recuperação em 2027', ended([took])],
    ['e os de recuperação?', ended([took])],
    ['como foi a recuperação?', ended([took])],
    ['quem passou na recuperação final?', ended([took, passed])],
    ['quem passou na final', ended([took, passed])],
    ['quem não conseguiu passar na recuperação', ended([took, failed])],
    ['quais alunos foram aprovados depois da prova de recuperação', ended([took, passed])],
    ['quem passou?', ended([passed])],
    ['quem já passou este ano', ended([passed])],
    ['todo mundo passou?', ended([passed])],
    ['quantos eu reprovei no ano', ended([failed])],
    ['quem num foi aprovado', ended([failed])],
    ['quem perdeu o ano', ended([failed])],
    ['quem são os 3 reprovados', ended([failed])],
    ['quem passou direto', ended([none, passed])],
    ['quem passou por média', ended([none, passed])],
    ['quem reprovou pelo regimento', ended([none, failed])],
    ['quem se salvou na recuperação', ended([took, passed])],
    ['quem não ficou de recuperação', ended([none])],
    ['quem não foi pra recuperação', ended([none])],
    ['quem não foi na recuperação', ended([missed])],
    ['quem num fez a recuperação', ended([missed])],
    ['quem ficou com N/C', ended([missed])],
    ['quem tá sem nota na recuperação', ended([waits])],
    ['quem ainda não fez a recuperação', ended([waits])],
    ['quem está aguardando nota', ended([waits])],
    // Each thing that is asked apart is one, and not who is all of them.
    ['quantos passaram e quantos ficaram de recuperação', all()],
    ['quantos passaram, quantos ficaram de recuperação e quantos reprovaram', all()],
    ['quem passou direto e quem não passou', all()],
    ['quantos passaram e reprovaram', all()],
    ['qual o resultado final?', all()],
    ['quem passou e quem não passou na recuperação', ended([took])],
    // By name, who did not: the answer says how many did.
    ['quem passou e quem reprovou?', ended([failed])],
    ['quantos passaram e quantos reprovaram?', all()],
    ['quantos ficaram de recuperação ao todo', ended([took])],
    ['qual turma aprovou mais?', byClass('passed')],
    ['quem ficou de recuperação e passou', ended([took, passed])],
    ['quem é que passou na recuperação', ended([took, passed])],
    ['qual turma teve mais alunos de recuperação?', byClass('recovery')],
    ['que turma mais reprovou', byClass('failed')],
    ['qual turma teve mais aprovados', byClass('passed')],
    ['quantos reprovaram em cada turma', byClass('failed')],
    // Of a trimester it is who is below in it, which the answer says.
    ['quem passou no 1º trimestre', ended([passed], '1')],
    ['quem ficou de recuperação no 1º tri', ended([took], '1')],
    ['a {6A:4} passou na recuperação?', ['student', '{6A:4}', '', '']],
    ['a {6A:4} fez a prova de recuperação?', ['student', '{6A:4}', '', '']],
  ])('%s', (said, wanted) => expect(brief(said)).toEqual(wanted));
  it('is how much of everybody or, in the final recovery, of whoever took it', () => {
    const inIt = asked('quem passou na recuperação?')!;
    expect(brief('quantos por cento passaram na recuperação')).toEqual(
      brief('quem passou na recuperação?'),
    );
    expect(asked('e quantos por cento?', inIt)).toEqual(inIt);
    expect(brief('qual a taxa de reprovação do', null, '6A')).toEqual(ended([failed], '', '6A'));
    // Of some of them, or of two things at once, Claude reads it.
    for (const said of [
      'dos aprovados, quantos por cento ficaram de recuperação?',
      'quantos por cento de quem ficou de recuperação passou?',
      'qual a taxa de aprovação com a recuperação?',
      'qual a taxa de aprovação e de recuperação?',
      'quantos por cento das turmas foram aprovadas?',
    ])
      expect(asked(said)).toBeNull();
    // And after a list it may be of whoever is in it, unless a class is said.
    expect(asked('quantos por cento passou?', inIt)).toBeNull();
    expect(brief('taxa de aprovação do', inIt, '6A')).toEqual(ended([passed], '', '6A'));
    const ana = asked('como está a {6A:4}?')!;
    expect(asked('já tá de recuperação?', ana)).toBeNull();
  });
  it('is not of an assessment, of what is to be opened or of who only passes by', () => {
    for (const said of [
      'quem passou na prova',
      'mostra a recuperação do 8A',
      'vai pra recuperação final',
      'qual a maior nota da recuperação',
      'como foi a recuperação do 1º trimestre',
      'a {6A:4} passou na recuperação do simulado',
      'a {6A:4} passou mal',
      'pode passar',
      'quem ainda pode passar',
      'quem não passou direto',
      'quem já fez a recuperação',
    ])
      expect(asked(said)).toBeNull();
    expect(asked('quem são os 3 reprovados')).toMatchObject({ top: 3 });
  });
  it('is of whoever the question before is of, when that is said', () => {
    const recovery = asked('quantos alunos ficaram de recuperação', null, '8A')!;
    const inIt = (...where: string[]) => ended(where, '', '8A');
    expect(brief('desses alunos aí quem foi aprovado', recovery)).toEqual(inIt(took, passed));
    // Who failed is not one of those who passed: it is of the ones before.
    const best = asked('desses alunos aí quem foi aprovado', recovery)!;
    expect(brief('e desses, quem reprovou?', best)).toEqual(inIt(took, failed));
    // "E", heard as "é" too, after who took it, and the ones that were just counted.
    for (const said of ['e quem não passou?', 'É quem não passou', 'quem são os 2 reprovados'])
      expect(brief(said, recovery)).toEqual(inIt(took, failed));
    expect(brief('e quem não?', best)).toEqual(inIt(took, failed));
    expect(brief('e quem ficou sem nota', recovery)).toEqual(inIt(waits));
    expect(brief('quem não fez', recovery)).toEqual(inIt(missed));
    expect(brief('quem não passou?', recovery)).toEqual(ended([failed]));
    // Without saying who: of those. And of the class, when there was nobody.
    expect(brief('quantos passaram?', recovery)).toEqual(inIt(took, passed));
    for (const said of ['quantos passaram?', 'e quem passou?'])
      expect(asked(said, recovery, '', { isNobody: true })).toEqual(
        asked('quem passou no', null, '8A'),
      );
    expect(brief('quantos alunos passaram?', recovery)).toEqual(ended([passed]));
    expect(brief('quais deles são do', recovery, '9A')).toEqual(ended([took], '', '9A'));
    expect(brief('e quem mais faltou?', recovery)?.slice(3)).toEqual(['absences', '', 'most']);
    expect(brief('desses quem mais faltou', recovery)?.slice(3)).toEqual([
      ...['absences', '', 'most'],
      took,
    ]);
    // "E" goes on in the same class.
    const all8A = asked('quantos reprovaram', null, '8A')!;
    expect(brief('e quem passou', all8A)).toEqual(inIt(passed));
    expect(brief('quem são os aprovados', all8A)).toEqual(inIt(passed));
    expect(brief('e na recuperação?', all8A)).toEqual(inIt(took, failed));
    expect(brief('e no 1º trimestre', all8A)).toEqual(ended([failed], '1', '8A'));
    const ana = asked('como está a {6A:4}')!;
    expect(brief('e na recuperação', ana)).toEqual(['student', '{6A:4}', '', '']);
  });
  it('is of who was below in a trimester, and never of who both is and is not', () => {
    const below = asked('quem reprovou no 1º tri', null, '8A')!;
    expect(brief('deles, quem passou?', below)).toEqual([
      ...['students', '8A', '1', 'final', '', 'most'],
      ...['below=1', passed],
    ]);
    // Of two trimesters at once, or of nobody that was said, Claude reads it.
    for (const said of ['desses, quem ficou abaixo no ano', 'desses quem melhorou'])
      expect(asked(said, below)).toBeNull();
    expect(asked('desses, quem passou', asked('quem tirou a maior nota')!)).toBeNull();
    expect(asked('desses, quem passou')).toBeNull();
  });
});
it('waits for no other grade while the final recovery is open', () => {
  openSchool(invented({ recovery: { closesOn: '2027-12-29', state: 'open' } }));
  expect(brief('de quem ainda falta nota?')?.slice(3)).toEqual(['final', '', 'most', 'pending=1']);
  expect(brief('quem tá sem nota na prova')?.at(-1)).toBe('blank>0');
  openSchool(invented());
});
describe('who passes, before the year ends', () => {
  it('is who is not below so far, and nothing more', () => {
    const below = asked('quem está abaixo da média')!;
    for (const said of [
      'quem passou na recuperação',
      'como foi a recuperação',
      'quantos passaram e quantos reprovaram',
      'vai pra recuperação',
    ])
      expect(asked(said)).toBeNull();
    expect(asked('desses, quem passou', below)).toBeNull();
    // Who is to take the final one is so by the whole year.
    expect(brief('quem vai pra recuperação final')?.[2]).toBe('year');
    expect(brief('quem está abaixo no segundo?')?.[2]).toBe('2');
  });
  it('is who has all it takes, when they already did', () => {
    const enough = ['students', '', 'year', 'sum', '', 'most', 'missing=0'];
    expect(brief('quem já passou?')).toEqual(enough);
    expect(brief('quem já tá aprovado')).toEqual(enough);
    expect(brief('quem já passou no 1º trimestre')?.[2]).toBe('1');
    // Nobody failed yet.
    expect(asked('quem já reprovou?')).toBeNull();
  });
  it('is who the last trimester leaves for the final recovery', () => {
    const last = { shown: classTerm(SCHOOL.terms.at(-1)!, SCHOOL.classes[0]!.parts) };
    const said = 'quem vai ficar de recuperação?';
    expect(asked(said, null, '', last)).toMatchObject({ when: 'year' });
    expect(asked(said)).toMatchObject({ when: '' });
    expect(asked('quem tá de recuperação?', null, '', last)).toMatchObject({ when: '' });
    // Who is to fail is so by the whole year, in any of them.
    expect(asked('quem vai reprovar?')).toMatchObject({ when: 'year' });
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
  it('is of the same assessment, trimester and class', () => {
    const well = asked('quem foi bem na prova no 1º trimestre?')!;
    expect(brief('e quem foi mal?', well)).toEqual(brief('quem foi mal na prova no 1º trimestre?'));
    // Of the absences there is no assessment.
    expect(brief('e quem mais faltou?', well)).toEqual(brief('quem mais faltou?'));
    const there = asked('como está o ?', null, '8A')!;
    expect(brief('quem mais faltou lá?', there)?.[1]).toBe('8A');
    // The one in sight is not the one before.
    expect(brief('e quem mais faltou nessa turma?', there)?.[1]).toBe('');
  });
  it('is not of the class when it is of who, or of which, was just told', () => {
    expect(asked('os 2 estão abaixo?', asked('quem não fez a prova?'))).toBeNull();
    expect(asked('qual a pior?', asked('quantas turmas eu tenho?'))).toBeNull();
    expect(asked('quem é melhor?', asked('como tão o {6A:4} e a {6A:5}?'))).toBeNull();
    expect(asked('e no trimestre?', asked('quem foi mal na prova?'))).toBeNull();
    expect(asked('ele tá aí?', asked('como tá o {6A:4}?'))).toBeNull();
    // Of a class without anybody of that name.
    expect(asked('a {6A:4} do   passou?', null, '8A')).toBeNull();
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
  it('is of whoever, or of how many, was just told', () => {
    const one = asked('como tá o {6A:4}?')!;
    for (const said of ['quantas faltas ele tem?', 'ela passou?', 'e a nota dele?'])
      expect(asked(said, one)).toMatchObject({ do: 'student', who: ['{6A:4}'] });
    expect(asked('mostra a ficha dela', one)).toMatchObject({ who: ['{6A:4}'], open: true });
    // A grade to type, and one of several: Claude reads it.
    for (const said of ['ele tirou 8 na prova', 'ele não fez a prova', 'qual deles faltou mais?'])
      expect(asked(said, one)).toBeNull();
    expect(asked('quantas faltas ele tem?')).toBeNull();
    const below = asked('quem está abaixo da média?')!;
    expect(asked('quantos são?', below)).toEqual(below);
    expect(asked('quantos são?')).toBeNull();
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
    // Drawled, as a microphone may write it; two vowels are of a word.
    ['mostraaa a nota da Anaaa', 'mostra a nota da Ana'],
    ['o Isaac tirou seteee e meiooo', 'o Isaac tirou 7 e meio'],
    // As it is typed on a phone. The letter of a class, and the number in the call, stay.
    ['qm n fez o trab 2tri', 'quem não fez o trabalho 2 tri'],
    ['mapa d sala do 7 c', 'mapa de sala do 7 c'],
    ['turma c do sexto', 'turma c do sexto'],
    ['o aluno n 5 tirou 8', 'o aluno n 5 tirou 8'],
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
    'quem melhorou na prova',
    'quem melhorou no ano',
    'quem melhorou do 1º pro 3º trimestre',
    'quem faltou mais do 1º pro 2º trimestre',
    'quem é o melhor aluno, menos os do conselho',
    'qual a melhor forma de estudar',
    'maior nota do mês',
    'compara a turma com a de maior nota',
    'quem não está abaixo da média?',
    'quem está acima da média da turma?',
    'quem tá abaixo da média da turma',
    'falta muito pra passar?',
    'quem falta na prova',
    'quem senta na frente',
    'quantos meninos tem na turma',
    'bom dia, tudo bem?',
    'em que turma está o melhor aluno?',
    'qual a melhor aluna?',
    'falta mais alguém?',
    'o que mais falta?',
    'qual a minha segunda aula?',
    'quem está abaixo e por quê?',
    'pode tirar a nota da prova do {6A:4}',
    // Said to the robot, to the class or to a student.
    'foi mal',
    'tá quase',
    'você é o melhor',
    'aprovado!',
    'que turma fraca!',
    'gente, alguém precisa de ajuda?',
    'pessoal, falta pouco',
    'muito bem, {6A:4}',
    '{6A:4}, me mostra o caderno',
    '{6A:4}, você precisa melhorar',
    'fala pro {6A:4} que ele foi bem',
    'fala com o {6A:4} que ele ficou de recuperação',
    'foi o {6A:4}',
    'o {6A:4} me dá muito trabalho',
    'o {6A:4} tá aí?',
    'não mostra o {6A:4}',
    // What, in what, for whom, or than what.
    'o que os alunos precisam melhorar?',
    'em que os alunos têm dificuldade?',
    'qual avaliação teve a pior nota?',
    'em que prova o {6A:4} foi mal?',
    'pra quem falta muito?',
    'quem faltou mais que o {6A:4}?',
    'quem foi pior na prova que no 1º trimestre?',
    'qual foi o trimestre que a turma foi pior?',
    // Only some of them, or two things at once.
    'quem só não fez a prova?',
    'quem é o segundo melhor?',
    'quem foi mal na prova e no trimestre?',
    'quantos alunos tem na minha pior turma?',
    // Of the teacher, of no class of theirs, or of nothing of grades.
    'quantas faltas eu tenho?',
    'quem está abaixo na turma A?',
    'quem subiu de turma?',
    'qual o melhor 6º ano?',
    'qual a menor turma do 6º ano?',
    'qual é a minha segunda turma?',
    'que horas é a sexta aula?',
    'quem é o maior da turma?',
    'qual o maior aluno da sala',
    'quem perdeu o caderno?',
    'quem passou pro 9º ano?',
    'a prova do {6A:4} sumiu',
    'quanto falta pro {6A:4} na prova?',
    // It is a grade, and not a question.
    'os alunos tiraram 8 na prova',
    '{6A:4} tirou 8',
    '{6A:4} faltou',
    '{6A:4} não fez',
    'apaga a nota do {6A:4}',
  ])('%s', (said) => expect(asked(said)).toBeNull());
});
