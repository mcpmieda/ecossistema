import type { Finish, Metal } from './fabric';

/*
 * Everything the teacher can choose, as it is told on the screen. This file knows nothing of 3D: the
 * screen and the server read it too. An id is never changed once somebody may have kept it.
 */

/** Which filter shows it first; none of them hides it from anybody. */
export type Style = 'f' | 'm' | 'n';
export type Piece = {
  id: string;
  name: string;
  style: Style;
  /** Its colours when it is taken; none where it has only one, or no colour of its own. */
  a?: string;
  b?: string;
};
/** What is in a place: which piece, its two colours and what is printed on it. */
export type Worn = readonly [id: string, a: string, b: string, print: string];

const all = (style: Style, ...pieces: readonly (readonly [string, string, string?, string?])[]) =>
  pieces.map(([id, name, a, b]): Piece => ({ id, name, style, a, b }));
const NONE = 'nenhum';
const none = (name = 'Nenhum'): Piece => ({ id: NONE, name, style: 'n' });
export const isNone = (id: string) => id === NONE;

const GOLD = '#f3b93b';
const RED = '#b8140b';
export const PALETTE = [
  '#b8140b', '#e0384a', '#ff6f9f', '#ffb3cf', '#c13bb0', '#7b3fd0', '#b79bff', '#2d3290',
  '#2f6fe0', '#4fb4ff', '#19b5c4', '#0f8f7f', '#27a567', '#8ccf4d', '#ffd43b', '#ff9b2e',
  '#ee6a26', '#8a4b26', '#d9a679', '#f3e6cc', '#ffffff', '#a7adb8', '#4b4f5c', '#17181f',
] as const;
export const HAIR_COLORS = [
  '#17130f', '#38221a', '#5d3620', '#8a5230', '#b9773a', '#e0b061', '#f4dca0', '#e8e6e1',
  '#9a9ca3', '#a8321f', '#d9542b', '#ff7fb0', '#c13bb0', '#7b3fd0', '#2f6fe0', '#19b5c4',
] as const;
const METAL_COLORS = [GOLD, '#d9dde4', '#e8a596', '#4a4e57', '#c46f45', '#b79bff', '#4fb4ff', '#ff6f9f'] as const;

export type SlotId =
  | 'pintura' | 'acabamento' | 'metal' | 'painel'
  | 'olho' | 'cilios' | 'sobrancelha' | 'sombra' | 'bochecha' | 'boca'
  | 'cabelo' | 'barba'
  | 'chapeu' | 'oculos' | 'antena' | 'brinco'
  | 'cima' | 'baixo'
  | 'sapato'
  | 'pescoco' | 'broche' | 'costas' | 'mao'
  | 'bicho'
  | 'cenario'
  | 'tela';
export type Slot = {
  id: SlotId;
  name: string;
  pieces: readonly Piece[];
  /** What each of its colours is of; none, and it is not asked. */
  tints?: readonly [a: string, b?: string];
  colors?: readonly string[];
  /** The cloth of the piece takes a print. */
  prints?: boolean;
  /** What it changes is on every robot: only what is written as the first piece is of the school's. */
};
export type Tab = { id: string; name: string; look: Focus; slots: readonly Slot[] };
/** Where the camera goes while the teacher chooses. */
export type Focus = 'all' | 'head' | 'face' | 'body' | 'feet' | 'back' | 'pet';

/* ---- Prints, as pieces ------------------------------------------------------------------------------ */
export const PRINT_PIECES: readonly Piece[] = [
  { id: 'liso', name: 'Liso', style: 'n' },
  ...all('n', ['listras', 'Listras', '#2f6fe0', '#ffffff'], ['marinheiro', 'Marinheiro', '#ffffff', '#2d3290'], ['xadrez', 'Xadrez', '#b8140b', '#17181f'], ['bolas', 'Bolas', '#19b5c4', '#ffd43b'], ['ondas', 'Ondas', '#2f6fe0', '#4fb4ff'], ['ziguezague', 'Zigue-zague', '#7b3fd0', '#ffd43b'], ['estrelas', 'Estrelas', '#2d3290', '#ffd43b'], ['mosaico', 'Mosaico', '#19b5c4', '#ee6a26'], ['bandeirolas', 'Bandeirolas', '#2d3290', '#e0384a'], ['contas', 'Contas', '#0f8f7f', '#ffffff'], ['letras', 'Letras', '#2f6fe0', '#ffffff'], ['notas', 'Notas musicais', '#7b3fd0', '#ffffff'], ['caderno', 'Caderno', '#ffffff', '#4fb4ff'], ['folhagem', 'Folhagem', '#f3e6cc', '#27a567']),
  ...all('f', ['bolinhas', 'Bolinhas', '#e0384a', '#ffffff'], ['floral', 'Floral', '#ffffff', '#ff6f9f'], ['chita', 'Chita', '#e0384a', '#ff6f9f'], ['coracoes', 'Corações', '#ffb3cf', '#e0384a'], ['vichy', 'Vichy', '#ffffff', '#ff6f9f'], ['onca', 'Onça', '#e0b061', '#38221a'], ['zebra', 'Zebra', '#ffffff', '#17181f']),
  ...all('m', ['risca', 'Risca de giz', '#2b2f45', '#c9cfe0'], ['losangos', 'Losangos', '#2d3290', '#b8140b'], ['tabuleiro', 'Quadriculado', '#ffffff', '#17181f'], ['camuflado', 'Camuflado', '#7d8a55', '#44512f'], ['raios', 'Raios', '#17181f', '#ffd43b'], ['circuito', 'Circuito', '#0b3b3f', '#33d6a6']),
];
const FINISH_PIECES: readonly (Piece & { id: Finish })[] = [
  { id: 'brilhante', name: 'Brilhante', style: 'n' },
  { id: 'fosco', name: 'Fosco', style: 'n' },
  { id: 'metalico', name: 'Metálico', style: 'n' },
  { id: 'espelhado', name: 'Espelhado', style: 'n' },
  { id: 'perolado', name: 'Perolado', style: 'n' },
  { id: 'glitter', name: 'Glitter', style: 'n' },
];
const METAL_PIECES: readonly (Piece & { id: Metal })[] = [
  { id: 'cromo', name: 'Cromado', style: 'n' },
  { id: 'grafite', name: 'Grafite', style: 'n' },
  { id: 'ouro', name: 'Dourado', style: 'n' },
  { id: 'rose', name: 'Rosé', style: 'n' },
  { id: 'cobre', name: 'Cobre', style: 'n' },
  { id: 'branco', name: 'Branco', style: 'n' },
  { id: 'azul', name: 'Azul', style: 'n' },
  { id: 'lilas', name: 'Lilás', style: 'n' },
  { id: 'esmeralda', name: 'Esmeralda', style: 'n' },
];

export const TABS: readonly Tab[] = [
  {
    id: 'cores',
    name: 'Cores',
    look: 'all',
    slots: [
      { id: 'pintura', name: 'Pintura', pieces: PRINT_PIECES.map((piece) => (piece.id === 'liso' ? { ...piece, a: RED, b: '#ffffff' } : piece)), tints: ['Cor', 'Estampa'] },
      { id: 'acabamento', name: 'Brilho', pieces: FINISH_PIECES },
      { id: 'metal', name: 'Braços e pernas', pieces: METAL_PIECES },
      { id: 'painel', name: 'Painel e garras', pieces: [{ id: 'cor', name: 'Cores', style: 'n', a: '#e6d6b8', b: '#ee6a26' }], tints: ['Painel', 'Garras'] },
    ],
  },
  {
    id: 'olhar',
    name: 'Olhar',
    look: 'face',
    slots: [
      {
        id: 'olho',
        name: 'Olho',
        tints: ['Cor'],
        pieces: [
          ...all('n', ['redondo', 'Clássico', '#2f86ff'], ['brilhante', 'Brilhante', '#7b3fd0'], ['estrela', 'Estrela', '#ff9b2e'], ['galaxia', 'Galáxia', '#7b3fd0'], ['espiral', 'Espiral', '#e0384a'], ['bola', 'Desenho', '#19b5c4'], ['arco-iris', 'Arco-íris', '#2d3290']),
          ...all('f', ['gatinho', 'Gatinho', '#8ccf4d'], ['coracao', 'Coração', '#ff6f9f'], ['flor', 'Flor', '#ff6f9f']),
          ...all('m', ['digital', 'Digital', '#33d6a6'], ['camera', 'Câmera', '#4fb4ff']),
        ],
      },
      { id: 'cilios', name: 'Cílios', tints: ['Cor'], pieces: [none(), ...all('f', ['delicados', 'Delicados', '#17181f'], ['volumosos', 'Volumosos', '#17181f'], ['gatinho', 'Gatinho', '#17181f'], ['boneca', 'Boneca', '#17181f'])] },
      { id: 'sobrancelha', name: 'Sobrancelha', tints: ['Cor'], colors: HAIR_COLORS, pieces: [none('Nenhuma'), ...all('n', ['reta', 'Reta', '#38221a']), ...all('f', ['arqueada', 'Arqueada', '#38221a']), ...all('m', ['grossa', 'Grossa', '#17130f'], ['desafio', 'Desafio', '#17130f'])] },
      { id: 'sombra', name: 'Pálpebra', tints: ['Cor'], pieces: [none('Da pintura'), ...all('f', ['cor', 'Colorida', '#c13bb0'])] },
      { id: 'bochecha', name: 'Bochecha', tints: ['Cor', 'Outra'], pieces: [none('Nenhuma'), ...all('f', ['blush', 'Blush', '#ff6f9f'], ['coracao', 'Coração', '#e0384a'], ['bigodes', 'Gatinho', '#4b4f5c']), ...all('n', ['bolinha', 'Bolinha', '#ff9db0'], ['sardas', 'Sardas', '#a8623a'], ['estrela', 'Estrela', '#ffb72e']), ...all('m', ['riscos', 'Torcida', '#27a567', '#ffd43b'])] },
      // Its mouth is always its own, a row of lights: only their colour is chosen.
      { id: 'boca', name: 'Boca', tints: ['Luz'], pieces: [{ id: 'luzes', name: 'Luzes', style: 'n', a: '#39c9d6' }] },
    ],
  },
  {
    id: 'cabelo',
    name: 'Cabelo',
    look: 'head',
    slots: [
      {
        id: 'cabelo',
        name: 'Cabelo',
        tints: ['Cor', 'Enfeite'],
        colors: HAIR_COLORS,
        pieces: [
          none(),
          ...all('f', ['liso', 'Liso comprido', '#38221a'], ['ondulado', 'Ondulado', '#8a5230'], ['cacheado', 'Cacheado', '#17130f'], ['chanel', 'Chanel', '#5d3620'], ['rabo', 'Rabo de cavalo', '#e0b061', '#e0384a'], ['chiquinhas', 'Maria-chiquinha', '#d9542b', '#ffffff'], ['trancas', 'Tranças', '#38221a', '#ff6f9f'], ['coque', 'Coque', '#5d3620', '#d9a679'], ['coques', 'Dois coques', '#17130f', '#ff6f9f']),
          ...all('n', ['black', 'Black power', '#17130f'], ['cachinhos', 'Cachinhos', '#38221a'], ['dreads', 'Dreads', '#38221a'], ['franja', 'Franja de lado', '#17130f']),
          ...all('m', ['curto', 'Social', '#38221a'], ['topete', 'Topete', '#5d3620'], ['raspado', 'Raspado', '#17130f'], ['espetado', 'Espetado', '#17130f'], ['moicano', 'Moicano', '#17130f', '#e0384a']),
        ],
      },
      { id: 'barba', name: 'Barba', tints: ['Cor'], colors: HAIR_COLORS, pieces: [none('Nenhuma'), ...all('m', ['bigode', 'Bigode', '#38221a'], ['curvado', 'Bigode curvado', '#17130f'], ['escovao', 'Bigodão', '#38221a'], ['cavanhaque', 'Cavanhaque', '#38221a'], ['curta', 'Barba curta', '#38221a'], ['cheia', 'Barba cheia', '#5d3620'], ['comprida', 'Barba comprida', '#e8e6e1'])] },
    ],
  },
  {
    id: 'cabeca',
    name: 'Cabeça',
    look: 'head',
    slots: [
      {
        id: 'chapeu',
        name: 'Chapéu',
        tints: ['Cor', 'Detalhe'],
        pieces: [
          none(),
          ...all('n', ['bone', 'Boné', '#2d3290', '#e0384a'], ['gorro', 'Gorro', '#0f8f7f', '#f3e6cc'], ['palha', 'Palha', '#e8c173', '#b8140b'], ['formatura', 'Formatura', '#17181f', GOLD], ['fone', 'Fone', '#f4f4f2', '#19d3ff'], ['turbante', 'Turbante', '#ee6a26', '#ffd43b'], ['festa', 'Festa', '#7b3fd0', '#ffd43b'], ['chef', 'Chef', '#ffffff', '#e0384a'], ['capacete', 'Capacete', '#ffd43b', '#17181f'], ['bandana', 'Bandana', '#b8140b', '#ffffff'], ['testeira', 'Testeira', '#ffffff', '#e0384a'], ['viseira', 'Viseira', '#ffffff', '#2f6fe0'], ['coroa', 'Coroa', GOLD, '#d1152f']),
          ...all('f', ['laco', 'Laço', '#ff6f9f'], ['lacinho', 'Lacinho', '#e0384a'], ['faixa', 'Faixa', '#19b5c4'], ['tiara', 'Tiara', '#d9dde4', '#4fb4ff'], ['flores', 'Flores', '#ff6f9f', '#ffd43b'], ['sol', 'Praia', '#f3e6cc', '#e0384a'], ['boina', 'Boina', '#b8140b', '#7e0d07'], ['gato', 'Orelhas de gato', '#17181f', '#ffb3cf'], ['coelho', 'Orelhas de coelho', '#ffffff', '#ffb3cf'], ['aureola', 'Auréola', '#ffd95e']),
          ...all('m', ['bone-tras', 'Boné para trás', '#b8140b', '#17181f'], ['panama', 'Panamá', '#f3e6cc', '#2b2f45'], ['vaqueiro', 'Vaqueiro', '#8a4b26', '#38221a'], ['sertanejo', 'Sertanejo', '#9a5a2e', '#f3e6cc'], ['cartola', 'Cartola', '#17181f', '#b8140b']),
        ],
      },
      {
        id: 'oculos',
        name: 'Óculos',
        tints: ['Armação', 'Lente'],
        pieces: [
          none(),
          ...all('n', ['redondo', 'Redondo', GOLD, '#cfeaff'], ['quadrado', 'Quadrado', '#17181f', '#cfeaff'], ['hexagono', 'Hexagonal', '#d9dde4', '#cfeaff'], ['leitura', 'Leitura', '#7e0d07', '#cfeaff'], ['estrela', 'Estrela', '#ffd43b', '#ee6a26']),
          ...all('f', ['gatinho', 'Gatinho', '#e0384a', '#cfeaff'], ['coracao', 'Coração', '#ff6f9f', '#e0384a'], ['flor', 'Flor', '#ffffff', '#ffb72e']),
          ...all('m', ['aviador', 'Aviador', GOLD, '#2b3a2e'], ['visor', 'Esportivo', '#17181f', '#ff7a2e'], ['monoculo', 'Monóculo', GOLD, '#cfeaff']),
        ],
      },
      { id: 'antena', name: 'Antena', tints: ['Cor', 'Detalhe'], pieces: [{ id: 'bolinha', name: 'Bolinha', style: 'n', a: '#f58aa6' }, ...all('n', ['estrela', 'Estrela', '#ffd43b'], ['lampada', 'Lâmpada', '#ffd95e'], ['lapis', 'Lápis', '#ffc928'], ['maca', 'Maçã', '#d1152f', '#3f9e55'], ['nota', 'Nota musical', '#7b3fd0'], ['catavento', 'Cata-vento', '#e0384a', '#4fb4ff'], ['planeta', 'Planeta', '#ee6a26', '#ffd95e'], ['gota', 'Gota', '#4fb4ff'], ['lua', 'Lua', '#ffe9a8'], ['sol', 'Sol', '#ffd43b', '#ff9b2e']), ...all('f', ['coracao', 'Coração', '#e0384a'], ['flor', 'Flor', '#ff6f9f', '#ffd43b'], ['borboleta', 'Borboleta', '#7b3fd0', '#ffd43b'], ['pompom', 'Pompom', '#ffb3cf']), ...all('m', ['raio', 'Raio', '#ffd43b'])] },
      { id: 'brinco', name: 'Brinco', tints: ['Cor', 'Detalhe'], pieces: [none(), ...all('n', ['argola', 'Argola', GOLD], ['brilhante', 'Brilhante', '#cfeaff'], ['pena', 'Pena', '#19b5c4', GOLD]), ...all('f', ['perola', 'Pérola', '#fbf4ea'], ['coracao', 'Coração', '#e0384a'], ['estrela', 'Estrela', '#ffd43b'], ['gota', 'Gota', '#27a567'], ['franja', 'Franja', '#e0384a'])] },
    ],
  },
  {
    id: 'roupa',
    name: 'Roupa',
    look: 'body',
    slots: [
      {
        id: 'cima',
        name: 'Parte de cima',
        tints: ['Cor', 'Detalhe'],
        prints: true,
        pieces: [
          none('Nenhuma'),
          ...all('n', ['camiseta', 'Camiseta', '#2f6fe0', '#ffffff'], ['jaleco', 'Jaleco', '#ffffff', '#4fb4ff'], ['moletom', 'Moletom', '#7b3fd0', '#ffffff'], ['sueter', 'Suéter', '#b8140b', '#f3e6cc'], ['avental', 'Avental de arte', '#d9a679', '#ffffff'], ['jardineira', 'Jardineira', '#3f66b0', '#ffd43b'], ['regata', 'Regata', '#ffd43b', '#ffffff'], ['jaqueta', 'Jaqueta', '#23242c', '#ffffff'], ['astronauta', 'Astronauta', '#f4f4f2', '#ee6a26']),
          ...all('f', ['vestido', 'Vestido rodado', '#e0384a', '#ffffff'], ['vestido-longo', 'Vestido longo', '#7b3fd0', GOLD], ['tubinho', 'Tubinho', '#17181f', '#ffffff'], ['bufante', 'Manga bufante', '#ffb3cf', '#ffffff'], ['babados', 'Ombro com babado', '#ffffff', '#ff6f9f']),
          ...all('m', ['social', 'Camisa social', '#a9cdf5', '#ffffff'], ['polo', 'Polo', '#2d3290', '#ffffff'], ['time', 'Camisa de time', '#27a567', '#ffd43b'], ['suspensorio', 'Suspensório', '#ffffff', '#b8140b'], ['colete', 'Colete', '#4b4f5c', '#ffffff'], ['blazer', 'Blazer', '#2b2f45', '#ffffff']),
        ],
      },
      {
        id: 'baixo',
        name: 'Parte de baixo',
        tints: ['Cor', 'Detalhe'],
        prints: true,
        pieces: [
          none('Nenhuma'),
          ...all('n', ['jeans', 'Jeans', '#3d62a8', '#6b4226'], ['esporte', 'Esportiva', '#17181f', '#ffffff'], ['bermuda', 'Bermuda', '#d9a679', '#6b4226'], ['boca', 'Boca de sino', '#ee6a26', '#6b4226']),
          ...all('f', ['rodada', 'Saia rodada', '#ff6f9f', '#ffffff'], ['pregas', 'Saia de pregas', '#2d3290', '#ffffff'], ['lapis', 'Saia lápis', '#17181f', '#e0384a'], ['longa', 'Saia longa', '#0f8f7f', '#ffd43b'], ['camadas', 'Saia de babados', '#ffffff', '#ff6f9f'], ['bailarina', 'Bailarina', '#ffb3cf', '#ffffff']),
          ...all('m', ['social', 'Social', '#2b2f45', '#17181f'], ['cargo', 'Cargo', '#6f7550', '#38221a']),
        ],
      },
    ],
  },
  {
    id: 'pes',
    name: 'Pés',
    look: 'feet',
    slots: [
      {
        id: 'sapato',
        name: 'Calçado',
        tints: ['Cor', 'Detalhe'],
        pieces: [
          none(),
          ...all('n', ['tenis', 'Tênis', '#e0384a', '#2d3290'], ['cano-alto', 'Cano alto', '#17181f', '#ffd43b'], ['corrida', 'Corrida', '#19b5c4', '#ff7a2e'], ['bota', 'Bota', '#8a4b26', '#38221a'], ['coturno', 'Coturno', '#17181f', '#2b2f36'], ['chinelo', 'Chinelo', '#27a567', '#ffd43b'], ['sandalia', 'Sandália', '#8a4b26', '#38221a'], ['patins', 'Patins', '#ffffff', '#ff6f9f'], ['galocha', 'Galocha', '#ffd43b', '#17181f'], ['pantufa', 'Pantufa', '#f4f0ea', '#ffb3cf']),
          ...all('f', ['salto', 'Salto alto', '#d1152f', '#17181f'], ['sapatilha', 'Sapatilha', '#ffb3cf', '#e0384a']),
          ...all('m', ['social', 'Social', '#38221a', '#17181f'], ['peao', 'Peão', '#9a5a2e', '#38221a']),
        ],
      },
    ],
  },
  {
    id: 'extras',
    name: 'Extras',
    look: 'all',
    slots: [
      { id: 'mao', name: 'Na mão', tints: ['Cor', 'Detalhe'], pieces: [none('Nada'), ...all('n', ['lapis', 'Lápis', '#ffc928', '#ff6f9f'], ['livro', 'Livro', '#2d3290', GOLD], ['cafe', 'Café', '#e0384a', '#ffffff'], ['maca', 'Maçã', '#d1152f', '#3f9e55'], ['microfone', 'Microfone', '#c9ced6', '#17181f'], ['celular', 'Celular', '#17181f', '#4fb4ff'], ['bola', 'Bola', '#e2712a', '#17181f'], ['pincel', 'Pincel', '#2f6fe0', '#8a4b26'], ['regua', 'Régua', '#ffd43b', '#17181f'], ['lupa', 'Lupa', GOLD, '#7e0d07'], ['trofeu', 'Troféu', GOLD, '#38221a'], ['sorvete', 'Sorvete', '#ffb3cf', '#8a4b26'], ['guarda-chuva', 'Guarda-chuva', '#e0384a', '#ffffff'], ['estrela', 'Estrela', '#ffc928'], ['bandeirinha', 'Bandeirinha', '#2f6fe0', '#ffd43b']), ...all('f', ['flor', 'Flor', '#ff6f9f', '#ffd43b'], ['buque', 'Buquê', '#e0384a', '#ff9b2e'], ['balao', 'Balão', '#e0384a'], ['varinha', 'Varinha', '#ffd43b', '#ff6f9f'], ['bolsa', 'Bolsa', '#e0384a', '#7e0d07']), ...all('m', ['pasta', 'Pasta', '#8a4b26', GOLD])] },
      { id: 'costas', name: 'Costas', tints: ['Cor', 'Detalhe'], pieces: [none('Nada'), ...all('n', ['capa', 'Capa', '#8c0b0d', '#e6601f'], ['mochila', 'Mochila', '#2f6fe0', '#ffd43b'], ['violao', 'Violão', '#b9652a', '#e8b36a'], ['baloes', 'Balões', '#e0384a', '#4fb4ff'], ['anjo', 'Asas de anjo', '#ffffff'], ['casco', 'Casco', '#27a567', '#f3e6cc']), ...all('f', ['borboleta', 'Asas de borboleta', '#7b3fd0', '#ff6f9f']), ...all('m', ['jato', 'Foguete', '#e0384a', '#ffd43b'], ['dragao', 'Asas de dragão', '#3a2150', '#7b3fd0'], ['skate', 'Skate', '#19b5c4', '#ffd43b'])] },
      { id: 'pescoco', name: 'Pescoço', tints: ['Cor', 'Detalhe'], pieces: [none('Nada'), ...all('n', ['cachecol', 'Cachecol', '#e0384a', '#ffffff'], ['corrente', 'Corrente', GOLD, '#d1152f'], ['medalha', 'Medalha', GOLD, '#2f6fe0'], ['havaiano', 'Colar de flores', '#ff6f9f', '#ffd43b']), ...all('f', ['perolas', 'Pérolas', '#fbf4ea'], ['laco', 'Laço', '#2d3290'], ['lenco', 'Lenço', '#19b5c4', '#ffffff']), ...all('m', ['gravata', 'Gravata', '#b8140b', '#ffffff'], ['borboleta', 'Gravata-borboleta', '#17181f'], ['corda', 'Correntão', GOLD])] },
      {
        id: 'broche',
        name: 'Broche da matéria',
        tints: ['Cor', 'Borda'],
        pieces: [none(), ...all('n', ['portugues', 'Português', '#2f6fe0', GOLD], ['matematica', 'Matemática', '#d32f3e', GOLD], ['ciencias', 'Ciências', '#27a567', GOLD], ['historia', 'História', '#8a4b26', GOLD], ['geografia', 'Geografia', '#0f8f7f', GOLD], ['ingles', 'Inglês', '#7b3fd0', GOLD], ['arte', 'Arte', '#ff9b2e', GOLD], ['educacao-fisica', 'Educação Física', '#ee6a26', GOLD], ['redacao', 'Redação', '#19b5c4', GOLD], ['computacao', 'Computação', '#17181f', GOLD], ['etica', 'Ética', '#2d3290', GOLD], ['religiao', 'Religião', '#c98a1b', GOLD], ['livro', 'Livro', '#2d3290', GOLD], ['cafe', 'Café', '#6b4226', GOLD], ['musica', 'Música', '#c13bb0', GOLD], ['sorriso', 'Sorriso', '#ffb72e', GOLD], ['estrela', 'Estrela', '#d32f3e', GOLD]), ...all('f', ['coracao', 'Coração', '#e0384a', GOLD], ['flor', 'Flor', '#27a567', GOLD])],
      },
    ],
  },
  {
    id: 'amigo',
    name: 'Amigo',
    look: 'pet',
    slots: [
      { id: 'bicho', name: 'Companheiro', tints: ['Cor', 'Detalhe'], pieces: [none(), ...all('n', ['gato', 'Gato', '#ee9a45', '#fff4e2'], ['cachorro', 'Cachorro', '#c98a4f', '#fff4e2'], ['coruja', 'Coruja', '#8a5a34', '#f3e0bd'], ['arara', 'Arara', '#d1152f', '#ffc928'], ['tartaruga', 'Tartaruga', '#8ccf6a', '#3f8a4f'], ['coelho', 'Coelho', '#f4f0ea', '#ffffff'], ['peixinho', 'Peixinho', '#ff7a2e', '#ffffff'], ['plantinha', 'Cacto', '#4da35e', '#ff6f9f'], ['passarinho', 'Passarinho', '#4fb4ff', '#2f6fe0'], ['dragaozinho', 'Dragãozinho', '#27a567', '#ffd95e'], ['drone', 'Drone', '#f4f4f2', '#19d3ff'], ['robozinho', 'Robozinho', '#ffc928', '#19d3ff'])] },
    ],
  },
  {
    id: 'cenario',
    name: 'Cenário',
    look: 'all',
    slots: [
      { id: 'cenario', name: 'Cenário', pieces: [...all('n', ['portal', 'Portal'], ['lousa', 'Lousa'], ['biblioteca', 'Biblioteca'], ['quadra', 'Quadra'], ['laboratorio', 'Laboratório'], ['palco', 'Palco'], ['por-do-sol', 'Pôr do sol'], ['noite', 'Noite'], ['praia', 'Praia'], ['jardim', 'Jardim'], ['festa', 'Festa'], ['neon', 'Neon'])] },
      { id: 'tela', name: 'Tela do peito', tints: ['Luz'], colors: ['#35ffa6', '#19d3ff', '#4f8dff', '#b06bff', '#ff5fa8', '#ff5a4d', '#ff9b2e', '#ffe14a', '#c8ff4a', '#ffffff'], pieces: [...all('n', ['batimento', 'Batimento', '#35ffa6'], ['sorriso', 'Sorriso', '#ffe14a'], ['equalizador', 'Música', '#19d3ff'], ['onda', 'Ondas', '#4f8dff'], ['nome', 'Nome', '#35ffa6'], ['estrelas', 'Estrelas', '#ffe14a'], ['jogo', 'Joguinho', '#c8ff4a']), ...all('f', ['coracoes', 'Corações', '#ff5fa8'])] },
    ],
  },
];
export const SLOTS: readonly Slot[] = TABS.flatMap(({ slots }) => slots);
export const slotOf = (id: SlotId) => SLOTS.find((slot) => slot.id === id)!;
export const pieceOf = (slot: SlotId, id: string) =>
  slotOf(slot).pieces.find((piece) => piece.id === id);
export const tabOf = (slot: SlotId) => TABS.find(({ slots }) => slots.some(({ id }) => id === slot))!;
export { METAL_COLORS };

/** How it says hello: moves the portal's robot knows, or that come with the page of the moves. */
export const HELLOS = [
  ['acenar', 'Acena'],
  ['dancar', 'Dança'],
  ['comemorar', 'Comemora'],
  ['girar', 'Gira'],
  ['pular', 'Pula'],
  ['cocegas', 'Ri'],
] as const;
