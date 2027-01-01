import { useState } from 'react';
import { History } from 'lucide-react';
import type { WrittenMarkV1 } from '../../../shared/teachers/panel-v1';
import { DeskCardV1, DeskTableV1, DeskValueV1 } from '../../shared/ui/desk-v1';
import { byCode, useMarkHistory, usePanel } from './panel-data';
import { PagedLines, Pick, when, written } from './parts';

const ALL = 'todas';
const mark = (value: WrittenMarkV1) => {
  if (value === null) return '–';
  if (value === 'NF') return 'Não fez';
  return value === 'NC' ? 'Faltou' : written(value);
};
const SAYS = {
  icon: History,
  empty: 'Nenhuma nota lançada no portal.',
  failed: 'Não foi possível ler o histórico.',
} as const;
/** Each grade a teacher typed or changed, in columns a phone has room for. */
export function MarksOf({ oid }: Readonly<{ oid: string }>) {
  const pages = useMarkHistory({ professor: oid });
  return (
    <PagedLines pages={pages} {...SAYS}>
      {(lines) => (
        <DeskTableV1
          label="Notas lançadas"
          region="Cada nota que o professor lançou ou mudou"
          columns={['Quando', 'Avaliação', 'Aluno', 'Nota']}
        >
          {lines.map(({ id, at, code, subject, part, term, student, before, after }) => (
            <tr key={id} className="table__row desk-line">
              <td className="table__cell">{when(at)}</td>
              <td className="table__cell">
                {code} · {subject}
                <small className="tpanel-note">
                  {part}, {term}º tri
                </small>
              </td>
              <td className="table__cell">{student}</td>
              <td className="table__cell">
                <DeskValueV1 tone={after === null ? 'warning' : 'accent'}>
                  {mark(after)}
                </DeskValueV1>
                {before === null ? null : (
                  <small className="tpanel-note">antes: {mark(before)}</small>
                )}
              </td>
            </tr>
          ))}
        </DeskTableV1>
      )}
    </PagedLines>
  );
}
/** Who typed or changed each grade in the portal, and what it was before. */
export function MarkHistory() {
  const { panel } = usePanel();
  const [classId, setClassId] = useState(ALL);
  const [subject, setSubject] = useState(ALL);
  const pages = useMarkHistory({
    turma: classId === ALL ? undefined : classId,
    materia: subject === ALL ? undefined : subject,
  });
  const classes = [...panel.classes].sort(byCode);
  const subjectsOf = (group: string) =>
    [
      ...new Set(
        classes
          .filter(({ id }) => group === ALL || id === group)
          .flatMap(({ offers }) => offers.map((offer) => offer.subject)),
      ),
    ].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  return (
    <DeskCardV1 icon={History} title="Histórico das notas">
      <div className="tpanel-form">
        <Pick
          label="Turma"
          items={[
            { id: ALL, name: 'Todas' },
            ...classes.map(({ id, code }) => ({ id, name: code })),
          ]}
          value={classId}
          empty="Todas"
          onChange={(id) => {
            setClassId(id);
            if (!subjectsOf(id).includes(subject)) setSubject(ALL);
          }}
        />
        <Pick
          label="Matéria"
          items={[
            { id: ALL, name: 'Todas' },
            ...subjectsOf(classId).map((name) => ({ id: name, name })),
          ]}
          value={subject}
          empty="Todas"
          onChange={setSubject}
        />
      </div>
      <PagedLines pages={pages} {...SAYS}>
        {(lines) => (
          <DeskTableV1
            label="Histórico das notas"
            region="Quem mudou cada nota"
            columns={['Quando', 'Quem', 'Turma', 'Avaliação', 'Aluno', 'Antes', 'Depois']}
          >
            {lines.map((line) => (
              <tr key={line.id} className="table__row desk-line">
                <td className="table__cell">{when(line.at)}</td>
                <td className="table__cell">
                  {line.by}
                  {line.office ? (
                    <small className="tpanel-note"> no lugar do professor</small>
                  ) : null}
                </td>
                <td className="table__cell">
                  {line.code} · {line.subject}
                </td>
                <td className="table__cell">
                  {line.part}, {line.term}º tri
                </td>
                <td className="table__cell">{line.student}</td>
                <td className="table__cell">{mark(line.before)}</td>
                <td className="table__cell">
                  <DeskValueV1 tone={line.after === null ? 'warning' : 'accent'}>
                    {mark(line.after)}
                  </DeskValueV1>
                </td>
              </tr>
            ))}
          </DeskTableV1>
        )}
      </PagedLines>
    </DeskCardV1>
  );
}
