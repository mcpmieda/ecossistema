import { NotRead } from './file-kind';

/*
 * A photo as it goes to be read: straight, as the camera says, and only as large as the letters of a whole class need.
 */
export const SIDE = 2000;
/** To see where the lines are, and not what is in them. */
const SMALL_SIDE = 1100;
const QUALITY = 0.8;
const NOT_OPENED = 'Este aparelho não abre essa foto. Tire uma por aqui, ou mande em JPG.';

type Size = Readonly<{ width: number; height: number }>;
/** The photo of a paper: as it is read and shown and, with the size it says, as its lines are looked for. */
export type Picture = Size & Readonly<{ whole: string; small: string }>;
function drawn(source: CanvasImageSource, { width, height }: Size, side: number) {
  const scale = Math.min(1, side / Math.max(width, height));
  const canvas = Object.assign(document.createElement('canvas'), {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  });
  const context = canvas.getContext('2d')!;
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}
/** In JPEG, as a `data:` address. It comes at once: `toBlob` takes a second (docs/INTERFACES.md). */
const urlOf = (canvas: HTMLCanvasElement) => canvas.toDataURL('image/jpeg', QUALITY);
export function pictureOf(source: CanvasImageSource, size: Size): Picture {
  const whole = drawn(source, size, SIDE);
  const small = drawn(whole, whole, SMALL_SIDE);
  return { whole: urlOf(whole), small: urlOf(small), width: small.width, height: small.height };
}
/** What is in a `data:` address, in base64. */
export const inside = (address: string) => address.slice(address.indexOf(',') + 1);
export const fileOf = ({ whole }: Picture, name: string) =>
  new File([Uint8Array.from(atob(inside(whole)), (byte) => byte.codePointAt(0)!)], name, {
    type: 'image/jpeg',
  });
export async function shrunk(file: Blob): Promise<Picture> {
  const photo = await createImageBitmap(file).catch(() => {
    throw new NotRead(NOT_OPENED);
  });
  try {
    return pictureOf(photo, photo);
  } finally {
    photo.close();
  }
}
