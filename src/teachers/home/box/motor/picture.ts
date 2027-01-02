import { SCREEN_SIZES_V1, type ScreenShapeV1 } from '../../../../../shared/teachers/board-v1';

export type Letters = Readonly<Record<string, Blob>>;

const dataOf = (file: Blob) =>
  new Promise<string>((done) => {
    const reader = new FileReader();
    reader.onload = () => done(reader.result as string);
    reader.readAsDataURL(file);
  });

/** The drawing as it is now, on a canvas this wide. Nothing of outside comes into a picture: what it uses goes inside. */
export async function paint(
  svg: SVGSVGElement,
  shape: ScreenShapeV1,
  width: number,
  files: { figures: Readonly<Record<string, Blob>>; letters: Letters },
): Promise<HTMLCanvasElement> {
  const { width: wide, height: tall } = SCREEN_SIZES_V1[shape];
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute('width', `${wide}`);
  copy.setAttribute('height', `${tall}`);
  for (const place of copy.querySelectorAll<SVGImageElement>('image[data-figura]')) {
    const figure = files.figures[place.dataset.figura!];
    if (figure) place.setAttribute('href', await dataOf(figure));
  }
  const text = copy.outerHTML;
  const faces = await Promise.all(
    Object.entries(files.letters)
      .filter(([family]) => text.includes(family))
      .map(
        async ([family, file]) =>
          `@font-face{font-family:"${family}";font-weight:100 900;src:url(${await dataOf(file)})}`,
      ),
  );
  copy.querySelector('style')!.append(faces.join(''));

  const picture = new Image();
  picture.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await picture.decode();
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round((width * tall) / wide);
  canvas.getContext('2d')!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** A small picture for the list, as light as it has to be, or a sharp one for a document. */
export async function pictureOf(
  canvas: HTMLCanvasElement,
  as: 'small' | 'sharp',
  limit: number,
): Promise<Blob> {
  const save = (type: string, quality?: number) =>
    new Promise<Blob>((done) => canvas.toBlob((file) => done(file!), type, quality));
  if (as === 'sharp') return save('image/png');
  let file = await save('image/webp', 0.8);
  // Safari does not write WebP, and answers with a PNG.
  const type = file.type === 'image/webp' ? file.type : 'image/jpeg';
  for (const quality of [0.8, 0.6, 0.4, 0.2]) {
    file = await save(type, quality);
    if (file.size <= limit) break;
  }
  return file;
}
