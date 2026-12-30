import { useSyncExternalStore } from 'react';
import {
  SCHOOL_LETTERHEAD_PATH_V1,
  SCHOOL_LETTERHEAD_WIDTH_V1,
  schoolLetterheadFitsV1,
} from '../../shared/school-letterhead-v1';

/** The letterhead on this page: not asked for yet (undefined), none chosen (null) or its address. */
let shown: string | null | undefined;
let asked = false;
/** Counts what was shown last, so a reading that answers after a newer picture never undoes it. */
let turn = 0;
const listeners = new Set<() => void>();

function show(image: Blob | null): void {
  if (shown) URL.revokeObjectURL(shown);
  shown = image ? URL.createObjectURL(image) : null;
  for (const listener of listeners) listener();
}
function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Read once for the page, by the first sheet or setting that shows it. A reading that fails
  // shows none for now and is tried again by the next one that shows it.
  if (!asked) {
    asked = true;
    const mine = ++turn;
    fetch(SCHOOL_LETTERHEAD_PATH_V1, { credentials: 'same-origin', cache: 'no-store' })
      .then(async (response) => {
        const image = response.ok ? await response.blob() : null;
        if (mine !== turn) return;
        asked = response.ok || response.status === 404;
        show(image);
      })
      .catch(() => {
        if (mine !== turn) return;
        asked = false;
        show(null);
      });
  }
  return () => listeners.delete(listener);
}
/** The school's letterhead: undefined while it is read, null when there is none to show. */
export const useSchoolLetterheadV1 = (): string | null | undefined =>
  useSyncExternalStore(
    subscribe,
    () => shown,
    () => undefined,
  );

/**
 * Makes the picture chosen the school's letterhead: only one of the letterhead's size, sent as a
 * JPEG no wider than the sheet needs. On success every sheet on the page shows it at once.
 */
export async function saveSchoolLetterheadV1(
  file: Blob,
): Promise<'saved' | 'size' | 'unreadable' | 'refused'> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return 'unreadable';
  try {
    if (!schoolLetterheadFitsV1(bitmap.width, bitmap.height)) return 'size';
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(bitmap.width, SCHOOL_LETTERHEAD_WIDTH_V1);
    canvas.height = Math.round((bitmap.height * canvas.width) / bitmap.width);
    // The server checks the picture as it is sent, a little flatter or taller after the rounding.
    if (!schoolLetterheadFitsV1(canvas.width, canvas.height)) return 'size';
    const context = canvas.getContext('2d');
    if (!context) return 'unreadable';
    // A transparent picture goes on white, as it prints.
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    // One picture, once: the delay of JPEG encoding (docs/INTERFACES.md) is not felt here.
    const image = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.88),
    );
    if (image?.type !== 'image/jpeg') return 'unreadable';
    const response = await fetch(SCHOOL_LETTERHEAD_PATH_V1, {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'image/jpeg' },
      body: image,
    }).catch(() => null);
    if (!response?.ok) return 'refused';
    asked = true;
    turn += 1;
    show(image);
    return 'saved';
  } finally {
    bitmap.close();
  }
}
