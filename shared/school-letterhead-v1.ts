import { probePhotoSourceV1 } from './student-photos/source-probe-v1';

/**
 * The school's letterhead for a sheet standing up (the Ficha): one wide image for the whole
 * school, chosen in Configurações and kept in the database. It is the school's own document
 * header, with its photograph and contacts, so it is never a file of this repository.
 */
export const SCHOOL_LETTERHEAD_PATH_V1 = '/api/platform/school-letterhead';
export const SCHOOL_LETTERHEAD_MAX_BYTES_V1 = 1024 * 1024;
/** The letterhead as it is sent and kept: a JPEG this wide at most. */
export const SCHOOL_LETTERHEAD_WIDTH_V1 = 2000;

/** The school's own letterhead is 2769 × 353; one of about that shape fits the sheet's top. */
const SHAPE_V1 = 2769 / 353;
/** Wide enough to print sharp across the sheet and about as flat as the school's own. */
export function schoolLetterheadFitsV1(width: number, height: number): boolean {
  const shape = width / height;
  return width >= 1200 && width <= 3600 && shape >= SHAPE_V1 * 0.85 && shape <= SHAPE_V1 * 1.15;
}
/** Whether the bytes are a JPEG the sheet can carry as its letterhead (never a header alone). */
export function isSchoolLetterheadV1(bytes: Uint8Array): boolean {
  if (bytes.length < 1024) return false;
  try {
    const image = probePhotoSourceV1(bytes);
    return image.type === 'image/jpeg' && schoolLetterheadFitsV1(image.width, image.height);
  } catch {
    return false;
  }
}
