import { Avatar, ToggleButton, ToggleButtonGroup } from '@heroui/react';
import { CalendarClock } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { initials, type Term } from './school';
import { SUBJECTS, type SubjectId } from './subjects';

export const toneOf = (subject: SubjectId) =>
  ({ '--tone': SUBJECTS[subject]!.tone }) as CSSProperties;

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
