import { Chip, Surface } from '@heroui/react';
import { schoolShortDateTimeTextV1 } from '../../shared/locale-format-v1';

export { BrandMark } from '../shared/brand/school-mark-v1';

export function PageHeader({
  eyebrow,
  title,
  description,
  titleInBar = false,
}: Readonly<{
  eyebrow: string;
  title: string;
  description: string;
  /** The top bar already shows this title: it stays for assistive technology only. */
  titleInBar?: boolean;
}>) {
  return (
    <Surface variant="default" className="platform-page-header">
      <div className="platform-page-header__content">
        <Chip color="accent" variant="soft" size="sm">
          {eyebrow}
        </Chip>
        <h2
          className={
            titleInBar ? 'sr-only' : 'mt-4 text-2xl font-semibold tracking-[-0.045em] sm:text-3xl'
          }
        >
          {title}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{description}</p>
      </div>
    </Surface>
  );
}

/** In the school's time zone, like the Saúde: the same instant reads the same on any device. */
export function formatDate(value: string): string {
  if (!value || Number.isNaN(Date.parse(value))) return '—';
  return schoolShortDateTimeTextV1(value);
}

export function initials(value?: string): string {
  if (!value?.trim()) return 'AD';
  return value
    .trim()
    .split(/\s+/u)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}
