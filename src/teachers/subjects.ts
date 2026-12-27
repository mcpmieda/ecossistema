/*
 * Each subject as a studio still life of real objects, always on the same deep backdrop: `tone` is
 * the backdrop at the photo's left edge, so a window painted with it melts into the photo.
 */
const PHOTOS = import.meta.glob<string>('./assets/materia-*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const SUBJECTS = {
  geografia: { name: 'Geografia', tone: '#284233' },
  matematica: { name: 'Matemática', tone: '#324059' },
  ciencias: { name: 'Ciências', tone: '#1c4346' },
  historia: { name: 'História', tone: '#613d18' },
  portugues: { name: 'Língua Portuguesa', tone: '#512123' },
  redacao: { name: 'Redação', tone: '#6e4f56' },
  arte: { name: 'Arte', tone: '#7f3522' },
  'educacao-fisica': { name: 'Educação Física', tone: '#913910' },
  ingles: { name: 'Língua Inglesa', tone: '#384f6b' },
  religiao: { name: 'Ensino Religioso', tone: '#51411c' },
  etica: { name: 'Ética e Cidadania', tone: '#3d536a' },
  computacao: { name: 'Computação', tone: '#4d647d' },
} as const;
export type SubjectId = keyof typeof SUBJECTS;

export const subjectPhoto = (id: SubjectId) => PHOTOS[`./assets/materia-${id}.webp`]!;
export const subjectPhotoSmall = (id: SubjectId) => PHOTOS[`./assets/materia-${id}-p.webp`]!;
