import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button, Label, Modal, Radio, RadioGroup } from '@heroui/react';
import { ArrowRight } from 'lucide-react';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { useRetryReadyV1 } from '../shared/use-retry-ready-v1';
import type { CustomizationResetChoiceV1 } from './customization-values-v1';
import { createCommandMutationV1, type CommandMutationStateV1 } from './settings-mutation-v1';

function resetFailureTextV1(denied: boolean, conflict: boolean, retryable: boolean) {
  if (denied) return 'A autorização terminou. Feche e entre novamente.';
  if (conflict)
    return 'A configuração mudou. Feche, confira os dados atualizados e revise novamente.';
  if (retryable)
    return 'A confirmação não chegou. Tentar novamente repete a mesma solicitação, sem criar outra alteração.';
  return 'Não foi possível aplicar a alteração. Feche e consulte os dados novamente.';
}

/** Review one captured difference. Retries retain identical command bytes and CAS; never
 * silently rebase an open confirmation on a background refresh. */
export function CustomizationResetV1({
  client,
  label,
  choices,
  canWrite,
  onClose,
  onCommitted,
}: Readonly<{
  client: PortalAdminClientV1;
  label: string;
  choices: readonly CustomizationResetChoiceV1[];
  canWrite: boolean;
  onClose: () => void;
  onCommitted: () => void;
}>) {
  const [selected, setSelected] = useState(choices.length === 1 ? choices[0]!.id : '');
  const [mutation, setMutation] = useState<CommandMutationStateV1>({ state: 'idle' });
  const writer = useMemo(
    () => createCommandMutationV1(client, setMutation, { canWrite }),
    [client, canWrite],
  );
  useEffect(() => () => writer.clear(), [writer]);
  const committed = useRef(onCommitted);
  committed.current = onCommitted;
  useEffect(() => {
    if (mutation.state === 'committed') committed.current();
  }, [mutation]);
  const choice = choices.find((item) => item.id === selected);
  const busy = mutation.state === 'pending';
  const failure = mutation.state === 'error' ? mutation.error : null;
  const retryable = mutation.state === 'error' && mutation.retryable;
  const denied = failure?.state === 'forbidden' || failure?.state === 'unauthenticated';
  const retryReady = useRetryReadyV1(mutation.state === 'error' ? mutation.retryAt : 0);
  function submit() {
    // A refused change is never sent again from here: close and review the updated data.
    if (!choice || mutation.state !== 'idle') return;
    void writer.submit(choice.command(crypto.randomUUID()));
  }
  const failureText = resetFailureTextV1(denied, failure?.state === 'conflict', retryable);
  // One action button: retry the same request, or confirm while nothing has failed.
  let action: ReactNode = null;
  if (!denied && retryable)
    action = (
      <Button
        isDisabled={!canWrite || busy || !retryReady}
        isPending={busy}
        onPress={() => void writer.retry()}
      >
        Tentar novamente
      </Button>
    );
  else if (!failure)
    action = (
      <Button
        variant="danger"
        isDisabled={!canWrite || !choice || busy}
        isPending={busy}
        onPress={submit}
      >
        Confirmar retorno ao padrão
      </Button>
    );
  return (
    <Modal.Backdrop
      isOpen
      isDismissable={!busy}
      isKeyboardDismissDisabled={busy}
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <Modal.Container size="lg" scroll="inside">
        <Modal.Dialog aria-label="Voltar ao padrão">
          <Modal.Header>
            <Modal.Heading>Voltar ao padrão</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="grid gap-3">
            {!denied ? (
              <p>
                <strong>{label}</strong>
              </p>
            ) : null}
            {!denied && choices.length > 1 ? (
              <RadioGroup
                variant="secondary"
                value={selected}
                isDisabled={busy || failure !== null}
                onChange={setSelected}
              >
                <Label>Escolha qual personalização desfazer</Label>
                {choices.map((item) => (
                  <Radio key={item.id} value={item.id}>
                    <Radio.Content>
                      <Radio.Control>
                        <Radio.Indicator />
                      </Radio.Control>
                      <Label>{item.label}</Label>
                    </Radio.Content>
                  </Radio>
                ))}
              </RadioGroup>
            ) : null}
            {!denied && choice ? (
              <table className="pa-changes" aria-label={choice.label}>
                <thead>
                  <tr>
                    <td />
                    <th scope="col">Agora</th>
                    <td />
                    <th scope="col">Depois</th>
                  </tr>
                </thead>
                <tbody>
                  {choice.changes.map((change) => (
                    <tr key={change.policy}>
                      <th scope="row">{change.policy}</th>
                      <td>{change.own}</td>
                      <td>
                        <ArrowRight size={14} aria-hidden="true" />
                      </td>
                      <td>
                        <strong>{change.inherited}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : null}
            {!denied ? (
              <p className="text-sm text-muted">
                Somente a opção selecionada será redefinida. As demais personalizações, notas e
                registros de auditoria serão preservados. O alvo passará a acompanhar o padrão
                aplicável, inclusive suas próximas alterações.
              </p>
            ) : null}
            {failure ? <p role="alert">{failureText}</p> : null}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="ghost" isDisabled={busy} onPress={onClose}>
              {failure ? 'Fechar e atualizar' : 'Cancelar'}
            </Button>
            {action}
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
