import { Drawer } from '@heroui/react';
import { Clock, UsersRound } from 'lucide-react';
import type { CustomizationRowV1 } from '../../../../shared/student-portal-contracts/customizations-v1';
import { AccountDetailV1, type AccountDetailPropsV1 } from '../accounts/account-detail-v1';
import { StudentPoliciesV1 } from './student-policies-v1';
import { allowDraftNavigationV1 } from '../../../shared/forms/draft-navigation-v1';
import { customizationSubjectV1 } from './customization-values-v1';

type Props = Omit<
  AccountDetailPropsV1,
  'accountId' | 'parentScope' | 'initialSlot' | 'initialSubject'
> & { row: CustomizationRowV1 };
/** Students use the shared account drawer. A class has its own scope, in the same frame,
 * never an invented student identity or a second copy of the publication editor.
 * Both open on the subject of the first difference listed. */
export function CustomizationTargetV1(props: Props) {
  const { row, client, reader, canWrite, onClose, onChanged } = props;
  const subject = customizationSubjectV1(row);
  if (row.scope.kind === 'account')
    return (
      <AccountDetailV1
        {...props}
        accountId={row.scope.accountId}
        parentScope={{ kind: 'school', academicYear: row.scope.academicYear }}
        initialSlot="settings"
        initialSubject={subject}
      />
    );
  const [Icon, title] =
    row.scope.kind === 'shift'
      ? ([Clock, 'Políticas do turno'] as const)
      : ([UsersRound, 'Políticas da turma'] as const);
  return (
    <Drawer.Backdrop
      isOpen
      onOpenChange={(open) => {
        if (!open && allowDraftNavigationV1()) onClose();
      }}
    >
      <Drawer.Content placement="right">
        <Drawer.Dialog aria-label={title} className="pa-student-drawer">
          <Drawer.CloseTrigger aria-label="Fechar" className="pa-record-close" />
          <Drawer.Body>
            <div className="desk pa-record">
              <header className="pa-record__head">
                <span className="desk-icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <div className="pa-record__who">
                  <div className="pa-record__name">
                    <Drawer.Heading>{row.label}</Drawer.Heading>
                  </div>
                  <p className="pa-record__line">
                    <span>{title}</span>
                  </p>
                </div>
              </header>
              <StudentPoliciesV1
                client={client}
                reader={reader}
                scope={row.scope}
                scopeLabel={row.label}
                canWrite={canWrite}
                initialCategory={subject}
                onCommitted={onChanged}
              />
            </div>
          </Drawer.Body>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}
