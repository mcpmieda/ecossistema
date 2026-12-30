import {
  LOCK_OPEN_SECONDS_V1,
  type LockRequestV1,
  type LockRequestViewV1,
} from '../../shared/platform-lock-v1';

/**
 * The lock of Configurações in the local preview: the small window opens a page of this computer in
 * the place of Microsoft's (adm-preview-senha.html), and the second person is whoever opened it.
 */
type ReplyV1 = { status: number; value: object };
type HeldV1 = Pick<LockRequestViewV1, 'change' | 'subject' | 'detail'> & { run: () => ReplyV1 };
const requests: (LockRequestViewV1 & HeldV1)[] = [];
let nextId = 1;
const keep = (held: HeldV1, askedBy: string, mine: boolean, isFresh = false) =>
  requests.push({
    ...held,
    isFresh,
    id: `50000000-0000-4000-8000-${String(nextId++).padStart(12, '0')}`,
    askedAt: new Date().toISOString(),
    askedBy,
    mine,
  });
/** A request somebody else made, so there is one to approve; for an account changed a moment ago. */
export const previewAskedV1 = (held: HeldV1) => keep(held, 'Ana Exemplo', false, true);

let asked: { act: string | null } | null = null;
let proof: { act: string | null; until: number } | null = null;
const servesV1 = () => proof !== null && Date.now() < proof.until;
/** The password typed in the last minutes; for one change, it serves once. The screen only comes to a
 * change after the small window said it was typed: what was asked for is then a password. */
function opensV1(act: string | null): boolean {
  if (asked) proof = { act: asked.act, until: Date.now() + LOCK_OPEN_SECONDS_V1 * 1000 };
  asked = null;
  if (!proof || !servesV1()) return false;
  if (act === null) return true;
  if (proof.act !== act) return false;
  proof.act = null;
  return true;
}

const ok = (value: object): ReplyV1 => ({
  status: 200,
  value: { contractVersion: 1, state: 'ok', ...value },
});
const refuse = (status: number, state: string): ReplyV1 => ({
  status,
  value: { contractVersion: 1, state },
});

/** What stands before a change: the password, then the second person. Null when it may go on. */
export function previewLockV1(act: string | null, held: HeldV1 | null): ReplyV1 | null {
  if (!opensV1(act)) return refuse(403, 'sign-in-required');
  if (!held) return null;
  keep(held, 'Preview Local', true);
  return refuse(202, 'approval-requested');
}

/** The answer of POST /api/platform/lock in the preview, with its status. */
export function previewLockApiV1(body: string): ReplyV1 {
  const input = JSON.parse(body) as LockRequestV1;
  switch (input.operation) {
    case 'sign-in':
      if (input.act === null && servesV1()) return ok({ operation: 'sign-in', authorizeUrl: null });
      asked = { act: input.act };
      return ok({ operation: 'sign-in', authorizeUrl: '/adm-preview-senha.html' });
    case 'requests':
      return ok({
        operation: 'requests',
        requests: requests.map(({ run: _run, ...view }) => view),
      });
    case 'approve':
    case 'refuse': {
      const index = requests.findIndex(({ id }) => id === input.requestId);
      const request = requests[index];
      if (!request) return refuse(409, 'request-gone');
      if (input.operation === 'refuse') {
        requests.splice(index, 1);
        return ok({ operation: 'refuse' });
      }
      if (!opensV1(`approve:${request.id}`)) return refuse(403, 'sign-in-required');
      const answer = request.run();
      if (answer.status !== 200) return answer;
      requests.splice(index, 1);
      return ok({ operation: 'approve', answer: answer.value });
    }
  }
}
