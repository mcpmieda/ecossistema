import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from 'react';
import { Button, Tabs } from '@heroui/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  SHIFT_LABELS_V1,
  type PolicyScopeV1,
} from '../../../../shared/student-portal-contracts/core-v1';
import type { ShiftSummaryV1 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import type { PortalAdminReadClientV2 } from '../accounts/accounts-client-v2';
import { useAccountsReadV1 } from '../accounts/accounts-read-v1';
import { AccountsErrorV1 } from '../accounts/accounts-presentation-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import { ClassTabsV1 } from '../../../shared/ui/class-tabs-v1';

type ShiftV1 = Extract<PolicyScopeV1, { kind: 'shift' }>['shift'];
type Props = ComponentProps<typeof ClassTabsV1> & {
  academicYear: number;
  reader: PortalAdminReadClientV2;
  selectedShift: ShiftV1 | null;
  onShiftChange: (shift: ShiftV1 | null) => void;
};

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

/**
 * The shifts these tabs read, for the shift's notice in the policies below them (one read):
 * items null while reading, undefined outside the tabs. A saved policy reads them again.
 */
export const PolicyShiftsContextV1 = createContext<
  { readonly items: readonly ShiftSummaryV1[] | null; readonly reloadNow: () => void } | undefined
>(undefined);

/** Turnos only select policy scope; account and publication operations keep their own scopes. */
export function PolicyScopeTabsV1({
  academicYear,
  reader,
  selectedShift,
  onShiftChange,
  ...props
}: Props) {
  const read = useShiftsReadV1(reader, academicYear);
  const items = read.state.state === 'ready' ? read.state.data : null;
  const shifts = items ?? [];
  const reloadNow = useRef(read.reloadNow);
  reloadNow.current = read.reloadNow;
  const shared = useMemo(() => ({ items, reloadNow: () => reloadNow.current() }), [items]);
  const unavailableSelection = useRef<ShiftV1 | null>(null);
  useEffect(() => {
    if (read.state.state !== 'ready' || read.state.refreshError) return;
    if (!selectedShift || read.state.data.some((item) => item.shift === selectedShift)) {
      unavailableSelection.current = null;
      return;
    }
    if (unavailableSelection.current === selectedShift) return;
    unavailableSelection.current = selectedShift;
    // The owner applies the existing unsaved-draft guard before changing scope.
    onShiftChange(null);
  }, [read.state, selectedShift, onShiftChange]);
  const selected = selectedShift ?? (props.selectedId === null ? 'all' : String(props.selectedId));
  // A rule for the whole school must not be set on one class by accident: classes and shifts
  // stay out of the way until asked for, and a narrower scope in use always shows.
  const [asked, setAsked] = useState(false);
  const narrowed = selected !== 'all';
  const open = asked || narrowed;
  return (
    <Tabs
      className={narrowed ? 'school-class-tabs' : 'school-class-tabs pa-scope-tabs--toggle'}
      selectedKey={selected}
      keyboardActivation="manual"
      onSelectionChange={(key) => {
        if (key === selected) return;
        const shift = shifts.find((item) => item.shift === key);
        if (shift) {
          // Its notice counts the classes as they are now (a drawer may have changed them).
          read.reload();
          onShiftChange(shift.shift);
        } else if (key === 'all' || props.items.some((item) => String(item.id) === key))
          props.onChange(key === 'all' ? null : Number(key));
      }}
    >
      <Tabs.ListContainer>
        <Tabs.List aria-label="Alcance das políticas">
          <Tabs.Tab id="all">
            Toda a escola
            <Tabs.Indicator />
          </Tabs.Tab>
          {(open ? shifts : []).map((item) => (
            <Tabs.Tab key={item.shift} id={item.shift}>
              Turno {SHIFT_LABELS_V1[item.shift]}
              {' · '}
              {item.classes.length} {item.classes.length === 1 ? 'turma' : 'turmas'}
              <Tabs.Indicator />
            </Tabs.Tab>
          ))}
          {(open ? props.items : []).map((item) => (
            <Tabs.Tab key={item.id} id={String(item.id)}>
              {item.label}
              <Tabs.Indicator />
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {narrowed ? null : (
          <Button
            size="sm"
            variant="tertiary"
            className="pa-scope-toggle"
            aria-expanded={open}
            onPress={() => setAsked(!open)}
          >
            {open ? <ChevronUp size={16} aria-hidden /> : <ChevronDown size={16} aria-hidden />}
            {open ? 'Ocultar turmas e turnos' : 'Configurar política para turma ou turno'}
          </Button>
        )}
      </Tabs.ListContainer>
      <Tabs.Panel id={selected} className="school-class-content">
        {read.state.state === 'error' ? (
          <AccountsErrorV1
            error={read.state.error}
            canReload={read.canReload}
            onReload={read.reload}
          />
        ) : null}
        <LiveReadNoticeV1 failed={Boolean(read.refreshError)} />
        <PolicyShiftsContextV1.Provider value={shared}>
          {props.children}
        </PolicyShiftsContextV1.Provider>
      </Tabs.Panel>
    </Tabs>
  );
}

export function PortalScopeTabsV1(props: Props & { policies: boolean; children?: ReactNode }) {
  const { policies, academicYear, reader, selectedShift, onShiftChange, ...classProps } = props;
  return policies ? (
    <PolicyScopeTabsV1
      {...classProps}
      academicYear={academicYear}
      reader={reader}
      selectedShift={selectedShift}
      onShiftChange={onShiftChange}
    />
  ) : (
    <ClassTabsV1 {...classProps} />
  );
}
