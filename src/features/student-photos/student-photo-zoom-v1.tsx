import './student-photo-zoom-v1.css';
import { useState } from 'react';
import { Modal } from '@heroui/react';
import {
  photoAdminSubjectV1,
  type PhotoAdminSubjectV1,
} from '../../../shared/student-photos/admin-http-v1';
import { photoImageUrlV1 } from '../../../shared/student-photos/catalog-v1';
import {
  LinkedStudentPhotoAvatarV1,
  type LinkedStudentPhotoAvatarPropsV1,
} from './linked-student-photo-avatar-v1';
import { usePhotoMemoryV1 } from './photo-memory-v1';

/** The student's photo, big: the 3×4 portrait when there is one, the avatar until it arrives. */
function StudentPhotoBigV1({
  subject,
  avatar,
  name,
  onClose,
}: Readonly<{
  subject: PhotoAdminSubjectV1;
  avatar: string;
  name: string;
  onClose: () => void;
}>) {
  const portrait = usePhotoMemoryV1(photoImageUrlV1(subject, 'portrait'), true);
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && onClose()}>
      <Modal.Container size="lg" placement="center">
        <Modal.Dialog aria-label={`Foto de ${name}`} className="student-photo-zoom">
          <Modal.CloseTrigger aria-label="Fechar" className="modal-close-large" />
          <img className="student-photo-zoom__image" src={portrait ?? avatar} alt={name} />
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

/**
 * A student's avatar that opens their photo big when tapped (the Conselho's card, the Desempenho's
 * panel). Without a photo it is the avatar alone, with nothing to open. `frameClassName` places
 * the avatar and its button together (a margin on the avatar alone would leave the button off it).
 */
export function ZoomableStudentPhotoV1({
  name,
  subject,
  frameClassName,
  ...avatar
}: Readonly<LinkedStudentPhotoAvatarPropsV1 & { name: string; frameClassName?: string }>) {
  const parsed = photoAdminSubjectV1.safeParse(subject);
  // The avatar on screen, from the same memory: with one, the photo opens bigger.
  const shown = usePhotoMemoryV1(
    parsed.success ? photoImageUrlV1(parsed.data, 'avatar') : undefined,
    true,
    parsed.success ? parsed.data : undefined,
  );
  const [open, setOpen] = useState(false);
  return (
    <>
      <span
        className={
          frameClassName
            ? `student-photo-zoom__frame ${frameClassName}`
            : 'student-photo-zoom__frame'
        }
      >
        <LinkedStudentPhotoAvatarV1 {...avatar} subject={subject} />
        {shown ? (
          <button
            type="button"
            className="student-photo-zoom__open"
            aria-label={`Ampliar a foto de ${name}`}
            onClick={() => setOpen(true)}
          />
        ) : null}
      </span>
      {open && shown && parsed.success ? (
        <StudentPhotoBigV1
          subject={parsed.data}
          avatar={shown}
          name={name}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
