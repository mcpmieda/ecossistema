import {
  TEACHERS_PORTAL_PATH_V1,
  type PortalRefusalV1,
  type TeachersPortalAnswerV1,
  type TeachersPortalChangeV1,
  type TeachersPortalV1,
} from '../../shared/teachers/portal-v1';

/** The school did not take the request: no session, the portal closed to this person, or away. */
export class PortalAwayError extends Error {
  constructor(readonly status: number) {
    super(`teachers-portal ${status}`);
  }
}

/** The administration types in the place of the teacher the address names (`?professor=`). */
function address(): string {
  const teacher = new URLSearchParams(location.search).get('professor');
  return teacher
    ? `${TEACHERS_PORTAL_PATH_V1}?professor=${encodeURIComponent(teacher)}`
    : TEACHERS_PORTAL_PATH_V1;
}

export async function readPortal(): Promise<TeachersPortalV1> {
  const response = await fetch(address(), { credentials: 'same-origin', cache: 'no-store' });
  if (!response.ok) throw new PortalAwayError(response.status);
  return (await response.json()) as TeachersPortalV1;
}

export type SaveChange = (
  change: TeachersPortalChangeV1,
  /** The page is closing: the request goes on without it. */
  options?: { leaving?: boolean },
) => Promise<TeachersPortalAnswerV1>;
/** What the school answered, saved or refused. When it cannot be reached nothing is known: it fails. */
export const saveChange: SaveChange = async (change, { leaving = false } = {}) => {
  const response = await fetch(address(), {
    method: 'POST',
    credentials: 'same-origin',
    keepalive: leaving,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(change),
  });
  if (!response.ok && response.status !== 409 && response.status !== 400)
    throw new PortalAwayError(response.status);
  return (await response.json()) as TeachersPortalAnswerV1;
};

/** Why the school did not take something, in plain words. */
export const REFUSALS: Readonly<Record<PortalRefusalV1, string>> = {
  closed: 'O trimestre já fechou. Para corrigir, fale com a secretaria.',
  'not-started': 'O trimestre ainda não começou.',
  'not-yours': 'Esta turma mudou. Atualize a página.',
  'over-maximum': 'Já há nota maior que esse valor.',
  'over-balance': 'Passa dos pontos que ainda dá para distribuir.',
  full: 'Já são dez atividades neste trimestre.',
  'has-grades': 'A atividade já tem nota. Apague as notas antes de excluir.',
  taken: 'Outro professor foi mais rápido.',
  invalid: 'Confira o nome, o valor e as datas.',
};
