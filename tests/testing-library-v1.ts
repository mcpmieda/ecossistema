// The UI tests (jsdom) and the ADM preview they reach are browser code type-checked with the
// server project: DOM comes from here (the Boletim PDF files that also gave it were removed).
/// <reference lib="dom" />
import { configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// Portal areas, drawers and workspaces arrive as separate bundles since the code
// splitting of #1040, so a query often waits on a cold dynamic import rather than
// on a render. The 1s default expired before the chunk resolved whenever the
// runner was loaded, which surfaced as "Unable to find …" across six UI files and
// already failed one CI run of #1041. This widens only how long a query waits;
// what each query has to find is unchanged.
configure({ asyncUtilTimeout: 5_000 });

// jsdom lacks these browser APIs that HeroUI and the shell read. A test that needs another
// behavior stubs its own with vi.stubGlobal; vi.unstubAllGlobals brings these back.
if (typeof window !== 'undefined') {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  Element.prototype.getAnimations ??= () => [];
}

// Screens keep the operator's last view in the tab (src/shared/ui/session-view-v1.ts) and the
// Centro the last identity (platform-identity-v1.ts); one test must not open on another's.
afterEach(() => {
  if (typeof window === 'undefined') return;
  window.sessionStorage.clear();
  window.localStorage.clear();
});
