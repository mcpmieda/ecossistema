import { awayLabel, type Reader } from '../../../shared/library/library';
import { DeskPersonV1 } from '../../shared/ui/desk-v1';
import { LinkedStudentPhotoAvatarV1 } from '../student-photos/linked-student-photo-avatar-v1';
import { StudentPhotoAvatarV1 } from '../student-photos/student-photo-avatar-v1';

/** A reader's photo; a teacher has none here. */
export function ReaderPhoto({
  reader,
  size = 'sm',
}: Readonly<{ reader: Pick<Reader, 'person' | 'photo'>; size?: 'sm' | 'lg' }>) {
  const { id } = reader.person;
  if (!reader.photo) return <StudentPhotoAvatarV1 decorative size={size} identityKey={id} />;
  return (
    <LinkedStudentPhotoAvatarV1
      decorative
      size={size}
      loading={size === 'lg' ? 'eager' : 'lazy'}
      studentUid={id}
      subject={{
        source: 'gradebook',
        academicYear: reader.photo.year,
        studentIds: [reader.photo.studentId],
      }}
    />
  );
}

/** A reader in one line: the photo, the name and, under it, the class and whether they are away. */
export function ReaderLine({
  reader,
  narrow,
}: Readonly<{
  reader: Reader;
  /** What a phone says here, for want of its column. */
  narrow?: string;
}>) {
  return (
    <DeskPersonV1
      photo={<ReaderPhoto reader={reader} />}
      name={reader.name}
      note={
        <>
          {[reader.group, awayLabel(reader)].filter(Boolean).join(' · ')}
          {narrow && <span className="lib-narrow"> · {narrow}</span>}
        </>
      }
    />
  );
}
