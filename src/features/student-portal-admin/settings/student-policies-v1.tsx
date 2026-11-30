import { useCallback, useContext, useState } from 'react';
import type { ShiftSummaryV1 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import {
  StudentSettingsV1,
  type PublicationSlotsV1,
  type StudentSettingsPropsV1,
} from './student-settings-v1';
import { PersonalizedPublicationV1 } from '../publication/personalized-publication-v1';
import type { PortalAdminReadClientV2 } from '../accounts/accounts-client-v2';
import type { ScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import { PolicyScopeV1 } from './policy-scope-v1';
import { PolicyShiftsContextV1, useShiftsReadV1 } from './policy-scope-tabs-v1';
import { AccountsErrorV1 } from '../accounts/accounts-presentation-v1';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import { settingsScopeLabelV1 } from './settings-values-v1';

type ShiftV1 = 'MATUTINO' | 'VESPERTINO' | 'NOTURNO';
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
/** Outside the scope tabs (the customization drawer): the shift read here. */
function ShiftNoticeReadV1({
  reader,
  shift,
}: Readonly<{ reader: PortalAdminReadClientV2; shift: ShiftV1 }>) {
  const read = useShiftsReadV1(reader);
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
/** Under the scope tabs, the shift they read (they show its failures and refresh it). */
function ShiftNoticeV1({
  reader,
  shift,
}: Readonly<{ reader: PortalAdminReadClientV2; shift: ShiftV1 }>) {
  const shared = useContext(PolicyShiftsContextV1);
  return shared === undefined ? (
    <ShiftNoticeReadV1 reader={reader} shift={shift} />
  ) : (
    <ShiftNoticeTextV1 data={shiftOfV1(shared.items, shift)} />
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

export function StudentPoliciesV1(
  props: StudentSettingsPropsV1 & { reader: PortalAdminReadClientV2 },
) {
  const shifts = useContext(PolicyShiftsContextV1);
  const [revision, setRevision] = useState(0);
  const { onCommitted } = props;
  // The ADM has no automatic reads: a saved rule can suspend or free class rules, so the shifts
  // are read again now (the tabs' read, or the drawer's notice remounted).
  const committed = useCallback(() => {
    if (shifts) shifts.reloadNow();
    else setRevision((value) => value + 1);
    onCommitted?.();
  }, [shifts, onCommitted]);
  const scope = props.scope;
  return (
    <section className="pa-policies" aria-label="Políticas do Portal">
      <PolicyScopeV1
        scope={scope}
        label={props.scopeLabel ?? settingsScopeLabelV1(scope)}
        note={
          scope.kind === 'shift' ? (
            <ShiftNoticeV1 key={revision} reader={props.reader} shift={scope.shift} />
          ) : undefined
        }
      />
      <StudentSettingsV1
        {...props}
        onCommitted={committed}
        publication={scope.kind === 'shift' ? undefined : personalizedPublicationV1(props, scope)}
      />
    </section>
  );
}
