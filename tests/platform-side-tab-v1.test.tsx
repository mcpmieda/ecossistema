// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ShellSidebarV3 } from '../src/platform/navigation';
import { STUDENT_PORTAL_MODULE, type CoreModuleContract } from '../shared/platform-contract';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const LIBRARY: CoreModuleContract = {
  ...STUDENT_PORTAL_MODULE,
  id: 'library.admin',
  name: 'Biblioteca',
  route: 'biblioteca',
  capabilities: ['area.biblioteca'],
};

/** Owner request 04/12/2026: the tab of the open area slides to the next one, like a fill going
 * down or up the column, and leaves on the click itself. */
it('slides the one tab to the area opened, from the click on', () => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const order = ['Painel do Aluno', 'Biblioteca'].indexOf(this.getAttribute('title') ?? '');
    const top = order < 0 ? 0 : 20 + order * 44;
    return {
      top,
      bottom: top + 42,
      height: 42,
      left: 0,
      right: 56,
      width: 56,
      x: 0,
      y: top,
    } as DOMRect;
  });
  const sidebar = (route: 'painel-do-aluno' | 'biblioteca') => (
    <ShellSidebarV3
      route={route}
      section="overview"
      modules={[STUDENT_PORTAL_MODULE, LIBRARY]}
      brand={null}
    />
  );
  const { container, rerender } = render(sidebar('painel-do-aluno'));
  const tab = container.querySelector<HTMLElement>('.shell-side__tab')!;
  // The first place is taken at once.
  expect(tab.hidden).toBe(false);
  expect(tab.style.transform).toBe('translateY(20px)');
  expect(tab.hasAttribute('data-instant')).toBe(true);

  const library = container.querySelector<HTMLAnchorElement>('a[title="Biblioteca"]')!;
  fireEvent.click(library, { ctrlKey: true });
  // Another tab of the browser: the area stays.
  expect(tab.style.transform).toBe('translateY(20px)');

  fireEvent.click(library);
  // It leaves on the click, before the page of the area is built, and slides.
  expect(tab.style.transform).toBe('translateY(64px)');
  expect(tab.hasAttribute('data-instant')).toBe(false);
  rerender(sidebar('biblioteca'));
  expect(tab.style.transform).toBe('translateY(64px)');
});
