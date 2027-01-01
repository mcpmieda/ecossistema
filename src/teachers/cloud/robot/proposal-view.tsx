import { X } from 'lucide-react';
import type { Proposal } from './use-files-robot';

/** What the robot will write, line by line, before the teacher's yes. */
export function ProposalView({
  proposal: { title, lines },
  onClose,
}: Readonly<{ proposal: Proposal; onClose: () => void }>) {
  return (
    <section className="nv-proposal" aria-label={`O que vai mudar em ${title}`}>
      <header>
        <strong>{title}</strong>
        <button type="button" aria-label="Fechar" onClick={onClose}>
          <X size={17} aria-hidden="true" />
        </button>
      </header>
      <ol>
        {lines.map(({ at, before, after }, index) => (
          <li key={index} data-cell={at !== undefined}>
            {at ? <b>{at}</b> : null}
            {before ? <del>{before}</del> : null}
            {after === null ? null : <ins>{after}</ins>}
          </li>
        ))}
      </ol>
    </section>
  );
}
