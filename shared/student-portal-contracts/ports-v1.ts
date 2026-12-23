import type { LiveDrainContextV1 } from './live-v1';
import type { z } from 'zod';
import type { AdminReadQueryV2, AdminReadResponseV2 } from './admin-read-v2';
import type {
  AdminCommandV1,
  AdminQueryV1,
  AdminResponseV1,
  auditEventV1,
  trustedAdminContextV1,
} from './admin-v1';
import type { ScopeV1, FailureV1, accountStateV1 } from './core-v1';
import type { EffectiveSettingsV1 } from './policy-v1';
export interface VerifierV1 {
  algorithm: string;
  parameters: Readonly<Record<string, number>>;
  salt: string;
  pepperVersion: number;
  digest: string;
}
export interface CryptoPortV1 {
  randomToken(bytes: number): string;
  hashOpaqueToken(token: string): Promise<string>;
  deriveVerifier(secret: string, pepperVersion: number): Promise<VerifierV1>;
  verifySecret(secret: string, verifier: VerifierV1): Promise<boolean>;
  signQr(credentialId: string, keyVersion: number): Promise<string>;
  verifyQr(credentialId: string, keyVersion: number, signature: string): Promise<boolean>;
}
/** The account of a person, of no school year. */
export interface AccountRecordV1 {
  id: string;
  studentUid: string;
  state: z.infer<typeof accountStateV1>;
  blocked: boolean;
  version: number;
  securityVersion: number;
}
export interface SessionRecordV1 {
  id: string;
  accountId: string;
  tokenHash: string;
  securityVersion: number;
  expiresAt: string;
  revokedAt: string | null;
  persistent: boolean;
}
export interface ChallengeRecordV1 {
  tokenHash: string;
  accountId: string;
  securityVersion: number;
  expiresAt: string;
  consumedAt: string | null;
}
export interface CredentialRecordV1 {
  accountId: string;
  credentialId: string;
  keyVersion: number;
  state: 'active' | 'revoked';
  password: VerifierV1 | null;
}
export interface AttemptRecordV1 {
  accountId: string;
  failures: number;
  windowStartedAt: string;
  blockedUntil: string | null;
  version: number;
}
export interface IdempotencyRecordV1 {
  key: string;
  actorId: string;
  requestDigest: string;
  operationId: string;
  version: number;
  expiresAt: string;
}
export interface PortalTransactionV1 {
  /** Orders the writers of one school year, the Banco's included. */
  lockAcademicYear(year: number): Promise<void>;
  lockAccounts(accountIdsSorted: readonly string[]): Promise<void>;
  findAccount(id: string): Promise<AccountRecordV1 | null>;
  compareAndSetAccount(record: AccountRecordV1, expectedVersion: number): Promise<boolean>;
  saveSession(record: SessionRecordV1): Promise<void>;
  revokeSessions(accountId: string, revokedAt: string, sessionId?: string): Promise<number>;
  consumeChallenge(hash: string, securityVersion: number, now: string): Promise<boolean>;
  saveChallenge(record: ChallengeRecordV1): Promise<void>;
  readCredentials(accountId: string): Promise<CredentialRecordV1 | null>;
  saveCredentials(record: CredentialRecordV1): Promise<void>;
  /** The year of birth in the student's newest registration: the first access's PIN. */
  readBirthYear(studentUid: string): Promise<string | null>;
  readAttempts(accountId: string): Promise<AttemptRecordV1 | null>;
  saveAttempts(record: AttemptRecordV1): Promise<void>;
  readIdempotency(key: string, actorId: string): Promise<IdempotencyRecordV1 | null>;
  saveIdempotency(record: IdempotencyRecordV1): Promise<void>;
  appendAudit(event: z.infer<typeof auditEventV1>): Promise<void>;
}
export interface EffectivePolicyPortV1 {
  read(scope: ScopeV1): Promise<EffectiveSettingsV1>;
}
export type TrustedAdminContextV1 = z.infer<typeof trustedAdminContextV1>;
export interface PortalAdminEntrypointV1 {
  query(
    context: TrustedAdminContextV1,
    request: AdminQueryV1 | AdminReadQueryV2,
  ): Promise<AdminResponseV1 | AdminReadResponseV2 | FailureV1>;
  command(
    context: TrustedAdminContextV1,
    request: AdminCommandV1,
  ): Promise<AdminResponseV1 | FailureV1>;
}
/** Internal service capability only; never accepted as identity from public HTTP. */
export type AdminOperationV1 = 'read' | 'import' | 'write' | 'export' | 'revoke';
export interface PortalAdminServiceBindingV1 extends PortalAdminEntrypointV1 {
  limitOperation?(
    context: TrustedAdminContextV1,
    operation: AdminOperationV1,
  ): Promise<FailureV1 | null>;
  drainLive?(context: LiveDrainContextV1): Promise<boolean>;
}
