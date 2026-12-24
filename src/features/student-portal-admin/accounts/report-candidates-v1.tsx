import './student-reconciliation-v1.css';
import type { ReactNode } from 'react';
import { Button } from '@heroui/react';
import { Equal, EqualNot, Link2, UserRoundPlus, UserRoundX } from 'lucide-react';
import {
  normalizeInepV1,
  normalizeStudentNameV1,
} from '../../../../shared/student-identity/reconciliation-normalization-v1';
import type { ReconciliationResponseV1 } from '../../../../shared/student-identity/reconciliation-v1';
import { DeskValueV1, type DeskToneV1 } from '../../../shared/ui/desk-v1';

type PersonV1 = Extract<ReconciliationResponseV1, { operation: 'detail' }>['candidates'][number];
/** What one record is compared with: the same data of another. */
export type OtherRecordV1 = Partial<Pick<PersonV1, 'name' | 'birthDate' | 'filiation1' | 'inep'>>;

/** Whether two records say the same, as the server reads them; null when one of them says nothing. */
const sameV1 = (value?: string | null, other?: string | null) =>
  value && other ? normalizeStudentNameV1(value) === normalizeStudentNameV1(other) : null;
function inepKeyV1(value?: string | null) {
  const inep = normalizeInepV1(value ?? null);
  return inep.ok ? inep.key : null;
}

/** The sign of an equal or a different value, with its word. */
function MarkV1({ same, what = '' }: Readonly<{ same: boolean; what?: string }>) {
  const Icon = same ? Equal : EqualNot;
  return (
    <>
      <Icon size={12} className="person-record__sign" aria-hidden="true" />
      <span className="sr-only">
        {what} {same ? 'igual' : 'diferente'}
      </span>
    </>
  );
}
const markToneV1 = (same: boolean) => (same ? 'success' : 'danger');

/** After a name, whether the other record has the same. */
export function NameMarkV1({ name, than }: Readonly<{ name: string; than?: string }>) {
  const same = sameV1(name, than);
  return same === null ? null : (
    <span className="person-record__mark" data-tone={markToneV1(same)}>
      <MarkV1 same={same} what="Nome" />
    </span>
  );
}

function DatumV1({
  label,
  value,
  same,
}: Readonly<{ label: string; value?: string | null; same: boolean | null }>) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        <DeskValueV1 tone={same === null ? undefined : markToneV1(same)}>
          {value ?? '—'}
          {same === null ? null : <MarkV1 same={same} />}
        </DeskValueV1>
      </dd>
    </div>
  );
}

/** What a record says of a person: who they are and what tells one person from another. Beside
 * another record, each value says whether it is the same. */
export function PersonRecordV1({
  person,
  than = {},
  tone = 'neutral',
  note,
  action,
  children,
}: Readonly<{
  person: Omit<PersonV1, 'studentUid'>;
  than?: OtherRecordV1;
  tone?: DeskToneV1;
  note?: ReactNode;
  /** At the end of the name's line. */
  action?: ReactNode;
  children?: ReactNode;
}>) {
  const { name, classLabel, birthDate, filiation1, inep } = person;
  return (
    <div className="person-record" data-tone={tone}>
      <div className="person-record__who">
        <strong>
          {name} — {classLabel}
          <NameMarkV1 name={name} than={than.name} />
        </strong>
        {note}
        {action}
      </div>
      <dl>
        <DatumV1
          label="Nascimento"
          value={birthDate?.split('-').reverse().join('/')}
          same={sameV1(birthDate, than.birthDate)}
        />
        <DatumV1 label="INEP" value={inep} same={sameV1(inepKeyV1(inep), inepKeyV1(than.inep))} />
        <DatumV1 label="Filiação 1" value={filiation1} same={sameV1(filiation1, than.filiation1)} />
      </dl>
      {children}
    </div>
  );
}

/**
 * From 2027 on, a report row in which nobody was recognized: who it may be, with the data compared
 * to the row's, and what the school says it is.
 */
export function ReportCandidatesV1({
  row,
  candidates,
  busy,
  onLink,
  onNewStudent,
  onNotStudying,
}: Readonly<{
  /** The report row. */
  row: OtherRecordV1;
  candidates: readonly PersonV1[];
  busy: boolean;
  onLink: (studentUid: string, trigger: Element) => void;
  onNewStudent: () => void;
  onNotStudying: () => void;
}>) {
  return (
    <>
      {candidates.length > 0 ? (
        <div className="person-records">
          <h4 className="desk-group__label">Pode ser</h4>
          <ul className="person-records">
            {candidates.map((candidate) => (
              <li key={candidate.studentUid}>
                <PersonRecordV1
                  person={candidate}
                  than={row}
                  action={
                    <Button
                      size="sm"
                      variant="secondary"
                      aria-label={`Vincular a ${candidate.name}`}
                      isDisabled={busy}
                      onPress={(event) => onLink(candidate.studentUid, event.target)}
                    >
                      <Link2 size={14} aria-hidden="true" />
                      Vincular
                    </Button>
                  }
                />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="person-record__actions">
        <Button size="sm" variant="secondary" isDisabled={busy} onPress={onNewStudent}>
          <UserRoundPlus size={14} aria-hidden="true" />É aluno novo
        </Button>
        <Button size="sm" variant="tertiary" isDisabled={busy} onPress={onNotStudying}>
          <UserRoundX size={14} aria-hidden="true" />
          Não estuda aqui
        </Button>
      </div>
    </>
  );
}
