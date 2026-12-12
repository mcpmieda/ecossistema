// @vitest-environment jsdom
import { useState } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import {
  DraftUpdatesNoticeV1,
  allowDraftNavigationV1,
  useDraftNavigationGuardV1,
} from '../../src/shared/forms/draft-navigation-v1';
import { useLiveRefreshV1 } from '../../src/shared/live-data/use-live-refresh-v1';
import { notifyLiveChangeV1 } from '../../src/shared/live-data/live-refresh-v1';

afterEach(cleanup);
function Draft({ blocked, label = 'Ano sintético' }: { blocked: boolean; label?: string }) {
  const [value, setValue] = useState('2010');
  const [expectedVersion] = useState(17);
  useDraftNavigationGuardV1(blocked);
  return (
    <>
      <input aria-label={label} value={value} onChange={(event) => setValue(event.target.value)} />
      <output data-testid={label + '-version'}>{expectedVersion}</output>
    </>
  );
}
it('keeps a draft and its original version while showing only a broad update notice', async () => {
  const view = render(
    <>
      <Draft blocked />
      <DraftUpdatesNoticeV1 />
    </>,
  );
  const input = screen.getByRole('textbox') as HTMLInputElement;
  fireEvent.change(input, { target: { value: '2012' } });
  await act(async () => notifyLiveChangeV1('portal', { broadcast: false }));
  expect(input.value).toBe('2012');
  expect(screen.getByTestId('Ano sintético-version').textContent).toBe('17');
  expect(screen.getByText(/Há atualizações a conferir/).textContent).not.toContain('Este cadastro');
  expect(allowDraftNavigationV1()).toBe(false);
  view.rerender(
    <>
      <Draft blocked={false} />
      <DraftUpdatesNoticeV1 />
    </>,
  );
  expect(screen.queryByText(/Há atualizações a conferir/)).toBeNull();
  expect(input.value).toBe('2012');
  expect(allowDraftNavigationV1()).toBe(true);
});
it('does not warn for a clean form', async () => {
  render(
    <>
      <Draft blocked={false} />
      <DraftUpdatesNoticeV1 />
    </>,
  );
  await act(async () => notifyLiveChangeV1('gradebook', { broadcast: false }));
  expect(screen.queryByText(/Há atualizações a conferir/)).toBeNull();
});
it('clearing one guard does not erase another pending draft warning', async () => {
  const content = (first: boolean, second: boolean) => (
    <>
      <Draft blocked={first} label="Primeiro" />
      <Draft blocked={second} label="Segundo" />
      <DraftUpdatesNoticeV1 />
    </>
  );
  const view = render(content(true, true));
  await act(async () => notifyLiveChangeV1('portal', { broadcast: false }));
  view.rerender(content(false, true));
  expect(screen.getByText(/Há atualizações a conferir/)).toBeTruthy();
  view.rerender(content(false, false));
  expect(screen.queryByText(/Há atualizações a conferir/)).toBeNull();
});
it("does not call this tab's own save an update to review", async () => {
  render(
    <>
      <Draft blocked />
      <DraftUpdatesNoticeV1 />
    </>,
  );
  // A form's command reports its commit while the form is still guarded (BUG-108).
  await act(async () => notifyLiveChangeV1('portal'));
  expect(screen.queryByText(/Há atualizações a conferir/)).toBeNull();
});
it('warns of a change saved in another tab', async () => {
  const channels: { onmessage: ((event: { data: unknown }) => void) | null }[] = [];
  const original = Object.getOwnPropertyDescriptor(window, 'BroadcastChannel');
  Object.defineProperty(window, 'BroadcastChannel', {
    configurable: true,
    value: class {
      onmessage: ((event: { data: unknown }) => void) | null = null;
      constructor() {
        channels.push(this);
      }
      postMessage() {}
      close() {}
    },
  });
  try {
    const view = render(
      <>
        <Draft blocked />
        <Reader />
        <DraftUpdatesNoticeV1 />
      </>,
    );
    await act(async () =>
      channels[0]?.onmessage?.({ data: { type: 'invalidate', domain: 'portal' } }),
    );
    expect(screen.getByText(/Há atualizações a conferir/)).toBeTruthy();
    view.unmount();
  } finally {
    if (original) Object.defineProperty(window, 'BroadcastChannel', original);
    else Reflect.deleteProperty(window, 'BroadcastChannel');
  }
});
it('cleans anonymous pending metadata on identity-scope unmount', async () => {
  const view = render(
    <>
      <Draft blocked />
      <DraftUpdatesNoticeV1 />
    </>,
  );
  await act(async () => notifyLiveChangeV1('portal', { broadcast: false }));
  view.unmount();
  render(<DraftUpdatesNoticeV1 />);
  expect(screen.queryByText(/Há atualizações a conferir/)).toBeNull();
  expect(allowDraftNavigationV1()).toBe(true);
});
/** A mounted reader keeps the channel of the other tabs open. */
function Reader() {
  useLiveRefreshV1(async () => true);
  return null;
}
