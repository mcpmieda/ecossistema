import acabamento from './pecas/acabamento.webp';
import antena from './pecas/antena.webp';
import baixo from './pecas/baixo.webp';
import barba from './pecas/barba.webp';
import bicho from './pecas/bicho.webp';
import bochecha from './pecas/bochecha.webp';
import brinco from './pecas/brinco.webp';
import broche from './pecas/broche.webp';
import cabelo from './pecas/cabelo.webp';
import chapeu from './pecas/chapeu.webp';
import cilios from './pecas/cilios.webp';
import cima from './pecas/cima.webp';
import costas from './pecas/costas.webp';
import mao from './pecas/mao.webp';
import metal from './pecas/metal.webp';
import oculos from './pecas/oculos.webp';
import pescoco from './pecas/pescoco.webp';
import prontos from './pecas/prontos.webp';
import sapato from './pecas/sapato.webp';
import sobrancelha from './pecas/sobrancelha.webp';
import sombra from './pecas/sombra.webp';
import { isNone, slotOf, type SlotId } from '../wardrobe/catalog';

/* The little pictures of the pieces: a sheet for each place, six across, in the order of the catalog.
 * Each one only comes when its place is opened. Until it is here its cards show the sign of their tab,
 * never nothing; and one that does not come is asked for again, for as long as somebody waits for it. */

const SHEETS: Partial<Record<SlotId, string>> = {
  acabamento, antena, baixo, barba, bicho, bochecha, brinco, broche, cabelo, chapeu, cilios, cima,
  costas, mao, metal, oculos, pescoco, sapato, sobrancelha, sombra,
};
const ACROSS = 6;
/** How long one may take, and how long until it is asked for again, each time a little more. */
const LATE = 20_000;
const AGAIN = [400, 1200, 3000, 7000, 15_000];

type Sheet = {
  /** Held, so that what was opened once is there at once the next time. */
  image?: HTMLImageElement;
  isHere: boolean;
  tries: number;
  next?: ReturnType<typeof setTimeout>;
  /** The cards that wait for it, and how it is put in each. */
  waiting: Map<HTMLElement, () => void>;
};
const sheets = new Map<string, Sheet>();

function ask(src: string, sheet: Sheet) {
  clearTimeout(sheet.next);
  const image = new Image();
  image.onload = () => {
    if (sheet.isHere) return;
    clearTimeout(sheet.next);
    sheet.image = image;
    sheet.isHere = true;
    for (const put of sheet.waiting.values()) put();
    sheet.waiting.clear();
  };
  const failed = () => {
    if (sheet.isHere) return;
    clearTimeout(sheet.next);
    for (const item of sheet.waiting.keys()) if (!item.isConnected) sheet.waiting.delete(item);
    // Nobody looks at it any more: it is asked for when its place is opened again.
    if (!sheet.waiting.size) return void sheets.delete(src);
    sheet.next = setTimeout(ask, AGAIN[Math.min(sheet.tries, AGAIN.length - 1)], src, sheet);
    sheet.tries += 1;
  };
  image.onerror = failed;
  sheet.next = setTimeout(failed, LATE);
  image.src = src;
}
/** The device has the net back: what was missing comes now. */
const hurry = () => {
  for (const [src, sheet] of sheets) if (!sheet.isHere) ask(src, sheet);
};

function place(item: HTMLElement, src: string, at: number, count: number, sign: string) {
  const rows = Math.ceil(count / ACROSS);
  const put = () => {
    item.replaceChildren();
    delete item.dataset.waits;
    const { style } = item;
    style.backgroundImage = `url("${src}")`;
    style.backgroundSize = `${ACROSS * 100}% ${rows * 100}%`;
    style.backgroundPosition = `${((at % ACROSS) / (ACROSS - 1)) * 100}% ${rows > 1 ? (Math.floor(at / ACROSS) / (rows - 1)) * 100 : 0}%`;
  };
  const known = sheets.get(src);
  if (known?.isHere) return put();
  item.innerHTML = sign;
  item.dataset.waits = 'true';
  if (known) return void known.waiting.set(item, put);
  if (!sheets.size) window.addEventListener('online', hurry);
  const sheet: Sheet = { isHere: false, tries: 0, waiting: new Map([[item, put]]) };
  sheets.set(src, sheet);
  ask(src, sheet);
}
/** Puts the picture of a piece in its card, with a sign in its place until it comes. */
export function picture(item: HTMLElement, slot: SlotId, id: string, sign: string) {
  const pieces = slotOf(slot).pieces.filter((piece) => !isNone(piece.id));
  place(item, SHEETS[slot]!, pieces.findIndex((piece) => piece.id === id), pieces.length, sign);
}
export const readyPicture = (item: HTMLElement, at: number, count: number, sign: string) =>
  place(item, prontos, at, count, sign);
