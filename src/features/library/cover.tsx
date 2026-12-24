import type { CSSProperties } from 'react';
import type { TitleRow } from '../../../shared/library/library';
import { photoFallbackHueV1 } from '../../../shared/student-photos/crop-v1';
import { photoUrl } from './files';

/**
 * A book's cover. Without a photo, one is made: the title on the colour of its name, or the
 * subject and the series of a textbook on the colour of the subject.
 */
export function Cover({
  title,
  size = 'small',
}: Readonly<{
  title: Pick<TitleRow, 'kind' | 'name' | 'subject' | 'grade' | 'coverId'>;
  /** Beside a line, at the head of the book's page, or filling its place in the form. */
  size?: 'small' | 'page' | 'full';
}>) {
  if (title.coverId)
    return (
      <img
        src={photoUrl(title.coverId)}
        alt=""
        loading="lazy"
        decoding="async"
        className="lib-cover"
        data-size={size}
      />
    );
  const textbook = title.kind === 'did';
  return (
    <span
      className="lib-cover lib-cover--made"
      data-size={size}
      style={
        {
          '--lib-hue': photoFallbackHueV1(textbook ? (title.subject ?? '') : title.name),
        } as CSSProperties
      }
      aria-hidden="true"
    >
      {textbook ? (
        <>
          <b>{title.subject}</b>
          <i>{title.grade}º</i>
        </>
      ) : (
        <em>{size === 'small' ? title.name.slice(0, 1) : title.name}</em>
      )}
    </span>
  );
}
