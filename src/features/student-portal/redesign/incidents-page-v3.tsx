import { SCHOOL_TIME_ZONE_V1 } from '../../../../shared/school-time-zone-v1';
import { useCallback, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  CircleCheck,
  FileText,
  ShieldAlert,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react';
import { Alert } from '@heroui/react/alert';
import { Button } from '@heroui/react/button';
import { Card } from '@heroui/react/card';
import { Chip } from '@heroui/react/chip';
import { Spinner } from '@heroui/react/spinner';
import type { StudentIncidentV1, StudentIncidentsClientV1 } from '../incidents/client-v1';
import { FrequencyClientErrorV2 } from '../frequency/client-v2';
import {
  usePortalPageActiveV3,
  useReportIncidentsTurnedOffV3,
  useReportOpenIncidentsV3,
} from './portal-pages-v3';
import { useCachedReadV3 } from './use-cached-read-v3';
import { PAGE_LOADING_V3 } from './page-loading-v3';
import './incidents-page-v3.css';

/*
 * Ocorrências in a page of its own: the student's records of the year as the Smecel has them
 * (advertência, suspensão, outras), read by the collector, newest first, each with its whole
 * description: the family needs to know. Under each one, "Toque aqui para confirmar que leu" (plain
 * words for every family; on the right, where a thumb reaches on a large phone): after a
 * confirmation it becomes a check with the day and time, kept for good (no undo), and the open
 * count on the menu goes down. An incident the school edits in the Smecel is open again.
 *
 * Data: GET /api/student/incidents and POST /api/student/incidents/acknowledge
 * (createStudentIncidentsClientV1), read with the sign-in and kept (useCachedReadV3); shown only when
 * the self response says `showIncidents === true`.
 */
const DATE = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'UTC',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});
const READ_DATE = new Intl.DateTimeFormat('pt-BR', {
  timeZone: SCHOOL_TIME_ZONE_V1,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});
const READ_TIME = new Intl.DateTimeFormat('pt-BR', {
  timeZone: SCHOOL_TIME_ZONE_V1,
  hour: '2-digit',
  minute: '2-digit',
});
/** "30/10/2026, às 10:03", in the school's time. */
const readMomentV3 = (value: string) =>
  `${READ_DATE.format(new Date(value))}, às ${READ_TIME.format(new Date(value))}`;
const civil = (value: string) => DATE.format(new Date(`${value}T00:00:00Z`));

/**
 * The Smecel's kind in capitals and its colour: a suspension red, a warning amber. A suspension
 * always reads "SUSPENSÃO SEM PREJUÍZO" on the Portal.
 */
function kindOfV3(kind: string): {
  label: string;
  color: 'danger' | 'warning' | 'default';
  Icon: LucideIcon;
} {
  const key = kind
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toUpperCase();
  if (key === 'SUSPENSAO')
    return { label: 'SUSPENSÃO SEM PREJUÍZO', color: 'danger', Icon: ShieldAlert };
  if (key === 'ADVERTENCIA') return { label: 'ADVERTÊNCIA', color: 'warning', Icon: TriangleAlert };
  return { label: kind.toUpperCase(), color: 'default', Icon: FileText };
}

/** The leave's dates, with only the parts the Smecel shows. */
function leavePeriodV3({ from, to }: NonNullable<StudentIncidentV1['leave']>): string {
  if (from && to) return `De ${civil(from)} a ${civil(to)}`;
  if (from) return `A partir de ${civil(from)}`;
  if (to) return `Até ${civil(to)}`;
  return '';
}
/** "De 22/10/2026 a 28/10/2026" and "3 dias", with only the parts the Smecel shows; the days apart, for the styles. */
function LeaveTextV3({ leave }: Readonly<{ leave: NonNullable<StudentIncidentV1['leave']> }>) {
  const period = leavePeriodV3(leave);
  const unit = leave.days === 1 ? 'dia' : 'dias';
  const days = leave.days === null ? null : `${leave.days} ${unit}`;
  return (
    <>
      {period}
      {period && days ? ' ' : null}
      {days ? <span className="pa3-incident-leave-days">{days}</span> : null}
    </>
  );
}

/** Under a record: the check once confirmed, the confirmation asked, or the button. */
function AcknowledgementV3({
  acknowledgedAt,
  confirming,
  saving,
  onAsk,
  onConfirm,
  onCancel,
}: Readonly<{
  acknowledgedAt: string | null;
  confirming: boolean;
  saving: boolean;
  onAsk: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}>) {
  if (acknowledgedAt)
    return (
      <p className="pa3-incident-seen">
        <CheckCircle2 size={18} aria-hidden="true" /> Você confirmou a leitura em{' '}
        {readMomentV3(acknowledgedAt)}
      </p>
    );
  if (confirming)
    return (
      <fieldset className="pa3-incident-confirm">
        <legend>
          Você leu e entendeu esta ocorrência? Depois de confirmar, não dá para desfazer.
        </legend>
        {/* The answer last, at the right edge, under the thumb. */}
        <div className="pa3-incident-actions">
          <Button size="sm" variant="tertiary" isDisabled={saving} onPress={onCancel}>
            Voltar
          </Button>
          <Button size="sm" variant="primary" isPending={saving} onPress={onConfirm}>
            Sim, li
          </Button>
        </div>
      </fieldset>
    );
  return (
    <Button size="sm" variant="secondary" className="pa3-incident-ack" onPress={onAsk}>
      <CircleCheck size={16} aria-hidden="true" />
      Toque aqui para confirmar que leu
    </Button>
  );
}

function IncidentCardV3({
  incident,
  onAcknowledge,
}: Readonly<{ incident: StudentIncidentV1; onAcknowledge: (id: string) => Promise<void> }>) {
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const kind = kindOfV3(incident.kind);
  const confirm = async () => {
    setSaving(true);
    setFailed(false);
    try {
      await onAcknowledge(incident.id);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
      setConfirming(false);
    }
  };
  return (
    <Card
      className={'pa3-card pa3-incident' + (incident.acknowledgedAt ? ' pa3-incident--seen' : '')}
    >
      {/* The kind's icon in a round badge, the kind and, under it, the day. */}
      <div className="pa3-card-head pa3-incident-head">
        <span className="pa3-incident-icon" aria-hidden="true">
          <kind.Icon size={20} strokeWidth={2.2} />
        </span>
        <div className="pa3-incident-title">
          <Chip size="sm" variant="soft" color={kind.color}>
            {kind.label}
          </Chip>
          <span className="pa3-incident-when">
            <CalendarDays size={13} aria-hidden="true" />
            <span className="pa3-incident-date">{civil(incident.date)}</span>
          </span>
        </div>
      </div>
      {incident.leave ? (
        <p className="pa3-incident-leave">
          <strong>Afastamento:</strong> <LeaveTextV3 leave={incident.leave} />
        </p>
      ) : null}
      <p className="pa3-incident-text">{incident.description}</p>
      <AcknowledgementV3
        acknowledgedAt={incident.acknowledgedAt}
        confirming={confirming}
        saving={saving}
        onAsk={() => setConfirming(true)}
        onConfirm={() => void confirm()}
        onCancel={() => setConfirming(false)}
      />
      {failed ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Description>
              Não foi possível registrar agora. Tente de novo em instantes.
            </Alert.Description>
          </Alert.Content>
        </Alert>
      ) : null}
    </Card>
  );
}

/** The failed read in words, as on Frequência and Horário. */
function incidentsErrorV3(error: string) {
  if (error === 'unauthenticated')
    return 'Sua sessão expirou. Entre novamente para ver as ocorrências.';
  if (error === 'forbidden') return 'As ocorrências não estão disponíveis no momento.';
  return 'Não foi possível carregar as ocorrências agora.';
}

/** The school edited or removed a record while it was on screen. */
function IncidentChangedAlertV3() {
  return (
    <Alert status="warning">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Description>
          A escola alterou uma ocorrência. Confira o texto atualizado antes de confirmar.
        </Alert.Description>
      </Alert.Content>
    </Alert>
  );
}

/** Before the first read arrives: loading, or why it failed (and a retry when one can help). */
function IncidentsLoadStatusV3({
  error,
  retry,
}: Readonly<{ error: string | null | undefined; retry: () => void }>) {
  // Asking again cannot help an expired session or a page the school turned off.
  const canRetry = !!error && error !== 'unauthenticated' && error !== 'forbidden';
  return (
    <Card className="pa3-card pa3-status" role={error ? 'alert' : undefined}>
      {error ? (
        <Alert status={error === 'unauthenticated' ? 'warning' : 'danger'}>
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Description>{incidentsErrorV3(error)}</Alert.Description>
          </Alert.Content>
        </Alert>
      ) : (
        <output className="pa3-status-loading">
          <Spinner size="sm" /> {PAGE_LOADING_V3.incidents.message}
        </output>
      )}
      {canRetry ? (
        <Button size="sm" variant="secondary" className="pa3-status-action" onPress={retry}>
          Tentar de novo
        </Button>
      ) : null}
    </Card>
  );
}

export function IncidentsPageV3({
  client,
  askedYear,
  onAuthenticationLost,
}: Readonly<{
  client: StudentIncidentsClientV1;
  /** The school year on the page, when the server must be asked for it by name (askedYearV1). */
  askedYear?: number;
  onAuthenticationLost?: () => void;
}>) {
  const read = useCallback(
    (signal: AbortSignal) => client.read(signal, askedYear),
    [client, askedYear],
  );
  const load = useCachedReadV3(read, usePortalPageActiveV3(), onAuthenticationLost);
  // Confirmed here since the last read: shown at once, without reading everything again.
  const [seen, setSeen] = useState<Record<string, string>>({});
  // The school edited or removed a record while it was on screen: read again and say so.
  const [changed, setChanged] = useState(false);
  const incidents = (load.data?.incidents ?? [])
    .map((item) => ({ ...item, acknowledgedAt: item.acknowledgedAt ?? seen[item.id] ?? null }))
    .sort((a, b) => b.date.localeCompare(a.date));
  useReportOpenIncidentsV3(
    load.data ? incidents.filter((item) => !item.acknowledgedAt).length : null,
  );
  useReportIncidentsTurnedOffV3(load.error === 'forbidden');
  // Read again and nothing is left to confirm (the record was removed): the warning goes too.
  if (changed && load.data && !incidents.some((item) => !item.acknowledgedAt)) setChanged(false);
  const acknowledge = async (id: string) => {
    try {
      const { acknowledgedAt } = await client.acknowledge(id, askedYear);
      setSeen((current) => ({ ...current, [id]: acknowledgedAt }));
      setChanged(false);
    } catch (reason) {
      const state = reason instanceof FrequencyClientErrorV2 ? reason.state : null;
      if (state === 'unauthenticated') onAuthenticationLost?.();
      else if (state === 'changed') {
        setChanged(true);
        load.retry();
      } else throw reason;
    }
  };
  return (
    <div className="pa3-incidents">
      <h2 className="pa3-page-title">{PAGE_LOADING_V3.incidents.title}</h2>
      {changed ? <IncidentChangedAlertV3 /> : null}
      {load.data && incidents.length
        ? incidents.map((item) => (
            <IncidentCardV3 key={item.id} incident={item} onAcknowledge={acknowledge} />
          ))
        : null}
      {load.data && !incidents.length ? (
        <Card className="pa3-card pa3-status">
          <p className="pa3-incidents-empty">Nenhuma ocorrência registrada neste ano.</p>
        </Card>
      ) : null}
      {load.data ? null : <IncidentsLoadStatusV3 error={load.error} retry={load.retry} />}
    </div>
  );
}
