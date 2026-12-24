/** The Biblioteca's sections: tabs in the Centro's top bar, kept in the address. */
export const LIBRARY_SECTIONS = [
  { id: 'inicio', label: 'Início' },
  { id: 'literario', label: 'Literário' },
  { id: 'didaticos', label: 'Didáticos' },
  { id: 'inventario', label: 'Inventário' },
  { id: 'relatorios', label: 'Relatórios' },
  { id: 'cadastros', label: 'Cadastros' },
] as const;
export type LibrarySection = (typeof LIBRARY_SECTIONS)[number]['id'];

const query = (hash: string) => new URLSearchParams(hash.split('?')[1] ?? '');
export const librarySectionFromHash = (hash: string): LibrarySection =>
  LIBRARY_SECTIONS.find((section) => section.id === query(hash).get('area'))?.id ?? 'inicio';

/** `only`: the section opened already narrowed ("atrasados"), as a number of the Início does. */
export const libraryHref = (section: LibrarySection, only?: string) =>
  `#/biblioteca?area=${section}` + (only ? `&so=${only}` : '');
export const libraryOnlyFromHash = (hash: string) => query(hash).get('so');
