import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '../App';
import '../styles.css';
import { ACCOUNTS_PATH_V1 } from '../../shared/platform-accounts-v1';
import { GROUPS_PATH_V1 } from '../../shared/platform-groups-v1';
import { LOCK_PATH_V1 } from '../../shared/platform-lock-v1';
import { PLATFORM_CAPABILITIES } from '../../shared/platform-contract';
import { SCHOOL_LETTERHEAD_PATH_V1 } from '../../shared/school-letterhead-v1';
import { TEST_YEAR_PATH_V1 } from '../../shared/test-year-v1';
import { TestYearBarV1 } from '../shared/test-year/test-year-bar-v1';
import type { SystemHealthSnapshotV1 } from '../../shared/system-health-v1';
import type { PlatformIdentityV1 } from '../platform/platform-identity-v1';
import { previewAuditV1 } from './audit-preview-v1';
import { previewFullscreenV1 } from './fullscreen-preview-v1';
import { previewOneDriveSyncV1 } from './onedrive-sync-preview-v1';
import { previewPhotosV1 } from './photos-preview-v1';
import { previewAccountsV1, previewTeachersAccountsV1 } from './accounts-preview-v1';
import { previewGroupsV1 } from './groups-preview-v1';
import { previewLockApiV1, previewLockV1 } from './lock-preview-v1';

/*
 * Local preview of the whole Centro de Administração: the real App over the real handlers of the
 * Banco, the Painel do Aluno, the Conciliação and the Biblioteca, on a local database
 * (build/adm-preview-gradebook-v1.ts); the rest of the API is synthetic. Nothing here leaves the
 * machine. An endpoint without an answer gives 503, so its page shows the same unavailable state it
 * would show in production.
 */
const nativeFetch = window.fetch.bind(window);
const expiresAt = new Date(Date.now() + 8 * 3_600_000).toISOString();
const identity = {
  authenticated: true,
  identityKey: 'preview-local',
  name: 'Preview Local',
  roles: ['ADMINISTRADOR'],
  expiresAt,
  capabilities: [...PLATFORM_CAPABILITIES],
} satisfies PlatformIdentityV1;
const unanswered = new Set<string>();
// The Portal client refuses an administrative answer that a cache could keep.
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

function syntheticHealth(): SystemHealthSnapshotV1 {
  const at = new Date().toISOString();
  const status = new URLSearchParams(window.location.search).get('saude');
  return {
    schemaVersion: 1,
    generatedAt: at,
    portalReadState: 'ok',
    portal: {
      schemaVersion: 1,
      observedAt: at,
      servingEnabled: true,
      credentialsConfigured: true,
      database: status === 'critical' ? 'unavailable' : 'ok',
      readDurationMs: 40,
      // Without its database the Portal reports no maintenance, as the contract requires.
      maintenance:
        status === 'critical'
          ? null
          : {
              status: status === 'attention' ? 'attention' : 'normal',
              liveOutboxAvailable: true,
              expiredIp: 0,
              expiredAudit: 0,
              liveBacklog: false,
              livePending: 0,
              liveRetrying: 0,
              oldestLiveDueMs: 0,
              waitingConnections: 0,
              oldestWaitingQueryMs: 0,
            },
    },
    publicEntry: { outcome: 'ok', status: 200, durationMs: 120, observedAt: at },
    microsoftKeysUntil: new Date(
      Date.now() + (status === 'chave' ? 30 : 150) * 86_400_000,
    ).toISOString(),
  };
}

type PreviewRequestV1 = {
  readonly input: RequestInfo | URL;
  readonly init: RequestInit | undefined;
  readonly path: string;
};
/** What the local development server answers from its database. */
const LOCAL_SERVER =
  /^\/api\/(?:gradebook|library|student-portal\/admin|student-reconciliation)\//u;

/** The account's last views, kept in this browser so another tab acts as another computer. */
function viewPreferencesV1(init: RequestInit | undefined): Response {
  const key = 'adm-preview.view-preferences';
  let views: Record<string, unknown>;
  try {
    views = JSON.parse(window.localStorage.getItem(key) ?? '{}') as Record<string, unknown>;
  } catch {
    views = {};
  }
  if (init?.method === 'PUT' && typeof init.body === 'string') {
    views = { ...views, ...(JSON.parse(init.body) as { views: Record<string, unknown> }).views };
    try {
      window.localStorage.setItem(key, JSON.stringify(views));
    } catch {
      /* kept for this load */
    }
  }
  return json({ contractVersion: 1, state: 'ready', views });
}

function unansweredV1(path: string): Response {
  if (!unanswered.has(path)) {
    unanswered.add(path);
    console.info('[preview] sem dados sintéticos para', path);
  }
  return json({ state: 'unavailable' }, 503);
}

/** Configurações › Acessos (#1513), in memory, with one synthetic person. */
let previewGrantsV1: Array<{
  id: string;
  email: string;
  areas: string[];
  updatedAt: string;
  updatedBy: string;
}> = [
  {
    id: '30000000-0000-4000-8000-000000000001',
    email: 'bibliotecaria@escola.example',
    areas: ['painel-do-aluno'],
    updatedAt: '2026-11-17T12:00:00.000Z',
    updatedBy: 'Administração sintética',
  },
];
const previewAccessHistoryV1: Array<{
  at: string;
  actor: string;
  email: string;
  before: string[];
  after: string[];
}> = [];
function previewAccessV1(init?: RequestInit): Response {
  if (init?.method === 'PUT' && typeof init.body === 'string') {
    const stopped = previewLockV1(null, null);
    if (stopped) return json(stopped.value, stopped.status);
    const change = JSON.parse(init.body) as {
      id?: string;
      email: string;
      areas: string[];
      expectedUpdatedAt?: string;
    };
    // A grant shown is changed by its person; a new one by the e-mail typed.
    const before = change.id
      ? previewGrantsV1.find((grant) => grant.id === change.id)
      : previewGrantsV1.find((grant) => grant.email === change.email.trim().toLowerCase());
    if (
      change.id &&
      (!before || (change.expectedUpdatedAt && before.updatedAt !== change.expectedUpdatedAt))
    )
      return json({ state: 'changed' }, 409);
    const email = before?.email ?? change.email.trim().toLowerCase();
    // Only the synthetic school's accounts exist here.
    if (!change.id && !email.endsWith('@escola.example'))
      return json({ state: 'account-not-found' }, 404);
    previewGrantsV1 = previewGrantsV1.filter((grant) => grant !== before);
    if (change.areas.length > 0)
      previewGrantsV1.push({
        id: before?.id ?? crypto.randomUUID(),
        email,
        areas: change.areas,
        updatedAt: new Date().toISOString(),
        updatedBy: 'Administração sintética',
      });
    previewGrantsV1.sort((a, b) => a.email.localeCompare(b.email));
    previewAccessHistoryV1.unshift({
      at: new Date().toISOString(),
      actor: 'Administração sintética',
      email,
      before: before?.areas ?? [],
      after: change.areas,
    });
  }
  return json({ contractVersion: 1, grants: previewGrantsV1, history: previewAccessHistoryV1 });
}

/** The school's letterhead chosen in this preview, for as long as the page is open. */
let letterhead: Blob | null = null;
function previewLetterheadV1(init: RequestInit | undefined): Response {
  if (init?.method !== 'PUT') return new Response(letterhead, { status: letterhead ? 200 : 404 });
  letterhead = init.body instanceof Blob ? init.body : null;
  return new Response(null, { status: 204 });
}

previewTeachersAccountsV1();
/** The parts of Configurações that take one request and answer it. */
const SETTINGS_V1 = new Map<string, (body: string) => { status: number; value: object }>([
  [GROUPS_PATH_V1, (body) => previewGroupsV1(body)],
  [ACCOUNTS_PATH_V1, (body) => previewAccountsV1(body)],
  [LOCK_PATH_V1, previewLockApiV1],
]);

/** The synthetic answer for an API path, or null when this preview has none. */
function answerV1(request: PreviewRequestV1): Promise<Response> | Response | null {
  const { init, path } = request;
  if (path === '/api/me') return json(identity);
  if (path === '/api/platform/access') return previewAccessV1(init);
  const settings = SETTINGS_V1.get(path);
  if (settings && typeof init?.body === 'string') {
    const answer = settings(init.body);
    return json(answer.value, answer.status);
  }
  if (path.startsWith('/api/student-photos/')) return previewPhotosV1(nativeFetch, path, init);
  if (path === '/api/gradebook/view-preferences') return viewPreferencesV1(init);
  if (path === '/api/gradebook/onedrive-sync' && typeof init?.body === 'string')
    return json(previewOneDriveSyncV1(init.body));
  if (path === '/api/gradebook/import-diagnostics' && (init?.method ?? 'GET') === 'GET')
    return json(previewAuditV1());
  if (LOCAL_SERVER.test(path) || path === TEST_YEAR_PATH_V1)
    return nativeFetch(request.input, init);
  // A healthy system; `?saude=attention` or `?saude=critical` in the address shows the others.
  if (path === '/api/platform/system-health') return json(syntheticHealth());
  return null;
}

window.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = new URL(
    typeof input === 'string' || input instanceof URL ? String(input) : input.url,
    window.location.origin,
  );
  // Vite modules, styles and images are real local files.
  if (url.origin !== window.location.origin || !url.pathname.startsWith('/api/'))
    return nativeFetch(input, init);
  if (url.pathname === SCHOOL_LETTERHEAD_PATH_V1) return previewLetterheadV1(init);
  return (await answerV1({ input, init, path: url.pathname })) ?? unansweredV1(url.pathname);
}) as typeof window.fetch;

/** The live channel has no server here; a socket that never opens keeps the page on its reads. */
class SilentSocket extends EventTarget {
  readyState = 0;
  constructor(readonly url: string | URL) {
    super();
  }
  send() {
    // The preview socket never sends anything.
  }
  close() {
    this.readyState = 3;
  }
}
window.WebSocket = SilentSocket as unknown as typeof WebSocket;
previewFullscreenV1();

const root = document.getElementById('root');
if (!root) throw new Error('Preview root missing');
createRoot(root).render(
  <StrictMode>
    <TestYearBarV1 />
    <App />
  </StrictMode>,
);
