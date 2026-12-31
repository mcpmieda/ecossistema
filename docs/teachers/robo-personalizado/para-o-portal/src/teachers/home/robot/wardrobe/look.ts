import {
  HELLOS,
  isNone,
  PRINT_PIECES,
  SLOTS,
  slotOf,
  type Piece,
  type SlotId,
  type Style,
  type Worn,
} from './catalog';

/* What a teacher made of the robot: small enough to go in a column of the teacher's account. */

export type Look = {
  name: string;
  /** What it says when it greets. */
  phrase: string;
  hello: string;
  worn: Readonly<Record<SlotId, Worn>>;
};
/** As it is kept: only what is not as the school's robot. */
export type KeptLook = {
  v: 1;
  name?: string;
  phrase?: string;
  hello?: string;
  worn?: Partial<Record<SlotId, readonly string[]>>;
};

export const NAME_MAX = 14;
export const PHRASE_MAX = 40;
/** A colour as it is written; a piece without one keeps an empty text. */
const COLOR = /^#[\da-f]{6}$/i;

export const wornOf = ({ id, a = '', b = '' }: Piece, print = 'liso'): Worn => [id, a, b, print];
const first = (slot: SlotId) => wornOf(slotOf(slot).pieces[0]!);
/** The robot as the school has it. */
export const SCHOOL_LOOK: Look = {
  name: '',
  phrase: '',
  hello: 'acenar',
  worn: Object.fromEntries(SLOTS.map(({ id }) => [id, first(id)])) as Record<SlotId, Worn>,
};

const line = (value: unknown, most: number) =>
  typeof value === 'string'
    ? value
        // Nothing that is not seen, and one space at a time.
        .replace(/[\p{C}\p{Z}]+/gu, ' ')
        .trimStart()
        .slice(0, most)
    : '';
/** Whatever comes from outside, turned into a look that exists: what is not known is as the school's.
 * The same on the page and on the server. */
export function readLook(kept: unknown): Look {
  const { name, phrase, hello, worn } = (
    kept && typeof kept === 'object' ? kept : {}
  ) as Record<string, unknown>;
  const all = (worn && typeof worn === 'object' ? worn : {}) as Record<string, unknown>;
  return {
    name: line(name, NAME_MAX),
    phrase: line(phrase, PHRASE_MAX),
    hello: HELLOS.some(([id]) => id === hello) ? (hello as string) : SCHOOL_LOOK.hello,
    worn: Object.fromEntries(
      SLOTS.map(({ id: slot, pieces, prints }) => {
        const [id, a, b, print] = Array.isArray(all[slot]) ? (all[slot] as unknown[]) : [];
        const piece = pieces.find((one) => one.id === id);
        if (!piece) return [slot, first(slot)];
        const color = (value: unknown, own = '') =>
          own && typeof value === 'string' && COLOR.test(value) ? value.toLowerCase() : own;
        const isPrint = prints && PRINT_PIECES.some((one) => one.id === print);
        // The first cape had another colour inside, and no ribbon: who kept it as it came has it as it comes now.
        const isFirstCape = piece.id === 'capa' && String([a, b]) === '#b8140b,#7e0d07';
        if (isFirstCape) return [slot, wornOf(piece)];
        return [
          slot,
          [piece.id, color(a, piece.a), color(b, piece.b), isPrint ? (print as string) : 'liso'],
        ];
      }),
    ) as Record<SlotId, Worn>,
  };
}
export function keepLook({ name, phrase, hello, worn }: Look): KeptLook {
  const changed = SLOTS.filter(({ id }) => String(worn[id]) !== String(SCHOOL_LOOK.worn[id]));
  return {
    v: 1,
    ...(name.trim() && { name: name.trim() }),
    ...(phrase.trim() && { phrase: phrase.trim() }),
    ...(hello !== SCHOOL_LOOK.hello && { hello }),
    ...(changed.length && {
      worn: Object.fromEntries(changed.map(({ id }) => [id, worn[id]])) as KeptLook['worn'],
    }),
  };
}
export const sameLook = (one: Look, other: Look) =>
  one.name.trim() === other.name.trim() &&
  one.phrase.trim() === other.phrase.trim() &&
  one.hello === other.hello &&
  SLOTS.every(({ id }) => String(one.worn[id]) === String(other.worn[id]));

/* ---- Ready looks ----------------------------------------------------------------------------------- */
type Ready = {
  id: string;
  name: string;
  style: Style;
  /** The colours of a piece may be left out: they are its own. */
  worn: Partial<Record<SlotId, readonly [id: string, a?: string, b?: string, print?: string]>>;
};
const made = ({ worn }: Pick<Ready, 'worn'>) =>
  readLook({
    worn: Object.fromEntries(
      Object.entries(worn).map(([slot, [id, a, b, print]]) => {
        const piece = slotOf(slot as SlotId).pieces.find((one) => one.id === id);
        if (!piece) throw new Error(`${slot}: ${id}`);
        return [slot, [id, a ?? piece.a, b ?? piece.b, print ?? 'liso']];
      }),
    ),
  });
const READY: readonly Ready[] = [
  { id: 'escola', name: 'Da escola', style: 'n', worn: {} },
  {
    id: 'cientista', name: 'Cientista', style: 'n',
    worn: { pintura: ['liso', '#19b5c4'], olho: ['bola', '#27a567'], cabelo: ['espetado', '#e8e6e1'], oculos: ['redondo', '#17181f'], cima: ['jaleco', '#ffffff', '#8ccf4d'], baixo: ['jeans'], sapato: ['tenis', '#8ccf4d', '#17181f'], broche: ['ciencias'], mao: ['lupa'], cenario: ['laboratorio'], tela: ['onda', '#c8ff4a'], bicho: ['robozinho'] },
  },
  {
    id: 'artista', name: 'Artista', style: 'f',
    worn: { pintura: ['liso', '#ff9b2e'], olho: ['brilhante', '#7b3fd0'], cilios: ['delicados'], cabelo: ['ondulado', '#a8321f'], chapeu: ['boina', '#2d3290', '#1b1f66'], cima: ['avental', '#d9a679', '#ffffff'], baixo: ['jeans', '#4f7dc4'], sapato: ['cano-alto', '#ffd43b', '#e0384a'], broche: ['arte'], mao: ['pincel'], tela: ['sorriso'], bicho: ['gato'], cenario: ['jardim'] },
  },
  {
    id: 'elegante', name: 'Elegante', style: 'm',
    worn: { pintura: ['liso', '#2d3290'], acabamento: ['metalico'], metal: ['ouro'], olho: ['redondo', '#f3b93b'], cabelo: ['curto', '#17130f'], barba: ['curta', '#17130f'], sobrancelha: ['grossa'], oculos: ['quadrado'], cima: ['blazer', '#2b2f45', '#ffffff', 'risca'], baixo: ['social'], sapato: ['social'], pescoco: ['borboleta', '#b8140b'], mao: ['pasta'], cenario: ['portal'] },
  },
  {
    id: 'florida', name: 'Primavera', style: 'f',
    worn: { pintura: ['liso', '#ffb3cf'], acabamento: ['perolado'], metal: ['rose'], painel: ['cor', '#fff6ea', '#ff6f9f'], olho: ['gatinho', '#8ccf4d'], cilios: ['volumosos'], bochecha: ['blush'], cabelo: ['liso', '#e0b061'], chapeu: ['flores', '#ff6f9f', '#ffd43b'], brinco: ['perola'], cima: ['vestido', '#ffffff', '#ff6f9f', 'floral'], sapato: ['sapatilha'], mao: ['buque'], costas: ['borboleta'], bicho: ['passarinho'], cenario: ['jardim'], tela: ['coracoes'] },
  },
  {
    id: 'atleta', name: 'Atleta', style: 'm',
    worn: { pintura: ['liso', '#27a567'], olho: ['digital', '#ffd43b'], cabelo: ['raspado'], chapeu: ['testeira'], cima: ['time', '#ffd43b', '#27a567'], baixo: ['bermuda', '#2d3290', '#17181f'], sapato: ['corrida', '#e0384a', '#ffd43b'], pescoco: ['medalha'], broche: ['educacao-fisica'], mao: ['bola'], cenario: ['quadra'], tela: ['batimento', '#c8ff4a'] },
  },
  {
    id: 'black', name: 'Black power', style: 'f',
    worn: { pintura: ['liso', '#7b3fd0'], metal: ['ouro'], olho: ['brilhante', '#ff9b2e'], cilios: ['gatinho'], cabelo: ['black'], brinco: ['argola'], cima: ['babados', '#ee6a26', '#ffd43b', 'mosaico'], baixo: ['boca', '#ee6a26', '#ffd43b'], sapato: ['salto', '#ffd43b', '#17181f'], pescoco: ['corrente'], oculos: ['redondo', '#f3b93b', '#ff9b2e'], mao: ['microfone', '#f3b93b', '#17181f'], cenario: ['palco'], tela: ['equalizador', '#ff9b2e'] },
  },
  {
    id: 'sertanejo', name: 'Sertão', style: 'm',
    worn: { pintura: ['liso', '#c46f45'], acabamento: ['fosco'], olho: ['redondo', '#8a4b26'], barba: ['bigode', '#17130f'], chapeu: ['sertanejo'], cima: ['colete', '#8a4b26', '#f3e6cc'], baixo: ['jeans', '#2d4a80'], sapato: ['peao'], pescoco: ['lenco', '#b8140b', '#ffffff', 'liso'], costas: ['violao'], bicho: ['cachorro'], cenario: ['por-do-sol'] },
  },
  {
    id: 'rock', name: 'Rock', style: 'm',
    worn: { pintura: ['liso', '#17181f'], acabamento: ['espelhado'], metal: ['grafite'], painel: ['cor', '#4b4f5c', '#e0384a'], olho: ['camera', '#e0384a'], cabelo: ['moicano', '#17130f', '#e0384a'], oculos: ['aviador', '#d9dde4', '#17181f'], cima: ['jaqueta'], baixo: ['jeans', '#23242c', '#17181f'], sapato: ['coturno'], pescoco: ['corda', '#d9dde4'], costas: ['violao', '#17181f', '#e0384a'], cenario: ['neon'], tela: ['equalizador', '#ff5a4d'] },
  },
  {
    id: 'rainha', name: 'Realeza', style: 'f',
    worn: { pintura: ['liso', '#c13bb0'], acabamento: ['glitter'], metal: ['ouro'], olho: ['coracao', '#ff6f9f'], cilios: ['boneca'], cabelo: ['cacheado', '#8a5230'], chapeu: ['coroa'], brinco: ['brilhante'], cima: ['vestido-longo', '#7b3fd0', '#f3b93b'], pescoco: ['perolas'], mao: ['varinha'], costas: ['capa', '#d1152f', '#fff6ea'], cenario: ['palco'], tela: ['estrelas'] },
  },
  {
    id: 'leitora', name: 'Biblioteca', style: 'f',
    worn: { pintura: ['liso', '#0f8f7f'], olho: ['redondo', '#8a4b26'], cilios: ['delicados'], cabelo: ['coque', '#5d3620', '#e0384a'], oculos: ['gatinho', '#e0384a', '#cfeaff'], cima: ['sueter', '#f3e6cc', '#b8140b', 'losangos'], baixo: ['pregas', '#b8140b', '#ffffff', 'xadrez'], sapato: ['social', '#8a4b26', '#38221a'], broche: ['livro'], mao: ['livro', '#b8140b', '#f3b93b'], bicho: ['coruja'], cenario: ['biblioteca'], tela: ['sorriso', '#ffffff'] },
  },
  {
    id: 'espaco', name: 'Espaço', style: 'n',
    worn: { pintura: ['liso', '#f4f4f2'], metal: ['azul'], painel: ['cor', '#a7adb8', '#ff7a2e'], olho: ['galaxia', '#7b3fd0'], cima: ['astronauta'], sapato: ['bota', '#a7adb8', '#ee6a26'], costas: ['jato'], antena: ['planeta'], bicho: ['drone'], cenario: ['noite'], tela: ['estrelas', '#19d3ff'] },
  },
  {
    id: 'praia', name: 'Férias', style: 'n',
    worn: { pintura: ['liso', '#ffd43b'], olho: ['redondo', '#19b5c4'], oculos: ['estrela'], chapeu: ['palha'], cima: ['regata', '#19b5c4', '#ffffff', 'folhagem'], baixo: ['bermuda', '#ff7a2e', '#ffffff', 'ondas'], sapato: ['chinelo'], pescoco: ['havaiano'], mao: ['sorvete'], bicho: ['arara'], cenario: ['praia'], tela: ['onda', '#19d3ff'] },
  },
  {
    id: 'colecao', name: 'Moletom', style: 'n',
    worn: { pintura: ['liso', '#4fb4ff'], olho: ['estrela', '#ff9b2e'], cabelo: ['franja', '#17130f'], chapeu: ['fone'], cima: ['moletom', '#23242c', '#19d3ff'], baixo: ['esporte'], sapato: ['cano-alto', '#ffffff', '#e0384a'], mao: ['celular'], costas: ['mochila', '#e0384a', '#17181f'], tela: ['jogo'], bicho: ['robozinho'], cenario: ['neon'] },
  },
  {
    id: 'cordel', name: 'Chita', style: 'f',
    worn: { pintura: ['liso', '#e0384a'], olho: ['flor', '#ff6f9f'], cilios: ['delicados'], cabelo: ['trancas', '#17130f', '#ffd43b'], chapeu: ['laco', '#ffd43b'], bochecha: ['bolinha', '#ff9db0'], cima: ['bufante', '#ffffff', '#ffd43b'], baixo: ['rodada', '#e0384a', '#ffd43b', 'chita'], sapato: ['sapatilha', '#ffd43b', '#e0384a'], mao: ['flor'], cenario: ['festa'], tela: ['coracoes', '#ffe14a'] },
  },
  {
    id: 'formado', name: 'Formatura', style: 'n',
    worn: { pintura: ['liso', '#b8140b'], olho: ['brilhante', '#2f6fe0'], chapeu: ['formatura'], cima: ['social', '#ffffff', '#ffffff'], baixo: ['social'], sapato: ['social', '#17181f', '#17181f'], pescoco: ['gravata', '#2d3290', '#ffffff', 'liso'], costas: ['capa', '#17181f', '#b8140b'], mao: ['trofeu'], bicho: ['coruja'], cenario: ['festa'] },
  },
];
export const READY_LOOKS = READY.map(({ id, name, style, worn }) => ({
  id,
  name,
  style,
  look: made({ worn }),
}));

/* ---- A look drawn by lot ----------------------------------------------------------------------------- */
/** How often each place is filled; the ones left out always are. */
const OFTEN: Partial<Record<SlotId, number>> = {
  cilios: 0.6, sobrancelha: 0.3, sombra: 0.25, bochecha: 0.3, cabelo: 0.8, barba: 0.35, chapeu: 0.5,
  oculos: 0.4, antena: 0.6, brinco: 0.4, cima: 0.95, baixo: 0.95, sapato: 0.95, pescoco: 0.35,
  broche: 0.5, costas: 0.3, mao: 0.55, bicho: 0.55,
};
/** Colours that go together: the robot's, its clothes', and what stands out. */
const TRIOS = [
  ['#2d3290', '#e0384a', '#ffd43b'], ['#19b5c4', '#ff7a2e', '#ffffff'], ['#7b3fd0', '#ffd43b', '#ff6f9f'],
  ['#b8140b', '#2d3290', '#ffffff'], ['#0f8f7f', '#f3e6cc', '#ee6a26'], ['#ffb3cf', '#7b3fd0', '#ffffff'],
  ['#ffd43b', '#17181f', '#e0384a'], ['#4fb4ff', '#ffffff', '#e0384a'], ['#27a567', '#ffd43b', '#2d3290'],
  ['#ff9b2e', '#2d3290', '#ffffff'], ['#17181f', '#33d6a6', '#ffffff'], ['#c13bb0', '#19b5c4', '#ffd43b'],
] as const;

/** Another look, of the style asked for. What the teacher locked stays, and so do the name and the
 * phrase. */
export function shuffleLook(
  now: Look,
  style: Style | null,
  locked: ReadonlySet<SlotId> = new Set(),
  random: () => number = Math.random,
): Look {
  const oneOf = <T>(all: readonly T[]) => all[Math.floor(random() * all.length)]!;
  const [paint, cloth, accent] = oneOf(TRIOS);
  const fits = (piece: Piece) => !style || piece.style === style || piece.style === 'n';
  const hair = oneOf(slotOf('cabelo').colors!.slice(0, 10));
  const worn = Object.fromEntries(
    SLOTS.map(({ id: slot, pieces, prints, tints }) => {
      if (locked.has(slot)) return [slot, now.worn[slot]];
      if (random() > (OFTEN[slot] ?? 1)) return [slot, first(slot)];
      const all = pieces.filter((piece) => !isNone(piece.id) && fits(piece));
      // What is only of the style asked for comes more often.
      const own = all.filter((piece) => piece.style === style);
      if (!all.length) return [slot, first(slot)];
      const piece = oneOf(own.length && random() < 0.6 ? own : all);
      const [id, a, b] = wornOf(piece);
      if (slot === 'pintura') return [slot, random() < 0.72 ? ['liso', paint, accent, 'liso'] : [id, paint, accent, 'liso']];
      if (slot === 'painel') return [slot, ['cor', random() < 0.5 ? '#f3e6cc' : '#ffffff', accent, 'liso']];
      if (slot === 'acabamento') return [slot, wornOf(random() < 0.5 ? pieces[0]! : piece)];
      if (slot === 'cabelo' || slot === 'barba' || slot === 'sobrancelha') return [slot, [id, a && hair, b && accent, 'liso']];
      if (!prints || !tints) return [slot, [id, a, b, 'liso']];
      const print = random() < 0.4 ? oneOf(PRINT_PIECES.filter(fits)).id : 'liso';
      return [slot, [id, a && (slot === 'cima' ? cloth : random() < 0.5 ? accent : cloth), b && accent, print]];
    }),
  ) as Record<SlotId, Worn>;
  return readLook({ ...now, worn });
}

/** How many robots can be made, colours apart. */
export const waysToDress = () =>
  SLOTS.reduce((ways, { pieces, prints }) => ways * BigInt(pieces.length * (prints ? PRINT_PIECES.length : 1)), 1n);
