import { Check, CloudOff, LoaderCircle } from 'lucide-react';
import type { KeeperState } from './keeper';

const waitingText = (many: number) => `${many} ${many === 1 ? 'nota espera' : 'notas esperam'}`;
const KINDS = {
  saved: { icon: Check, text: () => 'Salvo' },
  saving: { icon: LoaderCircle, text: () => 'Salvando' },
  away: { icon: CloudOff, text: (many: number) => `Sem conexão: ${waitingText(many)}` },
  out: { icon: CloudOff, text: waitingText },
};
/** Whether the school already has every grade on the page. */
export function Saving({
  state: { kind, waiting },
  onComeIn,
}: Readonly<{ state: KeeperState; onComeIn?: () => void }>) {
  const { icon: Icon, text } = KINDS[kind];
  return (
    <span className="tp-saving" data-kind={kind} role="status">
      <Icon size={14} aria-hidden="true" />
      {text(waiting)}
      {kind === 'out' ? (
        <button type="button" onClick={onComeIn}>
          Entrar de novo
        </button>
      ) : null}
    </span>
  );
}
