import type { LiveRobot, Trouble } from '../awake';
import type { View } from '../scene';
import {
  HELLOS,
  isNone,
  PALETTE,
  PRINT_PIECES,
  slotOf,
  TABS,
  type Focus,
  type Piece,
  type Slot,
  type SlotId,
  type Style,
  type Worn,
} from '../wardrobe/catalog';
import { drawEye, drawGlass, drawShow } from '../wardrobe/face';
import {
  keepLook,
  NAME_MAX,
  PHRASE_MAX,
  READY_LOOKS,
  readLook,
  sameLook,
  SCHOOL_LOOK,
  shuffleLook,
  wornOf,
  type KeptLook,
  type Look,
} from '../wardrobe/look';
import { drawPrint, TILE } from '../wardrobe/prints';
import { icon, type IconId } from './icons';
import { picture, readyPicture } from './pieces';
import { SCENES, sceneSvg } from './scenery';
import './studio.css';

/*
 * The dressing room: a stage with the robot and everything it can wear. It is made without React, so
 * that it can live in any page; RobotStudio.tsx puts it in the portal's.
 */

/** A robot the teacher put aside, with its picture. */
export type Aside = { look: KeptLook; photo: string };
export type StudioOptions = {
  /** As the teacher has it now; nothing is as the school has it. */
  kept: KeptLook | null;
  /** The robots put aside: as many places as there are. */
  asides?: readonly (Aside | null)[];
  /** The robot of this stage, of its own. */
  open: () => Promise<LiveRobot>;
  /** Whoever asked the device for less movement. */
  still?: boolean;
  /** At each choice, at once. What it gives back ends when it is kept (keep.ts), and it fails when it could not be. */
  keep: (look: KeptLook) => void | Promise<void>;
  keepAsides?: (asides: readonly (Aside | null)[]) => void;
  /** Tells also when the robot stopped and came back by itself: for a page of tests. */
  tells?: boolean;
  close?: () => void;
};

type TabId = string;
type Part = 'a' | 'b' | 'print';
/** Which side of it is seen while something is chosen, when it is not the front. */
const TURNS: Partial<Record<SlotId, number>> = {
  costas: 2.72, sapato: 0.5, brinco: -0.5, metal: 0.3, bicho: -0.12, chapeu: 0.16, cabelo: 0.24,
};
const FOCUS: Partial<Record<SlotId, Focus>> = { mao: 'body', pescoco: 'body', broche: 'body', painel: 'body', antena: 'head', tela: 'body' };
const FILTERS = [
  [null, 'todos', 'Todos'],
  ['f', 'feminino', 'Feminino'],
  ['m', 'masculino', 'Masculino'],
] as const satisfies readonly (readonly [Style | null, IconId, string])[];
const HISTORY = 60;

const add = <K extends keyof HTMLElementTagNameMap>(
  to: Element,
  tag: K,
  name: string,
  inside = '',
) => {
  const item = document.createElement(tag);
  item.className = name;
  if (inside) item.innerHTML = inside;
  to.append(item);
  return item;
};
const press = (to: Element, name: string, label: string, inside: string, act: () => void) => {
  const button = add(to, 'button', name, inside);
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.title = label;
  button.addEventListener('click', act);
  return button;
};
const canvas = (to: Element, width: number, height = width) => {
  const item = add(to, 'canvas', 'rs-drawn');
  Object.assign(item, { width, height });
  return item.getContext('2d')!;
};
/** A colour the eye finds light needs a dark edge to be seen. */
const paintOn = (item: HTMLElement, color: string) => item.style.setProperty('--ink', color);

export function mountStudio(host: HTMLElement, options: StudioOptions) {
  const { still = false } = options;
  let look = readLook(options.kept);
  let asides = [...(options.asides ?? [null, null, null])];
  let tab: TabId = 'prontos';
  const slots = new Map<TabId, SlotId>();
  let part: Part = 'a';
  let filter: Style | null = null;
  const locked = new Set<SlotId>();
  let past: Look[] = [];
  let future: Look[] = [];
  let robot: LiveRobot | undefined;
  let turn = 0;
  let isClosed = false;

  /* ---- What does not change ---------------------------------------------------------------- */
  const root = add(host, 'section', 'rs');
  root.setAttribute('aria-label', 'Personalizar o robô');
  const stage = add(root, 'div', 'rs-stage');
  const scene = add(stage, 'div', 'rs-scene');
  const place = add(stage, 'div', 'rs-robot');
  const sparks = add(stage, 'div', 'rs-sparks');
  const balloon = add(stage, 'p', 'rs-balloon');
  balloon.setAttribute('role', 'status');
  const plate = add(stage, 'p', 'rs-plate');
  const bar = add(stage, 'div', 'rs-bar');
  if (options.close) press(bar, 'rs-round', 'Fechar', icon('tirar'), options.close);
  // At the sides: in the middle is its head.
  const undo = press(bar, 'rs-round', 'Desfazer', icon('voltar'), () => travel(past, future));
  const redo = press(bar, 'rs-round', 'Refazer', icon('refazer'), () => travel(future, past));
  add(bar, 'span', 'rs-space');
  // Nothing to press while all goes well: each choice is kept as it is touched, and this says so.
  const saved = press(bar, 'rs-saved', 'Salvo', '', () => keep());
  const notice = add(stage, 'div', 'rs-notice');
  notice.setAttribute('role', 'alert');
  notice.hidden = true;
  const tools = add(stage, 'div', 'rs-tools');
  press(tools, 'rs-round rs-dice', 'Sortear', icon('sorteio'), () => {
    const next = shuffleLook(look, filter, locked);
    // It turns all the way round, and comes back another.
    turn += Math.PI * 2;
    setTimeout(() => change(next), still ? 0 : 190);
    show();
  });
  press(tools, 'rs-round', 'Virar', icon('virar'), () => {
    turn = (Math.round(turn / (Math.PI / 2)) + 1) * (Math.PI / 2);
    show();
  });
  press(tools, 'rs-round', 'Mexer', icon('mexer'), () => greet());

  const panel = add(root, 'div', 'rs-panel');
  const rail = add(panel, 'nav', 'rs-rail');
  rail.setAttribute('aria-label', 'O que mudar');
  const body = add(panel, 'div', 'rs-body');
  const head = add(body, 'div', 'rs-head');
  const tints = add(body, 'div', 'rs-tints');
  const grid = add(body, 'div', 'rs-grid');

  const TAB_LIST: readonly (readonly [TabId, string])[] = [
    ['prontos', 'Prontos'],
    ...TABS.map(({ id, name }) => [id, name] as const),
    ['jeito', 'Jeito'],
  ];
  for (const [id, name] of TAB_LIST)
    press(rail, 'rs-tab', name, `${icon(id as IconId)}<span>${name}</span>`, () => open(id)).dataset.tab = id;

  /* ---- The look ------------------------------------------------------------------------------ */
  const slotNow = (): Slot | null => {
    const all = TABS.find(({ id }) => id === tab)?.slots;
    return all ? slotOf(slots.get(tab) ?? all[0]!.id) : null;
  };
  const wearing = (slot: SlotId) => look.worn[slot];
  function change(next: Look, isTravel = false) {
    if (sameLook(next, look)) return;
    if (!isTravel) {
      past = [...past, look].slice(-HISTORY);
      future = [];
    }
    look = next;
    const wanted = keepLook(look);
    robot?.wear(wanted);
    keep();
    refresh();
  }
  function travel(from: Look[], to: Look[]) {
    const next = from.pop();
    if (!next) return;
    to.push(look);
    change(next, true);
  }
  const wear = (slot: SlotId, worn: Worn) => change({ ...look, worn: { ...look.worn, [slot]: worn } });
  /** Another piece in the same place keeps the colours it is given, but not the ones of another. */
  function take(slot: Slot, piece: Piece) {
    const now = wearing(slot.id);
    if (now[0] === piece.id) {
      // Touched again, it comes off.
      const [none] = slot.pieces;
      if (none && isNone(none.id)) wear(slot.id, wornOf(none));
      if (slot.id === 'costas') face();
      return;
    }
    // A hair of another cut is of the same colour.
    const keeps = slot.colors && slot.id !== 'tela' && !isNone(now[0]) && piece.a;
    const [id, a, b] = wornOf(piece);
    wear(slot.id, [id, keeps ? now[1] : a, b, now[3]]);
    if (!still) burst(9);
    robot?.tick();
    if (slot.id === 'costas') face();
  }
  const SAVED = {
    kept: ['certo', 'Salvo'],
    keeping: [null, 'Salvando'],
    waits: [null, 'Ainda salvando'],
    failed: [null, 'Não salvou. Tentar'],
  } as const satisfies Record<string, readonly [IconId | null, string]>;
  function mark(state: keyof typeof SAVED) {
    const [sign, words] = SAVED[state];
    saved.disabled = state !== 'failed';
    if (saved.dataset.is !== state) {
      saved.innerHTML = `${sign ? icon(sign) : ''}<span>${words}</span>`;
      saved.setAttribute('aria-label', words);
      saved.dataset.is = state;
    }
  }
  let keeps = 0;
  /** Keeps it as it is now. Only the last one asked says how it went. */
  function keep() {
    const mine = (keeps += 1);
    const later = (time: number, state: keyof typeof SAVED) => setTimeout(() => mine === keeps && !isClosed && mark(state), time);
    const waits = [later(400, 'keeping'), later(7000, 'waits')];
    const ends = (state: keyof typeof SAVED) => {
      waits.forEach(clearTimeout);
      if (mine === keeps && !isClosed) mark(state);
    };
    try {
      const done = options.keep(keepLook(look));
      if (done) done.then(() => ends('kept'), () => ends('failed'));
      else ends('kept');
    } catch {
      ends('failed');
    }
    // A little jump at each choice: it was seen.
    if (!still) saved.animate?.([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 260 });
  }
  /** Its picture, as it is on the stage now. */
  function photo() {
    if (!robot) return '';
    const { canvas: from } = robot;
    const [width, height] = [from.clientWidth, from.clientHeight];
    if (!width || !height) return '';
    robot.fit(width, height, dense());
    const to = Object.assign(document.createElement('canvas'), { width: 132, height: 176 });
    // The whole of it, as tall as the picture: how many dots it has is only for who draws it to know.
    const wide = (width * 176) / height;
    try {
      to.getContext('2d')!.drawImage(from, (132 - wide) / 2, 0, wide, 176);
      return to.toDataURL('image/webp', 0.8);
    } catch {
      // Nothing drawn yet: it is put aside without a picture.
      return '';
    }
  }

  /* ---- The stage ----------------------------------------------------------------------------- */
  const dense = () => Math.min(2, devicePixelRatio || 1);
  function show() {
    const slot = slotNow();
    const focus = (slot && FOCUS[slot.id]) ?? TABS.find(({ id }) => id === tab)?.look ?? 'all';
    const [top, light] = (SCENES[wearing('cenario')[0]] ?? SCENES.portal!).floor;
    robot?.show({ focus, turn, floor: [top, light] } satisfies View);
  }
  /** Turned to what is being chosen, by the shortest way. */
  function face() {
    const slot = slotNow();
    // A cape is seen from the front, as it opens behind the arms: from behind it is only cloth.
    const isCape = slot?.id === 'costas' && wearing('costas')[0] === 'capa';
    const wanted = isCape ? 0.2 : ((slot && TURNS[slot.id]) ?? 0);
    const round = Math.PI * 2;
    turn = wanted + Math.round((turn - wanted) / round) * round;
    show();
  }
  let quiet = 0;
  function say(words: string) {
    balloon.textContent = words;
    balloon.dataset.on = 'true';
    clearTimeout(quiet);
    quiet = window.setTimeout(() => delete balloon.dataset.on, 3200);
  }
  function greet() {
    robot?.hello(look.hello);
    say(look.phrase || (look.name ? `Oi, eu sou ${look.name}!` : 'Oi!'));
  }
  /** Little lights that go out from it. */
  function burst(count: number) {
    for (let i = 0; i < count; i += 1) {
      const spark = add(sparks, 'i', '');
      const angle = Math.random() * Math.PI * 2;
      const far = 70 + Math.random() * 130;
      spark.style.setProperty('--x', `${Math.cos(angle) * far}px`);
      spark.style.setProperty('--y', `${Math.sin(angle) * far - 40}px`);
      paintOn(spark, ['#ffffff', '#ffe14a', '#8f9af0', '#ff6f9f', '#19d3ff'][i % 5]!);
      spark.addEventListener('animationend', () => spark.remove());
    }
  }

  /* ---- What is chosen from --------------------------------------------------------------------- */
  let shownScene = '';
  function showName() {
    plate.textContent = look.name;
    plate.hidden = !look.name;
  }
  function refresh() {
    for (const button of rail.children as Iterable<HTMLElement>)
      button.setAttribute('aria-current', String(button.dataset.tab === tab));
    undo.disabled = !past.length;
    redo.disabled = !future.length;
    showName();
    const [where] = wearing('cenario');
    if (where !== shownScene) {
      shownScene = where;
      scene.innerHTML = sceneSvg(where);
      show();
    }
    drawHead();
    drawTints();
    drawGrid();
  }
  let shownHead = '';
  function drawHead() {
    const slot = slotNow();
    // Made again only when it is another: at a touch on a piece nothing here changes.
    const key = [tab, slot?.id, filter, [...locked]].join();
    if (key === shownHead) return;
    shownHead = key;
    head.replaceChildren();
    const chips = add(head, 'div', 'rs-chips');
    if (slot) {
      for (const { id, name } of TABS.find((one) => one.id === tab)!.slots) {
        const isLocked = locked.has(id);
        const chip = press(chips, 'rs-chip', name, `${isLocked ? icon('preso') : ''}<span>${name}</span>`, () => {
          slots.set(tab, id);
          part = 'a';
          grid.scrollTop = 0;
          face();
          refresh();
        });
        chip.setAttribute('aria-current', String(id === slot.id));
        if (id === slot.id) queueMicrotask(() => reveal(chips, chip));
      }
      const isLocked = locked.has(slot.id);
      const lock = press(head, 'rs-lock', isLocked ? 'Soltar no sorteio' : 'Prender no sorteio', icon(isLocked ? 'preso' : 'aberto'), () => {
        if (!locked.delete(slot.id)) locked.add(slot.id);
        drawHead();
      });
      lock.setAttribute('aria-pressed', String(isLocked));
    } else add(chips, 'span', 'rs-title', tab === 'jeito' ? 'Nome e jeito' : 'Visuais prontos');
    if (tab === 'jeito' || tab === 'cenario' || tab === 'amigo') return;
    const filters = add(head, 'div', 'rs-filter');
    for (const [style, sign, name] of FILTERS)
      press(filters, '', name, icon(sign), () => {
        filter = style;
        grid.scrollTop = 0;
        refresh();
      }).setAttribute('aria-pressed', String(style === filter));
  }
  const reveal = (list: HTMLElement, item: HTMLElement) => {
    const [from, to] = [item.offsetLeft - 24, item.offsetLeft + item.offsetWidth + 24];
    if (from < list.scrollLeft) list.scrollLeft = from;
    else if (to > list.scrollLeft + list.clientWidth) list.scrollLeft = to - list.clientWidth;
  };

  let shownTints = '';
  function drawTints() {
    const slot = slotNow();
    const worn = slot && wearing(slot.id);
    const hasPrint = !!slot?.prints && !isNone(worn![0]);
    tints.hidden = !worn || !(worn[1] || worn[2] || hasPrint);
    if (!slot || !worn || tints.hidden) {
      shownTints = '';
      return;
    }
    const [id, a, b, print] = worn;
    // The paint without a print has no second colour to see.
    const hasB = !!b && !(slot.id === 'pintura' && id === 'liso');
    if ((part === 'print' && !hasPrint) || (part === 'b' && !hasB)) part = 'a';
    // The same colours to choose from: only which one is on. Of a print, its little pictures take its colours.
    const key = [slot.id, id, part, filter, !!a, hasB, hasPrint, ...(part === 'print' ? [a, b] : [])].join();
    if (key === shownTints) {
      for (const swatch of tints.querySelectorAll<HTMLElement>('[data-is]'))
        swatch.setAttribute('aria-pressed', String(swatch.dataset.is === (part === 'print' ? print : part === 'a' ? a : b)));
      const other = tints.querySelector<HTMLElement>('.rs-other');
      if (other) {
        other.dataset.on = String(!tints.querySelector('.rs-ink[aria-pressed="true"]'));
        other.querySelector('input')!.value = part === 'a' ? a : b;
      }
      for (const one of tints.querySelectorAll<HTMLElement>('.rs-part')) {
        if (one.dataset.part === 'a') paintOn(one, a);
        else if (one.dataset.part === 'b') paintOn(one, b);
        else {
          one.firstElementChild!.replaceChildren();
          drawTile(one.firstElementChild!, print, a, b || '#ffffff');
        }
      }
      return;
    }
    shownTints = key;
    const before = tints.querySelector('.rs-inks')?.scrollLeft ?? 0;
    tints.replaceChildren();
    const parts = add(tints, 'div', 'rs-parts');
    const choose = (which: Part, name: string, color: string) => {
      const button = press(parts, 'rs-part', name, `<i></i><span>${name}</span>`, () => {
        part = which;
        drawTints();
      });
      button.dataset.part = which;
      button.setAttribute('aria-pressed', String(which === part));
      if (which === 'print') drawTile(button.firstElementChild!, print, a, b || '#ffffff');
      else paintOn(button, color);
    };
    if (a) choose('a', slot.tints?.[0] ?? 'Cor', a);
    if (hasB) choose('b', slot.tints?.[1] ?? 'Detalhe', b);
    if (hasPrint) choose('print', 'Estampa', '');
    parts.hidden = parts.children.length < 2;
    const inks = add(tints, 'div', 'rs-inks');
    inks.dataset.all = String(slot.pieces.length < 2);
    if (part === 'print') {
      for (const one of PRINT_PIECES.filter(fits)) {
        const swatch = press(inks, 'rs-print', one.name, '', () => {
          const [id, a, b] = wearing(slot.id);
          // A print that comes with nothing in its second colour brings its own.
          const isBare = !b || b.toLowerCase() === a.toLowerCase();
          wear(slot.id, [id, a, isBare ? (one.b ?? b) : b, one.id]);
        });
        drawTile(swatch, one.id, a, b && b !== a ? b : (one.b ?? '#ffffff'));
        swatch.dataset.is = one.id;
        swatch.setAttribute('aria-pressed', String(one.id === print));
      }
    } else {
      const now = part === 'a' ? a : b;
      const put = (color: string) => {
        const [id, a, b, print] = wearing(slot.id);
        wear(slot.id, part === 'a' ? [id, color, b, print] : [id, a, color, print]);
      };
      const own = slot.pieces.find((piece) => piece.id === id)?.[part];
      const list = [...new Set([...(own ? [own] : []), ...(slot.colors ?? PALETTE)])];
      const other = add(inks, 'label', 'rs-ink rs-other');
      other.title = 'Outra cor';
      const input = add(other, 'input', '');
      input.type = 'color';
      input.value = now;
      input.setAttribute('aria-label', 'Outra cor');
      input.addEventListener('change', () => put(input.value.toLowerCase()));
      other.dataset.on = String(!list.includes(now));
      for (const color of list) {
        const swatch = press(inks, 'rs-ink', color, '', () => put(color));
        paintOn(swatch, color);
        swatch.dataset.is = color;
        swatch.setAttribute('aria-pressed', String(color === now));
      }
    }
    inks.scrollLeft = before;
  }
  const fits = ({ style }: Pick<Piece, 'style'>) => !filter || style === filter || style === 'n';
  function drawTile(to: Element, print: string, a: string, b: string) {
    const pen = canvas(to, 96);
    pen.scale(96 / (TILE * 0.72), 96 / (TILE * 0.72));
    drawPrint(pen, print, [a, b]);
  }

  /** The card of a piece: its picture, or a drawing in its own colours. */
  function drawPiece(to: HTMLElement, slot: Slot, piece: Piece) {
    const face_ = add(to, 'i', 'rs-face');
    const now = wearing(slot.id);
    const isOn = now[0] === piece.id;
    const [, a, b] = isOn ? now : wornOf(piece);
    if (isNone(piece.id)) face_.innerHTML = icon('nenhum');
    else if (slot.id === 'pintura') drawTile(face_, piece.id, isOn || piece.id !== 'liso' ? a : now[1], b);
    else if (slot.id === 'cenario') face_.innerHTML = sceneSvg(piece.id);
    else if (slot.id === 'olho') {
      const pen = canvas(face_, 192);
      pen.beginPath();
      pen.arc(96, 96, 95, 0, Math.PI * 2);
      pen.clip();
      drawEye(pen, 192, { x: 0, y: 0, pupil: 1, lids: 0, joy: 0 }, { shape: piece.id, color: a, lid: a }, 1);
      face_.dataset.round = 'true';
    } else if (slot.id === 'tela') {
      const pen = canvas(face_, 300, 105);
      drawGlass(pen, 300, 105, a);
      drawShow(pen, 300, 105, { show: piece.id, beat: 0.35, name: look.name });
    } else picture(face_, slot.id, piece.id, icon(tab as IconId));
    return face_;
  }
  function card(name: string, isOn: () => boolean, act: () => void, more = '', to: Element = grid) {
    const button = press(to, `rs-card ${more}`, name, '', act);
    button.setAttribute('aria-pressed', String(isOn()));
    marks.set(button, isOn);
    return button;
  }
  let shownGrid = '';
  /** What each card shows depends on, besides the piece: its colours in what is drawn, and not in a picture. */
  const DRAWN = new Set<SlotId>(['pintura', 'olho', 'tela']);
  /** On the same cards, only which one is on. */
  function markGrid() {
    const slot = slotNow();
    for (const button of grid.querySelectorAll<HTMLElement>('.rs-card'))
      button.setAttribute('aria-pressed', String(marks.get(button)?.() ?? false));
    if (!slot || !DRAWN.has(slot.id)) return;
    for (const button of grid.querySelectorAll<HTMLElement>('.rs-card[data-piece]')) {
      const piece = slot.pieces.find(({ id }) => id === button.dataset.piece)!;
      const key = tileOf(slot, piece);
      if (button.dataset.key === key) continue;
      button.dataset.key = key;
      button.querySelector('.rs-face')!.replaceWith(drawPiece(button, slot, piece));
    }
  }
  const tileOf = (slot: Slot, piece: Piece) => {
    const now = wearing(slot.id);
    return [now[0] === piece.id ? now : '', piece.id === 'liso' ? now[1] : '', slot.id === 'tela' ? look.name : ''].join();
  };
  const marks = new WeakMap<Element, () => boolean>();
  function drawGrid() {
    const slot_ = slotNow();
    const key = [tab, slot_?.id, filter].join();
    if (key === shownGrid && tab !== 'jeito') return markGrid();
    shownGrid = key;
    const at = grid.scrollTop;
    grid.replaceChildren();
    grid.dataset.tab = tab;
    if (tab === 'jeito') drawManner();
    else if (tab === 'prontos') drawReady();
    else {
      const slot = slotNow()!;
      grid.dataset.slot = slot.id;
      if (slot.pieces.length > 1) {
        // What is of the style asked for comes first, and then what is of everybody.
        const list = slot.pieces.filter(fits).sort((x, y) => rank(x) - rank(y));
        for (const piece of list) {
          const button = card(piece.name, () => wearing(slot.id)[0] === piece.id, () => take(slot, piece));
          button.dataset.piece = piece.id;
          button.dataset.key = tileOf(slot, piece);
          drawPiece(button, slot, piece);
          add(button, 'span', '', piece.name);
        }
      }
    }
    grid.scrollTop = at;
  }
  const rank = ({ id, style }: Piece) => {
    if (isNone(id)) return 0;
    return filter && style === filter ? 1 : 2;
  };
  function drawReady() {
    delete grid.dataset.slot;
    asides.forEach((aside, i) => {
      const name = aside ? aside.look.name || `Meu ${i + 1}` : 'Guardar';
      const own = aside && readLook(aside.look);
      const isOn = () => !!own && sameLook(own, look);
      const spot = add(grid, 'div', 'rs-kept');
      const touched = () => (own ? change(own) : putAside(i));
      const button = card(name, isOn, touched, 'rs-tall rs-aside', spot);
      const place_ = add(button, 'i', 'rs-face');
      if (aside?.photo) place_.style.backgroundImage = `url("${aside.photo}")`;
      else place_.innerHTML = icon(aside ? 'certo' : 'mais');
      const label = add(button, 'span', '');
      label.textContent = name;
      if (!aside) return;
      press(spot, 'rs-off', `Tirar ${name}`, icon('tirar'), () => {
        asides = asides.map((one, k) => (k === i ? null : one));
        options.keepAsides?.(asides);
        shownGrid = '';
        drawGrid();
      });
    });
    READY_LOOKS.forEach(({ name, style, look: ready }, i) => {
      if (!fits({ style })) return;
      const next = () => ({ ...ready, name: look.name, phrase: look.phrase, hello: look.hello });
      const button = card(name, () => sameLook(next(), look), () => {
        change(next());
        if (!still) burst(18);
        robot?.hello('girar');
      }, 'rs-tall');
      readyPicture(add(button, 'i', 'rs-face'), i, READY_LOOKS.length, icon('prontos'));
      add(button, 'span', '', name);
    });
  }
  function putAside(i: number) {
    asides = asides.map((one, k) => (k === i ? { look: keepLook(look), photo: photo() } : one));
    options.keepAsides?.(asides);
    shownGrid = '';
    drawGrid();
  }
  let typing = 0;
  /** What is being written and was not kept yet. */
  let written: (() => void) | undefined;
  function drawManner() {
    delete grid.dataset.slot;
    const field = (name: string, value: string, most: number, put: (text: string) => Look) => {
      const label = add(grid, 'label', 'rs-field', `<span>${name}</span>`);
      const input = add(label, 'input', '');
      Object.assign(input, { type: 'text', value, maxLength: most, autocomplete: 'off', enterKeyHint: 'done' });
      let before: Look | null = null;
      // Kept while it is written too; to undo, it is one change, from when it was begun.
      const write = () => {
        clearTimeout(typing);
        written = undefined;
        const next = readLook(keepLook(put(input.value)));
        if (sameLook(next, look)) return;
        before ??= look;
        look = next;
        robot?.wear(keepLook(look));
        keep();
        showName();
      };
      input.addEventListener('input', () => {
        clearTimeout(typing);
        written = write;
        typing = window.setTimeout(write, 500);
      });
      input.addEventListener('change', () => {
        write();
        if (!before) return;
        past = [...past, before].slice(-HISTORY);
        future = [];
        before = null;
        refresh();
      });
      input.addEventListener('keydown', ({ key }) => key === 'Enter' && input.blur());
      return input;
    };
    field('Nome', look.name, NAME_MAX, (name) => ({ ...look, name }));
    field('Frase', look.phrase, PHRASE_MAX, (phrase) => ({ ...look, phrase })).addEventListener('change', () => say(look.phrase || 'Oi!'));
    const list = add(grid, 'div', 'rs-field', '<span>Cumprimento</span>');
    const chips = add(list, 'div', 'rs-chips');
    for (const [id, name] of HELLOS)
      press(chips, 'rs-chip', name, `<span>${name}</span>`, () => {
        change({ ...look, hello: id });
        greet();
      }).setAttribute('aria-current', String(id === look.hello));
    const back = add(grid, 'div', 'rs-field');
    press(back, 'rs-chip rs-reset', 'Voltar ao robô da escola', '<span>Voltar ao robô da escola</span>', () => change(SCHOOL_LOOK));
  }
  function open(id: TabId) {
    tab = id;
    part = 'a';
    grid.scrollTop = 0;
    face();
    refresh();
    reveal(rail, rail.querySelector<HTMLElement>('[aria-current="true"]')!);
  }

  /* ---- The robot on its stage -------------------------------------------------------------------- */
  let drag: { x: number; turn: number; isMoved: boolean } | null = null;
  place.addEventListener('pointerdown', (event) => {
    drag = { x: event.clientX, turn, isMoved: false };
    place.setPointerCapture(event.pointerId);
  });
  place.addEventListener('pointermove', (event) => {
    if (drag) {
      const far = event.clientX - drag.x;
      if (Math.abs(far) > 6) drag.isMoved = true;
      if (!drag.isMoved) return;
      turn = drag.turn + far * 0.011;
      show();
    } else {
      const box = place.getBoundingClientRect();
      robot?.look({ x: event.clientX - box.left - box.width / 2, y: event.clientY - box.top - box.height * 0.3 });
    }
  });
  const drop = () => {
    if (drag && !drag.isMoved) robot?.touch();
    drag = null;
  };
  place.addEventListener('pointerup', drop);
  place.addEventListener('pointercancel', () => (drag = null));
  place.addEventListener('pointerleave', () => robot?.look(null));

  const fit = () => {
    if (robot && place.clientWidth) robot.fit(place.clientWidth, place.clientHeight, dense());
  };
  const size = new ResizeObserver(fit);
  let isSeen = true;
  let isOn = false;
  const live = () => {
    isOn = isSeen && !document.hidden;
    robot?.live(isOn);
  };
  // Whoever touches it sees it, whatever the device says.
  root.addEventListener('pointerdown', () => {
    if (isOn || !robot) return;
    isOn = true;
    robot.live(true);
  });
  const sight = new IntersectionObserver((all) => {
    isSeen = all.at(-1)!.isIntersecting;
    live();
  });
  const hides = () => {
    if (document.hidden) written?.();
    live();
  };
  document.addEventListener('visibilitychange', hides);
  window.addEventListener('pageshow', live);

  /** What happened to the robot, with a few letters for whoever has to find out why. */
  let hushed = 0;
  function warn(words: string, { code, what }: Pick<Trouble, 'code' | 'what'>, again?: () => void, lasts = 0) {
    clearTimeout(hushed);
    notice.replaceChildren();
    add(notice, 'p', '').textContent = words;
    if (again)
      press(notice, 'rs-again', 'Tentar de novo', '<span>Tentar de novo</span>', () => {
        hush();
        again();
      });
    const browser = /(?:Chrome|Firefox|Version)\/\d+/.exec(navigator.userAgent ?? '')?.[0] ?? '';
    add(notice, 'small', '').textContent = ['Código', code, browser, what.slice(0, 90)].filter(Boolean).join(' ');
    notice.hidden = false;
    if (lasts) hushed = window.setTimeout(hush, lasts);
  }
  function hush() {
    clearTimeout(hushed);
    notice.hidden = true;
  }
  let away = 0;
  function trouble(news: Trouble) {
    clearTimeout(away);
    // Most of the times it is back before anybody sees that it stopped.
    if (news.is === 'away') away = window.setTimeout(() => warn('O robô parou. Ele já volta.', news), 1200);
    else if (news.is === 'gone') warn('O robô parou de se mexer aqui. Suas escolhas estão salvas.', news, () => robot?.again());
    else if (!options.tells) hush();
    else if (news.is === 'back') warn('O robô tinha parado e voltou sozinho.', news, undefined, 15_000);
    else warn('Uma parte do robô não abriu.', news, undefined, 15_000);
  }
  function wake() {
    root.dataset.waits = 'true';
    options.open().then(
      (made) => {
        if (isClosed) return made.end();
        robot = made;
        made.hear(trouble);
        place.append(made.canvas);
        made.wear(keepLook(look));
        show();
        size.observe(place);
        sight.observe(place);
        fit();
        live();
        delete root.dataset.waits;
        if (!still) setTimeout(greet, 500);
      },
      (error: unknown) => {
        delete root.dataset.waits;
        warn('O robô não abriu neste aparelho.', { code: 'N', what: String(error) }, wake);
      },
    );
  }
  wake();
  mark('kept');
  refresh();

  return {
    root,
    /** As it is now. */
    get look() {
      return keepLook(look);
    },
    open,
    close() {
      written?.();
      isClosed = true;
      robot?.end();
      size.disconnect();
      sight.disconnect();
      clearTimeout(quiet);
      clearTimeout(hushed);
      clearTimeout(away);
      document.removeEventListener('visibilitychange', hides);
      window.removeEventListener('pageshow', live);
      root.remove();
    },
  };
}
export type Studio = ReturnType<typeof mountStudio>;
