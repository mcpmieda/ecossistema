import type { AccessArea } from '../../shared/platform-contract';

/** The photos are shown and edited in Desempenho and in the Painel do Aluno (#1513). */
export const PHOTO_AREAS_V1: readonly AccessArea[] = ['desempenho', 'painel-do-aluno'];

/** The image and the avatars are also read by the Biblioteca, on the reader's card (#1576). */
export const PHOTO_VIEW_AREAS_V1: readonly AccessArea[] = [...PHOTO_AREAS_V1, 'biblioteca'];
