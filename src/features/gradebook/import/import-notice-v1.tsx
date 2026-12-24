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
