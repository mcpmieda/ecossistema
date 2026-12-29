import { Check, CloudOff, LoaderCircle } from 'lucide-react';
import type { KeeperState } from './keeper';

const KINDS = {
  saved: { icon: Check, text: () => 'Salvo' },
  saving: { icon: LoaderCircle, text: () => 'Salvando' },
  away: {
    icon: CloudOff,
    text: (many: number) => `Sem internet: ${many} ${many === 1 ? 'nota espera' : 'notas esperam'}`,
  },
};
/** Whether the school already has every grade on the page. */
export function Saving({ state: { kind, waiting } }: Readonly<{ state: KeeperState }>) {
  const { icon: Icon, text } = KINDS[kind];
  return (
    <span className="tp-saving" data-kind={kind} role="status">
      <Icon size={14} aria-hidden="true" />
      {text(waiting)}
    </span>
  );
}
