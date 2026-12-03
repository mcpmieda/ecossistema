// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { StableReadStatusV1 } from '../../src/shared/live-data/stable-read-status-v1';

afterEach(cleanup);
it('keeps the same text footprint and following content', () => {
  const View = ({ busy }: { busy: boolean }) => (
    <section>
      <StableReadStatusV1 busy={busy}>Atualizando a mesma leitura…</StableReadStatusV1>
      <input aria-label="SYNTHETIC focused control" defaultValue="SYNTHETIC" />
    </section>
  );
  const view = render(<View busy={false} />);
  const text = screen.getByText('Atualizando a mesma leitura…');
  const row = text.closest('p')!;
  const input = screen.getByRole('textbox');
  input.focus();
  const contents = row.innerHTML;
  expect(screen.queryByRole('status')).toBeNull();
  for (const busy of [true, false, true, false]) {
    view.rerender(<View busy={busy} />);
    expect(text.closest('p')).toBe(row);
    expect(row.innerHTML).toBe(contents);
    expect(getComputedStyle(row).visibility).toBe(busy ? 'visible' : 'hidden');
    expect(getComputedStyle(row).display).not.toBe('none');
    expect(row.hasAttribute('hidden')).toBe(false);
    expect(row.getAttribute('aria-hidden')).toBe(String(!busy));
    expect(document.activeElement).toBe(input);
    expect(row.nextElementSibling).toBe(input);
    expect(screen.queryByRole('status')?.closest('p') ?? null).toBe(busy ? row : null);
  }
  // JSDOM proves stable DOM/CSS visibility, not browser geometry or cumulative layout shift.
});
