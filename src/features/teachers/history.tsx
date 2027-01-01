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
/** `isOfOne`: they are all of the same person, whose name is above them. */
function Lines({
  pages,
  isOfOne = false,
}: Readonly<{ pages: ReturnType<typeof useMarkHistory>; isOfOne?: boolean }>) {
  const columns = ['Quando', 'Quem', 'Turma', 'Avaliação', 'Aluno', 'Antes', 'Depois'];
  return (
    <PagedLines
      pages={pages}
      icon={History}
      empty="Nenhuma nota lançada no portal."
      failed="Não foi possível ler o histórico."
    >
      {(lines) => (
        <DeskTableV1
          label="Histórico das notas"
          region="Quem mudou cada nota"
          columns={isOfOne ? columns.filter((name) => name !== 'Quem') : columns}
        >
          {lines.map((line) => (
            <tr key={line.id} className="table__row desk-line">
              <td className="table__cell">{when(line.at)}</td>
              {isOfOne ? null : (
                <td className="table__cell">
                  {line.by}
                  {line.office ? (
                    <small className="tpanel-office"> no lugar do professor</small>
                  ) : null}
                </td>
              )}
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
  );
}
/** Each grade a teacher typed or changed. */
export const MarksOf = ({ oid }: Readonly<{ oid: string }>) => (
  <Lines pages={useMarkHistory({ professor: oid })} isOfOne />
);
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
      <Lines pages={pages} />
    </DeskCardV1>
  );
}
