import { Fragment, useState } from 'react';
import { ListBox, Select } from '@heroui/react';
import { Armchair, DoorOpen, School, TriangleAlert } from 'lucide-react';
import { compareSourceSubjectPresentationV1 } from '../../../shared/gradebook-contracts/source/subject-abbreviations-v1';
import {
  GODPARENTS_MOST_V1,
  SCHOOL_ROOMS_V1,
  type OfferV1,
  type SchoolClassV1,
  type ShiftV1,
} from '../../../shared/teachers/panel-v1';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskGroupV1,
  DeskPanelV1,
  DeskStatsV1,
  DeskStatV1,
  DeskTableV1,
  DeskV1,
  DeskValueV1,
} from '../../shared/ui/desk-v1';
import { byCode, byName, crowdedRooms, usePanel } from './panel-data';
import { Pick } from './parts';

const SHIFTS = { M: 'Manhã', T: 'Tarde' } as const;
type Shown = ShiftV1 | 'todos';
const ROOMS = SCHOOL_ROOMS_V1.map((room) => ({ id: String(room), name: `Sala ${room}` }));
/** Of a room, by how many classes are in it; more than one is too many. */
const ROOM_STATES = ['free', 'used'] as const;

/** Who teaches it, by the name the Smecel has, or what is wrong. */
function OfferCell({ offer }: Readonly<{ offer: OfferV1 | undefined }>) {
  const { panel } = usePanel();
  const names = (offer?.teachers ?? []).map((code) => {
    const item = panel.smecel.find((teacher) => teacher.code === code);
    const account = panel.teachers.find(({ oid }) => oid === item?.oid);
    return { name: account?.name ?? item?.name ?? code, known: account !== undefined };
  });
  const [first] = names;
  if (!first) return <DeskValueV1 tone="danger">Falta</DeskValueV1>;
  if (names.length > 1)
    return (
      <span title={names.map(({ name }) => name).join(' e ')}>
        <DeskValueV1 tone="danger">{names.length} nomes</DeskValueV1>
      </span>
    );
  return (
    <span title={first.name} data-known={first.known}>
      {first.name.split(' ')[0]!.toLowerCase()}
    </span>
  );
}

/** The godparents of a class, chosen among its own teachers: what was marked goes as the list closes. */
function Godparents({ group }: Readonly<{ group: SchoolClassV1 }>) {
  const { panel, busy, change } = usePanel();
  /** What is marked, from the list opening until the school has it. */
  const [marked, setMarked] = useState<readonly string[] | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const chosen = marked ?? group.godparents;
  const codes = new Set(group.offers.flatMap(({ teachers }) => teachers));
  const accounts = new Set(
    panel.smecel.filter(({ code }) => codes.has(code)).map(({ oid }) => oid),
  );
  const teachers = panel.teachers.filter(({ oid }) => accounts.has(oid)).sort(byName);
  const names = chosen.flatMap((oid) => teachers.find((one) => one.oid === oid)?.name ?? []);
  const open = () => {
    setHasFailed(false);
    setMarked(group.godparents);
  };
  const close = async () => {
    const { id: classId, godparents: before } = group;
    if (chosen.join() !== before.join())
      setHasFailed(!(await change({ operation: 'godparents', classId, before, oids: chosen })));
    setMarked(null);
  };
  return (
    <>
      <Select
        className="tpanel-pick"
        aria-label={`Padrinhos do ${group.code}`}
        selectionMode="multiple"
        value={[...chosen]}
        disabledKeys={
          chosen.length < GODPARENTS_MOST_V1
            ? []
            : teachers.map(({ oid }) => oid).filter((oid) => !chosen.includes(oid))
        }
        isDisabled={busy || !teachers.length}
        onOpenChange={(isOpen) => (isOpen ? open() : void close())}
        onChange={(keys) => setMarked(keys.map(String))}
      >
        <Select.Trigger>
          <Select.Value>
            <span title={names.join(', ') || undefined}>
              {names.map((name) => name.split(' ')[0]).join(', ') || 'Ninguém'}
            </span>
          </Select.Value>
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {teachers.map(({ oid, name }) => (
              <ListBox.Item key={oid} id={oid} textValue={name}>
                {name}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
      {hasFailed ? <small role="alert">Não salvo. Confira e escolha de novo.</small> : null}
    </>
  );
}

export function ClassesSection() {
  const { panel, busy, change } = usePanel();
  const [shown, setShown] = useState<Shown>('todos');
  /** A room has a class in the morning and another in the afternoon: each shift has a block of its own. */
  const shifts = (['M', 'T'] as const)
    .filter((shift) => shown === 'todos' || shown === shift)
    .map((shift) => ({
      shift,
      classes: panel.classes.filter((item) => item.shift === shift).sort(byCode),
    }));
  const crowded = crowdedRooms(panel.classes);
  const subjects = [
    ...new Set(panel.classes.flatMap(({ offers }) => offers.map(({ subject }) => subject))),
  ].sort(compareSourceSubjectPresentationV1);
  const offers = panel.classes.flatMap((item) => item.offers);
  const without = offers.filter(({ teachers }) => !teachers.length).length;
  const doubled = offers.filter(({ teachers }) => teachers.length > 1).length;
  const roomless = panel.classes.filter(({ room }) => room === null).length;
  return (
    <DeskV1
      panel={
        <DeskPanelV1
          icon={School}
          title="Turmas e salas"
          note={`${panel.classes.length} turmas em ${SCHOOL_ROOMS_V1.length} salas`}
        >
          <DeskGroupV1 label="Turno" columns={3}>
            <DeskChoiceV1<Shown>
              label="Turno"
              strong
              value={shown}
              onChange={setShown}
              items={[
                { id: 'todos', label: 'Todos' },
                { id: 'M', label: SHIFTS.M },
                { id: 'T', label: SHIFTS.T },
              ]}
            />
          </DeskGroupV1>
          {shifts.map(({ shift, classes }) => (
            <DeskGroupV1 key={shift} label={`Salas da ${SHIFTS[shift].toLowerCase()}`}>
              <ul className="tpanel-rooms">
                {SCHOOL_ROOMS_V1.map((room) => {
                  const here = classes.filter((item) => item.room === room);
                  return (
                    <li key={room} data-state={ROOM_STATES[here.length] ?? 'crowded'}>
                      <small>Sala {room}</small>
                      <strong>{here.map(({ code }) => code).join(' e ') || '–'}</strong>
                    </li>
                  );
                })}
              </ul>
            </DeskGroupV1>
          ))}
        </DeskPanelV1>
      }
    >
      <DeskStatsV1 label="Para resolver">
        <DeskStatV1
          icon={TriangleAlert}
          tone={without ? 'danger' : 'neutral'}
          label="Matérias sem professor"
          value={without}
        />
        <DeskStatV1
          icon={TriangleAlert}
          tone={doubled ? 'danger' : 'neutral'}
          label="Com mais de um professor"
          value={doubled}
        />
        <DeskStatV1
          icon={DoorOpen}
          tone={roomless + crowded.size ? 'warning' : 'neutral'}
          label="Turmas sem sala ou juntas"
          value={roomless + crowded.size}
        />
      </DeskStatsV1>
      <DeskCardV1
        icon={School}
        title="Turmas"
        count={shifts.reduce((many, { classes }) => many + classes.length, 0)}
      >
        <div className="tpanel-grid">
          <DeskTableV1
            label="Turmas"
            region="Salas e professores de cada turma"
            columns={['Turma', 'Sala', ...subjects]}
          >
            {shifts.map(({ shift, classes }) => (
              <Fragment key={shift}>
                <tr className="table__row tpanel-shift">
                  <th scope="colgroup" colSpan={subjects.length + 2} className="table__cell">
                    <strong>{SHIFTS[shift]}</strong>
                  </th>
                </tr>
                {classes.map((item) => (
                  <tr key={item.id} className="table__row desk-line">
                    <th scope="row" className="table__cell">
                      {item.code}
                    </th>
                    <td className="table__cell">
                      <Pick
                        label={`Sala do ${item.code}`}
                        hidden
                        items={ROOMS}
                        value={item.room === null ? null : String(item.room)}
                        empty="Escolher"
                        tone={item.room === null || crowded.has(item.id) ? 'warning' : undefined}
                        isDisabled={busy}
                        onChange={(room) =>
                          void change({ operation: 'room', classId: item.id, room: Number(room) })
                        }
                      />
                    </td>
                    {subjects.map((subject) => (
                      <td key={subject} className="table__cell">
                        <OfferCell offer={item.offers.find((offer) => offer.subject === subject)} />
                      </td>
                    ))}
                  </tr>
                ))}
              </Fragment>
            ))}
          </DeskTableV1>
        </div>
      </DeskCardV1>
      <DeskCardV1
        icon={Armchair}
        title="Padrinhos de turma"
        note="Até três por turma. Só eles mudam os alunos de lugar no Mapa de Sala; sem padrinho, ninguém muda. Até a primeira mudança, vale a ordem alfabética."
      >
        <ul className="tpanel-godparents">
          {shifts
            .flatMap(({ classes }) => classes)
            .map((item) => (
              <li key={item.id}>
                <strong>{item.code}</strong>
                <Godparents group={item} />
              </li>
            ))}
        </ul>
      </DeskCardV1>
    </DeskV1>
  );
}
