import '../student-portal-admin/accounts/account-detail-v1.css';
import { useEffect, useState } from 'react';
import { Button, Drawer, Tabs } from '@heroui/react';
import {
  Bot,
  DoorClosed,
  DoorOpen,
  ExternalLink,
  History,
  IdCard,
  Info,
  KeyRound,
  LockKeyhole,
  LockKeyholeOpen,
  LogOut,
  QrCode,
  ScrollText,
  ShieldCheck,
  Unlink2,
  type LucideIcon,
} from 'lucide-react';
import type {
  AccountMethodV1,
  AccountsResponseV1,
  AccountViewV1,
} from '../../../shared/platform-accounts-v1';
import { normalizeStudentNameV1 as normal } from '../../../shared/student-identity/reconciliation-normalization-v1';
import type { SmecelTeacherV1, TeacherV1 } from '../../../shared/teachers/panel-v1';
import { teachersPortalOfV1 } from '../../../shared/teachers/portal-v1';
import { LoginQrsV1 } from '../../platform/access-qr-v1';
import { useAccountChangesV1 } from '../../platform/account-changes-v1';
import { AccountMethodsV1 } from '../../platform/account-panel-v1';
import {
  ACCOUNTS_FAILURE_TEXT_V1,
  accountsFailureV1,
  requestAccountsV1,
} from '../../platform/accounts-client-v1';
import { NoticeV1, type Notice } from '../../platform/groups-setting-v1';
import { inThisYearV1, isInTestYearV1 } from '../../shared/test-year/test-year-v1';
import { centerInStripV1 } from '../../shared/ui/center-in-strip-v1';
import {
  DeskLinesSkeletonV1,
  DeskStatsV1,
  DeskStatV1,
  DeskValueV1,
  type DeskToneV1,
} from '../../shared/ui/desk-v1';
import { AskedOf, askerOf, manyOf } from './asked';
import { MarksOf } from './history';
import { teachingOf, usePanel, type RecordTab } from './panel-data';
import { Confirm, seenAt, TeacherAvatar } from './parts';

const TABS: readonly { id: RecordTab; label: string; icon: LucideIcon }[] = [
  { id: 'qr', label: 'QR code', icon: QrCode },
  { id: 'notas', label: 'Notas lançadas', icon: ScrollText },
  { id: 'robo', label: 'Pedidos ao robô', icon: Bot },
  { id: 'conta', label: 'Conta da Microsoft', icon: IdCard },
];

type Accounts = Extract<AccountsResponseV1, { operation: 'list' }>;
/** The accounts as they were last read: the next record opens with them, and reads them again. */
let kept: Accounts | null = null;
/** A teacher's account, as Configurações › Contas has it, and why nothing in it can be changed here. */
function useAccount(oid: string) {
  const [read, setRead] = useState(kept);
  const [failure, setFailure] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    requestAccountsV1({ operation: 'list' }, controller.signal)
      .then((answer) => {
        kept = answer;
        setRead(answer);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setFailure(accountsFailureV1(error));
      });
    return () => controller.abort();
  }, []);
  const account = read?.accounts.find(({ id }) => id === oid);
  const refusal = () => {
    if (!read) return null;
    if (!read.connected) return ACCOUNTS_FAILURE_TEXT_V1['not-connected'];
    if (!account) return ACCOUNTS_FAILURE_TEXT_V1['account-not-found'];
    return account.locked && ACCOUNTS_FAILURE_TEXT_V1[`${account.locked}-account`];
  };
  return { account, groups: read?.groups ?? [], why: failure ?? refusal() };
}

/** Undoes a link somebody made: one between equal names is made again by itself. */
function Unlink({ teacher, smecel }: Readonly<{ teacher: TeacherV1; smecel: SmecelTeacherV1 }>) {
  const { busy, change } = usePanel();
  const [asked, setAsked] = useState(false);
  return (
    <>
      <Button
        isIconOnly
        size="sm"
        variant="ghost"
        aria-label={`Desligar de ${smecel.name}, do Smecel`}
        isDisabled={busy}
        onPress={() => setAsked(true)}
      >
        <Unlink2 size={16} aria-hidden="true" />
      </Button>
      {asked ? (
        <Confirm
          title={`Desligar ${teacher.name}?`}
          yes="Desligar"
          onYes={() => void change({ operation: 'link', code: smecel.code, oid: null })}
          onClose={() => setAsked(false)}
        >
          Esta conta deixa de ver as turmas de {smecel.name}. As notas já lançadas ficam.
        </Confirm>
      ) : null}
    </>
  );
}

/** Whether the teacher gets into the portal now. */
function accessNow(
  { access }: TeacherV1,
  isOpen: boolean,
): { label: string; tone: DeskToneV1; icon: LucideIcon } {
  if (!access) return { label: 'Sem acesso', tone: 'neutral', icon: LockKeyhole };
  return isOpen
    ? { label: 'Liberado', tone: 'success', icon: DoorOpen }
    : { label: 'Portal desligado', tone: 'warning', icon: DoorClosed };
}
/** How the Microsoft account is; a dash while it is read, or when it could not be. */
function accountNow(account: AccountViewV1 | undefined): { label: string; tone: DeskToneV1 } {
  if (!account) return { label: '–', tone: 'neutral' };
  return account.enabled
    ? { label: 'Ativa', tone: 'success' }
    : { label: 'Desativada', tone: 'warning' };
}

/** What Microsoft knows of the person, and the ways they prove who they are. */
function AccountOf({
  account,
  left,
  busy,
  onRedo,
}: Readonly<{
  account: AccountViewV1;
  left: AccountMethodV1[] | null;
  busy: boolean;
  onRedo: () => void;
}>) {
  const facts = [
    ['Cargo', account.jobTitle ?? '—'],
    ['Setor', account.department ?? '—'],
    ['Licença', account.licensed ? 'Sim' : 'Não'],
  ] as const;
  return (
    <>
      <dl className="pa-record__facts">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <AccountMethodsV1 accountId={account.id} left={left}>
        {(redoable) => (
          <Button
            size="sm"
            variant="secondary"
            className="justify-self-start"
            isDisabled={busy || !redoable}
            onPress={onRedo}
          >
            <ShieldCheck className="size-4" aria-hidden="true" />
            Refazer o MFA
          </Button>
        )}
      </AccountMethodsV1>
    </>
  );
}

function RecordOf({ teacher, tab }: Readonly<{ teacher: TeacherV1; tab: RecordTab }>) {
  const { panel, busy, change } = usePanel();
  const { account, groups, why } = useAccount(teacher.oid);
  const [shown, setShown] = useState(tab);
  const [notice, setNotice] = useState<Notice>(null);
  /** What was left of the MFA just redone. */
  const [left, setLeft] = useState<AccountMethodV1[] | null>(null);
  const changes = useAccountChangesV1({
    groups,
    onTold: setNotice,
    onDone: (_change, _account, remaining) => setLeft(remaining),
  });
  const teaching = teachingOf(panel, teacher);
  const linked = panel.smecel.filter(
    ({ oid, name }) => oid === teacher.oid && normal(name) !== normal(teacher.name),
  );
  const [access, microsoft] = [accessNow(teacher, panel.open), accountNow(account)];
  const used = panel.assistant.used.find(({ oid }) => oid === teacher.oid);
  /** Null while the account is not read, or is not one to be changed here. */
  const open = why ? null : (account ?? null);
  return (
    <>
      <header className="pa-record__head">
        <TeacherAvatar
          oid={teacher.oid}
          name={teacher.name}
          className="pa-record__photo rounded-full"
        />
        <div className="pa-record__who">
          <div className="pa-record__name">
            <Drawer.Heading>{teacher.name}</Drawer.Heading>
            {teaching.length ? null : <DeskValueV1 tone="warning">Sem turma</DeskValueV1>}
          </div>
          <p className="pa-record__line">
            <span>{teacher.email}</span>
          </p>
          <p className="pa-record__line">
            {teaching.map(({ subject, classes }) => (
              <span key={subject}>
                <b>{subject}</b> {classes.join(' ')}
              </span>
            ))}
          </p>
        </div>
      </header>
      <DeskStatsV1 label="Acesso do professor">
        <DeskStatV1
          icon={access.icon}
          tone={access.tone}
          label="Portal do Professor"
          value={access.label}
        />
        <DeskStatV1 icon={History} tone="neutral" label="Última entrada" value={seenAt(teacher)} />
        <DeskStatV1
          icon={IdCard}
          tone={microsoft.tone}
          label="Conta da Microsoft"
          value={microsoft.label}
        />
        <DeskStatV1
          icon={Bot}
          tone={used ? 'accent' : 'neutral'}
          label="Pedidos ao robô"
          value={used ? manyOf(used) : 0}
          note="no mês"
        />
      </DeskStatsV1>
      {linked.length ? (
        <dl className="pa-record__facts">
          {linked.map((item) => (
            <div key={item.code} className="items-center">
              <dt>No Smecel</dt>
              <dd>{item.name}</dd>
              <Unlink teacher={teacher} smecel={item} />
            </div>
          ))}
        </dl>
      ) : null}
      <fieldset className="pa-record__actions" aria-label="Ações">
        <Button
          variant="primary"
          isDisabled={!open}
          onPress={() => changes.ask('reset-password', open!)}
        >
          <KeyRound aria-hidden="true" />
          Trocar senha
        </Button>
        <Button
          variant="secondary"
          isDisabled={!open}
          onPress={() => changes.ask('end-sessions', open!)}
        >
          <LogOut aria-hidden="true" />
          Encerrar sessões
        </Button>
        <Button
          variant="secondary"
          isDisabled={busy}
          onPress={() =>
            void change({ operation: 'access', oid: teacher.oid, access: !teacher.access })
          }
        >
          {teacher.access ? (
            <LockKeyhole aria-hidden="true" />
          ) : (
            <LockKeyholeOpen aria-hidden="true" />
          )}
          {teacher.access ? 'Tirar o acesso' : 'Dar acesso'}
        </Button>
        {teaching.length ? (
          <a
            className="button button--secondary"
            href={inThisYearV1(teachersPortalOfV1(teacher.oid, panel.year))}
            target="_blank"
            rel="noreferrer"
            title={`Ver ${panel.source === 'portal' ? 'e lançar ' : ''}no lugar do professor`}
          >
            <ExternalLink aria-hidden="true" />
            Abrir o portal
          </a>
        ) : null}
      </fieldset>
      {why ? (
        <p className="pa-record__note">
          <Info size={14} aria-hidden="true" />
          <span>{why}</span>
        </p>
      ) : null}
      {isInTestYearV1 ? (
        <p className="pa-record__note">
          <Info size={14} aria-hidden="true" />
          <span>A conta da Microsoft é a de verdade, também no ano de teste.</span>
        </p>
      ) : null}
      <NoticeV1 notice={notice} />
      <Tabs
        className="pa-record__tabs"
        selectedKey={shown}
        onSelectionChange={(key) => setShown(key as RecordTab)}
      >
        <Tabs.ListContainer>
          <Tabs.List aria-label="Dados do professor">
            {TABS.map(({ id, label, icon: Icon }) => (
              <Tabs.Tab key={id} id={id} ref={id === shown ? centerInStripV1 : undefined}>
                <Icon aria-hidden="true" />
                {label}
                <Tabs.Indicator />
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel id="qr" className={SLOT}>
          <LoginQrsV1 email={teacher.email} pages={['portal', 'mfa']} />
        </Tabs.Panel>
        <Tabs.Panel id="notas" className={SLOT}>
          <MarksOf oid={teacher.oid} />
        </Tabs.Panel>
        <Tabs.Panel id="robo" className={SLOT}>
          <AskedOf oid={teacher.oid} />
        </Tabs.Panel>
        <Tabs.Panel id="conta" className={SLOT}>
          {open ? (
            <AccountOf
              account={open}
              left={left}
              busy={changes.busy}
              onRedo={() => changes.ask('reset-mfa', open)}
            />
          ) : null}
          {open || why ? null : <DeskLinesSkeletonV1 lines={4} />}
        </Tabs.Panel>
      </Tabs>
      {changes.windows}
    </>
  );
}
const SLOT = 'pa-record__slot grid grid-cols-1 gap-3';

/** The side record of a teacher, in the frame of a student's: who they are, how they get in, what they did
 * and their Microsoft account. Of whoever was in the place of one, only what was asked of the robot. */
export function TeacherRecord({
  oid,
  tab,
  onClose,
}: Readonly<{ oid: string; tab: RecordTab; onClose: () => void }>) {
  const { teachers } = usePanel().panel;
  const teacher = teachers.find((one) => one.oid === oid);
  return (
    <Drawer.Backdrop isOpen onOpenChange={(open) => open || onClose()}>
      <Drawer.Content placement="right">
        <Drawer.Dialog aria-label="Ficha do professor" className="pa-student-drawer">
          <Drawer.CloseTrigger aria-label="Fechar ficha" className="pa-record-close" />
          <Drawer.Body>
            <div className="desk pa-record">
              {teacher ? (
                <RecordOf teacher={teacher} tab={tab} />
              ) : (
                <>
                  <header className="pa-record__head">
                    <div className="pa-record__name">
                      <Drawer.Heading>{askerOf(teachers, oid)}</Drawer.Heading>
                    </div>
                  </header>
                  <AskedOf oid={oid} />
                </>
              )}
            </div>
          </Drawer.Body>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}
