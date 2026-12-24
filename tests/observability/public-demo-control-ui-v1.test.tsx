import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PublicDemoControlV1 } from '../../src/features/student-portal-admin/settings/public-demo-control-v1';
const reply = (value: unknown, status = 200) =>
  Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } });
const demoSwitch = () =>
  screen.getByRole<HTMLInputElement>('switch', { name: 'Aberta ao público' });
const demoLink = () => screen.queryByRole('link', { name: 'Abrir como aluno' });
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it('does not optimistically activate and disables the switch until confirmation', async () => {
  let resolve!: (response: Response) => void;
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(reply({ enabled: false, revision: 0 }))
    .mockImplementationOnce(
      () =>
        new Promise<Response>((r) => {
          resolve = r;
        }),
    );
  vi.stubGlobal('fetch', fetcher);
  render(<PublicDemoControlV1 canWrite controls />);
  await waitFor(() => expect(demoSwitch().disabled).toBe(false));
  expect(demoLink()).toBeNull();
  fireEvent.click(demoSwitch());
  await waitFor(() => expect(demoSwitch().disabled).toBe(true));
  expect(demoSwitch().checked).toBe(false);
  expect(demoLink()).toBeNull();
  await act(async () => resolve(reply({ ok: true, state: { enabled: true, revision: 1 } })));
  await waitFor(() => expect(demoSwitch().checked).toBe(true));
  const link = demoLink()!;
  expect(link.getAttribute('href')).toBe(
    'https://portal-aluno-demo-publica.adminn-40c.workers.dev/',
  );
  expect(link.getAttribute('rel')).toBe('noreferrer noopener');
  expect(link.getAttribute('target')).toBe('_blank');
});
it('does not expose a clickable link when state is unavailable', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reply({}, 503)));
  render(<PublicDemoControlV1 canWrite controls />);
  await screen.findByText('Demonstração pública indisponível.');
  expect(demoSwitch().disabled).toBe(true);
  expect(demoLink()).toBeNull();
});
it('removes the link after confirmed disabling', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(reply({ enabled: true, revision: 1 }))
      .mockResolvedValueOnce(reply({ ok: true, state: { enabled: false, revision: 2 } })),
  );
  render(<PublicDemoControlV1 canWrite controls />);
  await waitFor(() => expect(demoLink()).not.toBeNull());
  fireEvent.click(demoSwitch());
  await waitFor(() => expect(demoSwitch().checked).toBe(false));
  expect(demoLink()).toBeNull();
});
it('read-only UI cannot write', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(reply({ enabled: true, revision: 1 })));
  const mounted = render(<PublicDemoControlV1 canWrite controls />);
  await waitFor(() => expect(demoSwitch().checked).toBe(true));
  expect(demoSwitch().disabled).toBe(false);
  mounted.rerender(<PublicDemoControlV1 canWrite={false} controls />);
  expect(demoSwitch().disabled).toBe(true);
});
it('gives who does not control it only the link, without asking for its state', () => {
  const fetcher = vi.fn();
  vi.stubGlobal('fetch', fetcher);
  render(<PublicDemoControlV1 canWrite controls={false} />);
  expect(demoLink()).not.toBeNull();
  expect(screen.queryByRole('switch')).toBeNull();
  expect(fetcher).not.toHaveBeenCalled();
});
