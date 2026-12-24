import './import-panel-v1.css';
import type { ReactNode } from 'react';
import type { ReconciliationResponseV1 } from '../../../../shared/student-identity/reconciliation-v1';
import { DeskPersonV1, type DeskToneV1 } from '../../../shared/ui/desk-v1';

interface ReportClassLineV1 {
  readonly id: string;
  /** The class as the Smecel names it. */
  readonly label: string;
  /** The class of the Relação it is; null while there is no link. */
  readonly classId: number | null;
  /** What it is besides linked or not: still to be saved, to be reviewed. */
  readonly state?: { readonly tone: DeskToneV1; readonly text: string };
  readonly action?: ReactNode;
}
const LINKED_V1 = { tone: 'success', text: 'Ligada' } as const;
const UNLINKED_V1 = { tone: 'warning', text: 'Sem ligação' } as const;

/** The classes of the report, each with the class of the Relação it is. A plain table with the
 * library's look: the library's own takes the arrow keys a native list needs. */
export function ReportClassLinksV1({
  label,
  classes,
  lines,
  disabled,
  onChange,
}: Readonly<{
  label: string;
  /** The classes of the Relação. */
  classes: Extract<ReconciliationResponseV1, { operation: 'catalog' }>['classes'];
  lines: readonly ReportClassLineV1[];
  disabled: boolean;
  onChange: (id: string, classId: number | null) => void;
}>) {
  return (
    <div className="table-root table-root--primary import-form">
      <table className="table__content" aria-label={label}>
        <thead className="table__header">
          <tr>
            <th className="table__column">Turma no Smecel</th>
            <th className="table__column">Turma da Relação</th>
            <th className="table__column">
              <span className="sr-only">Ação</span>
            </th>
          </tr>
        </thead>
        <tbody className="table__body">
          {lines.map(({ id, label: name, classId, state, action }) => {
            const { tone, text } = state ?? (classId === null ? UNLINKED_V1 : LINKED_V1);
            return (
              <tr key={id} className="table__row desk-line" data-tone={tone}>
                <td className="table__cell desk-line__lead">
                  <DeskPersonV1 name={name} note={text} />
                </td>
                <td className="table__cell">
                  <select
                    className="import-select"
                    aria-label={`Turma da Relação para ${name}`}
                    value={classId ?? ''}
                    disabled={disabled}
                    onChange={(event) =>
                      onChange(id, event.target.value ? Number(event.target.value) : null)
                    }
                  >
                    <option value="">Sem ligação</option>
                    {classes.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="table__cell">{action}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
