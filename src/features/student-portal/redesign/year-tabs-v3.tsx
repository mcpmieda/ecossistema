import { useState } from 'react';
import { Tabs } from '@heroui/react/tabs';

/**
 * The student's school years, above every page. The one chosen is marked at once, while the page on
 * screen waits for it; when it cannot come, the page and its year stay and the line over them says so.
 */
export function YearTabsV3({
  years,
  year,
  loading,
  failed,
  onYear,
}: Readonly<{
  years: readonly number[];
  /** The school year on screen. */
  year: number;
  loading: boolean;
  failed: boolean;
  onYear: (year: number) => void;
}>) {
  const [chosen, setChosen] = useState(year);
  const marked = loading ? chosen : year;
  return (
    <div className="pa3-years">
      {failed ? (
        <p className="pa3-years-label pa3-years-label--failed" role="alert">
          Não foi possível abrir {chosen}. Tente de novo.
        </p>
      ) : (
        <p className="pa3-years-label" aria-hidden="true">
          Ano letivo
        </p>
      )}
      <Tabs
        selectedKey={String(marked)}
        keyboardActivation="manual"
        onSelectionChange={(key) => {
          const next = Number(key);
          // The library reports a tap on the tab already chosen too: nothing to read again.
          if (next === marked) return;
          setChosen(next);
          onYear(next);
        }}
      >
        <Tabs.ListContainer>
          <Tabs.List aria-label="Ano letivo">
            {years.map((item) => (
              <Tabs.Tab key={item} id={String(item)}>
                {item}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
      </Tabs>
    </div>
  );
}
