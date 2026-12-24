import { useCallback, useState } from 'react';
import { Button } from '@heroui/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  SHIFT_LABELS_V1,
  type PolicyScopeV1,
} from '../../../../shared/student-portal-contracts/core-v1';
import type { ShiftSummaryV1 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import type { PortalAdminReadClientV2 } from '../accounts/accounts-client-v2';
import { useAccountsReadV1 } from '../accounts/accounts-read-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { DeskChoiceV1, DeskGroupV1, type DeskChoiceItemV1 } from '../../../shared/ui/desk-v1';
import { usePanelScopeV1 } from '../shared/panel-scope-v1';

export type ShiftV1 = Extract<PolicyScopeV1, { kind: 'shift' }>['shift'];

/** The school's shifts and their classes. */
export function useShiftsReadV1(reader: PortalAdminReadClientV2, academicYear: number) {
  const load = useCallback(
    async (signal: AbortSignal) => {
      const result = await reader.query(
        {
          contractVersion: 2,
          operation: 'shifts-read',
          scope: { kind: 'school', academicYear },
          page: { limit: 100 },
        },
        signal,
      );
      if (result.state !== 'shifts-read') throw new PortalClientErrorV1('invalid-response');
      return result.items;
    },
    [reader, academicYear],
  );
  return useAccountsReadV1(load);
}

/** Who the policies on screen are for: the school, a shift or a class. */
export function PolicyScopeChoiceV1({
  shifts,
  selectedShift,
  onShiftChange,
}: Readonly<{
  shifts: readonly ShiftSummaryV1[];
  selectedShift: ShiftV1 | null;
  onShiftChange: (shift: ShiftV1 | null) => void;
}>) {
  const panel = usePanelScopeV1();
  // A rule for the whole school must not be set on one class by accident: classes and shifts
  // stay out of the way until asked for, and a narrower scope in use always shows.
  const [asked, setAsked] = useState(false);
  if (!panel) return null;
  const { scope, classes, waiting, chooseClass } = panel;
  const selected = selectedShift ?? (scope.kind === 'class' ? String(scope.classId) : 'all');
  const narrowed = selected !== 'all';
  const items: DeskChoiceItemV1<string>[] = [{ id: 'all', label: 'Toda a escola', wide: 'line' }];
  if (asked || narrowed)
    items.push(
      ...shifts.map((item) => ({
        id: item.shift,
        label: SHIFT_LABELS_V1[item.shift],
        count: item.classes.length,
        wide: 'two' as const,
      })),
      ...classes.map((item) => ({ id: String(item.id), label: item.label })),
    );
  return (
    <DeskGroupV1 columns={4} look="pills" waiting={waiting && (asked || narrowed)}>
      {narrowed ? null : (
        <Button
          fullWidth
          size="sm"
          variant="tertiary"
          aria-expanded={asked}
          onPress={() => setAsked(!asked)}
        >
          {asked ? <ChevronUp size={15} aria-hidden /> : <ChevronDown size={15} aria-hidden />}
          {asked ? 'Ocultar turmas e turnos' : 'Configurar turma ou turno'}
        </Button>
      )}
      <DeskChoiceV1
        label="Alcance das políticas"
        items={items}
        value={selected}
        onChange={(id) => {
          const shift = shifts.find((item) => item.shift === id);
          if (shift) onShiftChange(shift.shift);
          else chooseClass(id === 'all' ? null : Number(id));
        }}
      />
    </DeskGroupV1>
  );
}
