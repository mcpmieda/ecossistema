import { useCallback, useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { ShiftSummaryV1 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import {
  StudentSettingsV1,
  type PublicationSlotsV1,
  type StudentSettingsPropsV1,
} from './student-settings-v1';
import { PersonalizedPublicationV1 } from '../publication/personalized-publication-v1';
import type { PortalAdminReadClientV2 } from '../accounts/accounts-client-v2';
import { SHIFT_LABELS_V1, type ScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import { PolicyScopeV1 } from './policy-scope-v1';
import { PolicyScopeChoiceV1, useShiftsReadV1, type ShiftV1 } from './policy-scope-choice-v1';
import { AccountsErrorV1 } from '../accounts/accounts-presentation-v1';
import { PortalPanelV1, usePanelScopeV1 } from '../shared/panel-scope-v1';
import { DeskV1 } from '../../../shared/ui/desk-v1';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import { settingsScopeLabelV1 } from './settings-values-v1';

type ShiftNoticePropsV1 = {
  reader: PortalAdminReadClientV2;
  academicYear: number;
  shift: ShiftV1;
};
const shiftOfV1 = (items: readonly ShiftSummaryV1[] | null, shift: ShiftV1) =>
  items?.find((item) => item.shift === shift) ?? null;

function ShiftNoticeTextV1({ data }: Readonly<{ data: ShiftSummaryV1 | null }>) {
  const suspended =
    data?.classes.filter((item) => item.ownFields.some((field) => data.ownFields.includes(field)))
      .length ?? 0;
  const suspendedText =
    suspended === 1 ? 'turma tem regras suspensas' : 'turmas têm regras suspensas';
  return (
    <>
      {suspended > 0
        ? `${suspended} ${suspendedText} pelo turno. `
        : 'As regras do turno prevalecem sobre as turmas. '}
      Personalizações de alunos continuam valendo.
    </>
  );
}
/** In the customization drawer: the shift read here. */
function ShiftNoticeReadV1({ reader, academicYear, shift }: Readonly<ShiftNoticePropsV1>) {
  const read = useShiftsReadV1(reader, academicYear);
  if (read.state.state === 'error')
    return (
      <AccountsErrorV1 error={read.state.error} canReload={read.canReload} onReload={read.reload} />
    );
  return (
    <>
      <LiveReadNoticeV1 failed={Boolean(read.refreshError)} />
      <ShiftNoticeTextV1
        data={shiftOfV1(read.state.state === 'ready' ? read.state.data : null, shift)}
      />
    </>
  );
}
/** The publication list of a class or the school, with the Notas tab's slots placed in it. */
function personalizedPublicationV1(
  props: StudentSettingsPropsV1 & { reader: PortalAdminReadClientV2 },
  scope: ScopeV1,
) {
  return (slots: PublicationSlotsV1) => (
    <PersonalizedPublicationV1
      client={props.client}
      reader={props.reader}
      scope={scope}
      scopeLabel={props.scopeLabel}
      canWrite={props.canWrite}
      embedded
      {...slots}
    />
  );
}

type PoliciesPropsV1 = StudentSettingsPropsV1 & { reader: PortalAdminReadClientV2 };

/** The policies of one scope: in a student's record, in the drawer of a customization and in the
 * Políticas area. */
export function StudentPoliciesV1({
  shifts,
  ...props
}: PoliciesPropsV1 & {
  /** The shifts the area already read, for the notice of the shift; null while reading. */
  shifts?: { readonly items: readonly ShiftSummaryV1[] | null; readonly reloadNow: () => void };
}) {
  const [revision, setRevision] = useState(0);
  const { onCommitted } = props;
  // The ADM has no automatic reads: a saved rule can suspend or free class rules, so the shifts
  // are read again now (the area's read, or the drawer's notice remounted).
  const committed = useCallback(() => {
    if (shifts) shifts.reloadNow();
    else setRevision((value) => value + 1);
    onCommitted?.();
  }, [shifts, onCommitted]);
  const scope = props.scope;
  let note;
  if (scope.kind === 'shift')
    note = shifts ? (
      <ShiftNoticeTextV1 data={shiftOfV1(shifts.items, scope.shift)} />
    ) : (
      <ShiftNoticeReadV1
        key={revision}
        reader={props.reader}
        academicYear={scope.academicYear}
        shift={scope.shift}
      />
    );
  return (
    <section className="pa-policies" aria-label="Políticas do Portal">
      <PolicyScopeV1
        scope={scope}
        label={props.scopeLabel ?? settingsScopeLabelV1(scope)}
        note={note}
      />
      <StudentSettingsV1
        {...props}
        onCommitted={committed}
        publication={scope.kind === 'shift' ? undefined : personalizedPublicationV1(props, scope)}
      />
    </section>
  );
}

/** The Políticas area: who they are for is chosen in the panel; shifts exist only here. */
export function PoliciesAreaV1({
  selectedShift,
  onShiftChange,
  ...props
}: Omit<PoliciesPropsV1, 'scope' | 'scopeLabel'> & {
  selectedShift: ShiftV1 | null;
  onShiftChange: (shift: ShiftV1 | null) => void;
}) {
  const panel = usePanelScopeV1()!;
  const { academicYear } = panel.scope;
  const read = useShiftsReadV1(props.reader, academicYear);
  const items = read.state.state === 'ready' ? read.state.data : null;
  const unavailableSelection = useRef<ShiftV1 | null>(null);
  useEffect(() => {
    if (read.state.state !== 'ready' || read.state.refreshError) return;
    if (!selectedShift || read.state.data.some((item) => item.shift === selectedShift)) {
      unavailableSelection.current = null;
      return;
    }
    if (unavailableSelection.current === selectedShift) return;
    unavailableSelection.current = selectedShift;
    // The page applies the unsaved-draft guard before changing scope.
    onShiftChange(null);
  }, [read.state, selectedShift, onShiftChange]);
  return (
    <DeskV1
      panel={
        <PortalPanelV1
          icon={ShieldCheck}
          title="Políticas"
          academicYear={academicYear}
          about={selectedShift ? `Turno ${SHIFT_LABELS_V1[selectedShift]}` : panel.label}
        >
          <PolicyScopeChoiceV1
            shifts={items ?? []}
            selectedShift={selectedShift}
            onShiftChange={(shift) => {
              // Its notice counts the classes as they are now (a drawer may have changed them).
              read.reload();
              onShiftChange(shift);
            }}
          />
        </PortalPanelV1>
      }
    >
      {read.state.state === 'error' ? (
        <AccountsErrorV1
          error={read.state.error}
          canReload={read.canReload}
          onReload={read.reload}
        />
      ) : null}
      <LiveReadNoticeV1 failed={Boolean(read.refreshError)} />
      <StudentPoliciesV1
        {...props}
        scope={selectedShift ? { kind: 'shift', academicYear, shift: selectedShift } : panel.scope}
        scopeLabel={selectedShift ? undefined : panel.label}
        shifts={{ items, reloadNow: read.reloadNow }}
      />
    </DeskV1>
  );
}
