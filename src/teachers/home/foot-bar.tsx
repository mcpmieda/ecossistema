import { Popover } from '@heroui/react';
import { Ellipsis } from 'lucide-react';
import { memo, useRef, useState } from 'react';
import { useMedia } from './media';
import { go, tabsHere, type Tab } from './pages';
import './foot-bar.css';

/** As wide as a page is in the bar, for its name to be read and a finger not to miss it. */
const ROOM = 64;
/** When they do not all fit, these stay and the others are under "Mais". */
const STAY = new Set<Tab>(['hoje', 'sala', 'notas', 'semana']);

/** The pages at the foot of a phone: all of them, or four and "Mais", by how wide the phone is. */
export const FootBar = memo(function FootBar({ tab }: Readonly<{ tab: Tab }>) {
  const pages = tabsHere();
  const fits = useMedia(`(min-width: ${pages.length * ROOM}px)`);
  const [isOpen, setOpen] = useState(false);
  const more = useRef<HTMLButtonElement>(null);
  // The calendar of the year opens from the week.
  const on = tab === 'calendario' ? 'semana' : tab;
  const shown = fits ? pages : pages.filter(([id]) => STAY.has(id));
  const others = pages.filter((page) => !shown.includes(page));
  const inside = others.find(([id]) => id === on);
  const [, name, Icon] = inside ?? [null, 'Mais', Ellipsis];
  return (
    <nav className="tp-bar" aria-label="Páginas">
      {shown.map(([id, called, Picture]) => (
        <button
          key={id}
          type="button"
          aria-current={id === on ? 'page' : undefined}
          onClick={() => go(id)}
        >
          <Picture aria-hidden="true" />
          {called.split(' ')[0]}
          {id === on ? <i aria-hidden="true" /> : null}
        </button>
      ))}
      {others.length ? (
        <button
          ref={more}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-current={inside && 'page'}
          aria-label={inside ? `${name}. Mais páginas` : 'Mais páginas'}
          onClick={() => setOpen(true)}
        >
          <Icon aria-hidden="true" />
          {name.split(' ')[0]}
          {inside ? <i aria-hidden="true" /> : null}
        </button>
      ) : null}
      <Popover.Content
        isOpen={isOpen}
        onOpenChange={setOpen}
        triggerRef={more}
        placement="top end"
        className="popover tp-more"
      >
        <Popover.Dialog className="tp-pages" aria-label="Mais páginas">
          {others.map(([id, called, Picture]) => (
            <button
              key={id}
              type="button"
              aria-current={id === on ? 'page' : undefined}
              onClick={() => {
                go(id);
                setOpen(false);
              }}
            >
              <Picture aria-hidden="true" />
              {called}
            </button>
          ))}
        </Popover.Dialog>
      </Popover.Content>
    </nav>
  );
});
