import { invented, NOW } from './invented-school';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Known } from '../../src/teachers/home/answers';
import { drafted, lineOf, type Draft } from '../../src/teachers/home/new-work/draft';
import { replyIn, workIn } from '../../src/teachers/home/new-work/reading';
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

/** What is read of a request, in a few words; null when it goes to Claude. */
const read = (said: string, now: Draft | null = null): string | null => {
  const action = workIn([said], known, now);
  if (!action) return null;
  if (action.do === 'say') return action.line;
  const { classes, when, name, max, from, to } = action;
  return [
    name,
    max || '',
    [from, to]
      .filter(Boolean)
      .map((day) => day.slice(5))
      .join('..'),
    classes.join('+'),
    when && `${when}º`,
  ]
    .map(String)
    .join('|')
    .replace(/\|+$/u, '');
};
const table = (cases: Record<string, string | null>, now: () => Draft | null = () => null) => {
  const got = Object.fromEntries(Object.keys(cases).map((said) => [said, read(said, now())]));
  expect(got).toEqual(cases);
};

describe('a new activity asked for', () => {
  it('is understood as teachers say it', () => {
    table({
      'cria para mim uma atividade nova o nome dela é kaedi ela vai valer cinco pontos': 'CAED|5',
      'cria uma atividade chamada Caedi 2 valendo 5 pontos': 'CAED 2|5',
      'registra uma atividade pra mim sarau poético 10 pontos dia 12': 'sarau poético|10|03-12',
      'cria uma atividade lendas do folclore vale cinco pontos no período de 5 a 9 de abril':
        'lendas do folclore|5|04-05..04-09',
      'cria o glossário valendo 3 pontos': 'glossário|3',
      'faz uma atividade nova aqui pro 7C': '|||7C',
      'Cria pra mim uma atividade nova, o nome dela é Mapa do relevo, vai valer cinco pontos.':
        'Mapa do relevo|5',
      'cria uma atividade': '',
      'nova atividade': '',
      'cria uma atividade nova no 7B': '|||7B',
      'robô, por favor, você pode criar uma atividade pra mim?': '',
      'quero criar uma atividade chamada leitura em voz alta valendo 3 pontos para amanhã':
        'leitura em voz alta|3|03-11',
      'adiciona uma atividade de 2 pontos e meio com o nome caderno do 7B pra sexta':
        'caderno|2.5|03-12|7B',
      'cria uma atividade que se chama resumo do livro vale dois e meio dia 15':
        'resumo do livro|2.5|03-15',
      'cria um trabalho chamado Os três porquinhos valendo 4 pontos no dia 20 de março':
        'Os três porquinhos|4|03-20',
      'cria um seminário valendo 5 pontos dia 22/03': 'Seminário|5|03-22',
      'cria um trabalho sobre a água valendo 5': 'Trabalho sobre a água|5',
      'cria uma atividade em grupo valendo 2 pontos': 'Atividade em grupo|2',
      'cria uma atividade de português valendo 2 pontos': '|2',
      'cria uma atividade, mapa do relevo, 5 pontos, dia 15': 'mapa do relevo|5|03-15',
      'cria a atividade mapa do relevo valendo 5 pontos': 'mapa do relevo|5',
      'nova atividade: Mapa do relevo, 5 pontos, 15/03': 'Mapa do relevo|5|03-15',
      'atividade nova chamada vocabulário vale um ponto': 'vocabulário|1',
      'cria uma atividade “Feira de Ciências” valendo 10 pontos': 'Feira de Ciências|10',
      'coloca uma atividade nova aí chamada debate valendo meio ponto': 'debate|0.5',
      'cria uma atividade de zero a cinco pontos chamada ditado': 'ditado|5',
    });
  });
  it('is for the classes that were said', () => {
    table({
      'cria uma atividade chamada ditado pro 7A e pro 7B valendo 2 pontos': 'ditado|2||7A+7B',
      'cria uma atividade chamada ditado para o 7A, 7B e 7C valendo 2 pontos': 'ditado|2||7A+7B+7C',
      'cria uma atividade chamada ditado para todas as minhas turmas': 'ditado|||todas',
      'cria uma atividade pros sétimos chamada ditado': 'ditado|||7A+7B+7C',
      'no sexto B cria uma atividade chamada ditado vale 2': 'ditado|2||6B',
      'cria uma atividade no 7D chamada ditado': null,
      'cria uma atividade no 2º trimestre chamada ditado': 'ditado||||2º',
    });
  });
  it('is on the days that were said', () => {
    table({
      'cria uma atividade chamada ditado para hoje': 'ditado||03-10',
      'cria uma atividade chamada ditado depois de amanhã': 'ditado||03-12',
      'cria uma atividade chamada ditado na quarta': 'ditado||03-17',
      'cria uma atividade chamada ditado na segunda que vem': 'ditado||03-15',
      'cria uma atividade chamada ditado na sexta que vem': 'ditado||03-19',
      'cria uma atividade chamada ditado daqui a duas semanas': 'ditado||03-24',
      'cria uma atividade chamada ditado dia 25': 'ditado||03-25',
      'cria uma atividade chamada ditado de 3 de maio até dia 14': 'ditado||05-03..05-14',
      'cria uma atividade chamada ditado na sexta da semana que vem': 'ditado||03-19',
      'cria uma atividade chamada ditado que foi dia 5': 'ditado||03-05',
      'cria uma atividade chamada ditado para entregar dia 5': 'ditado||03-05',
      'cria uma atividade chamada ditado para entregar dia 1': 'ditado||04-01',
      'cria uma atividade chamada ditado dia 15 do mês que vem': 'ditado||04-15',
      'cria uma atividade chamada ditado do dia 15 ao dia 20': 'ditado||03-15..03-20',
      'cria uma atividade chamada ditado de 15 a 20 de abril': 'ditado||04-15..04-20',
      'cria uma atividade chamada ditado de segunda a sexta': null,
      'cria uma atividade chamada ditado dia 31 de abril': null,
      'cria uma atividade chamada ditado dias 15 e 20': null,
      'cria uma atividade chamada segunda guerra mundial valendo 5 pontos':
        'segunda guerra mundial|5',
      'cria uma atividade chamada os 4 pontos cardeais valendo 5 pontos': null,
    });
  });
  it('is read whole, however it is said', () => {
    table({
      'eu queria que você criasse uma atividade chamada leitura valendo 2 pontos': 'leitura|2',
      'cria aí uma tarefa nova com o título trava línguas valendo dois pontos pra amanhã':
        'trava línguas|2|03-11',
      'éee cria uma atividade uma atividade chamada ãã ditado vale hum três pontos': 'ditado|3',
      'cria uma atividade chamada ditado, vale 2 pontos, é pra sexta-feira, no 7B, obrigado':
        'ditado|2|03-12|7B',
      'cria uma atividade chamada ditado que vale 2 pontos e é pra sexta': 'ditado|2|03-12',
      'adicione mais uma atividade no sétimo B com nome ditado, valor 2, data 15/03':
        'ditado|2|03-15|7B',
      'cria uma atividade para casa valendo 1 ponto': 'Atividade para casa|1',
      'cria uma atividade de leitura dia primeiro de abril vale 3': 'leitura|3|04-01',
      'cria uma coluna nova chamada participação valendo 5': 'participação|5',
      'cria a atividade de leitura valendo 3 pontos no 7B': 'leitura|3||7B',
      'nova atividade maquete 5 pontos': 'maquete|5',
      'cria uma atividade chamada teatro valendo 10 pontos pros dois sétimos': null,
      'cria uma atividade chamada teatro valendo dez com entrega dia 30': 'teatro|10|03-30',
      'cria uma atividade chamada teatro valendo 10 pontos na próxima segunda': 'teatro|10|03-15',
      'cria uma atividade chamada sombras e luz valendo 5': 'sombras e luz|5',
      'cria uma atividade chamada O dia da mentira valendo 5': 'O dia da mentira|5',
      'cria uma atividade chamada lista 5 valendo 3 pontos': 'lista 5|3',
      'cria uma atividade chamada capítulo 3 valendo 3 pontos dia 12': 'capítulo 3|3|03-12',
      'Cria uma atividade chamada Semana de 22 valendo 3 pontos': 'Semana de 22|3',
    });
  });
  it('goes to Claude when it may be something else', () => {
    table({
      'como eu crio uma atividade?': null,
      'não cria a atividade': null,
      'quem não fez a atividade nova?': null,
      'lança a atividade no 7A': null,
      'abre a atividade': null,
      'cria uma prova valendo 10': null,
      'cria duas atividades valendo 5 pontos': null,
      'cria uma atividade de recuperação': null,
      'cria uma atividade chamada leitura não caderno': null,
      'cria uma atividade valendo 5 pontos 3 pontos': null,
      'cria uma atividade legal valendo 5': null,
      'cria uma atividade chamada leitura e coloca 8 pro Davi': null,
      'o Davi tirou 8 na atividade nova': null,
      'cria uma atividade de uma coisa que eu vou te falar': null,
      'bom dia': null,
      'quem está abaixo?': null,
      'vale 5 pontos': null,
      'quantos pontos a atividade nova vale?': null,
      'faz uma atividade com cinco questões sobre crase': null,
      'acrescenta 1 ponto em todos': null,
      'adiciona 2 pontos pro Davi': null,
      'cria uma nota de participação valendo cinco': null,
      'a atividade Caderno vale 5 pontos': null,
      'atividade Caderno vale 5 pontos': null,
      'cria um teste valendo 10 pontos': null,
      'cria uma atividade chamada leitura só se der tempo': null,
      'cria uma atividade chamada leitura valendo 5 pontos e avisa os alunos': null,
      'cria uma atividade valendo 10 por cento da nota': null,
      'cria uma atividade igual a do 7B': null,
      'cria um aviso': null,
      'cria uma reserva do projetor': null,
      'cria a nota do Davi': null,
      'coloca a atividade no 7B': null,
      'apaga a atividade nova': null,
      'muda a atividade nova pra 5 pontos': null,
    });
  });
});

describe('what changes in the one that waits', () => {
  const draft = (change: Partial<Draft> = {}): Draft => ({
    term: 1,
    classes: ['3'],
    name: 'Mapa do relevo',
    worth: '5',
    from: '2027-03-12',
    to: null,
    told: 1,
    ...change,
  });
  it('is only what was said', () => {
    table(
      {
        'muda pra 3 pontos': '|3',
        'muda pra três': '|3',
        'não, são 3 pontos': '|3',
        'na verdade vale 2 e meio': '|2.5',
        'aumenta pra 6': '|6',
        'não, é dia 15': '||03-15',
        'não é dia 15': '||03-15',
        'não é dia 12': 'O que eu mudo? Diga o nome, o valor, o dia ou a turma.',
        'muda a data pra segunda': '||03-15',
        'é pra amanhã': '||03-11',
        'o nome é mapa do Brasil': 'mapa do Brasil',
        'muda o nome para mapa do Brasil': 'mapa do Brasil',
        'troca o nome por mapa do Brasil e vale 4 pontos': 'mapa do Brasil|4',
        'chama mapa do Brasil': 'mapa do Brasil',
        'é pro 7B': '|||7B',
        'também no 7B': '|||7A+7B',
        'eu vou aplicar no 7B também': '|||7A+7B',
        'ela vai começar no dia 15': '||03-15',
        'ela vai valer 3': '|3',
        'e no 7B também': '|||7A+7B',
        'tira o 7A': null,
        'só no 7B': '|||7B',
        'coloca também no 7B e no 7C': '|||7A+7B+7C',
        'passa pra quinta': '||03-11',
        'adia pra quinta': '||03-18',
        'adia pra quarta': '||03-17',
        'bota a data de 20 de março': '||03-20',
        'o valor é quatro': '|4',
        'não 3 pontos': '|3',
        'desculpa, vale 3': '|3',
        'coloca o nome de mapa mudo': 'mapa mudo',
        'não, o nome é mapa mudo, vale 3 e é dia 16': 'mapa mudo|3|03-16',
        'vai do dia 15 até o dia 19': '||03-15..03-19',
        'não vale 3 vale 4': '|4',
        'não é sexta é sábado': '||03-13',
        'deixa até o dia 26': '||03-12..03-26',
        'inclui o oitavo A': '|||7A+8A',
        'renomeia para “Os pontos cardeais”': 'Os pontos cardeais',
        'em todas as turmas': '|||todas',
        'do dia 15 ao dia 19': '||03-15..03-19',
      },
      () => draft(),
    );
  });
  it('is not what may be something else', () => {
    table(
      {
        'aumenta 2 pontos': null,
        'tira um ponto': null,
        'muda a nota do Davi pra 3': null,
        'Davi 3': null,
        'e a Ana?': null,
        'quantas faltas o Davi tem': null,
        'reserva o projetor pra sexta': null,
        'muda pra 3 ou 4': null,
        'bota o sete c também': null,
        'mais um ponto': null,
        'quem está abaixo?': null,
        'o Davi tirou 8': null,
        'abre o 7B': null,
        'mapa do Brasil': null,
        '3': null,
        'cria uma atividade chamada leitura':
          'Antes, grave ou cancele a atividade “Mapa do relevo”.',
        'cria uma atividade chamada mapa do relevo valendo 3': 'mapa do relevo|3',
      },
      () => draft(),
    );
  });
  it('is the answer to what is asked', () => {
    const empty = () => draft({ name: '', worth: '', from: null });
    table(
      {
        'mapa do relevo': 'mapa do relevo',
        'é mapa do relevo': 'mapa do relevo',
        'mapa do relevo, 5 pontos, dia 15': 'mapa do relevo|5|03-15',
        'mapa do relevo vale 5 pontos pra sexta': 'mapa do relevo|5|03-12',
        kaedi: 'CAED',
        '5': '|5',
        'quem está abaixo?': null,
        'quem está abaixo': null,
        'abre o 7B': null,
        'o Davi tirou 8': null,
      },
      empty,
    );
    table({ '15': '||03-15', sexta: '||03-12' }, () => draft({ from: null }));
  });
  it('is without the name there is, when the teacher does not want it', () => {
    table(
      {
        'apaga o título': 'apagar',
        'não quero esse nome': 'apagar',
        'não gostei desse título': 'apagar',
        'não quero esse título, você pode apagar e digitar outro?': null,
        'apaga o caderno': null,
      },
      () => draft(),
    );
  });
  it('is a word spelt, in the place of the one that was heard wrong', () => {
    table(
      {
        'não, é C A E D': 'CAED',
        'C-A-E-D': 'CAED',
        'o nome é soletrando cê a é dê': 'CAED',
        'o nome é S A E B de leitura': 'SAEB de leitura',
        'é T H A Í S': 'Maquete da THAÍS',
        'é com tê agá a í esse': 'Maquete da Thais',
        'T de tatu H de hora A de amor I de igreja S de sapo': 'Maquete da Thais',
        'o nome é M A Q U E T E e vale 3 pontos': 'Maquete|3',
        'turmas 7 A B e C': '|||7A+7B+7C',
        'é c a e d': 'CAED',
        'vou soletrar o título, C A é D': 'CAED',
        'vou soletrar o título C A E D': 'CAED',
        'vou soletrar C A E D e vale 3 pontos': 'CAED|3',
        'soletrando: é N é M': 'ENEM',
        'o nome é C A é D e é dia 15': 'CAED||03-15',
        'também no 7A e no 7B': '|||7A+7B',
        'é pro 7a, b e c': '|||7A+7B+7C',
      },
      () => draft({ name: 'Maquete da Taís' }),
    );
    table({
      'cria uma atividade chamada C A E D valendo 5 pontos': 'CAED|5',
      'atividade soletrando vale dois': 'soletrando|2',
    });
  });
  it('is of the day beside the one there is, when only its name is said', () => {
    const far = () => draft({ from: '2027-04-24' });
    table(
      { 'não, é sexta': '||04-23', 'muda pra segunda': '||04-26', 'pra próxima sexta': '||03-12' },
      far,
    );
  });
  it('is saved, given up or put right in a few words', () => {
    const all = (wanted: string | null, said: readonly string[], now = draft()) =>
      expect(said.map((one) => [one, replyIn(one, known, now)])).toEqual(
        said.map((one) => [one, wanted]),
      );
    all('save', [
      'sim',
      'Grava!',
      'pode gravar',
      'isso mesmo',
      'sim, pode criar',
      'salva a atividade',
    ]);
    all('save', ['ok, grava aí', 'pode ser', 'tá bom', 'aham', 'com certeza', 'isso, 5 pontos']);
    all('drop', [
      'cancela',
      'não quero mais',
      'deixa pra lá',
      'descarta a atividade',
      'pode cancelar',
    ]);
    all('wrong', ['não', 'tá errado']);
    all(null, [
      'não grava',
      'grava 8 pro Davi',
      'sim, muda pra 3',
      'criar outra',
      'é sábado mesmo',
      '5 pontos',
    ]);
    const weekend = draft({ from: '2027-04-24' });
    all(
      'save',
      ['é sábado mesmo', 'no sábado', 'sim, é sábado letivo', 'grava assim mesmo'],
      weekend,
    );
    all('save', ['é dia 24 de abril mesmo', 'pode gravar no sábado sim'], weekend);
    all(null, ['não, é domingo', 'não é sábado', 'é sexta', 'sábado que vem'], weekend);
    const holiday = draft({ from: '2027-04-21' });
    expect([read('é dia 22', holiday), read('não, é dia 5', holiday)]).toEqual([
      '||04-22',
      '||04-05',
    ]);
    all(
      'save',
      [
        'no feriado mesmo',
        'pode gravar no feriado',
        'sim, é feriado',
        'mesmo sendo feriado',
        'é dia 21 mesmo',
        'vai ter aula sim',
        'grava assim mesmo',
      ],
      holiday,
    );
    all(
      null,
      [
        'é feriado?',
        'sim, no feriado?',
        'no feriado',
        'é feriado mesmo',
        'não, no feriado não',
        'tem aula?',
        'no dia depois do feriado',
      ],
      holiday,
    );
    all(null, ['no feriado mesmo', 'sim, é feriado'], draft({ from: '2027-04-22' }));
    const school = draft({ from: '2027-03-20' });
    all('save', ['sim', 'é sábado letivo', 'no sábado letivo mesmo', 'pode gravar'], school);
    all(null, ['não é sábado', 'é sábado', 'é sábado letivo?', 'é sexta'], school);
  });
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
    const one = drafted(workIn(['cria uma atividade'], known, null) as never, known, null);
    expect(one).toMatchObject({ classes: ['3'], name: '', worth: '', from: null, term: 1 });
  });
});
