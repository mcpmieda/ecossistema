import {
  PORTAL_ORIGIN_V1,
  portalYearV1,
  type FailureV1,
} from '../../../shared/student-portal-contracts/core-v1';
import {
  STUDENT_PHOTO_CONTENT_PATH_V1,
  photoRevisionV1,
} from '../../../shared/student-photos/portrait-v1';
export function portalFailureV1(state: FailureV1['state']): FailureV1 {
  return { contractVersion: 1, requestId: crypto.randomUUID(), state };
}
/** Every Portal JSON API response; the edge forwards the API without adding headers. */
const PORTAL_API_SECURITY_HEADERS_V1 = {
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
} as const;
export function portalJsonV1(value: unknown, status: number): Response {
  return Response.json(value, {
    status,
    headers: { ...PORTAL_API_SECURITY_HEADERS_V1, 'Cache-Control': 'no-store' },
  });
}
/** Per-session read: never cached, and varies with the cookie or bearer that identified the student. */
export function portalSessionJsonV1(value: unknown, status = 200): Response {
  return Response.json(value, {
    status,
    headers: {
      ...PORTAL_API_SECURITY_HEADERS_V1,
      'Cache-Control': 'no-store, no-cache, private, must-revalidate',
      Pragma: 'no-cache',
      Vary: 'Cookie, Authorization',
    },
  });
}
/** A school year the student cannot read: a wrong request, never a lost session. */
export class PortalYearErrorV1 extends Error {
  constructor() {
    super('student-portal-year-invalid-request');
  }
}
/** The school year a request asks for (`?year=`); absent, the one the Portal opens. */
export function portalYearOfV1(request: Request): number | undefined {
  const value = new URL(request.url).searchParams.get('year');
  if (value === null) return undefined;
  const year = portalYearV1.safeParse(Number(value));
  if (!year.success) throw new PortalYearErrorV1();
  return year.data;
}
/** What is read by school year (`?year=2026`). */
const YEAR_PATHS_V1: ReadonlySet<string> = new Set([
  '/api/student/me',
  '/api/student/frequency',
  '/api/student/schedule',
  '/api/student/incidents',
  '/api/student/incidents/acknowledge',
]);
function securityQueryAllowedV1(url: URL): boolean {
  if (!url.search) return true;
  if (YEAR_PATHS_V1.has(url.pathname)) return /^\?year=\d{4}$/u.test(url.search);
  // This is only a freshness selector. The photo handler still authorizes the
  // session and binds the read to its own account; it never accepts a student ID.
  if (url.pathname === STUDENT_PHOTO_CONTENT_PATH_V1) {
    const entries = [...url.searchParams];
    return (
      entries.length === 1 &&
      entries[0]?.[0] === 'v' &&
      photoRevisionV1.safeParse(entries[0]?.[1]).success
    );
  }
  const account = url.searchParams.get('accountId');
  if (
    !account ||
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/iu.test(account) ||
    url.searchParams.getAll('accountId').length !== 1
  )
    return false;
  const connection = url.searchParams.get('connectionId');
  if (
    connection !== null &&
    (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/iu.test(connection) ||
      url.searchParams.getAll('connectionId').length !== 1)
  )
    return false;
  const keys = [...url.searchParams.keys()].filter((key) => key !== 'connectionId');
  if (url.pathname === '/api/student/session') return keys.length === 1;
  return (
    url.pathname === '/api/student/live' &&
    keys.length === 2 &&
    url.searchParams.getAll('purpose').length === 1 &&
    url.searchParams.get('purpose') === 'security'
  );
}
/** What every Portal request shares: production or loopback local only (no preview credentials
 * or data before isolated provisioning), the official origin, and no host or forwarding override. */
function portalBaseRequestAllowedV1(
  request: Request,
  url: URL,
  environment: string,
  origin: string,
): boolean {
  if (environment === 'production' && origin !== PORTAL_ORIGIN_V1) return false;
  if (environment !== 'local' && environment !== 'production') return false;
  if (environment === 'local' && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname))
    return false;
  if (url.origin !== origin || url.username || url.password) return false;
  const host = request.headers.get('host');
  if (host !== null && host.toLowerCase() !== url.host.toLowerCase()) return false;
  if (request.headers.has('x-forwarded-host') || request.headers.has('x-original-url'))
    return false;
  const source = request.headers.get('origin');
  return source === null || source === origin;
}
export function portalRequestOriginAllowedV1(
  request: Request,
  environment: string,
  origin: string,
): boolean {
  const url = new URL(request.url);
  if (!portalBaseRequestAllowedV1(request, url, environment, origin)) return false;
  if (!securityQueryAllowedV1(url) || url.hash) return false;
  const site = request.headers.get('sec-fetch-site');
  return site === null || site === 'same-origin' || site === 'none';
}
/**
 * Opening the Portal page itself (`/` or `/access`; the edge accepts only GET/HEAD there) is a plain top-level navigation
 * with no side effects: students arrive from links in other sites and apps (Instagram, WhatsApp,
 * Google, the school site), which send `Sec-Fetch-Site: cross-site` and often add tracking
 * parameters such as `?fbclid=`. Those must open the page. The same host/forwarding checks still
 * apply, and framing stays refused (clickjacking). API routes keep portalRequestOriginAllowedV1.
 * `anyPath` is for the "Página não encontrada" page the edge serves on a wrong address.
 */
export function portalDocumentNavigationAllowedV1(
  request: Request,
  environment: string,
  origin: string,
  anyPath = false,
): boolean {
  const url = new URL(request.url);
  if (!anyPath && url.pathname !== '/' && url.pathname !== '/access') return false;
  if (!portalBaseRequestAllowedV1(request, url, environment, origin)) return false;
  const destination = request.headers.get('sec-fetch-dest');
  return destination === null || destination === 'document';
}
