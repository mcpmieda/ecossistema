import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, SearchField } from '@heroui/react';
import { ScanLine } from 'lucide-react';
import type { CopyRow, PersonRef, Reader, TitleRow } from '../../../shared/library/library';
import { awayLabel, codeFromScan } from '../../../shared/library/library';
import { api, useSearch } from './api';
import { CopyDrawer } from './copy-drawer';
import { HomeSection } from './home';
import { InventorySection } from './inventory';
import { ReaderDrawer, ReadersSection } from './readers';
import { ReportsSection } from './reports';
import { Scanner } from './scanner';
import { librarySectionFromHash, type LibrarySection } from './sections';
import { SettingsSection } from './settings';
import { TextbooksSection } from './textbooks';
import { TitleDrawer, TitleList } from './titles';
import { LibraryContext, useLibrary, type LibraryContextValue } from './ui';
import './library.css';

type Panel = { copy: string } | { title: number } | { reader: PersonRef };
type Found = { titles: TitleRow[]; people: Reader[]; copy: CopyRow | null };
const copyWhere = (copy: CopyRow) => {
  if (copy.holder) return `com ${copy.holder.name}`;
  return copy.status === 'sumiu' ? 'SUMIU' : (copy.place ?? '');
};
type Lists = LibraryContextValue['lists'];

/** The Biblioteca: one search and one camera button over every section (spec §1, §10). */
export function LibraryPage({ section }: Readonly<{ section: string }>) {
  const current: LibrarySection = librarySectionFromHash('?area=' + section);
  const [version, setVersion] = useState(0);
  // Panels open over each other: the arrow shows the one below; the X closes them all.
  const [panels, setPanels] = useState<Panel[]>([]);
  const open = useCallback((next: Panel) => setPanels((all) => [...all, next]), []);
  const back = useCallback(() => setPanels((all) => all.slice(0, -1)), []);
  const close = () => setPanels([]);
  const stacked = panels.length > 1;
  const panel = panels.at(-1);
  const [scanning, setScanning] = useState(false);
  const [lists, setLists] = useState<Lists>({ places: [], subjects: [], grades: [] });
  const changed = useCallback(() => setVersion((value) => value + 1), []);

  useEffect(() => {
    api<Lists>('lists').then(setLists, () => undefined);
  }, [version]);

  const context = useMemo<LibraryContextValue>(
    () => ({
      version,
      changed,
      lists,
      openCopy: (code) => open({ copy: code }),
      openTitle: (id) => open({ title: id }),
      openReader: (person) => open({ reader: person }),
      back: stacked ? back : null,
    }),
    [version, changed, lists, open, stacked, back],
  );

  return (
    <LibraryContext.Provider value={context}>
      <div className="lib">
        <div className="lib-bar">
          <QuickSearch />
          <Button variant="primary" onPress={() => setScanning(true)}>
            <ScanLine className="size-4" /> Ler código
          </Button>
        </div>
        {current === 'inicio' && <HomeSection />}
        {current === 'literario' && <TitleList kind="lit" />}
        {current === 'didaticos' && <TextbooksSection />}
        {current === 'leitores' && <ReadersSection />}
        {current === 'inventario' && <InventorySection />}
        {current === 'relatorios' && <ReportsSection />}
        {current === 'cadastros' && <SettingsSection />}
      </div>
      <Scanner
        open={scanning}
        single
        onClose={() => setScanning(false)}
        onCode={(code) => open({ copy: code })}
      />
      {panel && 'copy' in panel && (
        <CopyDrawer key={panels.length} code={panel.copy} onClose={close} />
      )}
      {panel && 'title' in panel && (
        <TitleDrawer key={panels.length} id={panel.title} onClose={close} />
      )}
      {panel && 'reader' in panel && (
        <ReaderDrawer key={panels.length} person={panel.reader} onClose={close} />
      )}
    </LibraryContext.Provider>
  );
}

/** Books, codes and readers in one box; a code ("lit42", "mat742") opens the copy with Enter. */
function QuickSearch() {
  const [text, setText] = useState('');
  const [open, setOpen] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const { openCopy, openTitle, openReader } = useLibrary();
  const search = useSearch<Found>(
    text.trim().length < 2 ? null : 'search?q=' + encodeURIComponent(text.trim()),
  );
  const found = search.data;

  // A click anywhere else hides the results; back in the box they show again.
  useEffect(() => {
    if (!found || !open) return;
    const outside = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [found, open]);

  const pick = (show: () => void) => {
    show();
    setText('');
  };
  // Enter opens only what the answer for this text holds; before it arrives, a typed code.
  const ready = search.current ? found : null;
  const only =
    ready && ready.titles.length + ready.people.length === 1
      ? (ready.titles[0] ?? ready.people[0])
      : null;
  return (
    <div className="lib-search" ref={box}>
      <SearchField
        aria-label="Buscar livro na biblioteca"
        onFocus={() => setOpen(true)}
        value={text}
        onChange={(value) => {
          setText(value);
          setOpen(true);
        }}
        onSubmit={() => {
          const code = codeFromScan(text);
          if (ready?.copy) pick(() => openCopy(ready.copy!.code));
          else if (only && 'person' in only) pick(() => openReader(only.person));
          else if (only) pick(() => openTitle(only.id));
          else if (code && !ready) pick(() => openCopy(code));
        }}
      >
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input placeholder="Buscar livro na biblioteca" />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>
      {open && found && (found.copy || found.titles.length > 0 || found.people.length > 0) && (
        <div className="lib-search__results" role="listbox" aria-label="Resultados">
          {found.copy && (
            <button
              type="button"
              role="option"
              aria-selected={false}
              className="lib-search__item"
              onClick={() => pick(() => openCopy(found.copy!.code))}
            >
              <span className="lib-code font-medium">{found.copy.code}</span>
              <span className="text-muted">{copyWhere(found.copy)}</span>
            </button>
          )}
          {found.titles.length > 0 && <p className="lib-search__group">Livros</p>}
          {found.titles.map((title) => (
            <button
              type="button"
              role="option"
              aria-selected={false}
              key={'t' + title.id}
              className="lib-search__item"
              onClick={() => pick(() => openTitle(title.id))}
            >
              <span className="font-medium">{title.name}</span>
              <span className="text-muted">
                {title.kind === 'lit'
                  ? title.authors.join(', ') || 'LITERÁRIO'
                  : `DIDÁTICO · ${title.subject}${title.grade}`}{' '}
                · {title.available}/{title.copies} disponíveis
              </span>
            </button>
          ))}
          {found.people.length > 0 && <p className="lib-search__group">Leitores</p>}
          {found.people.map((reader) => (
            <button
              type="button"
              role="option"
              aria-selected={false}
              key={reader.person.type + reader.person.id}
              className="lib-search__item"
              onClick={() => pick(() => openReader(reader.person))}
            >
              <span className="font-medium">{reader.name}</span>
              <span className="text-muted">
                {[reader.group, awayLabel(reader)].filter(Boolean).join(' · ')}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
