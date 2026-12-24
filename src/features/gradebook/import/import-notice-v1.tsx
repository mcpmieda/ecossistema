import './import-panel-v1.css';
import type { ReactNode, Ref } from 'react';
import { Alert } from '@heroui/react';

/** What stopped the work, what it waits for or how it ended: one low line, its way out at the
 * end. */
export function ImportNoticeV1({
  tone,
  title,
  actions,
  ref,
  children,
}: Readonly<{
  tone: 'success' | 'warning' | 'danger';
  title?: string;
  actions?: ReactNode;
  /** The message itself, for who has to take the focus to it. */
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}>) {
  return (
    <Alert status={tone} className="import-notice" data-tone={tone}>
      <Alert.Indicator />
      <Alert.Content
        ref={ref}
        tabIndex={ref ? -1 : undefined}
        role={tone === 'danger' ? 'alert' : 'status'}
      >
        {title ? <Alert.Title>{title}</Alert.Title> : null}
        {children ? <Alert.Description>{children}</Alert.Description> : null}
      </Alert.Content>
      {actions ? <div className="import-notice__actions">{actions}</div> : null}
    </Alert>
  );
}

/** A plain table with the library's look, for lines with fields or a form of their own: the
 * library's takes the keys a field needs. The heading of the buttons ("Ações") is only heard. */
export function FormTableV2({
  label,
  columns,
  children,
}: Readonly<{ label: string; columns: readonly string[]; children: ReactNode }>) {
  return (
    <div className="table-root table-root--primary import-form">
      <table className="table__content" aria-label={label}>
        <thead className="table__header">
          <tr>
            {columns.map((column) => (
              <th key={column} className="table__column">
                {column.startsWith('Aç') ? <span className="sr-only">{column}</span> : column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="table__body">{children}</tbody>
      </table>
    </div>
  );
}
