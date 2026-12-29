import { useMemo, useState } from 'react';
import { SearchField } from '@heroui/react';
import { ExternalLink, Link2, UserRoundCheck, UserRoundX, UsersRound } from 'lucide-react';
import type { TeacherV1 } from '../../../shared/teachers/panel-v1';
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
import { byName, teachingOf, usePanel } from './panel-data';
import { Pick, TeacherAvatar, Toggle } from './parts';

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

/** The Smecel's teachers whose name is of no account, for somebody to say who they are. */
function ToLink() {
  const { panel, busy, change } = usePanel();
  const waiting = panel.smecel.filter(({ oid }) => oid === null);
  const taken = new Set(panel.smecel.map(({ oid }) => oid));
  const accounts = panel.teachers
    .filter(({ oid }) => !taken.has(oid))
    .sort(byName)
    .map(({ oid, name }) => ({ id: oid, name }));
  if (!waiting.length) return null;
  return (
    <DeskCardV1 icon={Link2} tone="warning" title="Quem é no Smecel" count={waiting.length}>
      <ul className="tpanel-lines">
        {waiting.map(({ code, name }) => (
          <li key={code}>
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
              value={null}
              empty="Escolher"
              isDisabled={busy}
              onChange={(oid) => void change({ operation: 'link', code, oid })}
            />
          </li>
        ))}
      </ul>
    </DeskCardV1>
  );
}

function PersonLine({ teacher }: Readonly<{ teacher: TeacherV1 }>) {
  const { panel, busy, change } = usePanel();
  const teaching = teachingOf(panel, teacher);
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
            href={teachersPortalOfV1(teacher.oid)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Abrir o portal de ${teacher.name}`}
            title="Ver e lançar no lugar do professor"
          >
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        ) : null}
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
          tone={panel.smecel.some(({ oid }) => oid === null) ? 'warning' : 'neutral'}
          label="Para ligar ao Smecel"
          value={panel.smecel.filter(({ oid }) => oid === null).length}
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
