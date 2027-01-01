import { useMemo, useState } from 'react';
import { Button, SearchField } from '@heroui/react';
import { ExternalLink, Link2, Unlink2, UserRoundCheck, UserRoundX, UsersRound } from 'lucide-react';
import { normalizeStudentNameV1 as normal } from '../../../shared/student-identity/reconciliation-normalization-v1';
import type {
  SmecelTeacherV1,
  TeachersPanelV1,
  TeacherV1,
} from '../../../shared/teachers/panel-v1';
import { teachersPortalOfV1 } from '../../../shared/teachers/portal-v1';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskGroupV1,
  DeskPanelV1,
  DeskPersonV1,
  DeskStatsV1,
  DeskStatV1,
  DeskTableV1,
  DeskV1,
  DeskValueV1,
} from '../../shared/ui/desk-v1';
import { inThisYearV1 } from '../../shared/test-year/test-year-v1';
import { DayFieldV1 } from '../../shared/ui/day-field-v1';
import { byName, teachingOf, today, usePanel } from './panel-data';
import { Confirm, Pick, TeacherAvatar, Toggle } from './parts';

type Shown = 'todos' | 'com' | 'sem' | 'livres';
const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/gu, '')
    .toLowerCase();
const seenAt = (iso: string | null) =>
  iso === null
    ? 'Nunca entrou'
    : new Date(iso).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });

/** The Smecel's teachers whose name is of no account. */
const waitingIn = ({ smecel }: TeachersPanelV1) => smecel.filter(({ oid }) => oid === null);

/** One of them, for somebody to say who it is. */
function LinkLine({
  smecel: { code, name },
  accounts,
}: Readonly<{ smecel: SmecelTeacherV1; accounts: readonly { id: string; name: string }[] }>) {
  const { panel, busy, change } = usePanel();
  const [oid, setOid] = useState<string | null>(null);
  return (
    <li>
      <span>
        <strong>{name}</strong>
        <small>
          {panel.classes
            .filter(({ offers }) => offers.some(({ teachers }) => teachers.includes(code)))
            .map((item) => item.code)
            .join(', ')}
        </small>
      </span>
      <Pick
        label={`Conta de ${name}`}
        hidden
        items={accounts}
        value={oid}
        empty="Escolher"
        isDisabled={busy}
        onChange={setOid}
      />
      <Button
        size="sm"
        isDisabled={oid === null || busy}
        onPress={() => void change({ operation: 'link', code, oid })}
      >
        Ligar
      </Button>
    </li>
  );
}

function ToLink() {
  const { panel } = usePanel();
  const waiting = waitingIn(panel);
  const taken = new Set(panel.smecel.map(({ oid }) => oid));
  const accounts = panel.teachers
    .filter(({ oid }) => !taken.has(oid))
    .sort(byName)
    .map(({ oid, name }) => ({ id: oid, name }));
  if (!waiting.length) return null;
  return (
    <DeskCardV1 icon={Link2} tone="warning" title="Quem é no Smecel" count={waiting.length}>
      <ul className="tpanel-lines">
        {waiting.map((item) => (
          <LinkLine key={item.code} smecel={item} accounts={accounts} />
        ))}
      </ul>
    </DeskCardV1>
  );
}

/** Undoes a link somebody made: one between equal names is made again by itself. */
function Unlink({ teacher, smecel }: Readonly<{ teacher: TeacherV1; smecel: SmecelTeacherV1 }>) {
  const { busy, change } = usePanel();
  const [asked, setAsked] = useState(false);
  const label = `Desligar de ${smecel.name}, do Smecel`;
  return (
    <>
      <Button
        isIconOnly
        size="sm"
        variant="ghost"
        aria-label={label}
        isDisabled={busy}
        onPress={() => setAsked(true)}
      >
        <Unlink2 size={16} aria-hidden="true" />
      </Button>
      {asked ? (
        <Confirm
          title={`Desligar ${teacher.name}?`}
          yes="Desligar"
          onYes={() => void change({ operation: 'link', code: smecel.code, oid: null })}
          onClose={() => setAsked(false)}
        >
          Esta conta deixa de ver as turmas de {smecel.name}. As notas já lançadas ficam.
        </Confirm>
      ) : null}
    </>
  );
}

/** The day from which the portal opens on a year: before it, on the one before. */
function YearLine({
  year,
  since,
  isOpen,
}: Readonly<{ year: number; since: string; isOpen: boolean }>) {
  const { busy, change } = usePanel();
  const [day, setDay] = useState(since);
  const fits = [year - 1, year].includes(Number(day.slice(0, 4)));
  return (
    <li>
      <span>
        <strong>{year}</strong>
        {day === since ? (
          <small>{isOpen ? 'Aberto desde' : 'Entra em'}</small>
        ) : (
          <Button
            size="sm"
            isDisabled={!fits || busy}
            onPress={() => void change({ operation: 'since', year, since: day })}
          >
            Salvar
          </Button>
        )}
      </span>
      <DayFieldV1
        className="tpanel-day"
        label={`Dia em que o portal abre em ${year}`}
        value={day}
        isRequired
        onChange={setDay}
      />
    </li>
  );
}
/** Which year the teachers' portal opens on, and from when. */
function PortalYears() {
  const { panel, busy, change } = usePanel();
  const open = panel.portalYears.find(({ since }) => since <= today())?.year ?? 0;
  return (
    <DeskGroupV1 label="Ano do portal">
      <ul className="tpanel-lines tpanel-years">
        {panel.portalYears
          .filter(({ year }) => year >= open)
          .map(({ year, since }) => (
            <YearLine key={`${year} ${since}`} year={year} since={since} isOpen={year === open} />
          ))}
      </ul>
      <Toggle
        label="Ver anos anteriores"
        value={panel.pastYears}
        isDisabled={busy}
        onChange={(on) => void change({ operation: 'past-years', on })}
      />
    </DeskGroupV1>
  );
}

function PersonLine({ teacher }: Readonly<{ teacher: TeacherV1 }>) {
  const { panel, busy, change } = usePanel();
  const teaching = teachingOf(panel, teacher);
  const linked = panel.smecel.filter(
    ({ oid, name }) => oid === teacher.oid && normal(name) !== normal(teacher.name),
  );
  return (
    <tr className="table__row desk-line">
      <td className="table__cell">
        <DeskPersonV1
          photo={<TeacherAvatar oid={teacher.oid} name={teacher.name} />}
          name={teacher.name}
          note={teacher.email}
        />
      </td>
      <td className="table__cell tpanel-teaching">
        {teaching.length ? (
          teaching.map(({ subject, classes }) => (
            <span key={subject}>
              <b>{subject}</b> {classes.join(' ')}
            </span>
          ))
        ) : (
          <DeskValueV1 tone="warning">Sem turma</DeskValueV1>
        )}
      </td>
      <td className="table__cell desk-extra">{seenAt(teacher.lastSeen)}</td>
      <td className="table__cell">
        {teaching.length ? (
          <a
            className="button button--sm button--ghost button--icon-only"
            href={inThisYearV1(teachersPortalOfV1(teacher.oid, panel.year))}
            target="_blank"
            rel="noreferrer"
            aria-label={`Abrir o portal de ${teacher.name}`}
            title={`Ver ${panel.source === 'portal' ? 'e lançar ' : ''}no lugar do professor`}
          >
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        ) : null}
        {linked.map((item) => (
          <Unlink key={item.code} teacher={teacher} smecel={item} />
        ))}
      </td>
      <td className="table__cell">
        <Toggle
          label={`Acesso de ${teacher.name}`}
          hidden
          value={teacher.access}
          isDisabled={busy}
          onChange={(access) => void change({ operation: 'access', oid: teacher.oid, access })}
        />
      </td>
    </tr>
  );
}

export function PeopleSection() {
  const { panel, busy, change } = usePanel();
  const [shown, setShown] = useState<Shown>('todos');
  const [text, setText] = useState('');
  const free = useMemo(
    () => new Set(panel.teachers.filter((item) => !teachingOf(panel, item).length)),
    [panel],
  );
  const withAccess = panel.teachers.filter(({ access }) => access).length;
  const waiting = waitingIn(panel).length;
  const people = panel.teachers
    .filter((item) => {
      if (shown === 'livres') return free.has(item);
      return shown === 'todos' || item.access === (shown === 'com');
    })
    .filter(({ name }) => plain(name).includes(plain(text.trim())))
    .sort(byName);
  return (
    <DeskV1
      panel={
        <DeskPanelV1 icon={UsersRound} title="Professores" note={`Ano letivo ${panel.year}`}>
          <DeskGroupV1>
            <Toggle
              label="Portal do Professor ligado"
              value={panel.open}
              isDisabled={busy}
              onChange={(open) => void change({ operation: 'open', open })}
            />
          </DeskGroupV1>
          <PortalYears />
          <DeskGroupV1>
            <SearchField aria-label="Nome do professor" value={text} onChange={setText}>
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input placeholder="Nome do professor" />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
          </DeskGroupV1>
          <DeskGroupV1 label="Mostrar" columns={2}>
            <DeskChoiceV1<Shown>
              label="Mostrar"
              value={shown}
              onChange={setShown}
              items={[
                { id: 'todos', label: 'Todos', count: panel.teachers.length },
                { id: 'com', label: 'Com acesso', count: withAccess },
                { id: 'sem', label: 'Sem acesso', count: panel.teachers.length - withAccess },
                { id: 'livres', label: 'Sem turma', count: free.size },
              ]}
            />
          </DeskGroupV1>
        </DeskPanelV1>
      }
    >
      <DeskStatsV1 label="Professores">
        <DeskStatV1
          icon={UserRoundCheck}
          tone="success"
          label="Com acesso"
          value={withAccess}
          note={`de ${panel.teachers.length}`}
          share={withAccess / Math.max(1, panel.teachers.length)}
        />
        <DeskStatV1
          icon={Link2}
          tone={waiting ? 'warning' : 'neutral'}
          label="Para ligar ao Smecel"
          value={waiting}
        />
        <DeskStatV1
          icon={UserRoundX}
          tone={free.size ? 'warning' : 'neutral'}
          label="Sem turma"
          value={free.size}
        />
      </DeskStatsV1>
      <ToLink />
      <DeskCardV1 icon={UsersRound} title="Professores" count={people.length}>
        {people.length ? (
          <DeskTableV1
            label="Professores"
            region="Lista de professores"
            columns={[
              'Professor',
              'Matérias e turmas',
              ['Última entrada', 'desk-extra'],
              'Portal',
              'Acesso',
            ]}
          >
            {people.map((teacher) => (
              <PersonLine key={teacher.oid} teacher={teacher} />
            ))}
          </DeskTableV1>
        ) : (
          <DeskEmptyV1 icon={UsersRound}>Nenhum professor.</DeskEmptyV1>
        )}
      </DeskCardV1>
    </DeskV1>
  );
}
