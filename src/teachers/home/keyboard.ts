import { useEffect } from 'react';

/** A keyboard covers more of the page than this; the browser's own bars, coming and going, less. */
const KEYBOARD = 120;
/** What stays in sight under the field: the next students of the class. */
const UNDER = 84;

/**
 * A phone's keyboard comes over the page without moving it. What is being typed goes up at once to stay
 * clear of it, as the keyboard opens and from one field to the next. `--keyboard` is how much of the
 * page it covers, so that the last line has where to go up to, and `data-keyboard` that it is open.
 * `--over-keyboard` is where it ends for what does not move with the page: less than that when the
 * browser has moved the glass by itself to show the field, which not all of them do.
 */
export function useClearOfKeyboard(): void {
  useEffect(() => {
    const glass = window.visualViewport;
    if (!glass) return;
    const page = document.documentElement;
    /** Whether it is open, with how much of the page it covers written down. */
    const place = () => {
      // Brought closer with two fingers, the page is seen through less glass with no keyboard on it.
      const isCloser = glass.width < page.clientWidth - 1;
      const covered = isCloser ? 0 : page.clientHeight - glass.height;
      const isOpen = covered > KEYBOARD;
      page.style.setProperty('--keyboard', isOpen ? `${covered}px` : '0px');
      const over = isOpen ? Math.max(0, covered - glass.offsetTop) : 0;
      page.style.setProperty('--over-keyboard', `${over}px`);
      page.toggleAttribute('data-keyboard', isOpen);
      return isOpen;
    };
    const clear = () => {
      const isOpen = place();
      const field = document.activeElement;
      if (!isOpen || !field?.matches('main :is(input, textarea)')) return;
      const { bottom } = field.getBoundingClientRect();
      const hidden = bottom + UNDER - (glass.offsetTop + glass.height);
      if (hidden > 0) scrollBy({ top: hidden, behavior: 'instant' });
    };
    const moved = () => page.dataset.keyboard !== undefined && place();
    glass.addEventListener('resize', clear);
    glass.addEventListener('scroll', moved);
    document.addEventListener('focusin', clear);
    return () => {
      glass.removeEventListener('resize', clear);
      glass.removeEventListener('scroll', moved);
      document.removeEventListener('focusin', clear);
    };
  }, []);
}
