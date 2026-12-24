import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button, SearchField } from '@heroui/react';
import { QrCode, ScanLine, Search, SearchX, type LucideIcon } from 'lucide-react';
import {
  codeFromScan,
  type Kind,
  type SearchResult,
  type TitleRow,
} from '../../../shared/library/library';
import {
  DeskCardV1,
  DeskEmptyV1,
  DeskLinesSkeletonV1,
  DeskPanelV1,
  DeskPersonV1,
  DeskV1,
  DeskValueV1,
} from '../../shared/ui/desk-v1';
import { useSearch } from './api';
import { Cover } from './cover';
import { ReaderLine } from './person';
import { plural, Problem, StatusChip, textbookFacts, useLibrary } from './ui';

type Find = {
  text: string;
  setText: (text: string) => void;
  found?: SearchResult;
  error?: string;
  /** The answer is for what is typed now. */
  current: boolean;
  scan: () => void;
};
const FindContext = createContext<Find>({
  text: '',
  setText: () => undefined,
  current: false,
  scan: () => undefined,
});
/** What is typed in the search of the section: a list narrows itself by it. */
export const useFindText = () => useContext(FindContext).text.trim();
/** The books found for it: also by what a list does not have, the number of a copy. */
export function useFoundTitles() {
  const { found, current } = useContext(FindContext);
  return current ? found?.titles : undefined;
}
/** The number of a copy is still being searched: a list with nothing of it cannot say so yet. Of
 * words, it knows by itself. */
export function useFinding() {
  const { text, current } = useContext(FindContext);
  return text.trim().length > 1 && /\d/u.test(text) && !current;
}

/** The one search of the Biblioteca, for the section open now: another one starts empty. */
export function FindProvider({
  scan,
  children,
}: Readonly<{ scan: () => void; children: ReactNode }>) {
  const { version } = useLibrary();
  const [text, setText] = useState('');
  const query = text.trim();
  const { data, error, current } = useSearch<SearchResult>(
    query.length < 2 ? null : 'search?q=' + encodeURIComponent(query),
    version,
  );
  const value = useMemo<Find>(
    () => ({ text, setText, found: data, error, current, scan }),
    [text, data, error, current, scan],
  );
  return <FindContext.Provider value={value}>{children}</FindContext.Provider>;
}

/** Books, codes and readers in one box; a code ("lit42", "mat742") opens the copy with Enter. */
function FindBox() {
  const { text, setText, found, current, scan } = useContext(FindContext);
  const { openCopy, openTitle, openReader } = useLibrary();
  const enter = () => {
    // Only what the answer for this text holds; before it arrives, a typed code.
    const ready = current ? found : undefined;
    const code = ready ? ready.copy?.code : codeFromScan(text);
    if (code) {
      openCopy(code);
      setText('');
    } else if (ready && ready.titles.length + ready.people.length === 1) {
      if (ready.titles[0]) openTitle(ready.titles[0]);
      else openReader(ready.people[0]!);
    }
  };
  return (
    <div className="lib-find">
      <SearchField
        aria-label="Buscar livro, código ou leitor"
        value={text}
        onChange={setText}
        onSubmit={enter}
      >
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input placeholder="Livro, código ou leitor" />
          <SearchField.ClearButton aria-label="Limpar busca" />
        </SearchField.Group>
      </SearchField>
      <Button variant="secondary" onPress={scan}>
        <ScanLine className="size-4" /> Ler código
      </Button>
    </div>
  );
}

/** Where a book is found: the shelf, or how many of them are out. */
const shelf = (title: TitleRow) => (
  <DeskValueV1 tone={title.available ? 'success' : undefined}>
    {title.available}/{title.copies}
  </DeskValueV1>
);
const bookNote = (title: TitleRow) =>
  title.kind === 'lit'
    ? title.authors.join(', ') || 'Literário'
    : `Didático · ${textbookFacts(title)}`;

/** What the search found, each opening its own page. `except`: the books already in the list
 * under it are left out, and nothing else found shows nothing. */
function Found({ except }: Readonly<{ except?: Kind }>) {
  const { found, error, current } = useContext(FindContext);
  const { openCopy, openTitle, openReader } = useLibrary();
  const titles = found?.titles.filter((title) => title.kind !== except) ?? [];
  const people = found?.people ?? [];
  const copy = found?.copy;
  const count = titles.length + people.length + (copy ? 1 : 0);
  const more = [
    found?.more && plural(found.more, 'livro', 'livros'),
    found?.morePeople && plural(found.morePeople, 'leitor', 'leitores'),
  ]
    .filter(Boolean)
    .join(' e ');
  if (except && !count && !error) return null;
  return (
    <DeskCardV1
      icon={Search}
      title={except ? 'Também encontrado' : 'Resultados'}
      count={found ? count : null}
      reading={!current}
    >
      <Problem message={error} />
      {!found && !error && <DeskLinesSkeletonV1 lines={4} />}
      {found && !count && <DeskEmptyV1 icon={SearchX}>Nada encontrado.</DeskEmptyV1>}
      {count > 0 && (
        <ul className="lib-hits">
          {copy && (
            <li>
              <button type="button" onClick={() => openCopy(copy.code)}>
                <DeskPersonV1
                  photo={
                    <span className="desk-icon">
                      <QrCode size={16} />
                    </span>
                  }
                  name={<span className="lib-code">{copy.code}</span>}
                  note={[copy.title, copy.holder ? `com ${copy.holder.name}` : copy.place]
                    .filter(Boolean)
                    .join(' · ')}
                />
                <StatusChip status={copy.status} kind={copy.kind} />
              </button>
            </li>
          )}
          {people.map((reader) => (
            <li key={reader.person.type + reader.person.id}>
              <button type="button" onClick={() => openReader(reader)}>
                <ReaderLine reader={reader} />
              </button>
            </li>
          ))}
          {titles.map((title) => (
            <li key={title.id}>
              <button type="button" onClick={() => openTitle(title)}>
                <DeskPersonV1
                  photo={<Cover title={title} />}
                  name={title.name}
                  note={bookNote(title)}
                />
                {shelf(title)}
              </button>
            </li>
          ))}
        </ul>
      )}
      {more && <p className="lib-more-found">e mais {more}</p>}
    </DeskCardV1>
  );
}

const SlotContext = createContext<HTMLElement | null>(null);
/** The choices a part of the section adds to its panel, in the panel's own column. */
export function Choices({ children }: Readonly<{ children: ReactNode }>) {
  const slot = useContext(SlotContext);
  return slot && createPortal(children, slot);
}

/**
 * A section's desk: at the right its name, the search with the camera and its own choices; at the
 * left what it shows. While something is searched, what was found takes its place, or comes
 * before the section's own list of books (`list`), which narrows itself. A code finds its copy
 * alone.
 */
export function Section({
  icon,
  title,
  note,
  choices,
  list,
  children,
}: Readonly<{
  icon: LucideIcon;
  title: string;
  note?: ReactNode;
  choices?: ReactNode;
  list?: Kind;
  children: ReactNode;
}>) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const finding = useFindText().length > 1;
  const own = useContext(FindContext).found?.copy ? undefined : list;
  // Hidden, not taken out: what was being done is there when the search is cleared. The section's
  // choices go with it: they would change nothing on screen.
  const replaced = finding && !own;
  return (
    <DeskV1
      panel={
        <DeskPanelV1 icon={icon} title={title} note={note}>
          <FindBox />
          <div className="contents" hidden={replaced}>
            {choices}
            <div ref={setSlot} className="contents" />
          </div>
        </DeskPanelV1>
      }
    >
      {finding && <Found except={own} />}
      <div className="contents" hidden={replaced}>
        <SlotContext.Provider value={slot}>{children}</SlotContext.Provider>
      </div>
    </DeskV1>
  );
}
