import { useEffect, useRef, type KeyboardEvent, type MouseEvent } from 'react';
import { allowDraftNavigationV1, allowLeavingToV1 } from '../shared/forms/draft-navigation-v1';
import { goToHashV1 } from './back-closes-overlay-v1';
import './section-links-v1.css';

/**
 * A link of the Centro with an edit open asks once, like the search, instead of doing nothing.
 * Ctrl/Cmd (a new tab) keeps the edit, so it passes, as the global guard of the edit lets it.
 */
export function guardDraftLinkV1(event: MouseEvent<HTMLAnchorElement>): void {
  if (event.ctrlKey || event.metaKey || allowDraftNavigationV1()) return;
  event.preventDefault();
  const href = event.currentTarget.getAttribute('href');
  if (href?.startsWith('#') && href !== window.location.hash && allowLeavingToV1(href))
    goToHashV1(href);
}

/** Route links use the existing HeroUI tab styles, without claiming to own tab panels. */
export function SectionLinksV1({
  label,
  section,
  sections,
}: {
  readonly label: string;
  readonly section: string;
  readonly sections: readonly { id: string; label: string; href: string; count?: string | null }[];
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const links = useRef(new Map<string, HTMLAnchorElement>());
  useEffect(() => {
    const container = scroller.current;
    const current = links.current.get(section);
    if (!container || !current) return;
    // Reveal only within the header scroller; do not scroll the workspace or move its focus.
    const viewport = container.getBoundingClientRect();
    const bounds = current.getBoundingClientRect();
    if (bounds.left < viewport.left) container.scrollLeft -= viewport.left - bounds.left;
    else if (bounds.right > viewport.right) container.scrollLeft += bounds.right - viewport.right;
  }, [label, section]);

  function handleKeyDown(event: KeyboardEvent<HTMLAnchorElement>, id: string) {
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.nativeEvent.isComposing
    )
      return;
    if (event.key === 'Enter') {
      // Preserve browser shortcuts. Plain Enter uses exactly the same guarded click as a
      // pointer, without depending on an implicit keypress activation or firing it twice.
      if (event.shiftKey) return;
      event.preventDefault();
      if (!event.repeat) event.currentTarget.click();
      return;
    }
    const index = sections.findIndex((item) => item.id === id);
    let next: number;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = sections.length - 1;
    else if (event.key === 'ArrowRight') next = (index + 1) % sections.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + sections.length) % sections.length;
    else return;
    const target = sections[next];
    if (!target) return;
    event.preventDefault();
    links.current.get(target.id)?.focus();
  }

  return (
    <nav
      aria-label={label}
      className="tabs tabs--secondary shell-sections__tabs"
      data-orientation="horizontal"
    >
      <div ref={scroller} className="tabs__list-container overflow-x-auto">
        <div className="tabs__list" data-orientation="horizontal">
          {sections.map((item) => {
            const selected = item.id === section;
            return (
              <a
                key={item.id}
                ref={(element) => {
                  if (element) links.current.set(item.id, element);
                  else links.current.delete(item.id);
                }}
                href={item.href}
                aria-current={selected ? 'page' : undefined}
                data-selected={selected ? 'true' : undefined}
                className="tabs__tab no-underline"
                onClick={guardDraftLinkV1}
                onKeyDown={(event) => handleKeyDown(event, item.id)}
              >
                {item.label}
                {item.count ? (
                  <span className="shell-sections__count">
                    {item.count}
                    <span className="sr-only"> pendências</span>
                  </span>
                ) : null}
                {selected && <span className="tabs__indicator" aria-hidden="true" />}
              </a>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
