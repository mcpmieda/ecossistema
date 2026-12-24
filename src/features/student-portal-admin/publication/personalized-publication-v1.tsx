import { useCallback, useState, type ReactNode } from 'react';
import { Button } from '@heroui/react';
import { CircleAlert, UserCog } from 'lucide-react';
import type { PortalAdminReadClientV2 } from '../accounts/accounts-client-v2';
import { useOperationalReadV1 } from '../overview/operations-values-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { AccountsErrorV1 } from '../accounts/accounts-presentation-v1';
import { settingsScopeKeyV1 } from '../settings/settings-values-v1';
import { CustomizationResetV1 } from '../settings/customization-reset-v1';
import {
  publicationDifferenceV1,
  publicationResetChoiceV1,
  type CustomizationResetChoiceV1,
} from '../settings/customization-values-v1';
import { StudentPublicationV1, type StudentPublicationPropsV1 } from './student-publication-v1';

type Props = StudentPublicationPropsV1 & { reader: PortalAdminReadClientV2 };
function ScopedPersonalizedPublicationV1(props: Props) {
  const { reader, client, scope, canWrite } = props;
  const key = settingsScopeKeyV1(scope);
  const load = useCallback(
    async (signal: AbortSignal) => {
      const result = await reader.query(
        { contractVersion: 2, operation: 'customizations-read', scope, page: { limit: 100 } },
        signal,
      );
      if (
        result.state !== 'customizations-read' ||
        settingsScopeKeyV1(result.scope) !== key ||
        !result.context
      )
        throw new PortalClientErrorV1('invalid-response');
      return result;
    },
    [reader, key],
  );
  const read = useOperationalReadV1(load);
  // Only the first read is waited for: another one never takes an open draft off the screen.
  const [answered, setAnswered] = useState(false);
  if (!answered && ['ready', 'error'].includes(read.state.state)) setAnswered(true);
  const [reset, setReset] = useState<CustomizationResetChoiceV1[] | null>(null);
  const [undone, setUndone] = useState(0);
  const data = read.state.state === 'ready' ? read.state.data : null;
  const context = data?.context;
  const differences =
    context?.publications.filter(
      (item) =>
        item.customized ||
        (item.current.source?.kind === 'class' && item.current.revision !== item.school.revision),
    ) ?? [];
  const finish = () => {
    setReset(null);
    setUndone((value) => value + 1);
    read.reload();
  };
  let lines: ReactNode = null;
  if (context && !context.resolved)
    lines = (
      <div className="pa-note" data-tone="warning">
        <CircleAlert size={15} aria-hidden="true" />
        <p>
          <output className="contents">
            Não foi possível resolver o padrão para esta matrícula.
          </output>
        </p>
      </div>
    );
  else if (differences.length > 0)
    lines = (
      <fieldset aria-label="Diferenças do padrão de publicação" className="grid min-w-0 gap-2">
        {differences.map((item) => {
          const choice =
            scope.kind !== 'school'
              ? publicationResetChoiceV1(scope, item, data!.publicationVersion)
              : null;
          return (
            <div key={item.period} className="pa-note" data-tone="accent">
              <UserCog size={15} aria-hidden="true" />
              <div>
                <strong>{item.customized ? 'Publicação própria' : 'Publicação da turma'}</strong>
                <span>
                  {publicationDifferenceV1(
                    item,
                    item.customized ? scope : (item.current.source ?? scope),
                  )}
                </span>
                {item.customized && item.inherited.source?.kind === 'class'
                  ? ' Ao voltar ao padrão, será aplicada a regra vigente da turma.'
                  : null}
              </div>
              {choice && canWrite ? (
                <Button
                  size="sm"
                  variant="ghost"
                  isDisabled={read.refreshing}
                  onPress={() => setReset([choice])}
                >
                  Voltar ao padrão
                </Button>
              ) : null}
            </div>
          );
        })}
      </fieldset>
    );
  if (
    read.state.state === 'error' &&
    ['unauthenticated', 'forbidden'].includes(read.state.error.state)
  )
    return (
      <AccountsErrorV1 error={read.state.error} canReload={read.canReload} onReload={read.reload} />
    );
  return (
    <div className="grid min-w-0 gap-3">
      {read.state.state === 'error' ? (
        <AccountsErrorV1
          error={read.state.error}
          canReload={read.canReload}
          onReload={read.reload}
        />
      ) : null}
      <StudentPublicationV1
        {...props}
        own={{
          waiting: !answered,
          lines,
          undone,
          onDecided: read.reload,
        }}
      />
      {reset && data && canWrite ? (
        <CustomizationResetV1
          client={client}
          label={props.scopeLabel ?? 'Escopo selecionado'}
          choices={reset}
          canWrite={canWrite}
          onClose={finish}
          onCommitted={finish}
        />
      ) : null}
    </div>
  );
}
/** Reuses the original publication editor in every entry path. The school is the default,
 * not a customization target; individual/class comparisons are one scoped read, not N+1. */
export function PersonalizedPublicationV1(props: Props) {
  return props.scope.kind === 'school' ? (
    <StudentPublicationV1 {...props} />
  ) : (
    <ScopedPersonalizedPublicationV1
      key={settingsScopeKeyV1(props.scope) + ':' + props.canWrite}
      {...props}
    />
  );
}
