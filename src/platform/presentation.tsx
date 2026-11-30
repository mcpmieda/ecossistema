import { Chip, Surface } from '@heroui/react';
import { schoolShortDateTimeTextV1 } from '../../shared/locale-format-v1';

export { BrandMark } from '../shared/brand/school-mark-v1';

/** The top bar already shows the title: it stays for assistive technology only. */
export function PageHeader({
  title,
  description,
}: Readonly<{
  title: string;
  description: string;
}>) {
  return (
    <Surface variant="default" className="platform-page-header">
      <div className="platform-page-header__content">
        <h2 className="sr-only">{title}</h2>
        <p className="max-w-2xl text-sm leading-6 text-muted">{description}</p>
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
