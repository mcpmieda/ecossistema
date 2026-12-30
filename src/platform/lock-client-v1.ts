import {
  LOCK_PATH_V1,
  type LockFailureStateV1,
  type LockRequestV1,
  type LockResponseV1,
} from '../../shared/platform-lock-v1';
import { callPlatformV1, knownRefusalV1 } from './platform-call-v1';

type CallOfV1<T> = T extends unknown ? Omit<T, 'contractVersion'> : never;
type LockCallV1 = CallOfV1<LockRequestV1>;
type LockClientStateV1 = LockFailureStateV1 | 'session-ended';

export class LockClientErrorV1 extends Error {
  constructor(readonly state: LockClientStateV1) {
    super(state);
  }
}

/** What the lock answers, told the same way in Acessos, Contas and Grupos. */
export const LOCK_FAILURE_TEXT_V1: Record<LockClientStateV1, string> = {
  'invalid-request': 'Dados inválidos.',
  'not-authorized': 'Sem permissão para fazer esta mudança.',
  'sign-in-required': 'Confirme sua senha de novo.',
  'approval-requested': 'Pedido enviado. Outra pessoa da Secretaria precisa aprovar.',
  'request-gone': 'Este pedido já foi respondido ou venceu.',
  'session-ended': 'Sua sessão terminou. Entre novamente.',
  unavailable: 'Não foi possível concluir agora. Tente de novo.',
};
export const lockFailureV1 = (error: unknown) =>
  LOCK_FAILURE_TEXT_V1[error instanceof LockClientErrorV1 ? error.state : 'unavailable'];

/** One call to the lock of Configurações (#1744). */
export async function requestLockV1<C extends LockCallV1>(
  call: C,
  signal?: AbortSignal,
): Promise<Extract<LockResponseV1, { operation: C['operation'] }>> {
  const answer = await callPlatformV1(LOCK_PATH_V1, call, signal);
  if (!answer.ok) throw new LockClientErrorV1(knownRefusalV1(LOCK_FAILURE_TEXT_V1, answer.state));
  return answer.body as Extract<LockResponseV1, { operation: C['operation'] }>;
}
