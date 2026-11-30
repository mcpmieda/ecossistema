import { Chip, Surface } from '@heroui/react';
import { Boxes, type LucideIcon } from 'lucide-react';
import { PT_BR_LOCAL_SHORT_DATE_TIME_V1 } from '../../shared/locale-format-v1';

export { BrandMark } from '../lib/brand-mark';

export function EmptyState({
  icon: Icon = Boxes,
  title,
  description,
}: Readonly<{
  icon?: LucideIcon;
  title: string;
  description: string;
}>) {
  return (
    <Surface
      variant="transparent"
      className="platform-empty-state flex flex-col items-center justify-center px-5 py-12 text-center"
    >
      <div className="platform-icon">
        <Icon className="size-4 text-accent" />
      </div>
      <Chip color="accent" variant="soft" size="sm" className="mt-5">
        Estado disponível
      </Chip>
      <h3 className="mt-4 text-base font-semibold tracking-[-0.02em]">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted">{description}</p>
    </Surface>
  );
}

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

export function formatDate(value: string): string {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : PT_BR_LOCAL_SHORT_DATE_TIME_V1.format(date);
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
