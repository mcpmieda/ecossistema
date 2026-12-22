import { Button } from '@heroui/react';
import type { ReconciliationResponseV1 } from '../../../../shared/student-identity/reconciliation-v1';

type CandidateV1 = Extract<ReconciliationResponseV1, { operation: 'detail' }>['candidates'][number];

/** What tells one person from another, besides the name. */
export function PersonDataV1({
  birthDate,
  filiation1,
  inep,
}: Readonly<Pick<CandidateV1, 'birthDate' | 'filiation1' | 'inep'>>) {
  return (
    <dl className="grid gap-2 text-sm sm:grid-cols-3">
      <div>
        <dt>Nascimento</dt>
        <dd>{birthDate?.split('-').reverse().join('/') ?? '—'}</dd>
      </div>
      <div>
        <dt>Filiação 1</dt>
        <dd className="break-words">{filiation1 ?? '—'}</dd>
      </div>
      <div>
        <dt>INEP</dt>
        <dd>{inep ?? '—'}</dd>
      </div>
    </dl>
  );
}

/**
 * From 2027 on, a report row in which nobody was recognized: who it may be, with the data to
 * compare, and what the school says it is.
 */
export function ReportCandidatesV1({
  candidates,
  busy,
  onLink,
  onNewStudent,
  onNotStudying,
}: Readonly<{
  candidates: readonly CandidateV1[];
  busy: boolean;
  onLink: (studentUid: string, trigger: Element) => void;
  onNewStudent: () => void;
  onNotStudying: () => void;
}>) {
  return (
    <div className="space-y-4">
      {candidates.length > 0 ? (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold">Pode ser</h4>
          <ul className="space-y-3 border-b border-default pb-3">
            {candidates.map((candidate) => (
              <li key={candidate.studentUid} className="space-y-3 border-t border-default pt-3">
                <strong className="break-words">
                  {candidate.name} — {candidate.classLabel}
                </strong>
                <PersonDataV1 {...candidate} />
                <Button
                  size="sm"
                  variant="secondary"
                  aria-label={`Vincular a ${candidate.name}`}
                  isDisabled={busy}
                  onPress={(event) => onLink(candidate.studentUid, event.target)}
                >
                  Vincular
                </Button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" isDisabled={busy} onPress={onNewStudent}>
          É aluno novo
        </Button>
        <Button size="sm" variant="secondary" isDisabled={busy} onPress={onNotStudying}>
          Não estuda aqui
        </Button>
      </div>
    </div>
  );
}
