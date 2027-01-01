import { describe, expect, it } from 'vitest';
import { asAsked } from '../../src/teachers/home/question-mark';

describe('the question mark of what was said', () => {
  it.each([
    'qual a média do 7B',
    'quantos alunos eu tenho',
    'quanto a Camila tirou na prova',
    'onde fica o 7 a e o 7 b',
    'em que sala fica o 8 a',
    'de quem é a maior nota',
    'até quando posso lançar nota',
    'que horas eu entro amanhã',
    'quem está abaixo da média',
    'quem tirou 8 na prova',
    'quem mais quer fazer a prova',
    'quando fecha o trimestre',
    'quando posso reservar o projetor',
    'quando é pra fechar as notas',
    'como está o 7B',
    'por que o Davi faltou',
    'o que falta lançar',
    'será que ele passou',
    // What goes before it changes nothing.
    'oi robô, uma pergunta, quantas turmas eu tenho',
    'agora eu tô em que sala',
    // At the end, and in the middle.
    'a sala do 7B é qual',
    'ele senta perto de quem',
    'o 7B tem quantos alunos',
    'ninguém reprovou né',
    'ela passou ou não',
  ])('goes in %s', (said) => {
    expect(asAsked(said)).toBe(`${said}?`);
  });
  it.each([
    'me mostra quem faltou',
    'quero saber quando fecha o trimestre',
    'não sei quem',
    'quem não fizer a prova fica com zero',
    'gente, quem acabou pode sair',
    'quem tirar dez ganha chocolate',
    'quem tá com muita falta aí me fala',
    'quando a Camila entregar o trabalho coloca 8',
    'como sempre, o 3 ficou com 7',
    'que nota boa',
    'quanto ao 7B, abre',
    'lança 8 pro Davi, né',
    'abre o 7A, né',
    // A name heard as the word.
    'quando tirou 8',
    'o Davi tirou 8',
    'bota 7 pra todo mundo na prova',
    'quem',
    '',
  ])('does not go in “%s”', (said) => {
    expect(asAsked(said)).toBe(said);
  });
  it('takes the place of the full stop, and is never there twice', () => {
    expect(asAsked('Quem faltou hoje.')).toBe('Quem faltou hoje?');
    expect(asAsked('Quem faltou? No 7A.')).toBe('Quem faltou? No 7A.');
  });
  it('tells from what came of it what the words do not', () => {
    expect(asAsked('o Davi passou', true)).toBe('o Davi passou?');
    expect(asAsked('e no 7B', true)).toBe('e no 7B?');
    // An order that was answered is still one.
    expect(asAsked('me mostra o Davi', true)).toBe('me mostra o Davi');
    expect(asAsked('abre o 7A', true)).toBe('abre o 7A');
  });
});
