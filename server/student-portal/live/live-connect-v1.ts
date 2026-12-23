export interface SecurityRenewalV1 {
  connectionId: string;
  sessionId: string;
  accountId: string;
  studentId: number;
  classId: number | null;
  verifiedAt: number;
  expiresAt: string;
}
/** What the composition calls on the Durable Object; PortalLiveUpdatesV1 implements it, so a
 * renamed or changed method fails to compile instead of failing in silence. */
export interface LiveStubV1 {
  fetch(request: Request): Promise<Response>;
  renewSecurity(input: SecurityRenewalV1): Promise<boolean>;
  publish(input: unknown): Promise<void>;
  presence(
    input: unknown,
  ): Promise<{ connectedStudents: number; observedAt: string; windowSeconds: number }>;
  recordOperationalSignal(input: unknown): Promise<boolean>;
  operationalSignals(): Promise<unknown>;
}
interface LiveNamespaceV1 {
  idFromName(name: string): DurableObjectId;
  get(id: DurableObjectId): LiveStubV1;
}
export interface PortalLiveEnvV1 {
  PORTAL_LIVE?: LiveNamespaceV1;
}

export function portalLiveStubV1(env: PortalLiveEnvV1, audience: 'admin' | 'student') {
  if (!env.PORTAL_LIVE) throw new Error('student-portal-live-unavailable');
  // The room's name, the same since the first year: it serves every school year.
  return env.PORTAL_LIVE.get(env.PORTAL_LIVE.idFromName(`${audience}:2026`));
}

/** Opens the student's security socket in the shared object with the authenticated identity. */
export function connectPortalLiveV1(
  env: PortalLiveEnvV1,
  request: Request,
  identity: {
    expiresAt: string;
    effectiveExpiresAt: string;
    connectionId?: string;
    sessionId?: string;
    accountId: string;
    studentId: number;
    classId: number | null;
  },
) {
  const headers = new Headers({
    Upgrade: 'websocket',
    'x-live-audience': 'student',
    'x-live-purpose': 'security',
    'x-live-expires-at': identity.expiresAt,
    'x-live-effective-expires-at': identity.effectiveExpiresAt,
    'x-live-account-id': identity.accountId,
    'x-live-student-id': String(identity.studentId),
  });
  if (identity.connectionId && identity.sessionId) {
    headers.set('x-live-connection-id', identity.connectionId);
    headers.set('x-live-session-id', identity.sessionId);
  }
  if (identity.classId) headers.set('x-live-class-id', String(identity.classId));
  return portalLiveStubV1(env, 'student').fetch(new Request(request.url, { headers }));
}
