import { startTransition, useEffect, useState } from 'react';
import { photoImageUrlV1, photoSubjectKeyV1 } from '../../../shared/student-photos/catalog-v1';
import {
  photoAdminSubjectV1,
  type PhotoAdminSubjectV1,
} from '../../../shared/student-photos/admin-http-v1';
import { StudentPhotoAvatarV1, type StudentPhotoAvatarPropsV1 } from './student-photo-avatar-v1';
import { PHOTO_CHANGED_EVENT_V1, type PhotoChangedDetailV1 } from './catalog-client-v1';
import { usePhotoMemoryV1 } from './photo-memory-v1';

export interface LinkedStudentPhotoAvatarPropsV1 extends Pick<
  StudentPhotoAvatarPropsV1,
  'size' | 'className' | 'decorative' | 'fallbackTone' | 'loading'
> {
  subject: PhotoAdminSubjectV1;
  studentUid?: string;
  revision?: string | null;
}
export function LinkedStudentPhotoAvatarV1(props: Readonly<LinkedStudentPhotoAvatarPropsV1>) {
  const parsed = photoAdminSubjectV1.safeParse(props.subject);
  if (!parsed.success)
    return (
      <StudentPhotoAvatarV1
        size={props.size}
        className={props.className}
        decorative={props.decorative}
        fallbackTone={props.fallbackTone}
        loading={props.loading}
        identityKey={props.studentUid ?? 'unresolved-student'}
      />
    );
  return (
    <LinkedAvatarSessionV1 key={photoSubjectKeyV1(parsed.data)} {...props} subject={parsed.data} />
  );
}
/** The box of each element passed on the way, for the others watched in the same moment (a list puts
 * hundreds on screen at once, and measuring for each one would lay the page out again and again);
 * forgotten right after, for a list that grows may come to scroll. */
const SCROLL_BOXES_V1 = new Map<Element, Element | null>();
/** Allowed to scroll first: only then is it measured. */
const scrollsV1 = (box: Element) =>
  /auto|scroll/u.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight;
/** The box an element scrolls in (one that does scroll, not one only allowed to), read as the
 * element is watched, when the page around it is laid out: `ahead` is counted from its edges, which
 * the screen's own do not reach when the page scrolls inside a part of it. */
function scrollBoxV1(node: Element): Element | null {
  const passed: Element[] = [];
  let box = node.parentElement;
  while (box && !SCROLL_BOXES_V1.has(box) && !scrollsV1(box)) {
    passed.push(box);
    box = box.parentElement;
  }
  const found = box ? (SCROLL_BOXES_V1.get(box) ?? box) : null;
  if (!SCROLL_BOXES_V1.size) queueMicrotask(() => SCROLL_BOXES_V1.clear());
  for (const inside of passed) SCROLL_BOXES_V1.set(inside, found);
  return found;
}
/** Whether the row is on, or about to enter, the screen: its photo downloads before the others
 * (and the Boletim's list draws a report card only then). What comes near is drawn without holding
 * the screen: a click or a key goes first. `ahead`: how far from the screen counts as near. */
export function useNearScreenV1(eager: boolean, ahead = '600px') {
  const [near, setNear] = useState(eager || typeof IntersectionObserver === 'undefined');
  const [node, setNode] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (near || !node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) startTransition(() => setNear(true));
      },
      { root: scrollBoxV1(node), rootMargin: ahead },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [near, node, ahead]);
  return [near, setNode] as const;
}
function LinkedAvatarSessionV1({
  subject,
  studentUid,
  revision,
  ...props
}: Readonly<LinkedStudentPhotoAvatarPropsV1>) {
  const subjectKey = photoSubjectKeyV1(subject);
  const [changed, setChanged] = useState<PhotoChangedDetailV1>();
  useEffect(() => {
    const update = (event: Event) => {
      if (!(event instanceof CustomEvent)) return;
      const value = event.detail as Partial<PhotoChangedDetailV1> | undefined;
      if (value?.subjectKey !== subjectKey && (!studentUid || value?.studentUid !== studentUid))
        return;
      if (
        typeof value?.studentUid !== 'string' ||
        (value.revision !== null && typeof value.revision !== 'string')
      )
        return;
      setChanged(value as PhotoChangedDetailV1);
    };
    window.addEventListener(PHOTO_CHANGED_EVENT_V1, update);
    return () => window.removeEventListener(PHOTO_CHANGED_EVENT_V1, update);
  }, [subjectKey, studentUid]);
  const identityKey = changed?.studentUid ?? studentUid ?? subjectKey;
  const currentRevision = changed ? changed.revision : revision;
  const [near, rootRef] = useNearScreenV1(props.loading === 'eager');
  // A current avatar is read together with the others on screen; a given revision is read alone.
  const src = usePhotoMemoryV1(
    photoImageUrlV1(subject, 'avatar', currentRevision),
    near,
    currentRevision ? undefined : subject,
  );
  return (
    <StudentPhotoAvatarV1
      {...props}
      rootRef={rootRef}
      identityKey={identityKey}
      photo={src ? { identityKey, src } : undefined}
      pending={src === undefined}
    />
  );
}
