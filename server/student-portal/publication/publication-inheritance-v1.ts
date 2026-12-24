import { z } from 'zod';
import { publicationInheritCommandV1 } from '../../../shared/student-portal-contracts/customizations-v1';
import type { StudentPortalPostgresSqlV1 } from '../persistence/postgres-persistence-v1';
import { publicationDigestV1 } from './state-v1';
import { withPublicationDecisionV2 } from './scoped-publication-service-v2';
import { policyScopeKeyV1 } from '../../../shared/student-portal-contracts/policy-v1';

/** Same brief publication mutex, CAS and receipt discipline as explicit releases.
 * The strict command schema excludes the school. No DELETE or privileged routine. */
export async function inheritPublicationV1(
  sql: StudentPortalPostgresSqlV1,
  actorId: string,
  input: unknown,
) {
  const actor = z.uuid().parse(actorId).toLowerCase();
  const command = publicationInheritCommandV1.parse(input);
  const scope =
    command.scope.kind === 'account'
      ? { ...command.scope, accountId: command.scope.accountId.toLowerCase() }
      : command.scope;
  const digest = publicationDigestV1({ ...command, scope });
  const receiptActor = `publication-inherit:${actor}`;
  return withPublicationDecisionV2(
    sql,
    {
      actor,
      scope,
      idempotencyKey: command.idempotencyKey,
      receiptActor,
      digest,
      expectedVersion: command.expectedVersion,
      auditKind: 'settings-changed',
      auditDetail: { period: command.period, inherited: true },
    },
    async (tx) => {
      const changed = await tx.unsafe(
        `UPDATE student_portal.publication_release_v2
        SET inherit_version=version
        WHERE scope_key=$1 AND scope_kind=$2 AND period=$3
          AND version=$4 AND inherit_version<version RETURNING version`,
        [policyScopeKeyV1(scope), scope.kind, command.period, command.expectedDecisionVersion],
      );
      if (changed.length !== 1) throw new Error('student-portal-publication-version-conflict');
    },
  );
}
