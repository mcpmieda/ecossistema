import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, SearchField } from '@heroui/react';
import { ScanLine } from 'lucide-react';
import type { PersonRef, Reader, TitleRow } from '../../../shared/library/library';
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

type Panel = { copy: string } | { title: number } | { reader: PersonRef } | null;
type Lists = LibraryContextValue['lists'];

/** The Biblioteca: one search and one camera button over every section (spec §1, §10). */
export function LibraryPage({ section }: Readonly<{ section: string }>) {
  const current: LibrarySection = librarySectionFromHash('?area=' + section);
  const [version, setVersion] = useState(0);
  const [panel, setPanel] = useState<Panel>(null);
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
      openCopy: (code) => setPanel({ copy: code }),
      openTitle: (id) => setPanel({ title: id }),
      openReader: (person) => setPanel({ reader: person }),
    }),
    [version, changed, lists],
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
        onCode={(code) => setPanel({ copy: code })}
      />
      {panel && 'copy' in panel && <CopyDrawer code={panel.copy} onClose={() => setPanel(null)} />}
      {panel && 'title' in panel && <TitleDrawer id={panel.title} onClose={() => setPanel(null)} />}
      {panel && 'reader' in panel && (
        <ReaderDrawer person={panel.reader} onClose={() => setPanel(null)} />
      )}
    </LibraryContext.Provider>
  );
}

/** Books, codes and readers in one box; a full code opens the copy at once. */
function QuickSearch() {
  const [text, setText] = useState('');
  const [found, setFound] = useState<{ titles: TitleRow[]; people: Reader[] } | null>(null);
  const { openCopy, openTitle, openReader } = useLibrary();

  useEffect(() => {
    if (text.trim().length < 2) return setFound(null);
    const timer = window.setTimeout(() => {
      api<{ titles: TitleRow[]; people: Reader[] }>('search?q=' + encodeURIComponent(text)).then(
        setFound,
        () => setFound(null),
      );
    }, 300);
    return () => window.clearTimeout(timer);
  }, [text]);

  const pick = (open: () => void) => {
    open();
    setText('');
    setFound(null);
  };
  return (
    <div className="lib-search">
      <SearchField
        aria-label="Buscar livro, código ou leitor"
        value={text}
        onChange={setText}
        onSubmit={() => {
          const code = codeFromScan(text);
          if (code) pick(() => openCopy(code));
        }}
      >
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input placeholder="Buscar livro, código (mat42) ou leitor" />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>
      {found && (found.titles.length > 0 || found.people.length > 0) && (
        <div className="lib-search__results" role="listbox" aria-label="Resultados">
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
