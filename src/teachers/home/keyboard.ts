import { useEffect } from 'react';

/** A keyboard covers more of the page than this; the browser's own bars, coming and going, less. */
const KEYBOARD = 120;
/** What stays in sight under the field: the next students of the class. */
const UNDER = 84;

/**
 * A phone's keyboard comes over the page without moving it. What is being typed goes up at once to stay
 * clear of it, as the keyboard opens and from one field to the next. `--keyboard` is how much of the
 * page it covers, so that the last line has where to go up to, and `data-keyboard` that it is open.
 */
export function useClearOfKeyboard(): void {
  useEffect(() => {
    const glass = window.visualViewport;
    if (!glass) return;
    const page = document.documentElement;
    const clear = () => {
      // Brought closer with two fingers, the page is seen through less glass with no keyboard on it.
      const isCloser = glass.width < page.clientWidth - 1;
      const covered = isCloser ? 0 : page.clientHeight - glass.height;
      const isOpen = covered > KEYBOARD;
      page.style.setProperty('--keyboard', isOpen ? `${covered}px` : '0px');
      page.toggleAttribute('data-keyboard', isOpen);
      const field = document.activeElement;
      if (!isOpen || !field?.matches('main :is(input, textarea)')) return;
      const { bottom } = field.getBoundingClientRect();
      const hidden = bottom + UNDER - (glass.offsetTop + glass.height);
      if (hidden > 0) scrollBy({ top: hidden, behavior: 'instant' });
    };
    glass.addEventListener('resize', clear);
    document.addEventListener('focusin', clear);
    return () => {
      glass.removeEventListener('resize', clear);
      document.removeEventListener('focusin', clear);
    };
  }, []);
}
