import type { CSSProperties } from 'react';
import { SCHOOL_LOGO_SRC_V1 } from './school-logo-v1';
import './school-mark-v1.css';

export { SCHOOL_LOGO_SRC_V1 } from './school-logo-v1';
export { SCHOOL_NAME_V1 } from './school-name-v1';

/**
 * Decorative crest. `shine` passes a soft light across it when it appears and on hover, except under
 * prefers-reduced-motion. While something loads, the crest turns as a coin instead
 * (`SchoolCoinV1`). Callers name it for assistive technology when it stands alone (it is
 * aria-hidden here).
 */
export function SchoolMarkV1({
  size = 40,
  shine = true,
  className,
}: Readonly<{
  size?: number;
  shine?: boolean;
  className?: string;
}>) {
  return (
    <span
      className={['school-mark', shine ? 'school-mark--shine' : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
      style={{ '--school-mark-size': `${size}px` } as CSSProperties}
      aria-hidden="true"
    >
      <img src={SCHOOL_LOGO_SRC_V1} alt="" draggable={false} />
    </span>
  );
}

/** The crest in the Centro's header and menus: 44 px, or 36 px when compact. */
export function BrandMark({ compact = false }: Readonly<{ compact?: boolean }>) {
  return <SchoolMarkV1 size={compact ? 36 : 44} />;
}
