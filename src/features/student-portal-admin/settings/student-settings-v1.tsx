import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Button, Modal } from '@heroui/react';
import { CalendarDays, CalendarRange, Clock, NotebookPen, type LucideIcon } from 'lucide-react';
import { GRADE_LABELS_V1 } from './grades-agenda-v1';
import { PolicyLayoutV1, type PolicyCategoryV1, type PolicyFieldV1 } from './policy-layout-v1';
import { SchoolCalendarEditorV1 } from './school-calendar-editor-v1';
import { SchoolBellsEditorV1 } from './school-bells-editor-v1';
import type { EffectiveSettingsV1 } from '../../../../shared/student-portal-contracts/policy-v1';
import type { PolicyScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import {
  createLatestPortalRequestV1,
  type PortalLoadStateV1,
} from '../../student-portal/shared/latest-request-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { CustomizedSettingsV1 } from './customized-settings-v1';
import type { OpenCustomizationV1 } from './customization-values-v1';
import type { PortalAdminReadClientV2 } from '../accounts/accounts-client-v2';
import { SettingsValueSummaryV1 } from './settings-editors-v1';
import { SecurityCardV1 } from './security-duration-v1';
import { PolicyOptionV1, PolicySectionV1 } from './policy-options-v1';
import { DockLineV1, PolicyFailureV1, PolicyRowsV1, SettingsDockV1 } from './policy-parts-v1';
import { createSettingsMutationV1, type CommandMutationStateV1 } from './settings-mutation-v1';
import {
  SETTINGS_LABELS_V1,
  changedPastDatesV1,
  calendarChangeLabelV1,
  settingsScopeKeyV1,
  settingsScopeLabelV1,
  type SettingsFieldV1,
  type singleSettingV1,
} from './settings-values-v1';
import { useDraftNavigationGuardV1 } from '../../../shared/forms/draft-navigation-v1';
import {
  AccessPlanCardV1,
  AccessReviewSummaryV1,
  accessPlanOfSettingsV1,
  schoolClosedV1,
} from './access-plan-v1';
import {
  FinalResultCardV1,
  GradeShowV1,
  GradesHelpV1,
  GradesScopeNoteV1,
  TrimestersHelpV1,
  gradeSeenV1,
} from './grades-tab-v1';
import type { StudentPublicationPropsV1 } from '../publication/student-publication-v1';
import { accessOpenAtV1 } from '../../../../shared/student-portal-contracts/access-schedule-v1';
import { DeskCardV1 } from '../../../shared/ui/desk-v1';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import { useReadAgainV1 } from '../shared/continuous-read-v1';
import { useRetryReadyV1 } from '../shared/use-retry-ready-v1';
import './student-settings-v1.css';

type ReviewIntentV1 =
  | { field: SettingsFieldV1; inherit: true }
  | {
      field: SettingsFieldV1;
      inherit: false;
      value: ReturnType<typeof singleSettingV1>;
      /** A plain-language confirmation instead of the raw value (Aba Notas agendas). */
      presentation?: { title: string; body: ReactNode };
      draftKey?: string;
    };
type ReviewV1 = ReviewIntentV1 & { expectedVersion: number };
/** What the Notas tab adds to each trimester of the publication. */
export type PublicationSlotsV1 = Pick<
  StudentPublicationPropsV1,
  'autoUpdate' | 'periodStatus' | 'periodExtra'
>;
export interface StudentSettingsPropsV1 {
  /** The trimesters of the Notas tab; a shift has none of its own. */
  readonly publication?: (slots: PublicationSlotsV1) => ReactNode;
  readonly client: PortalAdminClientV1;
  readonly reader?: PortalAdminReadClientV2;
  readonly scope: PolicyScopeV1;
  readonly canWrite: boolean;
  readonly scopeLabel?: string;
  /** One line about this scope, above its options (what a shift suspends). */
  readonly note?: ReactNode;
  /** Changes when the account did (an action of the record): the version to save over moved. */
  readonly refreshKey?: number;
  readonly onCommitted?: () => void;
  readonly onOpenCustomization?: OpenCustomizationV1;
  /** Excluir contas, for the whole school. */
  readonly removals?: ReactNode;
  /** The tab shown first. */
  readonly initialCategory?: PolicyCategoryV1;
  /** Where the list of subjects stands when not above them: the page's panel (null until it is
   * there). */
  readonly listTarget?: Element | null;
}

function loadErrorLabelV1(error: PortalClientErrorV1) {
  if (error.state === 'unauthenticated') return 'Sessão expirada. Entre novamente no ADM.';
  if (error.state === 'forbidden') return 'Sem permissão para esta consulta.';
  return 'Configurações indisponíveis. Tente novamente.';
}

function mutationErrorLabelV1(error: PortalClientErrorV1) {
  if (error.state === 'conflict')
    return 'A configuração mudou em outra operação. Recarregue e revise antes de salvar novamente.';
  if (error.state === 'unauthenticated' || error.state === 'forbidden')
    return 'A operação não foi autorizada. Recarregue sua sessão e permissões.';
  return 'Não foi possível confirmar o resultado da operação. Tente a mesma operação novamente ou recarregue o estado antes de uma nova alteração.';
}

function sourceLabelV1(source: PolicyScopeV1, fixedScope: PolicyScopeV1, label: string) {
  if (settingsScopeKeyV1(source) === settingsScopeKeyV1(fixedScope)) return label;
  return settingsScopeLabelV1(source);
}

/** What the review changes: back to the default, the given presentation, the access plan or the
 * new value. */
function ReviewChangeV1({
  review,
  settings,
}: Readonly<{ review: ReviewV1; settings: EffectiveSettingsV1 }>) {
  const next = review.inherit ? null : review.value[review.field];
  if (review.inherit) {
    return (
      <p>
        {review.field === 'accessEnabled'
          ? 'A entrada no Portal e os agendamentos voltarão a seguir o padrão aplicável.'
          : 'Esta opção voltará a seguir o padrão aplicável.'}
      </p>
    );
  }
  if (review.presentation) {
    return review.presentation.body;
  }
  if (review.field === 'accessEnabled') {
    return (
      <>
        <p>Como vai ficar:</p>
        <AccessReviewSummaryV1
          year={settings.scope.academicYear}
          plan={{
            enabled: review.value.accessEnabled ?? false,
            schedule: review.value.accessSchedule ?? [],
          }}
          now={Date.now()}
          wasOpen={accessOpenAtV1(accessPlanOfSettingsV1(settings).plan, Date.now())}
          schoolClosed={schoolClosedV1(settings, Date.now())}
        />
      </>
    );
  }
  return (
    <>
      <p>Novo valor:</p>
      <SettingsValueSummaryV1 field={review.field} value={next!} />
    </>
  );
}
function ReviewDialogV1({
  review,
  settings,
  scopeLabel,
  disabled,
  close,
  confirm,
}: Readonly<{
  review: ReviewV1;
  settings: EffectiveSettingsV1;
  scopeLabel: string;
  disabled: boolean;
  close: () => void;
  confirm: () => void;
}>) {
  const past =
    !review.inherit && review.field === 'calendar' && review.value.calendar
      ? changedPastDatesV1(settings.value.calendar, review.value.calendar, Date.now())
      : [];
  let title: ReactNode =
    review.field === 'accessEnabled' ? 'Entrada no Portal' : SETTINGS_LABELS_V1[review.field];
  if (!review.inherit && review.presentation) title = review.presentation.title;
  return (
    <Modal.Backdrop
      isOpen
      isDismissable={!disabled}
      isKeyboardDismissDisabled={disabled}
      onOpenChange={(open) => {
        if (!open && !disabled) close();
      }}
    >
      <Modal.Container size="lg" scroll="inside">
        <Modal.Dialog>
          <Modal.Header>
            <Modal.Heading>{review.inherit ? 'Usar padrão' : 'Confirmar alteração'}</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="pa-settings-review">
            <p>
              <strong>{title}</strong> em {scopeLabel}.
            </p>
            <ReviewChangeV1 review={review} settings={settings} />
            <p>Esta alteração pode mudar imediatamente o acesso e as notas visíveis.</p>
            {past.length ? (
              <div className="pa-settings-warning">
                <p>Há mudança ou remoção de datas que já chegaram:</p>
                <ul>
                  {past.map((key) => (
                    <li key={key}>{calendarChangeLabelV1(key)}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {(review.field === 'calendar' && review.inherit) || review.field === 'autoUpdate' ? (
              <p>As notas já publicadas ou retiradas não serão restauradas por esta alteração.</p>
            ) : null}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" isDisabled={disabled} onPress={close}>
              Voltar
            </Button>
            <Button isDisabled={disabled} isPending={disabled} onPress={confirm}>
              {review.inherit ? 'Usar padrão' : 'Confirmar alteração'}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
/** The options of one scope, once read: the card of each subject and the Notas tab. */
function settingsOptionsV1({
  data,
  scope,
  canWrite,
  disabled,
  versionOf,
  sourceLabel,
  publication,
  onReview,
  onDirtyChange,
}: Readonly<{
  data: EffectiveSettingsV1;
  scope: PolicyScopeV1;
  canWrite: boolean;
  disabled: boolean;
  /** Counts the times a draft was let go: its editor starts again from what is saved. */
  versionOf: (draft: string) => string;
  sourceLabel: (scope: PolicyScopeV1) => string;
  publication: StudentSettingsPropsV1['publication'];
  onReview: (review: ReviewV1) => void;
  onDirtyChange: (key: string, dirty: boolean) => void;
}>) {
  const byShift = (field: SettingsFieldV1) => controlledByShiftV1(scope, data, field);
  const review = (intent: ReviewIntentV1) => onReview({ ...intent, expectedVersion: data.version });
  const option = (field: SettingsFieldV1) => ({
    settings: data,
    canWrite,
    disabled: disabled || byShift(field),
    sourceLabel: sourceLabel(data.sources[field]),
    review,
  });
  const field = (name: PolicyFieldV1, icon: LucideIcon) => {
    // The switch and its schedules are one unit, edited together.
    if (name === 'accessEnabled')
      return (
        <AccessPlanCardV1
          key={versionOf(name)}
          {...option(name)}
          disabled={disabled || byShift(name) || byShift('accessSchedule')}
          onDirtyChange={onDirtyChange}
        />
      );
    if (name === 'risk')
      return (
        <SecurityCardV1 key={versionOf(name)} {...option(name)} onDirtyChange={onDirtyChange} />
      );
    return (
      <PolicySectionV1 {...option(name)} field={name} icon={icon}>
        {name === 'showTermClosing' ? (
          <PolicyOptionV1 {...option('termClosingConclusive')} field="termClosingConclusive" />
        ) : null}
      </PolicySectionV1>
    );
  };
  const agenda = { settings: data, canWrite, disabled: disabled || byShift('calendar'), review };
  const show = (
    period: 'T1' | 'T2' | 'T3',
    place: Readonly<{ title: string } | { unpublished: boolean }>,
  ) => (
    <GradeShowV1
      key={versionOf('grades:' + period)}
      {...agenda}
      {...place}
      gradeKey={period}
      onDirtyChange={onDirtyChange}
    />
  );
  const periods = () => {
    // A shift has no publication of its own, only when each trimester is shown.
    if (scope.kind === 'shift')
      return (
        <DeskCardV1 icon={CalendarRange} title="Trimestres" note={<TrimestersHelpV1 />}>
          {(['T1', 'T2', 'T3'] as const).map((period) =>
            show(period, { title: GRADE_LABELS_V1[period] }),
          )}
        </DeskCardV1>
      );
    return publication?.({
      autoUpdate: data.value.autoUpdate,
      periodStatus: (item, now) => gradeSeenV1(data, item, now),
      periodExtra: (item) =>
        item.period === 'T1' || item.period === 'T2' || item.period === 'T3'
          ? show(item.period, { unpublished: item.publishedRevision === null })
          : null,
    });
  };
  const grades = (
    <>
      <DeskCardV1 icon={NotebookPen} title="Notas" note={<GradesHelpV1 />}>
        <GradesScopeNoteV1
          settings={data}
          sourceLabel={sourceLabel(data.sources.calendar)}
          canWrite={canWrite}
          disabled={agenda.disabled}
          onInherit={() => review({ field: 'calendar', inherit: true })}
        />
        <PolicyRowsV1>
          <PolicyOptionV1 {...option('showPartials')} field="showPartials" />
          <PolicyOptionV1 {...option('autoUpdate')} field="autoUpdate" />
        </PolicyRowsV1>
      </DeskCardV1>
      {periods()}
      <FinalResultCardV1
        key={versionOf('grades:final')}
        {...agenda}
        onDirtyChange={onDirtyChange}
      />
    </>
  );
  return { field, grades };
}

const controlledByShiftV1 = (
  scope: PolicyScopeV1,
  data: EffectiveSettingsV1,
  field: SettingsFieldV1,
) => scope.kind === 'class' && data.sources[field].kind === 'shift';

/** What a shift decides for this class now; nothing until it is read. */
function ShiftControlNoteV1({
  scope,
  data,
}: Readonly<{ scope: PolicyScopeV1; data: EffectiveSettingsV1 | null }>) {
  const fields = (Object.keys(SETTINGS_LABELS_V1) as SettingsFieldV1[]).filter(
    (field) => data && controlledByShiftV1(scope, data, field),
  );
  if (fields.length === 0) return null;
  return (
    <SettingsNoteV1>
      Controlado pelo turno: {fields.map((field) => SETTINGS_LABELS_V1[field]).join(', ')}. As
      regras da turma foram preservadas.
    </SettingsNoteV1>
  );
}

function SettingsNoteV1({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="pa-note" data-tone="warning" role="note">
      <Clock size={15} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

function MutationErrorV1({
  mutation,
  canWrite,
  retry,
  reload,
}: Readonly<{
  mutation: CommandMutationStateV1;
  canWrite: boolean;
  retry: () => void;
  reload: () => void;
}>) {
  const retryReady = useRetryReadyV1(mutation.state === 'error' ? mutation.retryAt : 0);
  if (mutation.state !== 'error') return null;
  return (
    <DockLineV1
      failed
      actions={
        <>
          {mutation.retryable && canWrite ? (
            <Button size="sm" variant="secondary" isDisabled={!retryReady} onPress={retry}>
              Tentar novamente
            </Button>
          ) : null}
          <Button size="sm" variant="ghost" onPress={reload}>
            Recarregar
          </Button>
        </>
      }
    >
      {mutationErrorLabelV1(mutation.error)}
    </DockLineV1>
  );
}

/** Calendário, which only the school has: its days and dates, and the time of each lesson. */
const schoolTabV1 = (
  { canWrite, ...editor }: { client: PortalAdminClientV1; canWrite: boolean; year: number },
  onSaved: () => void,
) => ({
  schoolCalendar: (editing: boolean) => (
    <DeskCardV1 icon={CalendarDays} title="Calendário escolar" note={editor.year}>
      <SchoolCalendarEditorV1 {...editor} canWrite={canWrite && editing} onSaved={onSaved} />
    </DeskCardV1>
  ),
  schoolBells: (editing: boolean) => (
    <DeskCardV1 icon={Clock} title="Horário de cada aula">
      <SchoolBellsEditorV1 {...editor} canWrite={canWrite && editing} />
    </DeskCardV1>
  ),
});

/** In the dock: what is on screen may be old, or a change could not even be sent. */
function DockNoticesV1({
  load,
  unchecked,
  unprepared,
  onCheck,
}: Readonly<{
  load: PortalLoadStateV1<EffectiveSettingsV1>;
  /** A change was saved and is not on screen yet. */
  unchecked: boolean;
  unprepared: boolean;
  onCheck: () => void;
}>) {
  return (
    <>
      {load.state === 'ready' && load.refreshError ? (
        <div className="pa-dock__line">
          <LiveReadNoticeV1 failed />
          {unchecked ? (
            <Button size="sm" variant="secondary" onPress={onCheck}>
              Conferir alteração salva
            </Button>
          ) : null}
        </div>
      ) : null}
      {unprepared ? (
        <DockLineV1 failed>
          Não foi possível preparar a alteração. Recarregue e revise os valores.
        </DockLineV1>
      ) : null}
    </>
  );
}

function SettingsScopeV1({
  publication,
  client,
  reader,
  scope,
  canWrite,
  scopeLabel,
  note,
  refreshKey,
  onCommitted,
  onOpenCustomization,
  removals,
  listTarget,
  category,
  onSettled,
}: Omit<StudentSettingsPropsV1, 'initialCategory'> & {
  readonly category: readonly [string, (category: string) => void];
  readonly onSettled?: () => void;
}) {
  const [fixedScope] = useState(() => ({ ...scope }));
  const [load, setLoad] = useState<PortalLoadStateV1<EffectiveSettingsV1>>({ state: 'idle' });
  // Read (or failed): a scope shown in the place of the one before can take its place.
  const settled = load.state === 'ready' || load.state === 'error';
  useEffect(() => {
    if (settled) onSettled?.();
  }, [settled, onSettled]);
  const [mutation, setMutation] = useState<CommandMutationStateV1>({ state: 'idle' });
  const [review, setReview] = useState<ReviewV1 | null>(null);
  const [saved, setSaved] = useState(false);
  const [unprepared, setUnprepared] = useState(false);
  const [discardVersion, setDiscardVersion] = useState(0);
  const [fieldVersions, setFieldVersions] = useState<Partial<Record<string, number>>>({});
  const submittedField = useRef<string | null>(null);
  /** The version a change was sent against, until it is known to be saved or not. */
  const submittedVersion = useRef<number | null>(null);
  const [pendingReset, setPendingReset] = useState<{
    field: string;
    version: number;
  } | null>(null);
  const [dirtyFields, setDirtyFields] = useState<Set<string>>(() => new Set());
  const [bar, setBar] = useState<HTMLElement | null>(null);
  const [drafts, setDrafts] = useState<HTMLElement | null>(null);
  const show = category[1];
  const dock = useMemo(() => ({ bar, drafts, show }), [bar, drafts, show]);
  const request = useMemo(() => createLatestPortalRequestV1<EffectiveSettingsV1>(setLoad), []);
  const writer = useMemo(() => createSettingsMutationV1(client, setMutation), [client]);
  const label = scopeLabel ?? settingsScopeLabelV1(fixedScope);
  const reload = useCallback(
    (background = false, silent = false) =>
      request.run(
        async (signal) => {
          const result = await client.query(
            {
              contractVersion: 1,
              operation: 'settings',
              scope: fixedScope,
              // For the school, the very request of the calendar's editor: after it saves, both read
              // at once and share one answer.
              page: { limit: 1 },
              includeSchoolAccess: fixedScope.kind === 'school' ? undefined : true,
            },
            signal,
          );
          if (
            result.state !== 'settings' ||
            settingsScopeKeyV1(result.settings.scope) !== settingsScopeKeyV1(fixedScope)
          )
            throw new PortalClientErrorV1('invalid-response');
          return result.settings;
        },
        { background, silent },
      ),
    [client, fixedScope, request],
  );
  useEffect(() => {
    void reload(false);
    return () => request.clear();
  }, [reload, request]);
  useEffect(() => () => writer.clear(), [writer]);
  useEffect(() => {
    if (load.state !== 'ready') setReview(null);
  }, [load.state]);
  useEffect(() => {
    if (mutation.state !== 'error') return;
    setReview(null);
    if (mutation.error.state === 'unauthenticated' || mutation.error.state === 'forbidden') {
      request.clear();
      setLoad({ state: 'error', error: mutation.error });
    } else if (mutation.retryable) {
      // A save whose answer was lost may have happened: read again before locking the page.
      void reload(true, true);
    } else submittedVersion.current = null; // Refused: whatever is read next, it was not saved.
  }, [mutation, request, reload]);
  useEffect(() => {
    const sent = submittedVersion.current;
    if (
      mutation.state !== 'error' ||
      sent === null ||
      load.state !== 'ready' ||
      load.refreshing ||
      load.data.version <= sent
    )
      return;
    // shortcut: a newer version is taken as this change saved; another person saving in the
    // same seconds would also unlock it, and the page then shows what is saved anyway.
    submittedVersion.current = null;
    const field = submittedField.current;
    if (field) setPendingReset({ field, version: load.data.version });
    setSaved(true);
    writer.clear();
    onCommitted?.();
  }, [load, mutation, onCommitted, writer]);
  useEffect(() => {
    if (mutation.state !== 'committed') return;
    submittedVersion.current = null;
    const field = submittedField.current;
    if (field) setPendingReset({ field, version: mutation.version });
    setReview(null);
    setSaved(true);
    writer.clear();
    void reload(true);
    onCommitted?.();
  }, [mutation, onCommitted, reload, writer]);
  useEffect(() => {
    if (
      !pendingReset ||
      load.state !== 'ready' ||
      load.refreshing ||
      load.refreshError ||
      load.data.version < pendingReset.version
    )
      return;
    const { field } = pendingReset;
    setFieldVersions((previous) => ({ ...previous, [field]: (previous[field] ?? 0) + 1 }));
    setPendingReset(null);
    submittedField.current = null;
  }, [load, pendingReset]);
  useDraftNavigationGuardV1(dirtyFields.size > 0 || mutation.state === 'pending');
  const saving = mutation.state === 'pending';
  const onDirtyChange = useCallback((field: string, dirty: boolean) => {
    setDirtyFields((previous) => {
      if (previous.has(field) === dirty) return previous;
      const next = new Set(previous);
      if (dirty) next.add(field);
      else next.delete(field);
      return next;
    });
  }, []);
  // The editors start again from what is on screen and are locked until the read just asked for;
  // nothing leaves the page meanwhile.
  const discardAndReload = useCallback(() => {
    writer.clear();
    setReview(null);
    setSaved(false);
    setUnprepared(false);
    setDiscardVersion((value) => value + 1);
    setPendingReset(null);
    submittedField.current = null;
    setDirtyFields(new Set());
    void reload(true);
  }, [reload, writer]);
  /** The version to save over moved elsewhere. A change whose answer was lost stays unknown: a
   * newer version read now would call it saved. */
  const readAgain = () => {
    if (mutation.state === 'idle') void reload(true, true);
  };
  useReadAgainV1(refreshKey, readAgain);
  // An automatic read leaves the editors enabled and redraws them only for changed settings.
  useLiveRefreshV1(() => reload(true, true), {
    canRefresh: () =>
      load.state === 'ready' &&
      !load.refreshing &&
      (dirtyFields.size === 0 || pendingReset !== null) &&
      review === null &&
      mutation.state === 'idle',
  });
  async function confirm() {
    if (!canWrite || saving || !review || load.state !== 'ready') return;
    // A new change: the "Salvo." of the previous one no longer applies.
    setSaved(false);
    setUnprepared(false);
    const common = {
      contractVersion: 1 as const,
      scope: fixedScope,
      expectedVersion: review.expectedVersion,
      idempotencyKey: crypto.randomUUID(),
    };
    try {
      submittedField.current = (review.inherit ? null : review.draftKey) ?? review.field;
      submittedVersion.current = review.expectedVersion;
      await writer.submit(
        review.inherit
          ? {
              ...common,
              operation: 'settings-inherit',
              // The switch and its schedules return to the default together.
              keys:
                review.field === 'accessEnabled'
                  ? ['accessEnabled', 'accessSchedule']
                  : [review.field],
            }
          : {
              ...common,
              operation: 'settings-set',
              value: review.value,
              acknowledgeImmediateEffect: true,
            },
      );
    } catch {
      setUnprepared(true);
    }
  }
  const data = load.state === 'ready' ? load.data : null;
  const failed = load.state === 'error' ? load.error : null;
  // Without a session or the permission, nothing read before stays either.
  const refused = failed?.state === 'unauthenticated' || failed?.state === 'forbidden';
  const busy =
    saving || pendingReset !== null || (load.state === 'ready' && Boolean(load.refreshing));
  const options = data
    ? settingsOptionsV1({
        data,
        scope: fixedScope,
        canWrite,
        disabled: busy || mutation.state === 'error' || review !== null,
        versionOf: (draft) => `${discardVersion}:${draft}:${fieldVersions[draft] ?? 0}`,
        sourceLabel: (source) => sourceLabelV1(source, fixedScope, label),
        publication,
        onReview: setReview,
        onDirtyChange,
      })
    : null;
  const school = fixedScope.kind === 'school' && !refused;
  return (
    <section className="pa-settings" aria-label="Configurações do Aluno">
      {note ? <SettingsNoteV1>{note}</SettingsNoteV1> : null}
      <ShiftControlNoteV1 scope={fixedScope} data={data} />
      <SettingsDockV1.Provider value={dock}>
        <PolicyLayoutV1
          category={category}
          listTarget={listTarget}
          field={options?.field ?? null}
          grades={options?.grades}
          failure={
            failed ? (
              <PolicyFailureV1 onRetry={() => void reload(false)}>
                {loadErrorLabelV1(failed)}
              </PolicyFailureV1>
            ) : null
          }
          disabled={busy || review !== null}
          customizations={
            reader &&
            onOpenCustomization &&
            !refused &&
            (fixedScope.kind === 'school' || fixedScope.kind === 'class') ? (
              <CustomizedSettingsV1
                reader={reader}
                client={client}
                scope={fixedScope}
                canWrite={canWrite}
                onOpen={onOpenCustomization}
                onCommitted={() => {
                  readAgain();
                  onCommitted?.();
                }}
              />
            ) : null
          }
          removals={refused ? null : removals}
          calendarEditable={canWrite && school}
          {...(school
            ? // It saved its dates: read again, keeping what is being edited.
              schoolTabV1({ client, canWrite, year: fixedScope.academicYear }, () => {
                void reload(true);
              })
            : null)}
        />
      </SettingsDockV1.Provider>
      <div ref={setBar} className="pa-dock">
        <DockNoticesV1
          load={load}
          unchecked={pendingReset !== null}
          unprepared={unprepared}
          onCheck={() => void reload(true)}
        />
        {data ? (
          <MutationErrorV1
            mutation={mutation}
            canWrite={canWrite}
            retry={() => void writer.retry()}
            reload={discardAndReload}
          />
        ) : null}
        <div className="pa-dock__line" hidden={dirtyFields.size === 0}>
          <strong>Não salvo</strong>
          <Button size="sm" variant="ghost" isDisabled={saving} onPress={discardAndReload}>
            Desfazer edições
          </Button>
          <span ref={setDrafts} className="pa-dock__drafts" />
        </div>
        {saved ? <output className="pa-dock__done">Salvo.</output> : null}
      </div>
      {review && data && canWrite ? (
        <ReviewDialogV1
          review={review}
          settings={data}
          scopeLabel={label}
          disabled={busy}
          close={() => setReview(null)}
          confirm={() => void confirm()}
        />
      ) : null}
    </section>
  );
}
/** Each scope has its own instance (its data, drafts and previews never pass to another). Another
 * scope chosen is read out of sight while the one before stays on screen, locked and with its data
 * as placeholders; once read, it takes its place: nothing goes away meanwhile. The subject on
 * screen passes from one to the other, and the list of subjects is the new one's from the start. */
export function StudentSettingsV1({
  initialCategory = 'access',
  ...props
}: StudentSettingsPropsV1) {
  const [category, setCategory] = useState<string>(initialCategory);
  const key = settingsScopeKeyV1(props.scope) + ':' + props.canWrite;
  const last = useRef({ key, props });
  const [kept, setKept] = useState<{ key: string; props: typeof props } | null>(null);
  // The scope drawn so far stays while the new one is read (the first one kept, when the choice
  // changes again before it is read); back to the scope kept, it is simply that one again.
  if (last.current.key !== key && kept === null) setKept(last.current);
  if (kept?.key === key) setKept(null);
  useLayoutEffect(() => {
    last.current = { key, props };
  });
  const settle = useCallback(() => setKept(null), []);
  const shown = kept && kept.key !== key ? [kept, { key, props }] : [{ key, props }];
  return (
    <>
      {shown.map((item) => {
        const before = item.key !== key;
        let place = 'pa-settings-now';
        if (before) place = 'pa-settings-before';
        else if (shown.length > 1) place = 'pa-settings-next';
        return (
          <div
            key={item.key}
            className={place}
            data-held={before || undefined}
            inert={before}
            aria-hidden={place === 'pa-settings-next' || undefined}
          >
            <SettingsScopeV1
              {...item.props}
              category={[category, setCategory]}
              listTarget={before && item.props.listTarget ? null : item.props.listTarget}
              onSettled={before ? undefined : settle}
            />
          </div>
        );
      })}
    </>
  );
}
