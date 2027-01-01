import type { ReactNode } from 'react';

/** A place of the cloud with nothing in it, and what to do about it. */
export function Empty({
  title,
  about,
  children,
}: Readonly<{ title: string; about?: string; children?: ReactNode }>) {
  return (
    <div className="nv-empty">
      <svg viewBox="0 0 120 70" aria-hidden="true">
        <path d="M30 62a20 20 0 0 1-2-39.9A28 28 0 0 1 81 17a22.5 22.5 0 0 1 9 45Z" />
      </svg>
      <strong>{title}</strong>
      {about ? <p>{about}</p> : null}
      {children}
    </div>
  );
}
