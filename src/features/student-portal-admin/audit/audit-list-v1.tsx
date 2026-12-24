import { memo, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Clock, School, UserRound, UsersRound } from 'lucide-react';
import { schoolWallClockV1 } from '../../../../shared/locale-format-v1';
import { DeskPersonV1 } from '../../../shared/ui/desk-v1';
import { StudentNameV1 } from '../shared/account-open-v1';
import { StudentAvatarV1 } from '../shared/student-avatar-v1';
import { dayLineV1 } from './audit-days-v1';
import {
  AUDIT_EVENTS_V1,
  AUDIT_RESULTS_V1,
  auditActorV1,
  auditSubjectV1,
  type AuditEventV1,
} from './audit-events-v1';
import { auditChangeV1, auditDeviceV1, auditReasonLineV1 } from './audit-reasons-v1';

/** The events under the line of their school day, in the order they came. */
function daysOfV1(events: readonly AuditEventV1[]) {
  const days = new Map<string, { event: AuditEventV1; time: string }[]>();
  for (const event of events) {
    const at = schoolWallClockV1(Date.parse(event.at));
    const day = at.slice(0, 10);
    const lines = days.get(day) ?? [];
    lines.push({ event, time: at.slice(11, 16) });
    days.set(day, lines);
  }
  return [...days];
}

/** The events by day. Memoized, and each line too: typing a date or reading the next hundred
 * draws no line again. */
export const AuditListV1 = memo(function AuditListV1({
  events,
  today,
  view,
  record,
  held,
  onOpen,
  end,
}: Readonly<{
  events: readonly AuditEventV1[];
  today: string;
  /** What was asked for: another one is read from its first event. */
  view: string;
  /** Inside the record: no student in the lines, and the record scrolls. */
  record: boolean;
  /** Other events are on their way: these stay in sight, out of reach. */
  held: boolean;
  onOpen: ((event: AuditEventV1) => void) | null;
  end: ReactNode;
}>) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (list.current) list.current.scrollTop = 0;
  }, [view]);
  const days = useMemo(() => daysOfV1(events), [events]);
  return (
    <div
      ref={list}
      className="pa-audit"
      data-record={record || undefined}
      data-held={held || undefined}
      inert={held}
      {...(record ? {} : { role: 'region', tabIndex: 0, 'aria-label': 'Eventos de auditoria' })}
    >
      {days.map(([day, lines]) => (
        <div key={day} className="pa-audit-day">
          <h4>{dayLineV1(day, today)}</h4>
          <ul>
            {lines.map(({ event, time }) => (
              <AuditLineV1
                key={event.eventId}
                event={event}
                time={time}
                record={record}
                onOpen={onOpen}
              />
            ))}
          </ul>
        </div>
      ))}
      {end}
    </div>
  );
});

const AuditLineV1 = memo(function AuditLineV1({
  event,
  time,
  record,
  onOpen,
}: Readonly<{
  event: AuditEventV1;
  time: string;
  record: boolean;
  onOpen: ((event: AuditEventV1) => void) | null;
}>) {
  const { label, icon: Icon, tone } = AUDIT_EVENTS_V1[event.kind];
  const result = AUDIT_RESULTS_V1[event.result];
  // Only what went wrong colours its line.
  const wrong = event.result === 'success' ? undefined : result.tone;
  const reason = auditReasonLineV1(event.detail) ?? auditChangeV1(event.detail);
  const device = auditDeviceV1(event.detail?.device);
  const actor = auditActorV1(event);
  return (
    <li className="pa-audit-line" data-tone={wrong}>
      <time dateTime={event.at}>{time}</time>
      <span className="desk-icon" data-tone={wrong ?? tone} aria-hidden="true">
        <Icon size={13} />
      </span>
      {onOpen ? (
        <button
          type="button"
          className="pa-audit-line__event"
          aria-label={`Detalhes: ${label}, ${time}`}
          onClick={() => onOpen(event)}
        >
          {label}
        </button>
      ) : (
        <strong className="pa-audit-line__event">{label}</strong>
      )}
      <small className="pa-audit-line__result" data-plain={(!wrong && !reason) || undefined}>
        {result.label}
        {reason ? ` · ${reason}` : null}
      </small>
      {record ? null : (
        <span className="pa-audit-line__subject">
          <AuditSubjectV1 event={event} />
        </span>
      )}
      <span className="pa-audit-line__actor" data-own={actor.own || undefined}>
        {actor.name}
      </span>
      {device ? <small className="pa-audit-line__device">{device}</small> : null}
    </li>
  );
});

/** In place of the photo: everybody of a scope, or a student whose account is gone. */
const SUBJECT_ICONS_V1 = { school: School, shift: Clock, class: UsersRound, account: UserRound };

function AuditSubjectV1({ event }: Readonly<{ event: AuditEventV1 }>) {
  const { accountId, scope, entities } = event;
  const { everybody, name } = auditSubjectV1(event);
  if (!accountId || !entities?.subjectName) {
    const Icon = SUBJECT_ICONS_V1[everybody ? scope.kind : 'account'];
    return (
      <DeskPersonV1
        photo={
          <span className="desk-icon" aria-hidden="true">
            <Icon size={14} />
          </span>
        }
        name={name}
        note={entities?.classLabel}
      />
    );
  }
  return (
    <StudentNameV1
      accountId={accountId}
      name={name}
      // An event may predate a class change: its record opens by the student.
      parentScope={{ kind: 'school', academicYear: scope.academicYear }}
    >
      <DeskPersonV1
        photo={<StudentAvatarV1 academicYear={scope.academicYear} id={accountId} />}
        name={name}
        note={entities.classLabel}
      />
    </StudentNameV1>
  );
}
