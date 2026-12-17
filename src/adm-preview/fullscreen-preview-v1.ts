/*
 * The local preview's full screen: the Centro runs inside a pane, with no screen of its own to
 * take, so what asks for the full screen fills the Centro's own window instead (over everything,
 * as a popover), with the page's own `:fullscreen` styles. Esc leaves it, as in a browser.
 */

const MARK = 'data-preview-fullscreen';
let filling: HTMLElement | null = null;
const current = () => (filling?.isConnected ? filling : null);

/** The page's `:fullscreen` rules under the mark (a page cannot set the pseudo-class itself), read
 * each time, so a style edited while the preview runs is the one shown.
 * shortcut: only rules outside @media and the like; walk into them if one is ever written there. */
const styles = new CSSStyleSheet();
function copyStyles() {
  const rules = [...document.styleSheets].flatMap((sheet) =>
    [...sheet.cssRules].filter(
      (rule) => rule instanceof CSSStyleRule && rule.selectorText.includes(':fullscreen'),
    ),
  );
  styles.replaceSync(
    [
      `[${MARK}] { position: fixed; inset: 0; box-sizing: border-box; width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; border: 0; color: var(--foreground); }`,
      ...rules.map((rule) => rule.cssText.replaceAll(':fullscreen', `[${MARK}]`)),
    ].join('\n'),
  );
}

function leave() {
  const element = filling;
  if (!element) return;
  filling = null;
  if (element.isConnected) element.hidePopover();
  element.removeAttribute('popover');
  element.removeAttribute(MARK);
  document.dispatchEvent(new Event('fullscreenchange'));
}

function fill(element: HTMLElement) {
  leave();
  copyStyles();
  filling = element;
  element.setAttribute(MARK, '');
  element.popover = 'manual';
  element.showPopover();
  document.dispatchEvent(new Event('fullscreenchange'));
}

export function previewFullscreenV1() {
  document.adoptedStyleSheets.push(styles);
  Object.defineProperties(document, {
    fullscreenEnabled: { get: () => true },
    fullscreenElement: { get: current },
    exitFullscreen: { value: async () => leave() },
  });
  Element.prototype.requestFullscreen = async function (this: Element) {
    if (this instanceof HTMLElement) fill(this);
  };
  // A window open in the full screen takes the Esc first.
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.defaultPrevented && current()) leave();
  });
}
