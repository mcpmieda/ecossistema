import './library.css';
import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import type { PersonRef } from '../../../shared/library/library';
import { api, errorText, ReadingsContext } from './api';
import { CopyDrawer } from './copy-drawer';
import { FindProvider } from './find';
import { HomeSection } from './home';
import { InventorySection } from './inventory';
import { LiterarySection } from './literary';
import { ReaderDrawer } from './readers';
import { ReportsSection } from './reports';
import { Scanner } from './scanner';
import { librarySectionFromHash, type LibrarySection } from './sections';
import { SettingsSection } from './settings';
import { TextbooksSection } from './textbooks';
import { TitleDrawer } from './title-drawer';
import { LibraryContext, NO_LISTS, Problem, type LibraryContextValue } from './ui';

type Panel = { copy: string } | { title: number } | { reader: PersonRef };

const VIEWS: Record<LibrarySection, ComponentType> = {
  inicio: HomeSection,
  literario: LiterarySection,
  didaticos: TextbooksSection,
  inventario: InventorySection,
  relatorios: ReportsSection,
  cadastros: SettingsSection,
};

function PanelView({ panel, onClose }: Readonly<{ panel: Panel; onClose: () => void }>) {
  if ('copy' in panel) return <CopyDrawer code={panel.copy} onClose={onClose} />;
  if ('title' in panel) return <TitleDrawer id={panel.title} onClose={onClose} />;
  return <ReaderDrawer person={panel.reader} onClose={onClose} />;
}

/** The Biblioteca: one search and one camera button in every section (spec §1, §10). */
export function LibraryPage({ section }: Readonly<{ section: string }>) {
  const current = librarySectionFromHash('?area=' + section);
  const View = VIEWS[current];
  const [readings] = useState(() => new Map<string, unknown>());
  const [version, setVersion] = useState(0);
  const [listsVersion, setListsVersion] = useState(0);
  const [lists, setLists] = useState(NO_LISTS);
  const [listsProblem, setListsProblem] = useState<string | null>(null);
  // Panels open over each other: the arrow goes back to the one below, still as it was left; the
  // X closes them all.
  const [panels, setPanels] = useState<Panel[]>([]);
  const [scanning, setScanning] = useState(false);
  const open = useCallback((next: Panel) => setPanels((all) => [...all, next]), []);
  const back = useCallback(() => setPanels((all) => all.slice(0, -1)), []);
  const scan = useCallback(() => setScanning(true), []);
  const changed = useCallback(() => setVersion((value) => value + 1), []);
  const listsChanged = useCallback(() => setListsVersion((value) => value + 1), []);

  useEffect(() => {
    api<typeof NO_LISTS>('lists').then(
      (next) => {
        setLists(next);
        setListsProblem(null);
      },
      (error: unknown) => setListsProblem(errorText(error)),
    );
  }, [listsVersion]);
  // Back to this window or to the network: what others did meanwhile, in silence.
  useEffect(() => {
    const again = () => {
      changed();
      listsChanged();
    };
    window.addEventListener('focus', again);
    window.addEventListener('online', again);
    return () => {
      window.removeEventListener('focus', again);
      window.removeEventListener('online', again);
    };
  }, [changed, listsChanged]);

  const context = useMemo<LibraryContextValue>(
    () => ({
      version,
      changed,
      lists,
      listsChanged,
      openCopy: (code) => open({ copy: code }),
      openTitle: (id) => open({ title: id }),
      openReader: (person) => open({ reader: person }),
      back: null,
    }),
    [version, changed, lists, listsChanged, open],
  );
  const stacked = useMemo(() => ({ ...context, back }), [context, back]);

  return (
    <ReadingsContext.Provider value={readings}>
      <LibraryContext.Provider value={context}>
        <div className="lib">
          <Problem message={listsProblem} retry={listsChanged} />
          <FindProvider key={current} scan={scan}>
            <View />
          </FindProvider>
        </div>
        <Scanner
          open={scanning}
          single
          onClose={() => setScanning(false)}
          onCode={(code) => open({ copy: code })}
        />
      </LibraryContext.Provider>
      {panels.map((panel, index) => (
        <LibraryContext.Provider key={index} value={index ? stacked : context}>
          <PanelView panel={panel} onClose={() => setPanels([])} />
        </LibraryContext.Provider>
      ))}
    </ReadingsContext.Provider>
  );
}
