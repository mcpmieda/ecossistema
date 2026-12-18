import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Tabs } from '@heroui/react/tabs';
import './workspace-tabs-v1.css';

/** Native HeroUI tabs. The selected panel owns its content; no extra class selector. */
export function ClassTabsV1({
  items,
  selectedId,
  onChange,
  children,
  allLabel,
  allLast = false,
  label = 'Turmas',
  listTarget,
}: Readonly<{
  items: readonly { id: number; label: string }[];
  selectedId: number | null;
  onChange: (id: number | null) => void;
  children?: ReactNode;
  allLabel?: string;
  /** The choice of every class after the classes instead of before them ("Toda escola"). */
  allLast?: boolean;
  label?: string;
  /** Where the classes stand when not above the content: a panel of the page (null while it is
   * not there yet). */
  listTarget?: Element | null;
}>) {
  const selected = selectedId === null ? 'all' : String(selectedId);
  const all = allLabel ? (
    <Tabs.Tab id="all" className={allLast ? 'school-class-tabs__all' : undefined}>
      {allLabel}
      <Tabs.Indicator />
    </Tabs.Tab>
  ) : null;
  const list = (
    <Tabs.ListContainer>
      <Tabs.List aria-label={label}>
        {allLast ? null : all}
        {items.map((item) => (
          <Tabs.Tab key={item.id} id={String(item.id)}>
            {item.label}
            <Tabs.Indicator />
          </Tabs.Tab>
        ))}
        {allLast ? all : null}
      </Tabs.List>
    </Tabs.ListContainer>
  );
  // Until its place exists the list stays hidden here: tabs need their list before their panels.
  let placed: ReactNode = list;
  if (listTarget) placed = createPortal(list, listTarget);
  else if (listTarget === null) placed = <div hidden>{list}</div>;
  return (
    <Tabs
      className="school-class-tabs"
      selectedKey={selected}
      keyboardActivation="manual"
      onSelectionChange={(key) => {
        // The library reports a click on the tab already chosen too: nothing to change or read again.
        if (key === selected) return;
        if (key === 'all' && allLabel) onChange(null);
        else if (items.some((item) => String(item.id) === key)) onChange(Number(key));
      }}
    >
      {placed}
      <Tabs.Panel id={selected} className="school-class-content">
        {children}
      </Tabs.Panel>
    </Tabs>
  );
}
