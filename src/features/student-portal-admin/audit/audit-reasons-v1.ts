import type { AuditDetailV1 } from '../../../../shared/student-portal-contracts/admin-v1';

import {
  booleanLabelsV1,
  periodLabelV1,
  SETTINGS_LABELS_V1,
  type SettingsFieldV1,
} from '../settings/settings-values-v1';

type ReasonV1 = NonNullable<AuditDetailV1['reason']>;

/**
 * Motivos de recusa e como orientar a família. The guidance is shown only in the event detail,
 * where support needs it.
 */
export const AUDIT_REASON_LABELS_V1: Record<ReasonV1, { label: string; help: string }> = {
  'wrong-pin': {
    label: 'Ano de nascimento incorreto',
    help: 'Conferir o ano de nascimento na ficha do aluno.',
  },
  'wrong-password': {
    label: 'Senha incorreta',
    help: 'Conferir a senha de 6 números criada no primeiro acesso. Se o aluno não lembrar, redefinir a senha.',
  },
  'temporarily-blocked': {
    label: 'Bloqueio temporário por tentativas',
    help: 'Aguardar o fim do bloqueio e tentar de novo com calma.',
  },
  'verification-required': {
    label: 'Verificação de segurança pendente',
    help: 'Depois de erros seguidos, o Portal pede uma verificação rápida. Concluir a verificação e tentar de novo.',
  },
  'access-closed': {
    label: 'Portal fechado no horário',
    help: 'Tentar quando o acesso estiver aberto.',
  },
  'card-replaced': {
    label: 'Cartão antigo',
    help: 'O QR deste cartão foi substituído. Usar o cartão mais recente.',
  },
  'account-blocked': {
    label: 'Conta bloqueada',
    help: 'Desbloquear a conta, se for o caso.',
  },
  'not-enrolled': {
    label: 'Sem matrícula ativa',
    help: 'O aluno não tem turma ou saiu da escola. Conferir a matrícula.',
  },
  'calendar-pending': {
    label: 'Ano sem calendário',
    help: 'O aluno só tem matrícula num ano sem calendário. Preencher o calendário escolar.',
  },
  'first-access-pending': {
    label: 'Primeiro acesso não concluído',
    help: 'Ler o cartão e digitar o ano de nascimento para criar a senha.',
  },
  'first-access-not-ready': {
    label: 'Primeiro acesso não preparado',
    help: 'Falta o ano de nascimento. Conferir a ficha do aluno.',
  },
  'password-window-expired': {
    label: 'Prazo para criar a senha esgotado',
    help: 'Ler o cartão novamente e criar a senha dentro do prazo.',
  },
  'already-active': {
    label: 'Conta já ativada',
    help: 'O aluno já criou a senha. Entrar com a senha.',
  },
  'retry-needed': { label: 'Nova tentativa necessária', help: 'Ler o cartão novamente.' },
};

const STEP_LABELS_V1: Record<NonNullable<AuditDetailV1['step']>, string> = {
  card: 'Leitura do cartão',
  pin: 'Ano de nascimento',
  password: 'Senha',
  create: 'Criação da senha',
};
const PLATFORM_LABELS_V1: Record<NonNullable<AuditDetailV1['device']>['platform'], string> = {
  android: 'Android',
  ios: 'iPhone/iPad',
  windows: 'Windows',
  macos: 'Mac',
  linux: 'Linux',
  chromeos: 'Chromebook',
  other: 'Outro aparelho',
};
const BROWSER_LABELS_V1: Record<NonNullable<AuditDetailV1['device']>['browser'], string> = {
  chrome: 'Chrome',
  safari: 'Safari',
  firefox: 'Firefox',
  edge: 'Edge',
  samsung: 'Samsung Internet',
  other: 'outro navegador',
};

/** One short line for the list of events: the reason and, when counted, the attempt. */
export function auditReasonLineV1(detail: AuditDetailV1 | undefined): string | null {
  if (!detail?.reason) return null;
  const { label } = AUDIT_REASON_LABELS_V1[detail.reason];
  const counted =
    (detail.reason === 'wrong-pin' || detail.reason === 'wrong-password') &&
    detail.failures !== undefined &&
    detail.blockAfter !== undefined
      ? ` (${Math.min(detail.failures, detail.blockAfter)} de ${detail.blockAfter})`
      : '';
  return label + counted;
}

const DOCUMENT_LABELS_V1 = {
  'school-calendar': 'Calendário escolar',
  'school-bells': 'Horário das aulas',
};
type ChangedV1 = NonNullable<AuditDetailV1['changed']>[number];
const changedTextV1 = ({ field, on }: ChangedV1) => {
  if (field in DOCUMENT_LABELS_V1)
    return DOCUMENT_LABELS_V1[field as keyof typeof DOCUMENT_LABELS_V1];
  const option = field as SettingsFieldV1;
  const label = SETTINGS_LABELS_V1[option];
  if (on === undefined) return label;
  return `${label}: ${booleanLabelsV1(option)[on ? 0 : 1]}`;
};

/** What a decision was about: "1º trimestre", "Frequência no Portal: Ativado". Older events do
 * not say. */
export function auditChangeV1(detail: AuditDetailV1 | undefined): string | null {
  const parts = [
    ...(detail?.period ? [periodLabelV1(detail.period)] : []),
    ...(detail?.changed ?? []).map((item) => changedTextV1(item)),
  ];
  if (!detail || !parts.length) return null;
  return (detail.inherited ? 'Voltou ao padrão: ' : '') + parts.join(', ');
}

/** The device it came from: "Android · Chrome". */
export const auditDeviceV1 = (device: AuditDetailV1['device']) =>
  device && `${PLATFORM_LABELS_V1[device.platform]} · ${BROWSER_LABELS_V1[device.browser]}`;

/** Label/value pairs for the event detail, only for what the event recorded. */
export function auditDetailRowsV1(
  detail: AuditDetailV1 | undefined,
  formatDate: (value: string) => string,
): { label: string; value: string }[] {
  if (!detail) return [];
  const rows: { label: string; value: string }[] = [];
  const change = auditChangeV1(detail);
  if (change) rows.push({ label: 'O que mudou', value: change });
  if (detail.reason) {
    rows.push(
      { label: 'Motivo', value: AUDIT_REASON_LABELS_V1[detail.reason].label },
      { label: 'Como orientar', value: AUDIT_REASON_LABELS_V1[detail.reason].help },
    );
  }
  if (detail.step) rows.push({ label: 'Etapa', value: STEP_LABELS_V1[detail.step] });
  if (detail.failures !== undefined && detail.blockAfter !== undefined)
    rows.push({
      label: 'Tentativas erradas',
      value: `${detail.failures} de ${detail.blockAfter} antes do bloqueio`,
    });
  if (detail.blockedUntil)
    rows.push({ label: 'Bloqueado até', value: formatDate(detail.blockedUntil) });
  if (detail.keepConnected !== undefined)
    rows.push({ label: 'Manter conectado', value: detail.keepConnected ? 'Sim' : 'Não' });
  const device = auditDeviceV1(detail.device);
  if (device) rows.push({ label: 'Aparelho', value: device });
  return rows;
}
