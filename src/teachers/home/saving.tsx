import { Check, CloudOff, LoaderCircle, Lock, TriangleAlert } from 'lucide-react';
import type { KeeperState } from './keeper';

const SMALL = { size: 14, 'aria-hidden': true };
/** The pictures are made once, and not drawn again with the words. */
const KINDS = {
  closed: { icon: <Lock {...SMALL} />, text: 'Só consulta' },
  saved: { icon: <Check {...SMALL} />, text: 'Salvo' },
  saving: { icon: <LoaderCircle {...SMALL} />, text: 'Salvando' },
  away: { icon: <CloudOff {...SMALL} />, text: 'Sem conexão' },
  out: { icon: <CloudOff {...SMALL} />, text: '' },
  stuck: { icon: <TriangleAlert {...SMALL} />, text: 'Nota não entrou' },
};
/** How many wait for the school, and what the teacher has to know of them. */
const waitingText = ({ kind, waiting, isKept }: KeeperState) =>
  [
    kind === 'away' ? ': ' : '',
    `${waiting} ${waiting === 1 ? 'nota espera' : 'notas esperam'}`,
    isKept ? '' : ', não feche a página',
  ].join('');
/** Whether the school already has every grade on the page, or that nothing is typed in it. Always as tall:
 * nothing moves as it changes. */
export function Saving({
  state,
  isClosed = false,
  onComeIn,
}: Readonly<{ state: KeeperState; isClosed?: boolean; onComeIn?: () => void }>) {
  const { isKept } = state;
  const kind = isClosed && state.kind === 'saved' ? 'closed' : state.kind;
  const { icon, text } = KINDS[kind];
  return (
    <output className="tp-saving" data-kind={kind} data-kept={isKept}>
      {icon}
      {text}
      {kind === 'away' || kind === 'out' ? <small>{waitingText(state)}</small> : null}
      {kind === 'out' ? (
        <button type="button" onClick={onComeIn}>
          Entrar de novo
        </button>
      ) : null}
    </output>
  );
}
