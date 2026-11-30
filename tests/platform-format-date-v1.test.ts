import { expect, it } from 'vitest';
import { formatDate } from '../src/platform/presentation';

// BUG-103: Configurações and Saúde show the same instant at the same school hour on any device.
it('formats the Centro dates in the school time zone, whatever the device zone', () => {
  const text = formatDate('2026-11-25T12:00:00Z');
  expect(text).toContain('25/11/2026');
  expect(text).toContain('09:00');
  expect(formatDate('')).toBe('—');
  expect(formatDate('x')).toBe('—');
});
