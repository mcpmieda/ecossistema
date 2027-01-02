import { useEffect, useState } from 'react';
import { photoImageUrlV1 } from '../../shared/student-photos/catalog-v1';
import {
  isPhotoKnownV1,
  primePhotoMemoryV1,
  usePhotoMemoryV1,
} from '../features/student-photos/photo-memory-v1';
import { SCHOOL, type Student } from './school';

const photoOf = ({ id }: Pick<Student, 'id'>, variant: 'avatar' | 'portrait' = 'avatar') => {
  const subject = {
    source: 'gradebook' as const,
    academicYear: SCHOOL.year,
    studentIds: [Number(id)],
  };
  return { url: photoImageUrlV1(subject, variant), subject };
};
/** The school's photo of a student of the teacher, read and kept as in the Centro: none while it is not
 * known, or when there is none. */
export function usePhoto(student: Pick<Student, 'id'>, near = true): string | undefined {
  const { url, subject } = photoOf(student);
  return usePhotoMemoryV1(url, near, subject) ?? undefined;
}
/** The 3x4 of a student, when it is asked for; none until it comes. */
export function usePortrait(student: Pick<Student, 'id'>, isAsked: boolean): string | undefined {
  const photo = isAsked ? photoOf(student, 'portrait') : undefined;
  return usePhotoMemoryV1(photo?.url, true, photo?.subject) ?? undefined;
}
/** Whether the photo is here already, or is known not to exist: there is nothing to wait for. */
export const isPhotoHere = (student: Pick<Student, 'id'>) => isPhotoKnownV1(photoOf(student).url);
/** Has the photo of every student of the teacher on this device before a list asks for them. The ones it
 * already has are not asked for again. */
export const bringPhotos = () =>
  primePhotoMemoryV1(
    SCHOOL.classes
      .flatMap(({ students }) => students.map((student) => photoOf(student)))
      .filter(({ url }) => !isPhotoKnownV1(url)),
  );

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
  lights.sort((a, b) => a - b);
  const light = lights[lights.length >> 1]!;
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
