import { useState } from 'react';
import { Button } from '@heroui/react';
import { CalendarClock, ClipboardPen, LockKeyholeOpen, PencilLine } from 'lucide-react';
import {
  TERM_POINTS_V1,
  type MissingV1,
  type ReleaseV1,
  type TermIdV1,
  type TermV1,
} from '../../../shared/teachers/panel-v1';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskGroupV1,
  DeskPanelV1,
  DeskTableV1,
  DeskV1,
  DeskValueV1,
} from '../../shared/ui/desk-v1';
import { DayFieldV1 } from '../../shared/ui/day-field-v1';
import { byCode, shortDay, usePanel } from './panel-data';
import { Line, NumberBox, numberIn, Pick, written } from './parts';

const TERMS: readonly { id: `${TermIdV1}`; name: string }[] = [
  { id: '1', name: '1º trimestre' },
  { id: '2', name: '2º trimestre' },
  { id: '3', name: '3º trimestre' },
];
const today = () => new Date().toLocaleDateString('sv-SE');

function TermLine({ term }: Readonly<{ term: TermV1 }>) {
  const { busy, change } = usePanel();
  const [day, setDay] = useState(term.closesOn ?? '');
  const [first, setFirst] = useState(written(term.first));
  const { all, both } = TERM_POINTS_V1[term.id];
  const value = numberIn(first);
  const fits = value !== null && value > 0 && value < both;
  const changed = day !== (term.closesOn ?? '') || value !== term.first;
  return (
    <tr className="table__row desk-line">
      <th scope="row" className="table__cell">
        {TERMS[term.id - 1]!.name}
      </th>
      <td className="table__cell">
        <DayFieldV1
          className="tpanel-day"
          label={`Último dia do ${term.id}º trimestre`}
          value={day}
          onChange={setDay}
        />
      </td>
      <td className="table__cell">{written(all - both)}</td>
      <td className="table__cell">
        <NumberBox
          label={`Valor da 1ª avaliação do ${term.id}º trimestre`}
          hidden
          value={first}
          isDisabled={term.hasGrades}
          onChange={setFirst}
        />
      </td>
      <td className="table__cell">{fits ? written(both - value) : '–'}</td>
      <td className="table__cell">{written(all)}</td>
      <td className="table__cell">
        <Button
          size="sm"
          variant="primary"
          isDisabled={!changed || !fits || busy}
          onPress={() =>
            void change({ operation: 'term', term: term.id, closesOn: day || null, first: value! })
          }
        >
          Salvar
        </Button>
      </td>
    </tr>
  );
}

function Releases() {
  const { panel, busy, change } = usePanel();
  const classes = [...panel.classes].sort(byCode);
  const [classId, setClassId] = useState<string | null>(null);
  const [subject, setSubject] = useState<string | null>(null);
  const [term, setTerm] = useState<`${TermIdV1}` | null>(null);
  const [until, setUntil] = useState('');
  const codeOf = (item: ReleaseV1 | MissingV1) =>
    classes.find(({ id }) => id === item.classId)?.code ?? item.classId;
  const release = async () => {
    const saved = await change({
      operation: 'release',
      classId: classId!,
      subject: subject!,
      term: Number(term) as TermIdV1,
      until,
    });
    if (saved) setSubject(null);
  };
  return (
    <DeskCardV1 icon={LockKeyholeOpen} title="Correções liberadas" count={panel.releases.length}>
      <div className="tpanel-form">
        <Pick
          label="Turma"
          items={classes.map(({ id, code }) => ({ id, name: code }))}
          value={classId}
          empty="Escolher"
          onChange={setClassId}
        />
        <Pick
          label="Matéria"
          items={(classes.find(({ id }) => id === classId)?.offers ?? []).map((offer) => ({
            id: offer.subject,
            name: offer.subject,
          }))}
          value={subject}
          empty="Escolher"
          isDisabled={!classId}
          onChange={setSubject}
        />
        <Pick label="Trimestre" items={TERMS} value={term} empty="Escolher" onChange={setTerm} />
        <DayFieldV1 className="tpanel-day" label="Até" value={until} onChange={setUntil} />
        <Button
          variant="primary"
          isDisabled={!classId || !subject || !term || until < today() || busy}
          onPress={() => void release()}
        >
          Liberar
        </Button>
      </div>
      {panel.releases.length ? (
        <ul className="tpanel-lines">
          {panel.releases.map(({ until: last, ...item }) => (
            <Line
              key={`${item.classId} ${item.subject} ${item.term}`}
              remove={`Encerrar a correção de ${item.subject} do ${codeOf({ ...item, until: last })}`}
              onRemove={() => void change({ operation: 'unrelease', ...item })}
            >
              <strong>
                {codeOf({ ...item, until: last })} · {item.subject}
              </strong>
              <small>
                {item.term}º trimestre, até {shortDay(last)}
              </small>
            </Line>
          ))}
        </ul>
      ) : null}
    </DeskCardV1>
  );
}

export function GradingSection() {
  const { panel, busy, change } = usePanel();
  const missing = [...panel.missing].sort((a, b) => b.count - a.count);
  return (
    <DeskV1
      panel={
        <DeskPanelV1 icon={ClipboardPen} title="Lançamento" note={`Notas de ${panel.year}`}>
          <DeskGroupV1 label="De onde vêm as notas" columns={2}>
            <DeskChoiceV1<'portal' | 'planilhas'>
              label="De onde vêm as notas"
              strong
              value={panel.source}
              disabled={panel.sourceLocked || busy}
              onChange={(source) => void change({ operation: 'source', source })}
              items={[
                { id: 'portal', label: 'Portal' },
                { id: 'planilhas', label: 'Planilhas' },
              ]}
            />
          </DeskGroupV1>
        </DeskPanelV1>
      }
    >
      <DeskCardV1 icon={CalendarClock} title="Trimestres">
        <div className="tpanel-terms">
          <DeskTableV1
            label="Trimestres"
            region="Prazo e valores de cada trimestre"
            columns={[
              'Trimestre',
              'Lançar até',
              'Atividades',
              '1ª avaliação',
              'Simulado',
              'Total',
              'Ação',
            ]}
          >
            {panel.terms.map((term) => (
              <TermLine key={`${term.id} ${term.closesOn} ${term.first}`} term={term} />
            ))}
          </DeskTableV1>
        </div>
      </DeskCardV1>
      <div className="tpanel-two">
        <DeskCardV1
          icon={PencilLine}
          tone={missing.length ? 'warning' : 'neutral'}
          title="Notas que faltam"
          count={missing.reduce((sum, { count }) => sum + count, 0)}
        >
          {missing.length ? (
            <ul className="tpanel-lines">
              {missing.map((item) => (
                <li key={`${item.classId} ${item.subject} ${item.term}`}>
                  <span>
                    <strong>
                      {panel.classes.find(({ id }) => id === item.classId)?.code} · {item.subject}
                    </strong>
                    <small>{item.term}º trimestre</small>
                  </span>
                  <DeskValueV1 tone="warning">{item.count}</DeskValueV1>
                </li>
              ))}
            </ul>
          ) : (
            <DeskEmptyV1 icon={PencilLine}>Nenhuma nota faltando.</DeskEmptyV1>
          )}
        </DeskCardV1>
        <Releases />
      </div>
    </DeskV1>
  );
}
