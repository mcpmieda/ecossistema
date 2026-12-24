import { createContext, useContext, type ReactNode } from 'react';
import { Chip } from '@heroui/react';
import type { LucideIcon } from 'lucide-react';
import type { ScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import { DeskChoiceV1, DeskGroupV1, DeskPanelV1 } from '../../../shared/ui/desk-v1';

type PanelScopeV1 = {
  scope: ScopeV1;
  label: string;
  canWrite: boolean;
  classes: readonly { id: number; label: string }[];
  /** The classes are still on their way. */
  waiting: boolean;
  /** null: the whole school. */
  chooseClass: (id: number | null) => void;
};
export const PanelScopeContextV1 = createContext<PanelScopeV1 | null>(null);
export const usePanelScopeV1 = () => useContext(PanelScopeContextV1);

/** The panel of one area of the Painel do Aluno: its name, what it is about now and its choices.
 * With `classes`, the class chosen goes along to the other areas. */
export function PortalPanelV1({
  icon,
  title,
  academicYear,
  about,
  classes = false,
  lead,
  children,
}: Readonly<{
  icon: LucideIcon;
  title: string;
  academicYear: number;
  /** What it is about now; without it, the school or the class chosen. */
  about?: string;
  classes?: boolean;
  /** What comes before the classes (the search of a list). */
  lead?: ReactNode;
  children?: ReactNode;
}>) {
  const panel = usePanelScopeV1();
  return (
    <DeskPanelV1
      icon={icon}
      title={title}
      note={`${about ?? ((classes && panel?.label) || 'Escola')} · ${academicYear}`}
      action={
        panel && !panel.canWrite ? (
          <Chip size="sm" variant="soft">
            Somente leitura
          </Chip>
        ) : null
      }
    >
      {lead}
      {classes && panel ? (
        <DeskGroupV1 columns={4} look="pills" waiting={panel.waiting}>
          <DeskChoiceV1
            label="Turmas"
            items={[
              { id: 'all', label: 'Todas as turmas', wide: 'line' },
              ...panel.classes.map((item) => ({ id: String(item.id), label: item.label })),
            ]}
            value={panel.scope.kind === 'class' ? String(panel.scope.classId) : 'all'}
            onChange={(id) => panel.chooseClass(id === 'all' ? null : Number(id))}
          />
        </DeskGroupV1>
      ) : null}
      {children}
    </DeskPanelV1>
  );
}
