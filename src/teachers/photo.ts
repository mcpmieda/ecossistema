import { useEffect, useState } from 'react';
import { photoImageUrlV1 } from '../../shared/student-photos/catalog-v1';
import { usePhotoMemoryV1 } from '../features/student-photos/photo-memory-v1';
import { SCHOOL, type Student } from './school';

/** The school's photo of a student of the teacher: none while it is read, or when there is none. It
 * stays in the page's memory, never in the teacher's own phone. */
export function usePhoto({ id }: Pick<Student, 'id'>, near = true): string | undefined {
  const subject = {
    source: 'gradebook' as const,
    academicYear: SCHOOL.year,
    studentIds: [Number(id)],
  };
  return usePhotoMemoryV1(photoImageUrlV1(subject, 'avatar'), near, subject) ?? undefined;
}

/** How light each shade of skin of the figures is (assets/alunos), from 0 to 255. */
const SHADES = [206, 174, 141, 88];
const SIDE = 24;
/** The shade nearest to the face of a photo: of the middle of it, the pixel in the middle by its light,
 * so that eyes, mouth and shadows stay out. None in a photo without the colours of skin. */
async function shadeIn(src: string): Promise<number | undefined> {
  const photo = new Image();
  photo.src = src;
  await photo.decode();
  const canvas = Object.assign(document.createElement('canvas'), { width: SIDE, height: SIDE });
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  const { naturalWidth: wide, naturalHeight: tall } = photo;
  const middle = [wide * 0.34, tall * 0.34, wide * 0.32, tall * 0.36] as const;
  context.drawImage(photo, ...middle, 0, 0, SIDE, SIDE);
  const { data } = context.getImageData(0, 0, SIDE, SIDE);
  const lights: number[] = [];
  for (let at = 0; at < data.length; at += 4) {
    const [red, green, blue] = [data[at]!, data[at + 1]!, data[at + 2]!];
    if (red > green && green > blue) lights.push(red * 0.299 + green * 0.587 + blue * 0.114);
  }
  if (lights.length < (SIDE * SIDE) / 4) return undefined;
  const light = lights.sort((a, b) => a - b)[lights.length >> 1]!;
  const far = SHADES.map((shade) => Math.abs(shade - light));
  return far.indexOf(Math.min(...far));
}
/** The figure of a student in the shade of their own photo. It is read as the photo is shown, and goes
 * with it: nothing about it is kept or sent (owner request of 29/12/2026). */
export function useShade(photo: string | undefined): number | undefined {
  const [shade, setShade] = useState<number>();
  useEffect(() => {
    let isGone = false;
    if (photo)
      shadeIn(photo).then(
        (found) => isGone || setShade(found),
        () => undefined,
      );
    return () => {
      isGone = true;
    };
  }, [photo]);
  return shade;
}
