import type { ReactNode } from 'react';
import { Button, Modal, Skeleton } from '@heroui/react';
import { DeskValueV1 } from '../../../shared/ui/desk-v1';
import { AccountsErrorV1 } from '../accounts/accounts-presentation-v1';
import { operationDateV1 } from '../overview/operations-values-v1';
import type { AuditDetailStateV1 } from './audit-detail-v1';
import {
  AUDIT_EVENTS_V1,
  AUDIT_RESULTS_V1,
  auditActorV1,
  auditSubjectV1,
  type AuditEventV1,
} from './audit-events-v1';
import { auditDetailRowsV1 } from './audit-reasons-v1';

/** One event in full. What the list already brought is there at once; the IP is asked for each
 * time and leaves with the dialog. */
export function AuditEventDetailV1({
  event,
  detail,
  canReload,
  onReload,
  onClose,
}: Readonly<{
  event: AuditEventV1;
  detail: AuditDetailStateV1;
  canReload: boolean;
  onReload: () => void;
  onClose: () => void;
}>) {
  const { label, icon: Icon, tone } = AUDIT_EVENTS_V1[event.kind];
  const result = AUDIT_RESULTS_V1[event.result];
  const wrong = event.result === 'success' ? undefined : result.tone;
  const subject = auditSubjectV1(event);
  let body: ReactNode;
  if (detail.state === 'error')
    body = <AccountsErrorV1 error={detail.error} canReload={canReload} onReload={onReload} />;
  else if (detail.state === 'expired')
    body = (
      <p>
        <output className="contents">
          O detalhe foi descartado após cinco minutos. Feche e consulte novamente se necessário.
        </output>
      </p>
    );
  else
    body = (
      <dl>
        <div>
          <dt>{subject.everybody ? 'Alcance' : 'Aluno'}</dt>
          <dd>
            {subject.name}
            {event.entities?.classLabel ? <small>{event.entities.classLabel}</small> : null}
          </dd>
        </div>
        {auditDetailRowsV1(event.detail, operationDateV1).map((row) => (
          <div key={row.label}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
        <div>
          <dt>Responsável</dt>
          <dd>{auditActorV1(event).name}</dd>
        </div>
        <div>
          <dt>IP</dt>
          <dd aria-busy={detail.state !== 'ready' || undefined}>
            {detail.state === 'ready' ? (
              <>
                {detail.detail.ip ?? 'Não disponível'}
                {detail.detail.ipExpiresAt ? (
                  <small>Guardado até {operationDateV1(detail.detail.ipExpiresAt)}</small>
                ) : null}
              </>
            ) : (
              <>
                <output className="sr-only">Consultando detalhe autorizado…</output>
                <Skeleton className="pa-audit-detail__wait" />
              </>
            )}
          </dd>
        </div>
      </dl>
    );
  return (
    <Modal.Backdrop
      isOpen
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Modal.Container size="md" placement="center">
        <Modal.Dialog className="desk pa-operations-dialog">
          <Modal.Header className="pa-audit-detail__head">
            <span className="desk-icon" data-tone={wrong ?? tone} aria-hidden="true">
              <Icon size={16} />
            </span>
            <div>
              <Modal.Heading>{label}</Modal.Heading>
              <p>{operationDateV1(event.at)}</p>
            </div>
            <DeskValueV1 tone={result.tone}>{result.label}</DeskValueV1>
          </Modal.Header>
          <Modal.Body className="pa-audit-detail">{body}</Modal.Body>
          <Modal.Footer>
            <Button autoFocus variant="secondary" onPress={onClose}>
              Fechar detalhe
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
