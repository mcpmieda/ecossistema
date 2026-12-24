/** The chosen tab or brush, where the list is a strip that slides (a phone), stands in its middle,
 * clear of the arrows and fades at the ends. Only the strip slides: never the page. */
export function centerInStripV1(tab: HTMLElement | null) {
  const strip = tab?.closest(
    '.tabs__list-container__scroller, .tabs__list-container, .toggle-button-group',
  );
  if (!tab || !strip) return;
  const from = strip.getBoundingClientRect();
  const to = tab.getBoundingClientRect();
  strip.scrollLeft += to.left + to.width / 2 - (from.left + from.width / 2);
}
