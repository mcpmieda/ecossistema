/** The Biblioteca's sections: tabs in the Centro's top bar, kept in the address. */
export const LIBRARY_SECTIONS = [
  { id: 'inicio', label: 'Início', description: 'Resumo, atrasos e o que precisa de atenção.' },
  { id: 'literario', label: 'Literário', description: 'Acervo, cadastro e etiquetas.' },
  { id: 'didaticos', label: 'Didáticos', description: 'Entrega e devolução por turma.' },
  { id: 'leitores', label: 'Leitores', description: 'Emprestar, devolver e ficha do leitor.' },
  { id: 'inventario', label: 'Inventário', description: 'Conferir as estantes.' },
  { id: 'relatorios', label: 'Relatórios', description: 'Relatórios em Excel e PDF.' },
  { id: 'cadastros', label: 'Cadastros', description: 'Matérias, locais e gêneros.' },
] as const;
export type LibrarySection = (typeof LIBRARY_SECTIONS)[number]['id'];

export function librarySectionFromHash(hash: string): LibrarySection {
  const area = new URLSearchParams(hash.split('?')[1] ?? '').get('area');
  return LIBRARY_SECTIONS.find((section) => section.id === area)?.id ?? 'inicio';
}
export const libraryHref = (section: LibrarySection) => '#/biblioteca?area=' + section;
