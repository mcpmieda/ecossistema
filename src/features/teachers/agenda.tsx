import { useState } from 'react';
import { Button, Input, Label, TextField } from '@heroui/react';
import { CalendarDays, Clapperboard, Megaphone, Projector } from 'lucide-react';
import {
  DeskCardV1,
  DeskEmptyV1,
  DeskGroupV1,
  DeskPanelV1,
  DeskTableV1,
  DeskV1,
} from '../../shared/ui/desk-v1';
import { DayFieldV1 } from '../../shared/ui/day-field-v1';
import type { BookingV1 } from '../../../shared/teachers/panel-v1';
import { shortDay, today, usePanel } from './panel-data';
import { Confirm, Line, nameOf, Toggle } from './parts';

const weekday = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'long' }).split('-')[0]!;

function Notices() {
  const { panel, busy, change } = usePanel();
  const [text, setText] = useState('');
  const [until, setUntil] = useState('');
  const send = async () => {
    if (await change({ operation: 'notice', text: text.trim(), until })) setText('');
  };
  return (
    <DeskCardV1 icon={Megaphone} title="Avisos" count={panel.notices.length}>
      <div className="tpanel-form">
        <TextField className="tpanel-text" value={text} onChange={setText} maxLength={160}>
          <Label>Aviso</Label>
          <Input />
        </TextField>
        <DayFieldV1 className="tpanel-day" label="Mostrar até" value={until} onChange={setUntil} />
        <Button
          variant="primary"
          isDisabled={!text.trim() || until < today() || busy}
          onPress={() => void send()}
        >
          Publicar
        </Button>
      </div>
      {panel.notices.length ? (
        <ul className="tpanel-lines">
          {panel.notices.map((notice) => (
            <Line
              key={notice.id}
              remove={`Tirar o aviso: ${notice.text}`}
              onRemove={() => void change({ operation: 'unnotice', id: notice.id })}
            >
              <strong>{notice.text}</strong>
              <small>até {shortDay(notice.until)}</small>
            </Line>
          ))}
        </ul>
      ) : null}
    </DeskCardV1>
  );
}

export function AgendaSection() {
  const { panel, busy, change } = usePanel();
  const [asked, setAsked] = useState<BookingV1 | null>(null);
  const thingOf = (item: BookingV1) => panel.resources.find(({ id }) => id === item.resource);
  const bookings = [...panel.bookings].sort(
    (a, b) => a.day.localeCompare(b.day) || a.shift.localeCompare(b.shift) || a.lesson - b.lesson,
  );
  return (
    <DeskV1
      panel={
        <DeskPanelV1 icon={CalendarDays} title="Agenda" note="O que os professores reservam">
          <DeskGroupV1 label="Pode ser reservado">
            <div className="tpanel-toggles">
              {panel.resources.map(({ id, name, active }) => (
                <Toggle
                  key={id}
                  label={name}
                  value={active}
                  isDisabled={busy}
                  onChange={(on) => void change({ operation: 'resource', id, active: on })}
                />
              ))}
            </div>
          </DeskGroupV1>
        </DeskPanelV1>
      }
    >
      <DeskCardV1 icon={CalendarDays} title="Reservas" count={bookings.length}>
        {bookings.length ? (
          <DeskTableV1
            label="Reservas"
            region="Próximas reservas"
            columns={['Dia', 'Aula', 'Reserva', 'Turma', 'Professor', 'Ação']}
          >
            {bookings.map((item) => {
              const resource = thingOf(item);
              const Icon = resource?.kind === 'sala' ? Clapperboard : Projector;
              return (
                <tr key={item.id} className="table__row desk-line">
                  <td className="table__cell">
                    {weekday(item.day)}, {shortDay(item.day)}
                  </td>
                  <td className="table__cell">
                    {item.lesson}ª da {item.shift === 'M' ? 'manhã' : 'tarde'}
                  </td>
                  <td className="table__cell">
                    <span className="tpanel-resource">
                      <Icon size={16} aria-hidden="true" />
                      {resource?.name}
                    </span>
                  </td>
                  <td className="table__cell">
                    {panel.classes.find(({ id }) => id === item.classId)?.code}
                  </td>
                  <td className="table__cell">{nameOf(panel.teachers, item.oid)}</td>
                  <td className="table__cell">
                    <Button
                      size="sm"
                      variant="ghost"
                      isDisabled={busy}
                      aria-label={`Cancelar ${resource?.name} de ${shortDay(item.day)}`}
                      onPress={() => setAsked(item)}
                    >
                      Cancelar
                    </Button>
                  </td>
                </tr>
              );
            })}
          </DeskTableV1>
        ) : (
          <DeskEmptyV1 icon={CalendarDays}>Nenhuma reserva.</DeskEmptyV1>
        )}
      </DeskCardV1>
      <Notices />
      {asked ? (
        <Confirm
          title={`Cancelar ${thingOf(asked)?.name}?`}
          yes="Cancelar reserva"
          onYes={() => void change({ operation: 'unbook', id: asked.id })}
          onClose={() => setAsked(null)}
        >
          {nameOf(panel.teachers, asked.oid)} reservou para {weekday(asked.day)},{' '}
          {shortDay(asked.day)}, e não recebe aviso do cancelamento.
        </Confirm>
      ) : null}
    </DeskV1>
  );
}
