import { useState, type ReactNode } from 'react';
import { Modal } from '@heroui/react';
import { CalendarDays, ChevronRight, TrendingDown, TriangleAlert } from 'lucide-react';
import {
  IncidentKindsV1,
  IncidentListV1,
  PresenceV1,
  YearMapV1,
} from '../../../../council-live/phone/phone-records-v1';
import type { LiveRecordV1 } from './council-live-client-v1';

/** One of the numbers; with something to open, a button. The place of its arrow is kept (`null`)
 * while there is nothing to open, so the number does not move as it arrives. */
function ItemV1({
  icon,
  label,
  value,
  alert = false,
  onOpen,
}: Readonly<{
  icon: ReactNode;
  label: string;
  value: string | number | null | undefined;
  alert?: boolean;
  onOpen?: (() => void) | null;
}>) {
  const content = (
    <>
      {icon}
      {label}
      <strong data-alert={alert || undefined}>{value ?? '—'}</strong>
      {onOpen === undefined ? null : (
        <ChevronRight size={14} className={onOpen ? undefined : 'invisible'} aria-hidden="true" />
      )}
    </>
  );
  if (!onOpen) return <span>{content}</span>;
  return (
    <button type="button" onClick={onOpen}>
      {content}
    </button>
  );
}

function WindowV1({
  title,
  summary,
  onClose,
  children,
}: Readonly<{ title: string; summary: ReactNode; onClose: () => void; children: ReactNode }>) {
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => !open && onClose()}>
      <Modal.Container size="lg" placement="center" scroll="inside">
        <Modal.Dialog>
          <Modal.CloseTrigger aria-label="Fechar" className="council-modal__close" />
          <Modal.Header className="pr-12">
            <Modal.Heading>{title}</Modal.Heading>
            <p className="m-0 text-sm text-muted">{summary}</p>
          </Modal.Header>
          <Modal.Body className="grid gap-2">{children}</Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

/** How many components are below the minimum (`below`), the attendance and the disciplinary records,
 * as the phones have them: the attendance opens the year day by day, the records each account. */
export function CouncilRecordV1({
  name,
  below,
  record,
}: Readonly<{ name: string; below: number; record: LiveRecordV1 | undefined }>) {
  const [open, setOpen] = useState<'year' | 'incidents' | null>(null);
  const close = () => setOpen(null);
  const attendance = record?.attendance?.days ? record.attendance : null;
  const incidents = record?.incidents ?? [];
  return (
    <>
      <div className="council-record">
        <ItemV1
          icon={<TrendingDown size={15} />}
          label="Abaixo do mínimo"
          value={below}
          alert={below > 0}
        />
        <ItemV1
          icon={<CalendarDays size={15} />}
          label="Frequência"
          value={record?.presence}
          onOpen={attendance ? () => setOpen('year') : null}
        />
        <ItemV1
          icon={<TriangleAlert size={15} />}
          label="Ocorrências"
          value={record?.incidents?.length}
          alert={incidents.length > 0}
          onOpen={incidents.length ? () => setOpen('incidents') : null}
        />
      </div>
      {open === 'year' && attendance ? (
        <WindowV1
          title={`Frequência de ${name}`}
          summary={<PresenceV1 presence={record?.presence ?? null} attendance={attendance} />}
          onClose={close}
        >
          <YearMapV1 attendance={attendance} />
        </WindowV1>
      ) : null}
      {open === 'incidents' ? (
        <WindowV1
          title={`Ocorrências de ${name}`}
          summary={<IncidentKindsV1 incidents={incidents} />}
          onClose={close}
        >
          <IncidentListV1 incidents={incidents} />
        </WindowV1>
      ) : null}
    </>
  );
}
