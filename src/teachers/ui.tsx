import { Avatar, Button, Dropdown, Label } from '@heroui/react';
import { ChevronDown } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { initials, type SchoolClass } from './sample-data';
import { SUBJECTS, subjectPhoto, subjectPhotoSmall, type SubjectId } from './subjects';

export const toneOf = (subject: SubjectId) =>
  ({ '--tone': SUBJECTS[subject].tone }) as CSSProperties;

/** The subject's photo, cropped to the part of it this class shows. */
export function ClassPhoto({
  group,
  large = false,
  className = '',
}: Readonly<{ group: SchoolClass; large?: boolean; className?: string }>) {
  return (
    <span
      className={`tp-photo ${className}`}
      data-crop={group.crop}
      style={toneOf(group.subject)}
      aria-hidden="true"
    >
      <img
        src={large ? subjectPhoto(group.subject) : subjectPhotoSmall(group.subject)}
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

export type Choice = { id: string; label: string; detail?: string };

/** One part of the search pill or of the booking box: what it is, what is chosen, and the menu. */
export function Picker({
  label,
  value,
  choices,
  onChange,
  className = '',
}: Readonly<{
  label: string;
  value: string;
  choices: Choice[];
  onChange: (id: string) => void;
  className?: string;
}>) {
  const chosen = choices.find((choice) => choice.id === value);
  return (
    <Dropdown>
      <Button variant="ghost" className={`tp-pick ${className}`}>
        <span className="tp-pick__text">
          <small>{label}</small>
          <strong>{chosen?.label}</strong>
        </span>
        <ChevronDown className="tp-pick__arrow" aria-hidden="true" />
      </Button>
      <Dropdown.Popover placement="bottom start" className="tp-pick__menu">
        <Dropdown.Menu
          aria-label={label}
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[value]}
          onAction={(key) => onChange(String(key))}
        >
          {choices.map((choice) => (
            <Dropdown.Item key={choice.id} id={choice.id} textValue={choice.label}>
              <Dropdown.ItemIndicator />
              <Label>{choice.label}</Label>
              {choice.detail ? <span className="tp-pick__detail">{choice.detail}</span> : null}
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
