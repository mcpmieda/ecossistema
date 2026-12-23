import { lazy, Suspense, useEffect, useState } from 'react';
import { Alert } from '@heroui/react/alert';
import { Button } from '@heroui/react/button';
import { Card } from '@heroui/react/card';
import { useStudentSessionV1 } from '../features/student-portal/auth/student-session-v1';
import {
  StudentPortalPageV1,
  StudentPortalShellV1,
} from '../features/student-portal/shell/student-shell-v1';
import {
  createPortalSelfClientV1,
  type PortalSelfClientV1,
} from '../features/student-portal/shared/self-client-v1';
import { loadErrorV1 } from '../features/student-portal/shared/latest-request-v1';
import { askedYearV1 } from '../features/student-portal/shared/school-year-v1';
import { useStudentPortraitV1 } from '../features/student-portal/photos/use-student-portrait-v1';
import {
  StudentEntryLayoutV1,
  StudentSplashV1,
} from '../features/student-portal/auth/student-entry-layout-v1';
import {
  createPortalStatusClientV1,
  PortalClosedNoticeV1,
  PortalSignedInNoticesV1,
  usePortalNoticesV1,
  type PortalStatusClientV1,
} from '../features/student-portal/shell/portal-notices-v1';
import {
  diagnosticStudentFetchV1,
  markStudentModuleFailureV1,
  reportStudentDiagnosticV1,
} from './diagnostics-v1';

const StudentAuthenticationV1 = lazy(() =>
  import('../features/student-portal/auth/student-auth-v1')
    .then((module) => ({ default: module.StudentAuthenticationV1 }))
    .catch(markStudentModuleFailureV1),
);
export interface StudentEntryV1 {
  qr: string | null;
  invalidQr: boolean;
  route: 'root' | 'access' | 'unknown';
}
const PUBLIC_SITEKEY = '0x4AAAAAAExp0Fw2x5lR3luX';
const defaultClient = createPortalSelfClientV1({
  respectRetryAfter: true,
  fetch: diagnosticStudentFetchV1,
});
// Notices are optional: a failed read shows none and is not reported as a Portal failure.
const defaultStatusClient = createPortalStatusClientV1();
const defaultEntry: StudentEntryV1 = { qr: null, invalidQr: false, route: 'root' };

/** The portrait is read only for a signed-in student on the Portal itself, never while leaving nor
 * before the lessons begin. */
function portraitAccountV1(session: ReturnType<typeof useStudentSessionV1>, access: boolean) {
  return session.load.state === 'ready' &&
    session.load.data.state !== 'not-started' &&
    !access &&
    !['pending', 'failed', 'done'].includes(session.logoutState)
    ? session.load.data.profile.accountId
    : null;
}

/** Who is on the entry page: a signed-out visitor, a student whose access closed (back to the
 * login page, which shows the closed notice with its countdown), or a signed-in student. */
function entryStateV1(session: ReturnType<typeof useStudentSessionV1>, access: boolean) {
  const anonymous =
    session.load.state === 'error' && session.load.error.state === 'unauthenticated';
  const accessClosed =
    session.load.state === 'error' && session.load.error.state === 'access-closed';
  const signingIn = access || session.logoutState === 'done' || anonymous || accessClosed;
  let noticesAudience: 'student' | 'anonymous' | null = null;
  if (signingIn) noticesAudience = 'anonymous';
  else if (session.load.state === 'ready' && session.load.data.state !== 'not-started')
    noticesAudience = 'student';
  return { anonymous, accessClosed, signingIn, noticesAudience };
}

type PortalNoticesValueV1 = Parameters<typeof PortalSignedInNoticesV1>[0]['notices'];
const portalClosedV1 = (
  notices: PortalNoticesValueV1 | null | undefined,
): notices is PortalNoticesValueV1 => notices?.access === 'closed';

/** Signing out, or a sign-out that was not confirmed. */
const leavingV1 = (session: ReturnType<typeof useStudentSessionV1>) =>
  session.logoutState === 'pending' || session.logoutState === 'failed';

/** A card was read (the access route) while this browser still holds a session. */
const readingCardWhileSignedInV1 = (
  access: boolean,
  session: ReturnType<typeof useStudentSessionV1>,
) => access && session.logoutState !== 'done';

const stillLoadingV1 = (load: ReturnType<typeof useStudentSessionV1>['load']) =>
  load.state === 'idle' || load.state === 'loading';

/** The notices above a signed-in student's marks, once both are read. They are of the school year the
 * server opens, so another one does not show them. */
function signedInNoticesV1(
  notices: Parameters<typeof PortalSignedInNoticesV1>[0]['notices'] | null | undefined,
  load: ReturnType<typeof useStudentSessionV1>['load'],
) {
  if (!notices || load.state !== 'ready' || load.data.state === 'not-started') return undefined;
  const { state, profile, subjects, years } = load.data;
  if (askedYearV1(years, profile.link.academicYear) !== undefined) return undefined;
  return (
    <PortalSignedInNoticesV1
      notices={notices}
      hasGrades={state !== 'no-publication' && subjects.length > 0}
    />
  );
}

/** Signing out: in progress, or not confirmed with a retry. The data already left the screen. */
function LogoutNoticeV1({ failed, onRetry }: Readonly<{ failed: boolean; onRetry: () => void }>) {
  return (
    <Alert status={failed ? 'warning' : 'default'}>
      <Alert.Content>
        <Alert.Title>
          {failed ? 'Não foi possível confirmar a saída' : 'Encerrando sua sessão…'}
        </Alert.Title>
        <Alert.Description>Seus dados foram retirados desta tela.</Alert.Description>
        {failed && <Button onPress={onRetry}>Tentar sair novamente</Button>}
      </Alert.Content>
    </Alert>
  );
}

/** A card read while a student is already signed in: keep this account or sign out first. */
function AlreadySignedInV1({
  onContinue,
  onSwitch,
}: Readonly<{ onContinue: () => void; onSwitch: () => void }>) {
  return (
    <StudentEntryLayoutV1>
      <Card className="pa-account-switch">
        <Card.Header>
          <Card.Title>Você já está conectado</Card.Title>
        </Card.Header>
        <Card.Content>
          <Card.Description>Para usar outro cartão, saia da conta atual.</Card.Description>
          <Button onPress={onContinue}>Continuar nesta conta</Button>
          <Button variant="secondary" onPress={onSwitch}>
            Trocar de aluno
          </Button>
        </Card.Content>
      </Card>
    </StudentEntryLayoutV1>
  );
}

function InvalidQrNoticeV1({ invalid }: Readonly<{ invalid: boolean }>) {
  if (!invalid) return null;
  return (
    <Alert status="warning">
      <Alert.Content>
        <Alert.Title>Este QR não é um acesso válido ao Portal.</Alert.Title>
        <Alert.Description>Leia novamente seu cartão de acesso.</Alert.Description>
      </Alert.Content>
    </Alert>
  );
}

/** A card read while signed in: wait for the session, offer to keep it, or show the Portal. */
function cardWhileSignedInV1(
  session: ReturnType<typeof useStudentSessionV1>,
  anonymous: boolean,
  onContinue: () => void,
) {
  if (stillLoadingV1(session.load)) return <StudentSplashV1 />;
  if (session.load.state === 'ready')
    return (
      <AlreadySignedInV1
        onContinue={onContinue}
        onSwitch={() => {
          void session.logout();
        }}
      />
    );
  if (!anonymous)
    return (
      <StudentPortalPageV1
        load={session.load}
        onRetry={() => {
          void session.refresh();
        }}
        onLogout={() => {
          void session.logout();
        }}
      />
    );
  return null;
}

/** A wrong address: decided before the app mounts, so it reads no session, marks or notices. */
export function PortalNotFoundV1() {
  return (
    <StudentPortalShellV1>
      <Alert status="warning">
        <Alert.Content>
          <Alert.Title>Página não encontrada</Alert.Title>
          <Button onPress={() => window.location.assign('/')}>Abrir Portal do Aluno</Button>
        </Alert.Content>
      </Alert>
    </StudentPortalShellV1>
  );
}

/** Entry is a private, disposable holder. It never becomes a URL, DOM attribute or storage item. */
export function StudentPortalApp({
  entry = defaultEntry,
  client = defaultClient,
  statusClient = defaultStatusClient,
}: Readonly<{
  entry?: StudentEntryV1;
  client?: PortalSelfClientV1;
  statusClient?: PortalStatusClientV1;
}>) {
  const [initialQr, setInitialQr] = useState(entry.qr);
  const [invalidQr, setInvalidQr] = useState(entry.invalidQr);
  const [access, setAccess] = useState(entry.route === 'access');
  // Right after a sign-in the opening screen says so ("Tudo certo!") while the marks load.
  const [entered, setEntered] = useState(false);
  const session = useStudentSessionV1(client);
  const portraitSrc = useStudentPortraitV1(portraitAccountV1(session, access));
  useEffect(() => {
    const failure = loadErrorV1(session.load);
    if (failure && ['unavailable', 'invalid-response', 'network-error'].includes(failure.state))
      reportStudentDiagnosticV1('read');
  }, [session.load]);
  const discardQr = () => {
    entry.qr = null;
    entry.invalidQr = false;
    setInitialQr(null);
    setInvalidQr(false);
  };
  useEffect(
    () => () => {
      entry.qr = null;
    },
    [entry],
  );
  const { anonymous, accessClosed, signingIn, noticesAudience } = entryStateV1(session, access);
  const notices = usePortalNoticesV1(statusClient, noticesAudience)?.value;
  if (leavingV1(session))
    return (
      <StudentPortalShellV1>
        <LogoutNoticeV1
          failed={session.logoutState === 'failed'}
          onRetry={() => {
            void session.logout();
          }}
        />
      </StudentPortalShellV1>
    );
  if (readingCardWhileSignedInV1(access, session)) {
    const screen = cardWhileSignedInV1(session, anonymous, () => {
      discardQr();
      setAccess(false);
      window.history.replaceState(null, '', '/');
    });
    if (screen) return screen;
  }
  // Wait for the notices rather than flashing the card reader at a student who cannot enter.
  if (accessClosed && notices === undefined) return <StudentSplashV1 />;
  if (signingIn && portalClosedV1(notices))
    return (
      <StudentEntryLayoutV1>
        <PortalClosedNoticeV1 notices={notices} />
      </StudentEntryLayoutV1>
    );
  if (signingIn)
    return (
      <StudentEntryLayoutV1>
        <InvalidQrNoticeV1 invalid={invalidQr} />
        <Suspense fallback={<output>Preparando entrada segura…</output>}>
          <StudentAuthenticationV1
            client={client}
            initialQr={initialQr}
            sitekey={PUBLIC_SITEKEY}
            onQrDiscarded={discardQr}
            onAuthenticated={() => {
              discardQr();
              setAccess(false);
              setEntered(true);
              window.history.replaceState(null, '', '/');
              void session.authenticated();
            }}
          />
        </Suspense>
      </StudentEntryLayoutV1>
    );
  if (stillLoadingV1(session.load)) return <StudentSplashV1 entered={entered} />;
  return (
    <StudentPortalPageV1
      load={session.load}
      portraitSrc={portraitSrc}
      status={signedInNoticesV1(notices, session.load)}
      onRetry={() => {
        void session.refresh();
      }}
      onLogin={() => {
        discardQr();
        setAccess(true);
      }}
      onAuthenticationLost={() => {
        discardQr();
        session.invalidateAuthorization();
        setAccess(true);
      }}
      onYear={(year) => {
        void session.openYear(year);
      }}
      onLogout={
        session.load.state === 'ready'
          ? () => {
              discardQr();
              void session.logout();
            }
          : undefined
      }
    />
  );
}
