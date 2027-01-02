import { Avatar, ToggleButton, ToggleButtonGroup } from '@heroui/react';
import { CalendarClock } from 'lucide-react';
import { memo, type CSSProperties, type ReactNode } from 'react';
import { useNearScreenV1 } from '../shared/ui/near-screen-v1';
import { isPhotoHere, usePhoto, usePortrait } from './photo';
import { initials, type Student, type Term } from './school';
import { SUBJECTS } from './subjects';

export const toneOf = (subject: string) => ({ '--tone': SUBJECTS[subject]!.tone }) as CSSProperties;

type OfFace = Readonly<{
  student: Pick<Student, 'id' | 'number' | 'name'>;
  size?: 'sm' | 'md' | 'lg';
  /** It is what was asked for: the photo is read at once, before it is seen to be on the screen. */
  isEager?: boolean;
  /** By the 3x4, once it comes. */
  isTall?: boolean;
}>;
/** A student is another one with each grade, and the face is the same. */
const isSameFace = (one: OfFace, other: OfFace) =>
  one.student.id === other.student.id &&
  one.student.number === other.student.number &&
  one.student.name === other.student.name &&
  one.size === other.size &&
  one.isEager === other.isEager &&
  one.isTall === other.isTall;
/** A student by the school's photo or, without one, by the initials. */
export const Face = memo(function Face({
  student,
  size = 'md',
  isEager = false,
  isTall = false,
}: OfFace) {
  const [near, root] = useNearScreenV1(isEager || isPhotoHere(student));
  const portrait = usePortrait(student, isTall);
  const face = usePhoto(student, near);
  const photo = portrait ?? face;
  return (
    <Avatar
      ref={root}
      size={size}
      className="tp-face"
      data-tint={student.number % 6}
      data-by={portrait && 'portrait'}
    >
      {photo ? (
        <img className="avatar__image" src={photo} alt="" decoding={isEager ? 'sync' : 'async'} />
      ) : (
        <Avatar.Fallback>{initials(student.name)}</Avatar.Fallback>
      )}
    </Avatar>
  );
}, isSameFace);

/** Every choice in sight, one press away. */
export function Choices({
  label,
  options,
  value,
  onChange,
  className = '',
}: Readonly<{
  label: string;
  options: readonly { id: string; name: string; node?: ReactNode }[];
  value: string | null;
  onChange: (id: string) => void;
  className?: string;
}>) {
  return (
    <ToggleButtonGroup
      aria-label={label}
      className={`tp-choices ${className}`}
      isDetached
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={value === null ? [] : [value]}
      onSelectionChange={(keys) => {
        const [key] = keys;
        if (key !== undefined && key !== value) onChange(String(key));
      }}
    >
      {options.map(({ id, name, node }) => (
        <ToggleButton key={id} id={id}>
          {node ?? name}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}

/** What a trimester that has not opened shows in place of its grades. */
export function ClosedTerm({ term }: Readonly<{ term: Term }>) {
  return (
    <p className="tp-closed">
      <CalendarClock aria-hidden="true" />
      <strong>
        O {term.name} {term.day ? `começa em ${term.day}` : 'ainda não começou'}
      </strong>{' '}
      As notas dele são lançadas a partir {term.day ? 'desse dia' : 'do primeiro dia de aula dele'}.
    </p>
  );
}
