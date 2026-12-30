import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Button } from '@heroui/react';
import { History } from 'lucide-react';
import type { MarkHistoryV1, WrittenMarkV1 } from '../../../shared/teachers/panel-v1';
import {
  DeskCardV1,
  DeskEmptyV1,
  DeskLinesSkeletonV1,
  DeskTableV1,
  DeskValueV1,
} from '../../shared/ui/desk-v1';
import { askHistory, byCode, usePanel } from './panel-data';
import { Pick, written } from './parts';

const ALL = 'todas';
const mark = (value: WrittenMarkV1) => {
  if (value === null) return '–';
  if (value === 'NF') return 'Não fez';
  return value === 'NC' ? 'Faltou' : written(value);
};
const when = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

/** Who typed or changed each grade in the portal, and what it was before. */
export function MarkHistory() {
  const { panel } = usePanel();
  const [classId, setClassId] = useState(ALL);
  const [subject, setSubject] = useState(ALL);
  const [found, setFound] = useState<{ lines: MarkHistoryV1[]; more: boolean } | null>(null);
  const [failed, setFailed] = useState(false);
  /** An answer of a choice no longer on screen is left out. */
  const asked = useRef(0);
  const ask = useCallback(
    async (before: MarkHistoryV1[]) => {
      asked.current += 1;
      const mine = asked.current;
      setFailed(false);
      try {
        const page = await askHistory(panel.year, {
          turma: classId === ALL ? null : classId,
          materia: subject === ALL ? null : subject,
          antes: before.at(-1)?.id ?? null,
        });
        if (mine === asked.current) setFound({ ...page, lines: [...before, ...page.lines] });
      } catch {
        if (mine === asked.current) setFailed(true);
      }
    },
    [panel.year, classId, subject],
  );
  useEffect(() => {
    setFound(null);
    void ask([]);
  }, [ask]);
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
      {failed ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Não foi possível ler o histórico.</Alert.Title>
          </Alert.Content>
          <Button size="sm" variant="secondary" onPress={() => void ask(found?.lines ?? [])}>
            Tentar de novo
          </Button>
        </Alert>
      ) : null}
      {found?.lines.length ? (
        <DeskTableV1
          label="Histórico das notas"
          region="Quem mudou cada nota"
          columns={['Quando', 'Quem', 'Turma', 'Avaliação', 'Aluno', 'Antes', 'Depois']}
        >
          {found.lines.map((line) => (
            <tr key={line.id} className="table__row desk-line">
              <td className="table__cell">{when(line.at)}</td>
              <td className="table__cell">
                {line.by}
                {line.office ? (
                  <small className="tpanel-office"> no lugar do professor</small>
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
      ) : null}
      {found && !found.lines.length ? (
        <DeskEmptyV1 icon={History}>Nenhuma nota lançada no portal.</DeskEmptyV1>
      ) : null}
      {found || failed ? null : <DeskLinesSkeletonV1 lines={4} />}
      {found?.more ? (
        <Button size="sm" variant="secondary" onPress={() => void ask(found.lines)}>
          Mostrar mais
        </Button>
      ) : null}
    </DeskCardV1>
  );
}
