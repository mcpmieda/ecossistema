import { lazy, Suspense, useId, useRef, useState, type ReactNode } from 'react';
import { Alert } from '@heroui/react/alert';
import { Button } from '@heroui/react/button';
import { Card } from '@heroui/react/card';
import { GraduationCap, LogOut, Star } from 'lucide-react';
import type {
  SelfResponseV1,
  SelfWaitingV1,
} from '../../../../shared/student-portal-contracts/self-v1';
import type { PortalLoadStateV1 } from '../shared/latest-request-v1';
import { askedYearV1 } from '../shared/school-year-v1';
import type { PortalSelfV1 } from '../shared/self-client-v1';
import { StudentPortalWorkspaceV1 } from '../workspace/student-workspace-v1';
import { brilliantSealCountV1 } from '../../../../shared/student-portal-contracts/brilliant-seal-v1';
import { SCHOOL_NAME_V1 } from '../../../shared/brand/school-mark-v1';
import './student-shell-v1.css';
import {
  createStudentFrequencyClientV2,
  type StudentFrequencyClientV2,
} from '../frequency/client-v2';
import { createStudentScheduleClientV1, type StudentScheduleClientV1 } from '../schedule/client-v1';
import {
  createStudentIncidentsClientV1,
  type StudentIncidentsClientV1,
} from '../incidents/client-v1';
import { PortalPagesV3 } from '../redesign/portal-pages-v3';
import { PageLoadingV3 } from '../redesign/page-loading-v3';
import { YearTabsV3 } from '../redesign/year-tabs-v3';
import {
  PortalPreferenceScopeV1,
  usePortalPreferenceKeyV1,
  yearPreferenceV1,
} from './preference-scope-v1';
import { markStudentModuleFailureV1 } from '../../../student-portal/diagnostics-v1';
import { StudentDiagnosticBoundaryV1 } from '../../../student-portal/diagnostic-boundary-v1';

// Frequência, Horário and Ocorrências arrive on demand: with the school's key off they are never
// downloaded, and Notas never waits for them. Every page is mounted behind the menu (each
// reads with the sign-in), so a page that is on starts downloading as soon as the portal opens.
// A page whose download fails shows its own error, inside its own panel.
const FrequencyPageV3 = lazy(() =>
  import('../redesign/frequency-page-v3')
    .then((module) => ({ default: module.FrequencyPageV3 }))
    .catch(markStudentModuleFailureV1),
);
const SchedulePageV3 = lazy(() =>
  import('../redesign/schedule-page-v3')
    .then((module) => ({ default: module.SchedulePageV3 }))
    .catch(markStudentModuleFailureV1),
);
const IncidentsPageV3 = lazy(() =>
  import('../redesign/incidents-page-v3')
    .then((module) => ({ default: module.IncidentsPageV3 }))
    .catch(markStudentModuleFailureV1),
);

const defaultFrequencyClient = createStudentFrequencyClientV2();
const defaultScheduleClient = createStudentScheduleClientV1();
const defaultIncidentsClient = createStudentIncidentsClientV1();

export interface StudentShellPropsV1 {
  children: ReactNode;
  onLogout?: () => void;
  loggingOut?: boolean;
  busy?: boolean;
  hero?: ReactNode;
}

/** Presentational shell: no routing, identity provider, requests or persistent student data. */
export function StudentPortalShellV1({
  children,
  onLogout,
  loggingOut = false,
  busy = false,
  hero,
}: Readonly<StudentShellPropsV1>) {
  const contentId = useId();
  const content = useRef<HTMLElement>(null);
  return (
    <div className={hero ? 'pa-shell pa-shell--with-hero' : 'pa-shell'}>
      <a
        className="pa-skip-link"
        href={'#' + contentId}
        onClick={(event) => {
          // Fragment navigation triggers popstate and the session's security revalidation.
          event.preventDefault();
          content.current?.focus();
        }}
      >
        Ir para o conteúdo
      </a>
      {hero ?? (
        <header className="pa-shell-header">
          <div className="pa-header-inner">
            <div className="pa-school-mark" role="img" aria-label={SCHOOL_NAME_V1}>
              <span className="pa-school-logo-image" aria-hidden="true" />
            </div>
            <div className="pa-header-title">
              <h1>PORTAL DO ALUNO</h1>
              <p>{SCHOOL_NAME_V1}</p>
            </div>
            <div className="pa-header-action">
              {onLogout ? (
                <Button
                  size="sm"
                  variant="tertiary"
                  onPress={onLogout}
                  isDisabled={loggingOut}
                  aria-busy={loggingOut}
                >
                  Sair
                </Button>
              ) : null}
            </div>
          </div>
        </header>
      )}
      <main
        ref={content}
        id={contentId}
        className="pa-shell-content"
        tabIndex={-1}
        aria-busy={busy}
      >
        {children}
      </main>
    </div>
  );
}

/**
 * Long names get a smaller type size instead of piling up lines in the hero. Measured in
 * characters (not words) because uppercase official names vary widely in width.
 */
function nameLengthV1(name: string): 'regular' | 'long' | 'xlong' {
  const length = Array.from(name.trim()).length;
  if (length > 34) {
    return 'xlong';
  }
  if (length > 22) {
    return 'long';
  }
  return 'regular';
}

/** Five short beams between the star's points, in lucide's 24 box (the star's own). */
const SEAL_BEAMS_V1 = [
  'M6.65 4.8 L5.15 1.66 A1.15 1.15 0 0 0 3.34 3.08 L6.02 5.3 Z',
  'M17.98 5.3 L20.66 3.08 A1.15 1.15 0 0 0 18.85 1.66 L17.35 4.8 Z',
  'M20.57 15.67 L23.54 17.49 A1.15 1.15 0 0 0 24.29 15.31 L20.83 14.92 Z',
  'M11.6 21.5 L10.85 24.9 A1.15 1.15 0 0 0 13.15 24.9 L12.4 21.5 Z',
  'M3.17 14.92 L-0.29 15.31 A1.15 1.15 0 0 0 0.46 17.49 L3.43 15.67 Z',
] as const;

/**
 * The seal's star, unchanged, shining: a band of light crosses inside
 * it now and then, and short beams leave it one after another (student-shell-v1.css).
 */
function SealStarV1() {
  return (
    <span className="pa-seal-star" aria-hidden="true">
      <Star size={12} strokeWidth={2} fill="currentColor" />
      <span className="pa-seal-star-band" />
      <svg className="pa-seal-star-beams" viewBox="0 0 24 24">
        {SEAL_BEAMS_V1.map((beam) => (
          <path key={beam} d={beam} />
        ))}
      </svg>
    </span>
  );
}

/**
 * "★ 2 selos Brilhante" in the hero. With none, the same pill shows "0 selos Brilhante", dimmed
 * and without shine. "Brilhante" is the name of the seal's level, so it stays capitalized and
 * invariable.
 */
function SealCountV1({ count }: Readonly<{ count: number }>) {
  const empty = count <= 0;
  return (
    <span className={empty ? 'pa-seal-count pa-seal-count--empty' : 'pa-seal-count'}>
      {empty ? <Star size={12} strokeWidth={2} fill="none" aria-hidden="true" /> : <SealStarV1 />}
      {/* One text run, so the flex gap never adds a second space before "Brilhante". */}
      <span>
        {Math.max(0, count)} {count === 1 ? 'selo Brilhante' : 'selos Brilhante'}
      </span>
    </span>
  );
}

export function StudentProfileV1({
  profile,
  onLogout,
  loggingOut = false,
  portraitSrc,
  seals = 0,
}: Readonly<{
  /** Only the name while the lessons did not begin: the class and its seals show on that day. */
  profile: Pick<SelfResponseV1['profile'], 'name' | 'classLabel'> | SelfWaitingV1['profile'];
  onLogout?: () => void;
  loggingOut?: boolean;
  /**
   * The student's original 3×4 photo (background included, no cutout), shown in the arch.
   * Must be same-origin (CSP img-src 'self'). Absent or failing to load → no portrait at all.
   */
  portraitSrc?: string;
  /** Selos brilhantes collected this year (see grades/brilliant-seal-v1.ts). */
  seals?: number;
}>) {
  const heading = useId();
  const [failedSrc, setFailedSrc] = useState<string>();
  const photo = portraitSrc && portraitSrc !== failedSrc ? portraitSrc : undefined;

  return (
    <header
      className={
        photo
          ? 'pa-student-hero pa-student-hero--arch'
          : 'pa-student-hero pa-student-hero--no-portrait'
      }
      aria-labelledby={heading}
    >
      <h2 id={heading} className="pa-visually-hidden">
        Perfil do aluno
      </h2>
      <div className="pa-hero-inner">
        <div className="pa-hero-topbar">
          <div className="pa-hero-brand">
            <div className="pa-hero-brand-mark" role="img" aria-label={SCHOOL_NAME_V1}>
              <span className="pa-school-logo-image" aria-hidden="true" />
            </div>
            <div className="pa-hero-brand-copy">
              <h1>Portal do Aluno</h1>
              <p className="pa-hero-brand-school">{SCHOOL_NAME_V1}</p>
            </div>
          </div>

          {onLogout ? (
            <Button
              isIconOnly
              size="sm"
              variant="tertiary"
              className="pa-hero-action"
              aria-label="Sair"
              onPress={onLogout}
              isDisabled={loggingOut}
              aria-busy={loggingOut}
            >
              <LogOut size={18} aria-hidden="true" />
            </Button>
          ) : null}
        </div>

        <div className="pa-hero-body">
          <div className="pa-hero-copy">
            <p className="pa-hero-greeting">Olá,</p>
            <h3
              className={'pa-student-name pa-student-name--' + nameLengthV1(profile.name)}
              title={profile.name}
            >
              {profile.name}
            </h3>

            {'classLabel' in profile ? (
              <>
                <div className="pa-hero-details">
                  <p>
                    <GraduationCap size={21} aria-hidden="true" />
                    <span>{profile.classLabel}</span>
                  </p>
                </div>

                {/* The year's result is told by the Boletim's result card, not here (owner, 18/12/2026). */}
                <div className="pa-profile-meta">
                  <SealCountV1 count={seals} />
                </div>
              </>
            ) : null}
          </div>

          {/* The original 3×4 photo in an arch taken from the cover geometry. No photo, or one
              that fails to load, means no portrait and no placeholder: the copy keeps the space. */}
          {photo ? (
            <div className="pa-hero-portrait">
              <div className="pa-hero-frame">
                <img
                  className="pa-hero-frame-photo"
                  src={photo}
                  alt=""
                  aria-hidden="true"
                  onError={() => setFailedSrc(photo)}
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}

type StudentMessageKindV1 = 'empty' | 'error' | 'expired' | 'closed' | 'unavailable';
const messages = {
  empty: { title: 'Notas ainda não publicadas', description: '', status: 'default', action: '' },
  closed: {
    title: 'Acesso ao Portal fechado',
    description: '',
    status: 'warning',
    action: 'Tentar novamente',
  },
  error: {
    title: 'Não foi possível carregar seus dados',
    description: '',
    status: 'danger',
    action: 'Tentar novamente',
  },
  expired: {
    title: 'Sessão expirada',
    description: 'Entre novamente para continuar.',
    status: 'warning',
    action: 'Entrar',
  },
  unavailable: {
    title: 'Portal temporariamente indisponível',
    description: '',
    status: 'warning',
    action: 'Tentar novamente',
  },
} as const;

function StudentPortalMessageV1({
  kind,
  onAction,
}: Readonly<{
  kind: StudentMessageKindV1;
  onAction?: () => void;
}>) {
  const message = messages[kind];
  if (kind === 'empty')
    return (
      <Card className="pa-empty-card">
        <Card.Content>
          <p>
            <output className="contents">{message.title}</output>
          </p>
        </Card.Content>
      </Card>
    );
  return (
    <Alert status={message.status} className="pa-shell-alert" role="alert">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{message.title}</Alert.Title>
        {message.description ? <Alert.Description>{message.description}</Alert.Description> : null}
        {onAction ? (
          <Button size="sm" variant="secondary" className="pa-state-action" onPress={onAction}>
            {message.action}
          </Button>
        ) : null}
      </Alert.Content>
    </Alert>
  );
}

export interface StudentPagePropsV1 extends Omit<
  StudentShellPropsV1,
  'children' | 'busy' | 'hero'
> {
  load: PortalLoadStateV1<PortalSelfV1>;
  status?: ReactNode;
  onRetry?: () => void;
  onLogin?: () => void;
  onAuthenticationLost?: () => void;
  /** Another school year was chosen, by who has more than one. */
  onYear?: (year: number) => void;
  portraitSrc?: string;
  frequencyClient?: StudentFrequencyClientV2;
  scheduleClient?: StudentScheduleClientV1;
  incidentsClient?: StudentIncidentsClientV1;
}

function errorMessageKindV1(state: string): StudentMessageKindV1 {
  if (state === 'unauthenticated') return 'expired';
  if (state === 'access-closed') return 'closed';
  if (state === 'unavailable' || state === 'forbidden') return 'unavailable';
  return 'error';
}

/**
 * Notas, Frequência, Horário and Ocorrências of the school year on screen: one page each behind the
 * menu. All but Notas exist only when the school's ADM keys are on for this student in this year
 * (`showFrequency`, `showSchedule`, `showIncidents` from /api/student/me); off, nothing of their APIs
 * is asked for, and with Notas alone the portal looks as it did. Each page is keyed by the account and
 * the year, so neither a new sign-in nor another year ever shows what the previous one read.
 */
function StudentYearPagesV1({
  data,
  loading,
  failed,
  status,
  onLogin,
  onAuthenticationLost,
  onYear,
  portraitSrc,
  frequencyClient = defaultFrequencyClient,
  scheduleClient = defaultScheduleClient,
  incidentsClient = defaultIncidentsClient,
  ...shell
}: Readonly<
  Omit<StudentPagePropsV1, 'load' | 'onRetry'> & {
    data: SelfResponseV1;
    /** Another school year is on its way, or could not be read. */
    loading: boolean;
    failed: boolean;
  }
>) {
  const gradesHeading = useId();
  const { academicYear } = data.profile.link;
  const askedYear = askedYearV1(data.years, academicYear);
  const pageKey = `${data.profile.accountId}:${academicYear}`;
  const preferences = usePortalPreferenceKeyV1(yearPreferenceV1(academicYear));
  return (
    <PortalPreferenceScopeV1 value={preferences}>
      <PortalPagesV3
        {...shell}
        busy={loading}
        hero={
          <StudentProfileV1
            profile={data.profile}
            seals={brilliantSealCountV1(data.subjects)}
            onLogout={shell.onLogout}
            loggingOut={shell.loggingOut}
            portraitSrc={portraitSrc}
          />
        }
        years={
          data.years && onYear ? (
            <YearTabsV3
              years={data.years}
              year={academicYear}
              loading={loading}
              failed={failed}
              onYear={onYear}
            />
          ) : undefined
        }
        grades={
          <>
            {status}
            {data.state === 'no-publication' || data.subjects.length === 0 ? (
              <section className="pa-grades-section" aria-labelledby={gradesHeading}>
                <h2 id={gradesHeading} className="pa-section-title">
                  Minhas notas
                </h2>
                <StudentPortalMessageV1 kind="empty" />
              </section>
            ) : (
              <StudentPortalWorkspaceV1 key={pageKey} data={data} />
            )}
          </>
        }
        frequency={
          data.showFrequency === true ? (
            <StudentDiagnosticBoundaryV1 inline key={pageKey}>
              <Suspense fallback={<PageLoadingV3 page="frequency" />}>
                <FrequencyPageV3
                  client={frequencyClient}
                  academicYear={academicYear}
                  askedYear={askedYear}
                  onLogin={onLogin}
                  onAuthenticationLost={onAuthenticationLost}
                />
              </Suspense>
            </StudentDiagnosticBoundaryV1>
          ) : undefined
        }
        schedule={
          data.showSchedule === true ? (
            <StudentDiagnosticBoundaryV1 inline key={pageKey}>
              <Suspense fallback={<PageLoadingV3 page="schedule" />}>
                <SchedulePageV3
                  client={scheduleClient}
                  askedYear={askedYear}
                  onLogin={onLogin}
                  onAuthenticationLost={onAuthenticationLost}
                />
              </Suspense>
            </StudentDiagnosticBoundaryV1>
          ) : undefined
        }
        incidents={
          data.showIncidents === true ? (
            <StudentDiagnosticBoundaryV1 inline key={pageKey}>
              <Suspense fallback={<PageLoadingV3 page="incidents" />}>
                <IncidentsPageV3
                  client={incidentsClient}
                  askedYear={askedYear}
                  onAuthenticationLost={onAuthenticationLost}
                />
              </Suspense>
            </StudentDiagnosticBoundaryV1>
          ) : undefined
        }
      />
    </PortalPreferenceScopeV1>
  );
}

/** Enrolled, with the lessons still to begin: the name and the first school day, nothing else. */
function StudentWaitingV1({
  data,
  ...shell
}: Readonly<{ data: SelfWaitingV1 } & Pick<StudentShellPropsV1, 'onLogout' | 'loggingOut'>>) {
  return (
    <StudentPortalShellV1 hero={<StudentProfileV1 profile={data.profile} {...shell} />}>
      <Card className="pa-waiting-card">
        <Card.Content>
          <p>Suas aulas começam em {data.startsOn.split('-').reverse().join('/')}.</p>
        </Card.Content>
      </Card>
    </StudentPortalShellV1>
  );
}

/** Consumes the foundation's load state. Error/loading transitions cannot retain old profile/grades. */
export function StudentPortalPageV1({ load, onRetry, ...page }: Readonly<StudentPagePropsV1>) {
  const { onLogin, onLogout, loggingOut } = page;
  if (load.state === 'ready') {
    const { data } = load;
    if (data.state === 'not-started')
      return <StudentWaitingV1 data={data} onLogout={onLogout} loggingOut={loggingOut} />;
    return (
      <StudentYearPagesV1
        {...page}
        data={data}
        loading={load.refreshing === true}
        failed={load.refreshError !== undefined}
      />
    );
  }
  const kind = load.state === 'error' ? errorMessageKindV1(load.error.state) : null;
  return (
    <StudentPortalShellV1 onLogout={onLogout} loggingOut={loggingOut} busy={kind === null}>
      {kind ? (
        <StudentPortalMessageV1 kind={kind} onAction={kind === 'expired' ? onLogin : onRetry} />
      ) : null}
    </StudentPortalShellV1>
  );
}
