import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@heroui/react';
import { ShieldCheck, Users } from 'lucide-react';
import type { ShiftSummaryV1 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import {
  StudentSettingsV1,
  type PublicationSlotsV1,
  type StudentSettingsPropsV1,
} from './student-settings-v1';
import { PersonalizedPublicationV1 } from '../publication/personalized-publication-v1';
import type { PortalAdminReadClientV2 } from '../accounts/accounts-client-v2';
import { SHIFT_LABELS_V1, type ScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import { PolicyScopeChoiceV1, useShiftsReadV1, type ShiftV1 } from './policy-scope-choice-v1';
import { AccountsErrorV1 } from '../accounts/accounts-presentation-v1';
import { PortalPanelV1, usePanelScopeV1 } from '../shared/panel-scope-v1';
import { DeskGroupV1, DeskV1 } from '../../../shared/ui/desk-v1';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';

type PoliciesPropsV1 = Omit<StudentSettingsPropsV1, 'note' | 'publication'> & {
  reader: PortalAdminReadClientV2;
};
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
function personalizedPublicationV1(props: PoliciesPropsV1, scope: ScopeV1) {
  return (slots: PublicationSlotsV1) => (
    <PersonalizedPublicationV1
      client={props.client}
      reader={props.reader}
      scope={scope}
      scopeLabel={props.scopeLabel}
      canWrite={props.canWrite}
      {...slots}
    />
  );
}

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
    <section aria-label="Políticas do Portal">
      <StudentSettingsV1
        {...props}
        note={note}
        onCommitted={committed}
        publication={scope.kind === 'shift' ? undefined : personalizedPublicationV1(props, scope)}
      />
    </section>
  );
}

/** Nobody at the page for this long: whoever comes next finds the school, not the class left there. */
const AWAY_MS_V1 = 5 * 60_000;
const PRESENCE_V1 = ['pointerdown', 'pointermove', 'keydown', 'wheel'] as const;
/** Calls `onAway` once nobody has touched the page for AWAY_MS_V1, a computer asleep included. */
function useAwayV1(watching: boolean, onAway: () => void) {
  const away = useRef(onAway);
  useEffect(() => {
    away.current = onAway;
  });
  useEffect(() => {
    if (!watching) return;
    let seenAt = Date.now();
    const check = () => {
      if (Date.now() - seenAt >= AWAY_MS_V1) away.current();
    };
    const seen = () => {
      check();
      seenAt = Date.now();
    };
    const timer = window.setInterval(check, 15_000);
    for (const event of PRESENCE_V1) window.addEventListener(event, seen, true);
    return () => {
      window.clearInterval(timer);
      for (const event of PRESENCE_V1) window.removeEventListener(event, seen, true);
    };
  }, [watching]);
}

/** Over the policies of less than the whole school, always in sight and with a frame around them
 * (student-settings-v1.css): seen without being read, and one press from the school. */
function OnlyForV1({ who, onSchool }: Readonly<{ who: string; onSchool: () => void }>) {
  return (
    <div className="pa-only-for" role="status">
      <Users size={18} aria-hidden="true" />
      <strong>Só {who}</strong>
      <Button size="sm" variant="secondary" onPress={onSchool}>
        Toda a escola
      </Button>
    </div>
  );
}

/** The Políticas area: who they are for is chosen in the panel; shifts exist only here. */
export function PoliciesAreaV1({
  selectedShift,
  onShiftChange,
  ...props
}: Omit<PoliciesPropsV1, 'scope' | 'scopeLabel' | 'listTarget'> & {
  selectedShift: ShiftV1 | null;
  onShiftChange: (shift: ShiftV1 | null) => void;
}) {
  const panel = usePanelScopeV1()!;
  const [menu, setMenu] = useState<HTMLDivElement | null>(null);
  const { academicYear } = panel.scope;
  const read = useShiftsReadV1(props.reader, academicYear);
  const items = read.state.state === 'ready' ? read.state.data : null;
  let who: string | null = null;
  if (selectedShift) who = `o turno ${SHIFT_LABELS_V1[selectedShift]}`;
  else if (panel.scope.kind === 'class') who = `a turma ${panel.label}`;
  // The page keeps the class while there is something unsaved.
  const backToSchool = () => panel.chooseClass(null);
  useAwayV1(who !== null, backToSchool);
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
          <DeskGroupV1 columns={2} mount={setMenu} />
        </PortalPanelV1>
      }
    >
      {who ? <OnlyForV1 who={who} onSchool={backToSchool} /> : null}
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
        listTarget={menu}
      />
    </DeskV1>
  );
}
