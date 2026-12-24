import {
  Ban,
  Cake,
  CircleCheck,
  CircleX,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  LockKeyholeOpen,
  LogIn,
  LogOut,
  NotebookPen,
  Printer,
  QrCode,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Unlink,
  UserCheck,
  UserX,
  type LucideIcon,
} from 'lucide-react';
import type { AdminResponseV1 } from '../../../../shared/student-portal-contracts/admin-v1';
import { SHIFT_LABELS_V1 } from '../../../../shared/student-portal-contracts/core-v1';
import type { DeskToneV1 } from '../../../shared/ui/desk-v1';

export type AuditEventV1 = Extract<AdminResponseV1, { state: 'audit' }>['items'][number];
interface LookV1 {
  label: string;
  icon: LucideIcon;
  tone: DeskToneV1;
}

export const AUDIT_EVENTS_V1: Record<AuditEventV1['kind'], LookV1> = {
  login: { label: 'Entrada', icon: LogIn, tone: 'success' },
  'login-failed': { label: 'Tentativa de entrada', icon: ShieldAlert, tone: 'warning' },
  activated: { label: 'Ativação', icon: UserCheck, tone: 'success' },
  'password-reset': { label: 'Senha redefinida', icon: KeyRound, tone: 'accent' },
  'account-reset': { label: 'Conta redefinida', icon: RotateCcw, tone: 'warning' },
  'qr-issued': { label: 'QR emitido', icon: QrCode, tone: 'accent' },
  'qr-reprinted': { label: 'QR reimpresso', icon: Printer, tone: 'accent' },
  'qr-regenerated': { label: 'QR regenerado', icon: QrCode, tone: 'warning' },
  blocked: { label: 'Bloqueio', icon: LockKeyhole, tone: 'danger' },
  unblocked: { label: 'Desbloqueio', icon: LockKeyholeOpen, tone: 'success' },
  'session-revoked': { label: 'Sessão encerrada', icon: LogOut, tone: 'neutral' },
  'birth-changed': { label: 'Ano de nascimento alterado', icon: Cake, tone: 'accent' },
  'settings-changed': { label: 'Configuração alterada', icon: SlidersHorizontal, tone: 'accent' },
  published: { label: 'Publicação', icon: Eye, tone: 'success' },
  unpublished: { label: 'Publicação retirada', icon: EyeOff, tone: 'warning' },
  'projection-updated': {
    label: 'Notas publicadas atualizadas',
    icon: NotebookPen,
    tone: 'accent',
  },
  'links-closed': { label: 'Vínculos encerrados', icon: Unlink, tone: 'neutral' },
  'account-removed': { label: 'Conta excluída', icon: UserX, tone: 'danger' },
};
export const AUDIT_RESULTS_V1: Record<AuditEventV1['result'], LookV1> = {
  success: { label: 'Concluído', icon: CircleCheck, tone: 'success' },
  denied: { label: 'Negado', icon: Ban, tone: 'warning' },
  failed: { label: 'Falhou', icon: CircleX, tone: 'danger' },
};

/** The student's own sign-ins and logouts have no ADM operator. */
export function auditActorV1({ actorId, accountId, scope, entities }: AuditEventV1) {
  // A removed account leaves its events with no link; their scope still says whose they are.
  const student = scope.kind === 'account' ? scope.accountId : accountId;
  const own = actorId.toLowerCase() === student?.toLowerCase();
  return { own, name: own ? 'Próprio aluno' : (entities?.actorName ?? 'Não registrado') };
}

/** What the school decides for everybody of a scope. Any other event is about one student, even
 * one recorded with none: a block that failed because the account was gone. */
const DECISIONS_V1: ReadonlySet<AuditEventV1['kind']> = new Set([
  'settings-changed',
  'published',
  'unpublished',
  'links-closed',
]);

/** Whom it is about: one student or everybody of the school, of a shift or of a class. */
export function auditSubjectV1({ kind, scope, entities }: AuditEventV1) {
  if (DECISIONS_V1.has(kind)) {
    if (scope.kind === 'school') return { everybody: true, name: 'Toda a escola' };
    if (scope.kind === 'class') return { everybody: true, name: 'Toda a turma' };
    if (scope.kind === 'shift')
      return { everybody: true, name: `Turno ${SHIFT_LABELS_V1[scope.shift]}` };
  }
  return { everybody: false, name: entities?.subjectName ?? 'Não registrado' };
}
