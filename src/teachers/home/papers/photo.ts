import { NotRead } from './file-kind';

/*
 * A photo as it goes to be read: straight, as the camera says, and only as large as the letters of a whole class need.
 */
export const SIDE = 2000;
const QUALITY = 0.8;
const NOT_OPENED = 'Este aparelho não abre essa foto. Tire uma por aqui, ou mande em JPG.';

/** A picture in JPEG, as a `data:` address. It comes at once: `toBlob` takes a second (docs/INTERFACES.md). */
export function pictureOf(
  source: CanvasImageSource,
  { width, height }: { width: number; height: number },
): string {
  const scale = Math.min(1, SIDE / Math.max(width, height));
  const canvas = Object.assign(document.createElement('canvas'), {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  });
  const context = canvas.getContext('2d')!;
  context.imageSmoothingQuality = 'high';
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', QUALITY);
}
/** What is in the address of a picture, in base64. */
export const inside = (picture: string) => picture.slice(picture.indexOf(',') + 1);
export const fileOf = (picture: string, name: string) =>
  new File([Uint8Array.from(atob(inside(picture)), (byte) => byte.codePointAt(0)!)], name, {
    type: 'image/jpeg',
  });
export async function shrunk(file: Blob): Promise<string> {
  const photo = await createImageBitmap(file).catch(() => {
    throw new NotRead(NOT_OPENED);
  });
  try {
    return pictureOf(photo, photo);
  } finally {
    photo.close();
  }
}
