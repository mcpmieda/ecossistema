// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ownWordsV1,
  sealWordsV1,
  wordsInV1,
} from '../../../server/gradebook/application/teachers/aloud-own-words-v1';
import { maskerV1 } from '../../../shared/teachers/names-v1';

/** An invented school: two called Ana in the 7B, and the 9H is of another teacher. */
const people = [
  { classId: 1, code: '7B', number: 1, name: 'ANA PRADO LIMA' },
  { classId: 1, code: '7B', number: 4, name: 'DAVI ESTEVES DE MOURA' },
  { classId: 1, code: '7B', number: 9, name: 'ANA FIGUEIRA' },
  { classId: 2, code: '9H', number: 2, name: 'HEITOR BARRETO' },
];
const mask = maskerV1([people], {
  refOf: ({ code, number }) => `{${code}:${number}}`,
  heard: false,
});
const words = (line: string) => ownWordsV1(line, { students: people, own: new Set([1]), mask });

describe('what Claude wrote, out loud', () => {
  it('goes with the first name, the grade, the class and the absences', () => {
    const lines = {
      'O {7B:4} do 7B tirou 6,5 na Prova e faltou 3 vezes este mês.':
        'O Davi do sétimo bê tirou 6,5 na Prova e faltou 3 vezes este mês.',
      'A {7B:1} melhorou 8% no 2º trimestre.': 'O número um melhorou 8 por cento no 2º trimestre.',
      'Dá para recuperar: faltam 4 pontos. A turma vai bem.':
        'Dá pra recuperar: faltam 4 pontos. A turma vai bem.',
      'O 7º B está melhor que o 7A.': 'O sétimo bê está melhor que o sétimo á.',
      'Para passar, a {7B:9} precisa de 12 pontos em Português.':
        'Pra passar, o número nove precisa de 12 pontos em Português.',
    };
    for (const [line, said] of Object.entries(lines)) expect(words(line)).toBe(said);
  });
  it('goes too when it is of the class, or of what the robot can do', () => {
    const lines = [
      'São 8 alunos abaixo da média, e 3 deles faltam só 2 pontos.',
      'Comece pela Prova: a média foi 5,2 de 10.',
      'Em Matemática a turma vai melhor do que em Português.',
      'Não tenho esse número aqui.',
      'O conselho costuma ser no fim do trimestre.',
    ];
    expect(lines.map(words)).toEqual(lines);
  });
  it('is only the first sentences that fit in one breath', () => {
    const long = `${'A turma vai bem e melhorou bastante '.repeat(5)}.`;
    expect(words(`O 7B vai bem. ${long}`)).toBe('O sétimo bê vai bem.');
    expect(words(long)).toBeNull();
  });
  it('goes up to the sentence that may not, and never from after it', () => {
    expect(words('O 7B vai bem. O {7B:4} mora longe. Faltam 2 notas.')).toBe(
      'O sétimo bê vai bem.',
    );
    expect(words('O {7B:4} mora longe. O 7B vai bem.')).toBeNull();
  });
  it('says in words the days, the parts of a grade, the hours and how many in a hundred', () => {
    const lines = {
      'As notas vão até 15/12.': 'As notas vão até 15 de dezembro.',
      'A prova é dia 05/03/2027, às 7h30.': 'A prova é dia 5 de março, às 7 e 30.',
      'De 20/10 a 22/10 não há aula.': 'De 20 de outubro a 22 de outubro não há aula.',
      'O {7B:4} fez 7/10 na Prova e tem 59%.': 'O Davi fez 7 de 10 na Prova e tem 59 por cento.',
      'A aula é às 13h.': 'A aula é às 13 horas.',
      'O sétimo B está bem.': 'O sétimo bê está bem.',
    };
    for (const [line, said] of Object.entries(lines)) expect(words(line)).toBe(said);
  });
  it('goes with what Claude says of a plan for the class', () => {
    const lines = [
      'Lance as vinte e uma notas que faltam e retome o conteúdo com os oito que estão abaixo.',
      'O trimestre aceita nota até quinze de dezembro, então dá tempo de planejar uma retomada.',
      'Combine um horário de estudo e acompanhe as presenças toda semana.',
      'Isso eu não tenho aqui: vejo só as notas e as faltas do mês.',
    ];
    expect(lines.map(words)).toEqual(lines);
  });
  it('does not go when there may be something else of a student in it', () => {
    const never = [
      // Names.
      'O Davi Esteves tirou 8.',
      'O davi esteves tirou 8.',
      'A Figueira tirou 8.',
      'O {7B:4} de Moura tirou 8.',
      'O {9H:2} tirou 8.',
      'O {7B:77} tirou 8.',
      'O {7B:1}|{7B:9} tirou 8.',
      'O {ex-aluno 1} tirou 8.',
      'A professora Marta disse que o {7B:4} vai bem.',
      'O {7B:4} estuda na Escola Inventada.',
      // Who they are and live with.
      'O {7B:4} mora na rua das Flores.',
      'O telefone do {7B:4} é 75 99999-1234.',
      'O {7B:4} nasceu em 2013.',
      'A mãe do {7B:4} avisou.',
      'O responsável pelo {7B:4} pediu uma reunião.',
      'Escreva para davi@exemplo.com.',
      'A matrícula do {7B:4} é 48213.',
      // Why, and what they did.
      'O {7B:4} faltou porque estava doente.',
      'O {7B:4} faltou 3 vezes, com atestado médico.',
      'O motivo da falta do {7B:4} não foi dito.',
      'O {7B:4} teve uma ocorrência ontem.',
      'O {7B:4} levou advertência por briga.',
      'O {7B:4} tem laudo de TDAH.',
      'O {7B:4} passou mal ontem.',
      'O {7B:4} chorou na aula.',
      'O {7B:4} teve alta ontem.',
      'O {7B:4} faltou porque viajou.',
      'O {7B:4} faltou por causa de uma consulta.',
      'O {7B:4} tem 14 anos.',
      'O {7B:4} tem dislexia.',
      'O {7B:4} bateu em outro aluno.',
      'O {7B:4} é filho de dona marta.',
      'O {7B:4} é muito religioso.',
      'Marta disse que ele faltou.',
      // The words of a plan do not open the way to any of these.
      'O {7B:4} faltou pra ajudar em casa.',
      'O {7B:4} tem falta de atenção.',
      'O {7B:4} não tem foco.',
      'O {7B:4} não tem jeito.',
      'O {7B:4} é difícil.',
      'O {7B:4} tem problema.',
      'O {7B:4} é acompanhado toda semana.',
      'O {7B:4} trabalha de manhã.',
      'O {7B:4} faltou porque teve prova.',
      'O {7B:4} foi pra secretaria.',
      // Of a file.
      'O arquivo diz: “O aluno precisa de apoio”.',
      '',
    ];
    expect(never.filter((line) => words(line) !== null)).toEqual([]);
  });
  it('has no "para" in it, which alone would hush the robot', () => {
    expect(words('Para o 7B, faltam 2 notas para fechar, e para as outras não.')).toBe(
      'Pro sétimo bê, faltam 2 notas pra fechar, e pras outras não.',
    );
  });
});

describe('the seal of what may be said', () => {
  const HELENA = { oid: '22222222-2222-4222-8222-000000000001' };
  const SECRET = 'segredo-inventado-de-teste';
  afterEach(() => void vi.useRealTimers());
  it('is only of who asked, for a while, and of nobody who made one up', async () => {
    const { text, seal } = await sealWordsV1('O Davi tirou 8.', HELENA, SECRET);
    expect(text).toBe('O Davi tirou 8.');
    expect(seal).not.toContain('Davi');
    expect(await wordsInV1(seal, HELENA, SECRET)).toBe(text);
    expect(await wordsInV1(seal, { oid: 'outro' }, SECRET)).toBeNull();
    expect(await wordsInV1(seal, HELENA, 'outro segredo')).toBeNull();
    expect(await wordsInV1('O Davi tirou 8.', HELENA, SECRET)).toBeNull();
    vi.useFakeTimers({ now: Date.now() + 31 * 60_000, toFake: ['Date'] });
    expect(await wordsInV1(seal, HELENA, SECRET)).toBeNull();
  });
});
