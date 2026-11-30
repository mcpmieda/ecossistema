/** The only settings these guards read; kept structural so the Portal Worker can import this module.
 * validateEnv already ties the origin to production or to a loopback local host. */
type OfficialOriginEnv = {
  readonly OFFICIAL_ORIGIN: string;
  readonly RUNTIME_ENVIRONMENT?: string;
};

type BoundedBodyRequest = Pick<Request, 'body' | 'headers'>;

// style-src allows exactly one inline <style>: React Aria's pressable touch-action rule, by its
// sha256 (tests/frontend-security/react-aria-style-csp.test.ts keeps it in sync); no unsafe-inline.
export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'Content-Security-Policy':
    "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data: blob:; style-src 'self' 'sha256-38RhXrc7EdReTKsOm23ZPOCUgniTUUcjky8QOOrQx6o='; script-src 'self'; connect-src 'self'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Frame-Options': 'DENY',
};

export const NO_STORE_HEADERS_V1: Readonly<Record<string, string>> = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, private',
  Pragma: 'no-cache',
  Expires: '0',
};

export function noStoreResponseV1(
  body: BodyInit | null,
  status: number,
  contentType?: string,
): Response {
  const headers = new Headers(NO_STORE_HEADERS_V1);
  if (contentType) headers.set('Content-Type', contentType);
  return new Response(body, { status, headers });
}

export function noStoreJsonV1(value: unknown, status = 200): Response {
  return noStoreResponseV1(JSON.stringify(value), status, 'application/json; charset=utf-8');
}

export function withSecurityHeaders(response: Response, protectedRoute = false): Response {
  // A WebSocket upgrade carries a runtime-owned socket. Reconstructing it as a regular
  // Response both drops that socket and is rejected by runtimes whose public constructor
  // accepts only 200-599. The authenticated upgrade route already returns no document body.
  if (response.status === 101) return response;
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) headers.set(name, value);
  if (protectedRoute) {
    for (const [name, value] of Object.entries(NO_STORE_HEADERS_V1)) headers.set(name, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function enforceOfficialOrigin(request: Request, env: OfficialOriginEnv): void {
  if (new URL(request.url).origin !== env.OFFICIAL_ORIGIN)
    throw new HttpError(421, 'Misdirected request');
}

export function enforceWriteOrigin(request: Request, env: OfficialOriginEnv): void {
  const origin = request.headers.get('Origin');
  if (origin !== env.OFFICIAL_ORIGIN) throw new HttpError(403, 'Invalid origin');
}

/** A fetch to the Centro itself: the official origin with no credentials or fragment, the Host it
 * names, no forwarding override and a same-origin (or direct) fetch. */
export function centroFetchAllowedV1(request: Request, env: OfficialOriginEnv): boolean {
  const url = new URL(request.url);
  if (url.origin !== env.OFFICIAL_ORIGIN || url.hash || url.username || url.password) return false;
  const host = request.headers.get('host');
  if (host && host.toLowerCase() !== url.host.toLowerCase()) return false;
  if (request.headers.has('x-forwarded-host') || request.headers.has('x-original-url'))
    return false;
  const site = request.headers.get('sec-fetch-site');
  return site === null || site === 'same-origin' || site === 'none';
}

/** Production (its origin is fixed by validateEnv) or loopback local, never preview. */
export function centroEnvironmentAllowedV1(request: Request, env: OfficialOriginEnv): boolean {
  const environment = env.RUNTIME_ENVIRONMENT ?? 'production';
  return (
    environment === 'production' ||
    (environment === 'local' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(new URL(request.url).hostname))
  );
}

/** A Centro API call: a Centro fetch in production or loopback local (never preview), with no
 * query string and the official Origin, and `header: 1` when the route asks for one. */
export function centroApiRequestAllowedV1(
  request: Request,
  env: OfficialOriginEnv,
  header?: string,
): boolean {
  return (
    centroEnvironmentAllowedV1(request, env) &&
    centroFetchAllowedV1(request, env) &&
    !new URL(request.url).search &&
    request.headers.get('origin') === env.OFFICIAL_ORIGIN &&
    (header === undefined || request.headers.get(header) === '1')
  );
}

function mediaType(request: BoundedBodyRequest): string | null {
  const value = request.headers.get('Content-Type');
  return value ? (value.split(';', 1)[0]?.trim().toLowerCase() ?? null) : null;
}

/** A declared Content-Length must be a number within the limit. */
function checkDeclaredLengthV1(request: BoundedBodyRequest, maxBytes: number): void {
  const lengthHeader = request.headers.get('Content-Length');
  if (lengthHeader === null) return;
  if (!/^\d+$/u.test(lengthHeader)) throw new HttpError(400, 'Invalid Content-Length');
  if (Number(lengthHeader) > maxBytes) throw new HttpError(413, 'Request body too large');
}

/** The chunks of the stream, refused with 413 as soon as they pass `maxBytes`. */
async function readChunksV1(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  maxBytes: number,
): Promise<{ chunks: Uint8Array[]; size: number }> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) return { chunks, size };
    size += value.byteLength;
    if (size > maxBytes) {
      // Not awaited: a failed (or, on a tee, never-ending) cancel must not replace the 413.
      reader.cancel().catch(() => undefined);
      throw new HttpError(413, 'Request body too large');
    }
    chunks.push(value);
  }
}

/** The body, read only up to `maxBytes`: a declared or streamed body over the limit is refused
 * with 413 as soon as it passes it, never held whole in memory. */
async function readBoundedBody(
  request: BoundedBodyRequest,
  maxBytes: number,
  allowEmpty = false,
): Promise<Uint8Array> {
  checkDeclaredLengthV1(request, maxBytes);
  const reader = request.body?.getReader();
  if (!reader) {
    if (allowEmpty) return new Uint8Array(0);
    throw new HttpError(400, 'Missing request body');
  }
  const { chunks, size } = await readChunksV1(reader, maxBytes);
  if (size === 0 && !allowEmpty) throw new HttpError(400, 'Missing request body');
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

export async function readBoundedBytes(
  request: BoundedBodyRequest,
  options: {
    maxBytes?: number;
    allowedContentTypes?: readonly string[];
    /** An absent or empty body reads as no bytes instead of 400. */
    allowEmpty?: boolean;
  } = {},
): Promise<Uint8Array> {
  const maxBytes = options.maxBytes ?? 32 * 1024 * 1024;
  const allowed = options.allowedContentTypes?.map((item) => item.toLowerCase());
  if (allowed && !allowed.includes(mediaType(request) ?? '')) {
    throw new HttpError(415, 'Unsupported content type');
  }
  return readBoundedBody(request, maxBytes, options.allowEmpty);
}

export async function readBoundedJson(
  request: BoundedBodyRequest,
  maxBytes = 16_384,
): Promise<unknown> {
  if (mediaType(request) !== 'application/json')
    throw new HttpError(415, 'Expected application/json');
  const bytes = await readBoundedBody(request, maxBytes);
  try {
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw new HttpError(400, 'Invalid JSON');
  }
}

export class HttpError extends Error {
  override readonly name = 'HttpError';
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
