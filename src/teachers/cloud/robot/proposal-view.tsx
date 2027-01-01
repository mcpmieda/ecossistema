import { X } from 'lucide-react';
import type { Proposal } from './use-files-robot';

/** What the robot will write, file by file and line by line, before the teacher's yes. */
export function ProposalView({
  proposals,
  onClose,
}: Readonly<{ proposals: readonly Proposal[]; onClose: () => void }>) {
  return proposals.map(({ title, lines }, index) => (
    <section key={title} className="nv-proposal" aria-label={`O que vai mudar em ${title}`}>
      <header>
        <strong>{title}</strong>
        {index ? null : (
          <button type="button" aria-label="Fechar" onClick={onClose}>
            <X size={17} aria-hidden="true" />
          </button>
        )}
      </header>
      <ol>
        {lines.map(({ id, at, before, after }) => (
          <li key={id} data-cell={at !== undefined}>
            {at ? <b>{at}</b> : null}
            {before ? <del>{before}</del> : null}
            {after === null ? null : <ins>{after}</ins>}
          </li>
        ))}
      </ol>
    </section>
  ));
}
