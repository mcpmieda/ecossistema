/*
 * Each subject as a studio still life of real objects, always on the same deep backdrop: `tone` is
 * the backdrop at the photo's left edge, so a window painted with it melts into the photo.
 */
const PHOTOS = import.meta.glob<string>('./assets/materia-*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
/** The same objects cut out of their backdrop, each with its shadow, to stand on any colour. */
const OBJECTS = import.meta.glob<string>('./assets/recorte-*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

type Subject = {
  name: string;
  tone: string;
  /** Whose pictures it takes, while it has none of its own. */
  like?: string;
};
export type SubjectId = string;
export const SUBJECTS: Record<SubjectId, Subject> = {
  geografia: { name: 'Geografia', tone: '#284233' },
  matematica: { name: 'Matemática', tone: '#324059' },
  ciencias: { name: 'Ciências', tone: '#1c4346' },
  historia: { name: 'História', tone: '#613d18' },
  portugues: { name: 'Português', tone: '#512123' },
  redacao: { name: 'Redação', tone: '#6e4f56' },
  arte: { name: 'Arte', tone: '#7f3522' },
  'educacao-fisica': { name: 'Educação Física', tone: '#913910' },
  ingles: { name: 'Inglês', tone: '#384f6b' },
  religiao: { name: 'Ensino Religioso', tone: '#51411c' },
  etica: { name: 'Ética e Cidadania', tone: '#3d536a' },
  computacao: { name: 'Computação', tone: '#5f6165' },
};
/** The subject by the name the school gives it. One the pictures do not have yet comes in with its own
 * name and the still life of paper and pen. */
export function subjectOf(official: string): SubjectId {
  const id = official
    .normalize('NFD')
    .replace(/[\u0300-\u036f.]/gu, '')
    .toLowerCase()
    .replace(/\s+/gu, '-')
    .replace(/^ed-/u, 'educacao-');
  SUBJECTS[id] ??= {
    name: official.charAt(0) + official.slice(1).toLocaleLowerCase('pt-BR'),
    tone: '#3d536a',
    like: 'redacao',
  };
  return id;
}

const pictureOf = (id: SubjectId) => SUBJECTS[id]!.like ?? id;
export const subjectPhoto = (id: SubjectId) => PHOTOS[`./assets/materia-${pictureOf(id)}.webp`]!;
export const subjectObjects = (id: SubjectId) => OBJECTS[`./assets/recorte-${pictureOf(id)}.webp`]!;
/** What the school calls the subject. */
export const subjectName = (id: SubjectId) => SUBJECTS[id]!.name;
