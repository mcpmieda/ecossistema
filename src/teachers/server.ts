import {
  TEACHERS_PORTAL_PATH_V1,
  type ClassRecoveriesV1,
  type PortalRefusalV1,
  type TeachersAbsencesV1,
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
function address(what: Record<string, string> = {}): string {
  const teacher = new URLSearchParams(location.search).get('professor');
  const query = new URLSearchParams({ ...(teacher && { professor: teacher }), ...what });
  return `${TEACHERS_PORTAL_PATH_V1}?${query}`;
}
async function read<What>(from: string): Promise<What> {
  const response = await fetch(from, { credentials: 'same-origin', cache: 'no-store' });
  if (!response.ok) throw new PortalAwayError(response.status);
  return (await response.json()) as What;
}

export const readPortal = () => read<TeachersPortalV1>(address());
/** The absences of the month; none when they could not be read, and the page goes on without them. */
export const readAbsences = () =>
  read<TeachersAbsencesV1>(address({ faltas: '1' })).catch((): TeachersAbsencesV1 => ({}));
/** The final recoveries of a class; null when they could not be read. */
export const readRecoveries = (id: string) =>
  read<ClassRecoveriesV1>(address({ recuperacao: id })).catch(() => null);

/** Goes up as something is sent to the school and as it answers. */
let moves = 0;
/** The school as it is now, read again; nothing when it could not be, or when something was sent
 * meanwhile: what came may be from before it. */
export async function readAgain(): Promise<TeachersPortalV1 | null> {
  const before = moves;
  const portal = await readPortal().catch(() => null);
  return moves === before ? portal : null;
}

export type SaveChange = (
  change: TeachersPortalChangeV1,
  /** The page is closing: the request goes on without it. */
  options?: { leaving?: boolean },
) => Promise<TeachersPortalAnswerV1>;
/** What the school answered, saved or refused. When it cannot be reached nothing is known: it fails. */
export const saveChange: SaveChange = async (change, { leaving = false } = {}) => {
  moves += 1;
  const response = await fetch(address(), {
    method: 'POST',
    credentials: 'same-origin',
    keepalive: leaving,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(change),
  }).finally(() => (moves += 1));
  if (!response.ok && response.status !== 409 && response.status !== 400)
    throw new PortalAwayError(response.status);
  return (await response.json()) as TeachersPortalAnswerV1;
};

/** Why the school did not take something, in plain words. */
export const REFUSALS: Readonly<Record<PortalRefusalV1, string>> = {
  closed: 'O prazo já fechou. Para corrigir, fale com a secretaria.',
  'not-started': 'O prazo ainda não começou.',
  'not-yours': 'Esta turma mudou. Atualize a página.',
  'over-maximum': 'Já há nota maior que esse valor.',
  'over-balance': 'Passa dos pontos que ainda dá para distribuir.',
  full: 'Já são dez atividades neste trimestre.',
  'has-grades': 'A atividade já tem nota. Apague as notas antes de excluir.',
  'by-school': 'O valor das avaliações é a escola que define.',
  'no-recovery': 'O aluno não tem mais essa recuperação. Atualize a página.',
  taken: 'Outro professor foi mais rápido.',
  invalid: 'Confira o nome, o valor e as datas.',
};
