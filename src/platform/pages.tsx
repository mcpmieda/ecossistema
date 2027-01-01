import { memo, Suspense, useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, Chip, Label, ListBox, Select, Spinner, Surface } from '@heroui/react';
import { Clock3 } from 'lucide-react';
import { normalizePlatformRoute, type PlatformRoute } from '../../shared/platform-contract';
import { usePlatformCapabilitiesV1 } from './capabilities-context-v1';
import { preloadedSectionV1, usePreloadedSectionsV1 } from '../shared/ui/preloaded-section-v1';
import { NotesPage } from './notes-page';
import { AreaErrorBoundaryV1 } from '../shared/ui/area-error-boundary-v1';
import { SchoolYearsSettingV1 } from './school-years-setting-v1';
import { TestYearSettingV1 } from './test-year-setting-v1';
const SystemHealthPage = preloadedSectionV1(() =>
  import('./system-health-page-v1').then((module) => module.SystemHealthPageV1),
);
const StudentPortalAdminPage = preloadedSectionV1(() =>
  import('../features/student-portal-admin/student-portal-admin-page').then(
    (module) => module.StudentPortalAdminPage,
  ),
);
const LibraryPage = preloadedSectionV1(() =>
  import('../features/library/library-page').then((module) => module.LibraryPage),
);
const TeachersPage = preloadedSectionV1(() =>
  import('../features/teachers/teachers-page').then((module) => module.TeachersPage),
);
// Not in what everybody waits for when the Centro opens: only the Secretaria reaches Contas and what
// waits for its approval.
const AccountsSettingV1 = preloadedSectionV1(() =>
  import('./accounts-setting-v1').then((module) => module.AccountsSettingV1),
);
const LockRequestsSettingV1 = preloadedSectionV1(() =>
  import('./lock-requests-setting-v1').then((module) => module.LockRequestsSettingV1),
);
const ROUTE_PAGES_V1 = [
  [StudentPortalAdminPage, 'area.painel-do-aluno'],
  [SystemHealthPage, 'area.saude'],
  [LibraryPage, 'area.biblioteca'],
  [TeachersPage, 'gradebook.persistence.admin'],
  [AccountsSettingV1, 'platform.accounts.manage'],
  [LockRequestsSettingV1, 'platform.accounts.manage'],
] as const;
// The page in the address is needed as soon as the session is confirmed: ask for it at once,
// while the session is still being checked.
if (typeof window !== 'undefined') {
  const opened = normalizePlatformRoute(window.location.hash.replace(/^#\/?/u, ''));
  if (opened === 'painel-do-aluno') StudentPortalAdminPage.preload();
  if (opened === 'operacao') SystemHealthPage.preload();
  if (opened === 'biblioteca') LibraryPage.preload();
  if (opened === 'professores') TeachersPage.preload();
  if (opened === 'configuracoes') {
    AccountsSettingV1.preload();
    LockRequestsSettingV1.preload();
  }
}
import { formatDate, PageHeader } from './presentation';
import { AccessGrantsSettingV1 } from './access-grants-setting-v1';
import { SchoolLetterheadSettingV1 } from './school-letterhead-setting-v1';
import { GroupsSettingV1 } from './groups-setting-v1';
import { GroupRulesSettingV1 } from './group-rules-setting-v1';

type SessionPolicy = {
  version: 1;
  policy: 'absolute';
  defaultDurationHours: number;
  allowedDurationsHours: readonly number[];
  currentDurationHours: number;
  authenticatedAt: string;
  expiresAt: string;
};

type SessionPolicyState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; value: SessionPolicy };

function sessionDurationLabel(hours: number): string {
  return hours % 24 === 0 && hours > 24 ? `${hours / 24} dias` : `${hours} horas`;
}

function SessionDurationSetting() {
  const [state, setState] = useState<SessionPolicyState>({ status: 'loading' });
  const [selectedHours, setSelectedHours] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/platform/settings/session', {
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error('Não foi possível consultar a política de sessão.');
        return (await response.json()) as SessionPolicy;
      })
      .then((value) => {
        setSelectedHours(value.currentDurationHours);
        setState({ status: 'ready', value });
      })
      .catch((error: Error) => {
        if (error.name !== 'AbortError') setState({ status: 'error', message: error.message });
      });
    return () => controller.abort();
  }, []);

  async function save() {
    if (state.status !== 'ready' || selectedHours === null) return;
    setSaving(true);
    setSaved(false);
    setSaveError(null);
    try {
      const response = await fetch('/api/platform/settings/session', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ durationHours: selectedHours }),
      });
      if (!response.ok) {
        throw new Error(
          response.status === 409
            ? 'Entre novamente para aplicar esse limite com segurança.'
            : 'Não foi possível atualizar a duração da sessão.',
        );
      }
      const value = (await response.json()) as SessionPolicy;
      setState({ status: 'ready', value });
      setSelectedHours(value.currentDurationHours);
      setSaved(true);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Não foi possível atualizar a sessão.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card variant="default" className="overflow-hidden">
      <Card.Header className="border-b border-border/60">
        <div className="flex w-full flex-wrap items-start gap-3">
          <Surface
            variant="secondary"
            className="grid size-11 shrink-0 place-items-center rounded-2xl"
          >
            <Clock3 className="size-5 text-accent" />
          </Surface>
          <div className="min-w-0 flex-1">
            <Card.Title>Duração da sessão administrativa</Card.Title>
            <Card.Description>
              Defina por quanto tempo este navegador permanece autenticado após cada entrada.
            </Card.Description>
          </div>
          <Chip color="accent" variant="soft" size="sm">
            Segurança
          </Chip>
        </div>
      </Card.Header>
      <Card.Content className="p-5 sm:p-6">
        {state.status === 'loading' && (
          <div className="flex min-h-28 items-center justify-center gap-3 text-sm text-muted">
            <Spinner size="sm" color="accent" />
            Consultando a sessão atual
          </div>
        )}

        {state.status === 'error' && (
          <Alert status="danger">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>Configuração indisponível</Alert.Title>
              <Alert.Description>{state.message}</Alert.Description>
            </Alert.Content>
          </Alert>
        )}

        {state.status === 'ready' && (
          <div className="grid items-end gap-5 lg:grid-cols-[minmax(260px,420px)_minmax(0,1fr)_auto]">
            <Select
              selectedKey={selectedHours === null ? null : String(selectedHours)}
              onSelectionChange={(key) => {
                if (key !== null) {
                  setSelectedHours(Number(key));
                  setSaved(false);
                  setSaveError(null);
                }
              }}
            >
              <Label>Limite absoluto</Label>
              <Select.Trigger className="min-h-11 w-full">
                <Select.Value />
                <Select.Indicator />
              </Select.Trigger>
              <Select.Popover>
                <ListBox>
                  {state.value.allowedDurationsHours.map((hours) => (
                    <ListBox.Item
                      key={hours}
                      id={String(hours)}
                      textValue={sessionDurationLabel(hours)}
                    >
                      {sessionDurationLabel(hours)}
                      <ListBox.ItemIndicator />
                    </ListBox.Item>
                  ))}
                </ListBox>
              </Select.Popover>
            </Select>

            <div className="grid gap-1 text-sm">
              <span className="font-medium">
                Sessão atual: {sessionDurationLabel(state.value.currentDurationHours)}
              </span>
              <span className="text-muted">Expira em {formatDate(state.value.expiresAt)}</span>
              <span className="text-xs text-muted">
                A atividade não renova o prazo indefinidamente. Ao final, será necessário entrar
                novamente.
              </span>
            </div>

            <Button
              variant="primary"
              onPress={save}
              isPending={saving}
              isDisabled={selectedHours === state.value.currentDurationHours}
            >
              Aplicar duração
            </Button>
          </div>
        )}

        {saved && state.status === 'ready' && (
          <Alert status="success" className="mt-5">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>Duração aplicada</Alert.Title>
              <Alert.Description>
                A sessão atual e as próximas entradas deste usuário neste navegador usarão esse
                limite.
              </Alert.Description>
            </Alert.Content>
          </Alert>
        )}

        {saveError && state.status === 'ready' && (
          <Alert status="danger" className="mt-5">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>Alteração não aplicada</Alert.Title>
              <Alert.Description>{saveError}</Alert.Description>
            </Alert.Content>
          </Alert>
        )}
      </Card.Content>
    </Card>
  );
}

function SettingsPage() {
  return (
    <>
      <PageHeader
        title="Configurações"
        description="Ano letivo, duração da sessão, cabeçalho dos documentos, acessos, contas e grupos do Centro."
      />

      <SchoolYearsSettingV1 />
      <TestYearSettingV1 />
      <SessionDurationSetting />
      <SchoolLetterheadSettingV1 />
      {/* As tall as with no request, which is how it nearly always is. */}
      <Suspense
        fallback={
          <Card className="mt-5 min-h-[8.5rem]" aria-busy>
            {null}
          </Card>
        }
      >
        <LockRequestsSettingV1 />
      </Suspense>
      <AccessGrantsSettingV1 />
      <Suspense
        // As tall as Contas, so Grupos below stays where it is.
        fallback={
          <Card className="mt-5 min-h-[56.25rem] sm:min-h-[49.75rem]" aria-busy>
            {null}
          </Card>
        }
      >
        <AccountsSettingV1 />
      </Suspense>
      <GroupsSettingV1 />
      <GroupRulesSettingV1 />
    </>
  );
}

/**
 * The page of the current area. Memoized: the shell's own state (side column, phone menu, the
 * periodic reading of the Centro) must not render the page again, tables and all. A new section
 * still does: some pages read the address while they render.
 */
export const PageContent = memo(function PageContent({
  route,
  section = '',
}: Readonly<{
  route: PlatformRoute;
  section?: string;
}>) {
  const capabilities = usePlatformCapabilitiesV1();
  // Only the pages this person may open come down while the browser is idle.
  const preloadable = useMemo(
    () =>
      ROUTE_PAGES_V1.filter(
        ([, capability]) => capabilities === null || capabilities.includes(capability),
      ).map(([page]) => page),
    [capabilities],
  );
  usePreloadedSectionsV1(preloadable);
  switch (route) {
    case 'painel-do-aluno':
      return (
        <AreaErrorBoundaryV1 key="painel-do-aluno" label="Painel do Aluno">
          <Suspense
            fallback={
              <p>
                <output className="contents">Carregando Painel do Aluno…</output>
              </p>
            }
          >
            <StudentPortalAdminPage />
          </Suspense>
        </AreaErrorBoundaryV1>
      );
    case 'operacao':
      return (
        <AreaErrorBoundaryV1 key="operacao" label="Saúde do Sistema">
          <Suspense fallback={<output className="block">Carregando Saúde…</output>}>
            <SystemHealthPage />
          </Suspense>
        </AreaErrorBoundaryV1>
      );
    case 'biblioteca':
      return (
        <AreaErrorBoundaryV1 key="biblioteca" label="Biblioteca">
          <Suspense fallback={<output className="block">Carregando Biblioteca…</output>}>
            <LibraryPage section={section} />
          </Suspense>
        </AreaErrorBoundaryV1>
      );
    case 'professores':
      return (
        <AreaErrorBoundaryV1 key="professores" label="Painel dos Professores">
          <Suspense fallback={<output className="block">Carregando professores…</output>}>
            <TeachersPage section={section} />
          </Suspense>
        </AreaErrorBoundaryV1>
      );
    case 'configuracoes':
      return (
        <AreaErrorBoundaryV1 key="configuracoes" label="Configurações">
          <SettingsPage />
        </AreaErrorBoundaryV1>
      );
    default:
      // The Banco keeps its own boundary (BN-CARGA/BN-TELA), which never reloads by itself.
      return <NotesPage />;
  }
});
