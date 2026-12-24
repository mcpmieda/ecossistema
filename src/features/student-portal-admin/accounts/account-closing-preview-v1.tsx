import './account-detail-v1.css';
import { useEffect, useState } from 'react';
import { Button, Skeleton } from '@heroui/react';
import {
  CalendarClock,
  CircleAlert,
  CircleCheck,
  CircleDot,
  Compass,
  Eye,
  EyeOff,
  Flag,
  GraduationCap,
  ScrollText,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import type { AdminReadResponseV2 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import type { ScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import {
  renderTermClosingMessageV1,
  termClosingLabelV1,
  type TermClosingMessageV1,
  type TermClosingPeriodV1,
  type TermClosingV1,
} from '../../../../shared/student-portal-contracts/term-closing-v1';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskLinesSkeletonV1,
  DeskPersonV1,
  type DeskToneV1,
} from '../../../shared/ui/desk-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { periodLabelV1 } from '../settings/settings-values-v1';
import type { PortalAdminReadClientV2 } from './accounts-client-v2';

type PreviewV1 = Extract<AdminReadResponseV2, { state: 'closing-preview' }>;
type StateV1 =
  | { state: 'loading' }
  | { state: 'ready'; value: PreviewV1 }
  | { state: 'error'; message: string; retry: boolean };

const LEVELS_V1: Record<
  TermClosingV1['level'],
  { label: string; tone: DeskToneV1; icon: LucideIcon }
> = {
  attention: { label: 'Pede atenção', tone: 'danger', icon: CircleAlert },
  point: { label: 'Foi bem, com um ponto a cuidar', tone: 'accent', icon: CircleDot },
  good: { label: 'Fechou bem', tone: 'success', icon: CircleCheck },
};

/** Exact message and variant for support: the school can say precisely what the student read. */
function MessageLineV1({
  icon: Icon,
  tone,
  message,
  period,
}: Readonly<{
  icon: LucideIcon;
  /** Its own colour, when it is not the subject's. */
  tone?: DeskToneV1;
  message?: TermClosingMessageV1;
  period: TermClosingPeriodV1;
}>) {
  if (!message) return null;
  return (
    <li data-tone={tone}>
      <Icon size={14} aria-hidden="true" />
      <span>{renderTermClosingMessageV1(message, { period })}</span>
      <code>
        {message.code} · versão {message.variant + 1}
      </code>
    </li>
  );
}

/**
 * Fechamento do trimestre preview: the same engine and phrase variants the student
 * receives, shown even while the `showTermClosing` policy is off so it can be reviewed first.
 * `refreshKey` reads it again after the record changes access or policies: the tab stays mounted.
 */
export function AccountClosingPreviewV1({
  reader,
  scope,
  refreshKey,
}: Readonly<{
  reader: PortalAdminReadClientV2;
  scope: Extract<ScopeV1, { kind: 'account' }>;
  refreshKey?: number;
}>) {
  const [state, setState] = useState<StateV1>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    // What is on screen stays while it is read again.
    setState((current) => (current.state === 'ready' ? current : { state: 'loading' }));
    reader
      .query(
        { contractVersion: 2, operation: 'closing-preview', scope, page: {} },
        controller.signal,
      )
      .then((value) => {
        if (value.state !== 'closing-preview') throw new PortalClientErrorV1('invalid-response');
        setState({ state: 'ready', value });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const forbidden = error instanceof PortalClientErrorV1 && error.state === 'forbidden';
        setState({
          state: 'error',
          message: forbidden
            ? 'Sem permissão para esta consulta.'
            : 'Prévia indisponível. Tente novamente.',
          retry: !forbidden,
        });
      });
    return () => controller.abort();
  }, [reader, scope, refreshKey, attempt]);

  if (state.state === 'loading')
    return (
      <div className="pa-closing-preview">
        <output className="sr-only">Carregando prévia do fechamento…</output>
        <Skeleton className="pa-closing-preview__wait" />
        <DeskLinesSkeletonV1 lines={6} />
      </div>
    );
  if (state.state === 'error')
    return (
      <div role="alert" className="pa-account-notice">
        <p>{state.message}</p>
        {state.retry ? (
          <Button variant="secondary" onPress={() => setAttempt((value) => value + 1)}>
            Tentar novamente
          </Button>
        ) : null}
      </div>
    );
  const preview = state.value;
  if (!preview.available)
    return (
      <DeskEmptyV1 icon={EyeOff}>
        Este aluno não abre {scope.academicYear} no Portal agora.
      </DeskEmptyV1>
    );
  if (preview.closedPeriods.length === 0)
    return (
      <DeskEmptyV1 icon={CalendarClock}>
        {preview.mode === 'progress'
          ? 'Nenhum trimestre em andamento pelas datas configuradas nas políticas.'
          : 'Nenhum trimestre encerrado ainda. O fechamento aparece a partir da data de encerramento configurada nas políticas.'}{' '}
        Alunos marcados como Assistido ou Não reprova não recebem esta leitura.
      </DeskEmptyV1>
    );
  return <ClosingV1 preview={preview} />;
}

/** What the student reads: the Boletim's summary, and each subject of one trimester. */
function ClosingV1({ preview }: Readonly<{ preview: PreviewV1 }>) {
  const { closedPeriods, summary, visibleToStudent } = preview;
  const [chosen, setChosen] = useState<TermClosingPeriodV1 | null>(null);
  // Without a choice, the most recent one: the summary is of it too.
  const period = closedPeriods.find((item) => item === chosen) ?? closedPeriods.at(-1)!;
  const subjects = preview.subjects.flatMap(({ subjectId, label, closings }) =>
    closings
      .filter((closing) => closing.period === period)
      .map((closing) => ({ subjectId, label, closing })),
  );
  const names = new Map(preview.subjects.map((subject) => [subject.subjectId, subject.label]));
  const StateIcon = visibleToStudent ? Eye : EyeOff;
  return (
    <div className="pa-closing-preview">
      <p className="pa-record__note">
        <StateIcon size={14} aria-hidden="true" />
        <output>
          {visibleToStudent
            ? 'O aluno já vê este fechamento no Portal.'
            : 'Prévia: o aluno ainda não vê este fechamento (política "Fechamento do trimestre" desligada ou acesso fechado).'}
        </output>
      </p>
      {summary ? (
        <DeskCardV1
          icon={ScrollText}
          title="Resumo no Boletim"
          note={termClosingLabelV1(summary.period, summary.mode)}
        >
          <p className="pa-closing-preview__summary">
            {renderTermClosingMessageV1(summary.message, {
              period: summary.period,
              subjects: summary.attentionSubjectIds
                .map((id) => names.get(id))
                .filter((label): label is string => Boolean(label)),
            })}
          </p>
        </DeskCardV1>
      ) : null}
      <DeskCardV1
        icon={GraduationCap}
        title={termClosingLabelV1(period, preview.mode)}
        count={subjects.length || undefined}
        actions={
          closedPeriods.length > 1 ? (
            <DeskChoiceV1
              label="Trimestre"
              items={closedPeriods.map((id) => ({ id, label: periodLabelV1(id) }))}
              value={period}
              onChange={setChosen}
            />
          ) : null
        }
      >
        {subjects.length ? (
          <ul className="pa-closing-preview__subjects">
            {subjects.map(({ subjectId, label, closing }) => {
              const level = LEVELS_V1[closing.level];
              return (
                <li key={subjectId} data-tone={level.tone}>
                  <DeskPersonV1 name={label} note={level.label} />
                  <ul>
                    <MessageLineV1 icon={level.icon} message={closing.conclusion} period={period} />
                    <MessageLineV1 icon={Flag} message={closing.weight} period={period} />
                    <MessageLineV1
                      icon={Sparkles}
                      tone="success"
                      message={closing.strength}
                      period={period}
                    />
                    <MessageLineV1
                      icon={Compass}
                      tone="neutral"
                      message={closing.action}
                      period={period}
                    />
                  </ul>
                </li>
              );
            })}
          </ul>
        ) : (
          <DeskEmptyV1 icon={GraduationCap}>
            Nenhuma disciplina com leitura neste trimestre.
          </DeskEmptyV1>
        )}
      </DeskCardV1>
    </div>
  );
}
