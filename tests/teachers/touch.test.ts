// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { asksFirst, isSent, putsIn, touch } from '../../src/teachers/home/touch/hand';
import {
  readNow,
  toldTouch,
  touchablesNow,
  type Touchable,
} from '../../src/teachers/home/touch/screen';

/** Nothing takes any room here, and so nothing would be seen. */
beforeEach(
  () =>
    void vi.spyOn(Element.prototype, 'getClientRects').mockImplementation(function rects(
      this: Element,
    ) {
      return (this.closest('[data-unseen]') ? [] : [{}]) as unknown as DOMRectList;
    }),
);
afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});
const page = (html: string) => {
  document.body.innerHTML = html;
  return touchablesNow();
};
const named = (...names: string[]): Touchable[] =>
  names.map((name) => ({
    at: '',
    name,
    state: '',
    isField: false,
    element: document.createElement('button'),
  }));

describe('what there is to be touched', () => {
  it('is told by its name, in the piece of the page it is in, with how it is now', () => {
    const all = page(`
      <button>Sair</button>
      <nav aria-label="Páginas"><a href="#hoje" aria-current="page">Hoje</a><a href="#sala">Sala</a></nav>
      <section aria-labelledby="t"><h2 id="t">Notas do 8A</h2>
        <button aria-label="Histórico da turma"><svg><title>Relógio</title></svg></button>
        <button><span>6A</span><span>Português</span></button></section>
      <div role="dialog" aria-label="Mudar atividade">
        <label>Nome <input value="Caderno"></label><label>Vale <input></label>
        <button aria-expanded="true">Trimestre</button></div>`);
    expect(toldTouch(all)).toEqual([
      'No alto: 1 “Sair”',
      'Páginas: 2 “Hoje” (escolhido); 3 “Sala”',
      'Notas do 8A: 4 “Histórico da turma”; 5 “6A Português”',
      'Mudar atividade: 6 campo “Nome” (escrito: Caderno); 7 campo “Vale” (vazio); 8 “Trimestre” (aberto)',
    ]);
  });
  it('is not what is out of sight, off, of a student, of a password or of the robot itself', () => {
    const all = page(`
      <button data-unseen>Escondido</button><button disabled>Desligado</button>
      <button aria-disabled="true">Parado</button><div inert><button>Atrás</button></div>
      <table><tr data-student="1"><td><input aria-label="Nota"><button>Davi</button></td></tr></table>
      <input type="password" aria-label="Senha"><div class="ta"><button>Gravar</button></div>
      <input class="tp-field" aria-label="Nota de Davi">
      <div class="nv-proposal"><button>Sim, pode fazer</button></div>
      <button>Semana</button>`);
    expect(all.map(({ name }) => name)).toEqual(['Semana']);
  });
  it('is only the first of many that are alike', () => {
    const lessons = Array.from({ length: 40 }, (_, at) => `<button>Aula ${at}</button>`).join('');
    const all = page(`<section aria-label="Projetores">${lessons}</section><button>Hoje</button>`);
    expect(all).toHaveLength(25);
    expect(all.at(-1)!.name).toBe('Hoje');
  });
});

it('reads what is written on the page, a line for each piece, and not what is only of the teacher', () => {
  page(`<main><h2>Histórico do 8A</h2><ul><li><b>Davi</b> <span>de 6,0 para 7,5</span></li></ul>
    <p data-unseen>Fechado</p><ul data-robot="off"><li>Ligar para casa</li></ul>
    <label>Nome <input value="Caderno"></label><div class="ta">Peça ao portal</div>
    <table><tr data-student="1"><td>Davi</td><td>7,5</td></tr></table></main>`);
  expect(readNow().split('\n')).toEqual([
    'Histórico do 8A',
    'Davi de 6,0 para 7,5',
    'Nome',
    'Davi 7,5',
    'Nome: Caderno',
  ]);
});

describe('the hand of the robot', () => {
  it('touches, or writes as it is typed, and only what is still there', () => {
    const heard: string[] = [];
    const [button, field] = page('<button>Semana</button><input aria-label="Nome">') as [
      Touchable,
      Touchable,
    ];
    button.element.addEventListener('click', () => heard.push('click'));
    field.element.addEventListener('input', () =>
      heard.push((field.element as HTMLInputElement).value),
    );
    expect([touch(button, ''), touch(field, 'Leitura')]).toEqual([true, true]);
    expect(heard).toEqual(['click', 'Leitura']);
    button.element.remove();
    expect(touch(button, '')).toBe(false);
  });
  it('asks before what has no way back, and before saving what nobody said to save', () => {
    const [out, drop, save, other] = named('Sair', 'Apagar atividade', 'Salvar', 'Histórico');
    expect([out, drop].map((one) => asksFirst(one!, 'apaga e sai'))).toEqual([true, true]);
    expect(['salva aí', 'qual o valor dela'].map((text) => asksFirst(save!, text))).toEqual([
      false,
      true,
    ]);
    expect(asksFirst(other!, 'quem mexeu aqui')).toBe(false);
    expect([save, other].map((one) => putsIn(one!))).toEqual([true, false]);
  });
  it('knows when the teacher is sent to do it, but to who asks how', () => {
    const line = 'Toque em Histórico da turma para ver quem mudou.';
    expect(isSent(line, 'quem mexeu nas notas')).toBe(true);
    expect(isSent('Não consigo rolar a tela.', 'desce aí')).toBe(true);
    expect(isSent(line, 'como eu vejo quem mexeu?')).toBe(false);
    expect(isSent('Davi tem 8,0 em Prova.', 'quanto ele tirou')).toBe(false);
  });
});
