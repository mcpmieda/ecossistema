import { Avatar, ToggleButton, ToggleButtonGroup } from '@heroui/react';
import { CalendarClock } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { initials, MARKS, type SchoolClass, type Term } from './sample-data';
import { SUBJECTS, subjectPhoto, subjectPhotoSmall, type SubjectId } from './subjects';

export const toneOf = (subject: SubjectId) =>
  ({ '--tone': SUBJECTS[subject].tone }) as CSSProperties;

/** The subject's photo, cropped to the part of it this class shows. */
export function ClassPhoto({
  group,
  large = false,
  className = '',
}: Readonly<{
  group: Pick<SchoolClass, 'subject' | 'crop'>;
  large?: boolean;
  className?: string;
}>) {
  return (
    <span
      className={`tp-photo ${className}`}
      data-crop={group.crop}
      style={toneOf(group.subject)}
      aria-hidden="true"
    >
      <img
        src={large || group.crop ? subjectPhoto(group.subject) : subjectPhotoSmall(group.subject)}
        alt=""
        draggable={false}
        decoding="async"
      />
    </span>
  );
}

/** A student by the initials; the school's own photo takes this place in the real site. */
export function Face({
  name,
  tint,
  size = 'md',
}: Readonly<{ name: string; tint: number; size?: 'sm' | 'md' | 'lg' }>) {
  return (
    <Avatar size={size} className="tp-face" data-tint={tint % 6}>
      <Avatar.Fallback>{initials(name)}</Avatar.Fallback>
    </Avatar>
  );
}

/** How much of something is done: the ring, with its number inside. */
export function Ring({
  value,
  of,
  size = 48,
  children,
}: Readonly<{ value: number; of: number; size?: number; children?: ReactNode }>) {
  const share = of ? value / of : 0;
  return (
    <span
      className="tp-ring"
      data-done={share >= 1}
      style={{ width: size, height: size, '--shown': share ? 1 : 0 } as CSSProperties}
    >
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="20.5" pathLength={100} />
        <circle cx="24" cy="24" r="20.5" pathLength={100} strokeDasharray={`${share * 100} 100`} />
      </svg>
      <span>{children}</span>
    </span>
  );
}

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
export const markOptions = MARKS.map(({ id, name }) => ({ id, name }));

/** What a trimester that has not opened shows in place of its grades. */
export function ClosedTerm({ term }: Readonly<{ term: Term }>) {
  return (
    <p className="tp-closed">
      <CalendarClock aria-hidden="true" />
      <strong>
        O {term.name} abre em {term.day}
      </strong>
      As notas dele podem ser lançadas a partir desse dia.
    </p>
  );
}
