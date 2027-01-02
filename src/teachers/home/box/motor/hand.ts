import type { LeversV1 } from '../../../../../shared/teachers/board-v1';
import type { LeverV1 } from './levers';

/*
 * What Claude wrote for a screen runs here, in a line of work of its own (a Worker): there is no page to reach from
 * it, no other window, no WebRTC, and one that never ends is simply put away. It only says what it would change in the
 * drawing.
 */

type Point = readonly [number, number];
/** What a finger may take, and the lever it pulls. */
export type Grab = { on: string; lever: string } & (
  | { by: 'turn'; around: Point; turn: number }
  | { by: 'pull'; along: Point }
  | { by: 'tap'; value: number; isRight?: boolean }
);
/** A lever drawn by us, where the drawing left room for it. */
export type Slide = { lever: string; at: Point; width: number; color: string };
export type Setting = {
  levers: readonly LeverV1[];
  grabs: readonly Grab[];
  slides: readonly Slide[];
  /** The lever that a touch anywhere takes one step further. */
  steps: string | null;
};
/** One change of the drawing: which piece, what of it, and what it becomes. */
export type Change = readonly [
  on: string,
  kind: 'attribute' | 'style' | 'class' | 'text' | 'inside',
  name: string,
  value: string | null,
];
export type Drawn = { changes: readonly Change[]; wrong: readonly string[] };
export type FromHand = Setting | Drawn;
export type ToHand = { levers: LeversV1 };

type LeverAsk = {
  de: number;
  ate: number;
  inicio?: number;
  passo?: number;
  nome?: string;
  unidade?: string;
  vaiEVolta?: number;
  emVolta?: number;
  vai?: number;
  em?: readonly [x: number, y: number, width: number];
  cor?: string;
};

export const HIDDEN = 'tela-oculta';
const NOT_A_VALUE = /\b(?:NaN|undefined|Infinity)\b/u;

/** The pieces of the motor, as the program of a screen knows them (`docs/teachers/LOUSA-E-LABORATORIO.md`, 5.5). */
export function handOf() {
  const levers: LeverV1[] = [];
  const grabs: Grab[] = [];
  const slides: Slide[] = [];
  let steps: string | null = null;
  const draws: ((levers: LeversV1, acha: (on: string) => unknown) => void)[] = [];

  let changes: Change[] = [];
  let wrong: string[] = [];
  const last = new Map<string, string | null>();
  const put = (on: string, kind: Change[1], name: string, value: string | null) => {
    if (value !== null && NOT_A_VALUE.test(value)) {
      wrong.push(`acha('${on}') recebeu "${value.slice(0, 60)}" em ${name || 'textContent'}`);
      return;
    }
    const key = `${on}|${kind}|${name}`;
    if (last.get(key) === value) return;
    // What is inside it is new, and has nothing of what was said of it before.
    if (kind === 'inside') last.clear();
    last.set(key, value);
    changes.push([on, kind, name, value]);
  };

  const styleOf = (on: string) =>
    new Proxy(
      {},
      {
        get: (_, name) => {
          if (name === 'setProperty')
            return (what: string, value: unknown) => put(on, 'style', what, String(value));
          throw new Error(`acha('${on}').style só muda: para ler, use a alavanca`);
        },
        set: (_, name, value) => {
          const dashed = String(name).replaceAll(/[A-Z]/gu, (big) => `-${big.toLowerCase()}`);
          put(on, 'style', dashed, String(value));
          return true;
        },
      },
    );
  const does = (on: string): Record<string, unknown> => {
    const mark = (name: string, isOn: boolean) => put(on, 'class', name, isOn ? '' : null);
    return {
      setAttribute: (name: string, value: unknown) => put(on, 'attribute', name, String(value)),
      removeAttribute: (name: string) => put(on, 'attribute', name, null),
      style: styleOf(on),
      classList: {
        add: (...names: string[]) => names.forEach((name) => mark(name, true)),
        remove: (...names: string[]) => names.forEach((name) => mark(name, false)),
        toggle: (name: string, isOn: unknown) => mark(name, Boolean(isOn)),
      },
    };
  };
  const SETS: Record<string, Change[1]> = { textContent: 'text', innerHTML: 'inside' };
  const pieces = new Map<string, unknown>();
  const acha = (on: string) => {
    const piece =
      pieces.get(on) ??
      new Proxy(does(on), {
        get(known, name) {
          if (String(name) in known) return known[String(name)];
          throw new Error(
            `acha('${on}').${String(name)} não existe aqui: use setAttribute, style, classList, textContent ou innerHTML`,
          );
        },
        set(_, name, value) {
          const kind = SETS[String(name)];
          if (!kind) throw new Error(`acha('${on}').${String(name)} não muda: use setAttribute`);
          put(on, kind, '', String(value));
          return true;
        },
      });
    pieces.set(on, piece);
    return piece;
  };

  const add = (id: string, ask: LeverAsk, taps = false) => {
    const { de: from, ate: to, inicio = from, passo = 0, nome = id, unidade = '' } = ask;
    if (![from, to, inicio, passo].every(Number.isFinite) || from === to)
      throw new Error(`A alavanca "${id}" precisa de números diferentes em "de" e "ate"`);
    if (levers.some((lever) => lever.id === id)) throw new Error(`Há duas alavancas "${id}"`);
    const ways = { back: ask.vaiEVolta, around: ask.emVolta, once: ask.vai };
    const [goes, every] = Object.entries(ways).find(([, seconds]) => Number(seconds) > 0) ?? [];
    levers.push({
      id,
      name: nome,
      unit: unidade,
      from,
      to,
      start: inicio,
      step: passo,
      goes: (goes as LeverV1['goes'] | undefined) ?? null,
      every: Number(every ?? 0),
      taps,
    });
    if (ask.em) {
      const [x, y, width] = ask.em;
      slides.push({ lever: id, at: [x, y], width, color: ask.cor ?? '' });
      grabs.push({ on: `#tela-${id}`, lever: id, by: 'pull', along: [width, 0] });
    }
  };
  const mustBe = (id: string) => {
    if (!levers.some((lever) => lever.id === id))
      throw new Error(`Não há alavanca "${id}": crie com tela.alavanca antes`);
  };
  const numbered = (name: string) => {
    const before = levers.filter(({ id }) => id.startsWith(name)).length;
    return before ? name + (before + 1) : name;
  };
  const shows = (on: string, isShown: (levers: LeversV1) => boolean) =>
    draws.push((now) => put(on, 'class', HIDDEN, isShown(now) ? null : ''));

  const tela = {
    alavanca: (id: string, ask: LeverAsk) => add(id, ask),
    /** Turning it a whole round changes the lever by `volta`; below zero, the other way. */
    gira(on: string, lever: string, { em, volta = 360 }: { em: Point; volta?: number }) {
      mustBe(lever);
      grabs.push({ on, lever, by: 'turn', around: em, turn: volta });
    },
    /** It goes `por` from where the lever begins to where it ends. */
    arrasta(on: string, lever: string, { por }: { por: Point }) {
      mustBe(lever);
      grabs.push({ on, lever, by: 'pull', along: por });
    },
    passos(lines: readonly string[], { cada = 4, nome = 'Passo' } = {}) {
      const id = numbered('passo');
      const ate = lines.length;
      add(id, { de: 0, ate, passo: 1, nome, vai: cada * ate }, true);
      steps ??= id;
      lines.forEach((on, line) => shows(on, (now) => now[id]! > line));
    },
    mostra(touched: string, on: string, { nome = 'Mostrar' } = {}) {
      const id = numbered('mostra');
      add(id, { de: 0, ate: 1, passo: 1, nome }, true);
      grabs.push({ on: touched, lever: id, by: 'tap', value: 1 });
      shows(on, (now) => now[id] === 1);
    },
    escolhe(answers: readonly string[], { certa, mostra }: { certa: string; mostra?: string }) {
      const right = answers.indexOf(certa) + 1;
      if (!right) throw new Error(`A resposta certa "${certa}" não está entre as alternativas`);
      const id = numbered('resposta');
      add(id, { de: 0, ate: answers.length, passo: 1, nome: 'Resposta' }, true);
      answers.forEach((on, index) => {
        const value = index + 1;
        grabs.push({ on, lever: id, by: 'tap', value, isRight: value === right });
      });
      if (mostra) shows(mostra, (now) => now[id] === right);
    },
    repete(times: number, does: (index: number) => void) {
      if (!(times <= 500)) throw new Error('tela.repete vai até 500 vezes');
      for (let index = 0; index < times; index += 1) does(index);
    },
    desenha: (draw: (typeof draws)[number]) => void draws.push(draw),
    acha,
  };

  return {
    tela,
    setting: (): Setting => ({ levers, grabs, slides, steps }),
    draw(now: LeversV1): Drawn {
      changes = [];
      wrong = [];
      draws.forEach((draw) => draw(now, acha));
      return { changes, wrong };
    },
  };
}

/** The same "random" numbers at every draw and in every device: the class sees the teacher's screen. */
function steadyChance(): void {
  let seed = 0;
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** What Claude wrote comes right after this, in the same script. */
export function startHand(): void {
  const hand = handOf();
  const say = (said: FromHand) => postMessage(said);
  steadyChance();
  Object.assign(self, { tela: hand.tela });
  self.onmessage = ({ data }: MessageEvent<ToHand>) => {
    steadyChance();
    say(hand.draw(data.levers));
  };
  queueMicrotask(() => say(hand.setting()));
}
