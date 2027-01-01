/** The Painel dos Professores' sections: tabs in the Centro's top bar, kept in the address. */
export const TEACHERS_SECTIONS = [
  { id: 'professores', label: 'Professores' },
  { id: 'turmas', label: 'Turmas e salas' },
  { id: 'lancamento', label: 'Lançamento' },
  { id: 'agenda', label: 'Agenda' },
  { id: 'assistente', label: 'Assistente' },
  { id: 'onedrive', label: 'OneDrive' },
] as const;
export type TeachersSection = (typeof TEACHERS_SECTIONS)[number]['id'];
export const teachersSectionFromHash = (hash: string): TeachersSection => {
  const area = new URLSearchParams(hash.split('?')[1] ?? '').get('area');
  return TEACHERS_SECTIONS.find(({ id }) => id === area)?.id ?? 'professores';
};
export const teachersHref = (section: TeachersSection) => `#/professores?area=${section}`;
