import type { ReactNode } from 'react';
import { Button } from '@heroui/react';
import { CircleCheck, TriangleAlert } from 'lucide-react';
import './school-save-bar-v1.css';

/** What keeps the screen behind the server until it is read again: another person saved first, or
 * what was saved could not be read back. */
export type BehindV1 = Readonly<{ tone: 'warning' | 'danger'; text: string }>;
export const UNREAD_V1: BehindV1 = {
  tone: 'warning',
  text: 'Salvo, mas não foi possível atualizar a tela. Recarregue para conferir.',
};

/** One line of the bar: what blocks the save, or what the last action answered. */
export function SchoolNoticeV1({
  tone,
  onReload,
  children,
}: Readonly<{
  tone: 'success' | 'warning' | 'danger';
  /** Only reading again lets the person go on. */
  onReload?: () => void;
  children: ReactNode;
}>) {
  const Icon = tone === 'success' ? CircleCheck : TriangleAlert;
  return (
    <p data-tone={tone}>
      <Icon aria-hidden="true" />
      {children}
      {onReload ? (
        <Button size="sm" variant="secondary" onPress={onReload}>
          Recarregar
        </Button>
      ) : null}
    </p>
  );
}

/** The foot of the school's calendar and of its bells while they are edited: the answers and the
 * buttons, in sight wherever the page is. */
export function SchoolSaveBarV1({
  label,
  canUndo,
  canSave,
  saving,
  onUndo,
  onSave,
  children,
}: Readonly<{
  label: string;
  canUndo: boolean;
  canSave: boolean;
  saving: boolean;
  onUndo: () => void;
  onSave: () => void;
  children: ReactNode;
}>) {
  return (
    <footer className="pa-school-save">
      <output>{saving ? <p>Salvando…</p> : children}</output>
      <Button size="sm" variant="secondary" isDisabled={!canUndo || saving} onPress={onUndo}>
        Desfazer alterações
      </Button>
      <Button size="sm" variant="primary" isDisabled={!canSave} isPending={saving} onPress={onSave}>
        {label}
      </Button>
    </footer>
  );
}
