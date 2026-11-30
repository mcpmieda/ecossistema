// @vitest-environment jsdom
import { createElement } from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { mockSecureJitterV1 } from './secure-jitter-fixture';
import { StudentAccountsV1 } from '../../src/features/student-portal-admin/accounts/student-accounts-v1';
import { notifyLiveChangeV1 } from '../../src/shared/live-data/live-refresh-v1';
import { LiveRefreshAutomaticV1Provider } from '../../src/shared/live-data/live-refresh-scope-v1';
import { QR_CLASS_V1, qrMockV1 } from '../student-portal/ui/credentials/fixtures-v1';

beforeEach(() => {
  Object.defineProperty(Element.prototype, 'getAnimations', {
    configurable: true,
    value: () => [],
  });
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it.each([0, 0.999])(
  'updates readiness at jitter %s without generating a QR or selecting another account',
  async (random) => {
    const mock = qrMockV1();
    mock.accounts[0]!.firstAccess = {
      state: 'birth-unconfirmed',
      qrIssued: true,
      recoveryReady: false,
    };
    const { renderArtifact: _synthetic, ...props } = mock.props;
    // As in the ADM (ADMIN_AUTOMATIC_READS_V1 = false): no read on notices, only on focus.
    render(
      createElement(
        LiveRefreshAutomaticV1Provider,
        { enabled: false },
        createElement(StudentAccountsV1, { ...props, scope: QR_CLASS_V1 }),
      ),
    );
    await screen.findByRole('button', { name: 'Abrir ficha de SYNTHETIC PRINT 001' });
    const qrBoxes = () => screen.getAllByRole('checkbox', { name: /^Selecionar para QR/ });
    const checkbox = qrBoxes()[0]!;
    expect((checkbox as HTMLInputElement).disabled).toBe(true);
    // The production delay can exceed Testing Library's 1s waitFor default.
    // Control time instead of extending that timeout or removing the real scheduler.
    vi.useFakeTimers();
    const jitter = Math.floor(random * 1_000);
    mockSecureJitterV1(jitter);
    const delay = 250 + jitter;
    mock.accounts[0]!.firstAccess = { state: 'ready', qrIssued: true, recoveryReady: true };
    act(() => notifyLiveChangeV1('portal'));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(delay + 1_000);
    });
    expect(qrBoxes()[0]).toBe(checkbox);
    expect((checkbox as HTMLInputElement).disabled).toBe(true);
    act(() => window.dispatchEvent(new Event('focus')));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(delay - 1);
    });
    expect((checkbox as HTMLInputElement).disabled).toBe(true);
    expect(mock.writes).toHaveLength(0);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(qrBoxes()[0]).toBe(checkbox);
    expect((checkbox as HTMLInputElement).disabled).toBe(false);
    expect((checkbox as HTMLInputElement).checked).toBe(false);
    expect(mock.writes).toHaveLength(0);
  },
);
