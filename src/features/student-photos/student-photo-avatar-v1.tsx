import { useState, type Ref } from 'react';
import { Avatar } from '@heroui/react/avatar';
import { photoFallbackHueV1 } from '../../../shared/student-photos/crop-v1';
import './student-photo-avatar-v1.css';

export interface StudentPhotoAvatarPropsV1 {
  identityKey: string;
  photo?: { identityKey: string; src: string };
  /** Not known yet whether there is a photo: a neutral circle, never the colored one. */
  pending?: boolean;
  label?: string;
  decorative?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  fallbackTone?: number;
  /** When a linked avatar downloads its photo; a photo already in memory always paints at once. */
  loading?: 'eager' | 'lazy';
  rootRef?: Ref<HTMLSpanElement>;
}
/** No initials, random-on-render colors, external URLs or implicit fetch per list row. */
export function StudentPhotoAvatarV1({
  identityKey,
  photo,
  pending = false,
  label = 'Foto do aluno',
  decorative = false,
  size = 'md',
  className,
  fallbackTone,
  rootRef,
}: Readonly<StudentPhotoAvatarPropsV1>) {
  const [failed, setFailed] = useState<string>();
  const [waited] = useState(pending);
  const sameOwner = photo?.identityKey.toLowerCase() === identityKey.toLowerCase();
  const candidate = sameOwner ? photo?.src : undefined;
  const imageKey = identityKey.toLowerCase() + ':' + (candidate ?? '');
  const src =
    candidate &&
    imageKey !== failed &&
    (candidate.startsWith('blob:') || candidate.startsWith('/api/'))
      ? candidate
      : undefined;
  // The colored circle is only for a student with no photo to show; a photo covers a neutral one.
  const colored = !src && !pending;
  const backgroundColor =
    colored && fallbackTone === undefined
      ? `hsl(${photoFallbackHueV1(identityKey)} 48% 44%)`
      : undefined;
  return (
    <Avatar
      ref={rootRef}
      size={size}
      className={className ? className + ' student-photo-avatar' : 'student-photo-avatar'}
      data-photo={colored ? undefined : 'expected'}
      data-arrived={(waited && !pending) || undefined}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      style={{ backgroundColor, borderRadius: '50%' }}
    >
      {colored ? (
        <Avatar.Fallback aria-hidden="true" data-tone={fallbackTone} style={{ backgroundColor }}>
          <span />
        </Avatar.Fallback>
      ) : null}
      {src ? (
        <img
          key={imageKey}
          className="avatar__image"
          src={src}
          alt=""
          decoding="async"
          style={{ objectFit: 'cover' }}
          onError={() => setFailed(imageKey)}
        />
      ) : null}
    </Avatar>
  );
}
