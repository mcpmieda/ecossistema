import { nameOf, openedPart, partsIn, withParts, type Bytes, type Part } from './zip-write';

/*
 * A copy of a document that is only to be seen, with its pictures made smaller: Microsoft does not turn into a PDF what is
 * larger than 2 MB, and it is the pictures that make one so large. They take the same room on the page, and the file of
 * the teacher stays as it is.
 */
const PICTURES = /^(?:word|ppt|xl)\/media\/.+\.(?:jpe?g|png|bmp|gif|webp)$/iu;
const TYPES = '[Content_Types].xml';
/** How many dots the longer side has at most, and how well it is drawn: each time less, until it fits. */
const STEPS = [
  { side: 1400, quality: 0.75 },
  { side: 1000, quality: 0.6 },
  { side: 700, quality: 0.5 },
  { side: 420, quality: 0.4 },
] as const;
type Step = { readonly side: number; readonly quality: number };
/** A picture that is open, to be drawn smaller as many times as it takes. */
export type Drawing = {
  readonly draw: (step: Step) => Promise<Bytes | null>;
  readonly close: () => void;
};

/** Opens a picture in the page; null when the browser does not know how. */
export async function openPicture(bytes: ArrayBuffer): Promise<Drawing | null> {
  const picture = await createImageBitmap(new Blob([bytes])).catch(() => null);
  if (!picture) return null;
  const canvas = document.createElement('canvas');
  return {
    draw: async ({ side, quality }) => {
      const by = Math.min(1, side / Math.max(picture.width, picture.height));
      canvas.width = Math.max(1, Math.round(picture.width * by));
      canvas.height = Math.max(1, Math.round(picture.height * by));
      const pen = canvas.getContext('2d');
      if (!pen) return null;
      // What one sees through is white on the page.
      pen.fillStyle = '#fff';
      pen.fillRect(0, 0, canvas.width, canvas.height);
      pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
      const made = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', quality),
      );
      return made && new Uint8Array(await made.arrayBuffer());
    },
    close: () => {
      picture.close();
      canvas.width = 0;
    },
  };
}

/** What each part takes in the file beside what is in it. */
const AROUND = 160;
const weightOf = (parts: readonly { readonly body: Bytes }[]) =>
  parts.reduce((sum, { body }) => sum + body.length + AROUND, 0);
/** A copy of this file that is no larger than that, or null when its pictures are not what makes it so large. */
export async function lightCopy(
  file: ArrayBuffer,
  most: number,
  open: (bytes: ArrayBuffer) => Promise<Drawing | null> = openPicture,
): Promise<Blob | null> {
  if (file.byteLength <= most) return new Blob([file]);
  const parts = partsIn(file);
  const isPicture = (part: Part) => PICTURES.test(nameOf(part));
  const room = most - weightOf(parts.filter((part) => !isPicture(part))) - AROUND;
  if (room <= 0) return null;
  const pictures = await Promise.all(
    parts.filter(isPicture).map(async (part) => ({
      name: nameOf(part),
      old: part.body,
      drawing: await open(await openedPart(part)),
    })),
  );
  try {
    for (const step of STEPS) {
      const made = await Promise.all(
        pictures.map(async ({ name, old, drawing }) => {
          const next = await drawing?.draw(step);
          return next && next.length < old.length
            ? { name, body: next, isNew: true }
            : { name, body: old, isNew: false };
        }),
      );
      if (weightOf(made) > room) continue;
      const fresh = made.filter(({ isNew }) => isNew);
      const types = parts.find((part) => nameOf(part) === TYPES)!;
      return withParts(
        file,
        new Map<string, string | Bytes>([
          ...fresh.map(({ name, body }) => [name, body] as const),
          [
            TYPES,
            asJpegs(
              new TextDecoder().decode(await openedPart(types)),
              fresh.map(({ name }) => name),
            ),
          ],
        ]),
      );
    }
    return null;
  } finally {
    pictures.forEach(({ drawing }) => drawing?.close());
  }
}
/** Tells that they are JPEGs by now, whatever the ends of their names. */
function asJpegs(types: string, names: readonly string[]): string {
  const others = new Set(
    names.filter((name) => !/\.jpe?g$/iu.test(name)).map((name) => `/${name}`),
  );
  const told = [...others].map((name) => `<Override PartName="${name}" ContentType="image/jpeg"/>`);
  // Each part is told of once.
  const less = types.replaceAll(/<Override\b[^>]*>/gu, (one) =>
    others.has(/PartName="([^"]*)"/u.exec(one)?.[1] ?? '') ? '' : one,
  );
  return less.replace('</Types>', `${told.join('')}</Types>`);
}
