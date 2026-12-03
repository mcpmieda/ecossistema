import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, SearchField } from '@heroui/react';
import { ScanLine } from 'lucide-react';
import type { CopyRow, PersonRef, Reader, TitleRow } from '../../../shared/library/library';
import { codeFromScan } from '../../../shared/library/library';
import { api } from './api';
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
  // Panels open over each other: closing one shows the one it was opened from.
  const [panels, setPanels] = useState<Panel[]>([]);
  const open = useCallback((next: Panel) => setPanels((all) => [...all, next]), []);
  const back = () => setPanels((all) => all.slice(0, -1));
  const panel = panels.at(-1);
  const [scanning, setScanning] = useState(false);
  const [lists, setLists] = useState<Lists>({ genres: [], places: [], subjects: [] });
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
    }),
    [version, changed, lists, open],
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
        <CopyDrawer key={panels.length} code={panel.copy} onClose={back} />
      )}
      {panel && 'title' in panel && (
        <TitleDrawer key={panels.length} id={panel.title} onClose={back} />
      )}
      {panel && 'reader' in panel && (
        <ReaderDrawer key={panels.length} person={panel.reader} onClose={back} />
      )}
    </LibraryContext.Provider>
  );
}

/** Books, codes and readers in one box; a code ("lit42", "mat742") opens the copy with Enter. */
function QuickSearch() {
  const [text, setText] = useState('');
  const [found, setFound] = useState<Found | null>(null);
  const [open, setOpen] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const { openCopy, openTitle, openReader } = useLibrary();

  useEffect(() => {
    if (text.trim().length < 2) return setFound(null);
    const timer = window.setTimeout(() => {
      api<Found>('search?q=' + encodeURIComponent(text)).then(
        (value) => {
          setFound(value);
          setOpen(true);
        },
        () => setFound(null),
      );
    }, 300);
    return () => window.clearTimeout(timer);
  }, [text]);

  // A click anywhere else hides the results; back in the box they show again.
  useEffect(() => {
    if (!found || !open) return;
    const outside = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [found, open]);

  const pick = (open: () => void) => {
    open();
    setText('');
    setFound(null);
  };
  const only =
    found && !found.copy && found.titles.length + found.people.length === 1
      ? (found.titles[0] ?? found.people[0])
      : null;
  return (
    <div className="lib-search" ref={box}>
      <SearchField
        aria-label="Buscar livro, código ou leitor"
        onFocus={() => setOpen(true)}
        value={text}
        onChange={setText}
        onSubmit={() => {
          const code = codeFromScan(text);
          if (code) pick(() => openCopy(code));
          else if (only && 'person' in only) pick(() => openReader(only.person));
          else if (only) pick(() => openTitle(only.id));
        }}
      >
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input placeholder="Buscar livro, código (lit42) ou leitor" />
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
                {reader.group}
                {reader.left ? ' · saiu da escola' : ''}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
