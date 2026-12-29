import { Check, CloudOff, LoaderCircle, TriangleAlert } from 'lucide-react';
import type { KeeperState } from './keeper';

const waitingText = ({ waiting, isKept }: KeeperState) =>
  `${waiting} ${waiting === 1 ? 'nota espera' : 'notas esperam'}${isKept ? '' : ', não feche a página'}`;
const KINDS = {
  saved: { icon: Check, text: () => 'Salvo' },
  saving: { icon: LoaderCircle, text: () => 'Salvando' },
  away: { icon: CloudOff, text: (state: KeeperState) => `Sem conexão: ${waitingText(state)}` },
  out: { icon: CloudOff, text: waitingText },
  stuck: { icon: TriangleAlert, text: () => 'Há nota que não entrou' },
};
/** Whether the school already has every grade on the page. */
export function Saving({
  state,
  onComeIn,
}: Readonly<{ state: KeeperState; onComeIn?: () => void }>) {
  const { kind } = state;
  const { icon: Icon, text } = KINDS[kind];
  return (
    <span className="tp-saving" data-kind={kind} role="status">
      <Icon size={14} aria-hidden="true" />
      {text(state)}
      {kind === 'out' ? (
        <button type="button" onClick={onComeIn}>
          Entrar de novo
        </button>
      ) : null}
    </span>
  );
}
