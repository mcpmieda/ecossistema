import { useState } from 'react';
import { Button } from '@heroui/react';
import {
  CalendarClock,
  ClipboardPen,
  FileSpreadsheet,
  LockKeyholeOpen,
  PencilLine,
} from 'lucide-react';
import type {
  MissingV1,
  PeriodIdV1,
  ReleaseV1,
  TeachersPanelV1,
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
import { MarkHistory } from './history';
import { byCode, shortDay, today, usePanel } from './panel-data';
import { Confirm, Line, Pick, written } from './parts';
import { SecondAssessment } from './second-assessment';

const PERIODS: readonly { id: `${PeriodIdV1}`; name: string }[] = [
  { id: '1', name: '1º trimestre' },
  { id: '2', name: '2º trimestre' },
  { id: '3', name: '3º trimestre' },
  { id: '4', name: 'Recuperação final' },
];
const nameOf = (period: PeriodIdV1) => PERIODS[period - 1]!.name;

/** Until when the grades of a trimester, or the final recoveries, are typed, and what they are worth. */
function PeriodLine({
  period,
  points,
}: Readonly<{ period: PeriodIdV1; points: Readonly<Record<string, number | null>> }>) {
  const { panel, busy, change } = usePanel();
  const closings = [...panel.terms.map(({ closesOn }) => closesOn), panel.recoveryClosesOn];
  const saved = closings[period - 1] ?? '';
  const [day, setDay] = useState(saved);
  // After the one before and before the next, in the school year.
  const fits =
    day === '' ||
    (Math.abs(Number(day.slice(0, 4)) - panel.year - 0.5) < 1 &&
      closings.every(
        (other, index) =>
          other === null ||
          index === period - 1 ||
          (index < period - 1 ? other < day : other > day),
      ));
  return (
    <tr className="table__row desk-line">
      <th scope="row" className="table__cell">
        {nameOf(period)}
      </th>
      <td className="table__cell">
        <DayFieldV1
          className="tpanel-day"
          label={`Último dia: ${nameOf(period)}`}
          value={day}
          onChange={setDay}
        />
      </td>
      {Object.entries(points).map(([part, worth]) => (
        <td key={part} className="table__cell">
          {worth === null ? '–' : written(worth)}
        </td>
      ))}
      <td className="table__cell">
        <Button
          size="sm"
          variant="primary"
          isDisabled={day === saved || !fits || busy}
          onPress={() => void change({ operation: 'term', term: period, closesOn: day || null })}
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
  const [term, setTerm] = useState<`${PeriodIdV1}` | null>(null);
  const [until, setUntil] = useState('');
  const codeOf = (item: ReleaseV1 | MissingV1) =>
    classes.find(({ id }) => id === item.classId)?.code ?? item.classId;
  const release = async () => {
    const saved = await change({
      operation: 'release',
      classId: classId!,
      subject: subject!,
      term: Number(term) as PeriodIdV1,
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
          onChange={(id) => {
            const group = classes.find((item) => item.id === id);
            setClassId(id);
            if (!group?.offers.some((offer) => offer.subject === subject)) setSubject(null);
          }}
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
        <Pick label="Trimestre" items={PERIODS} value={term} empty="Escolher" onChange={setTerm} />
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
                {nameOf(item.term)}, até {shortDay(last)}
              </small>
            </Line>
          ))}
        </ul>
      ) : null}
    </DeskCardV1>
  );
}

/** The trimesters of a year of the portal: until when they are typed, what is missing and who typed. */
function PortalGrading() {
  const { panel } = usePanel();
  /** How many times the second assessment was sent: the history begins again with it. */
  const [sent, setSent] = useState(0);
  const missing = [...panel.missing].sort((a, b) => b.count - a.count);
  return (
    <>
      <DeskCardV1 icon={CalendarClock} title="Trimestres">
        <div className="tpanel-terms">
          <DeskTableV1
            label="Trimestres"
            region="Prazo e valores de cada trimestre"
            columns={[
              'Trimestre',
              'Lançar até',
              'Atividades',
              ...(panel.assessmentsBySchool ? ['1ª avaliação', '2ª avaliação'] : ['Avaliações']),
              'Total',
              'Ação',
            ]}
          >
            {panel.terms.map(({ id, closesOn, activities, first, second, total }) => (
              <PeriodLine
                key={`${id} ${closesOn}`}
                period={id}
                points={
                  panel.assessmentsBySchool
                    ? { activities, first, second, total }
                    : { activities, both: first + second, total }
                }
              />
            ))}
            <PeriodLine
              key={`4 ${panel.recoveryClosesOn}`}
              period={4}
              points={
                panel.assessmentsBySchool
                  ? { activities: null, first: null, second: null, total: null }
                  : { activities: null, both: null, total: null }
              }
            />
          </DeskTableV1>
        </div>
      </DeskCardV1>
      <SecondAssessment onSaved={() => setSent((times) => times + 1)} />
      <div className="tpanel-two">
        <DeskCardV1
          icon={PencilLine}
          tone={missing.length ? 'warning' : 'neutral'}
          title="Notas que faltam"
          count={missing.reduce((sum, { count }) => sum + count, 0)}
        >
          {missing.length ? (
            <ul className="tpanel-lines tpanel-long">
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
      <MarkHistory key={sent} />
    </>
  );
}

/** What changes with where the grades come from. */
const SOURCES: Record<TeachersPanelV1['source'], string> = {
  portal:
    'As matérias de cada turma passam a ser as do Smecel, e as planilhas deixam de valer neste ano.',
  planilhas:
    'O Portal do Professor fecha para todos. As matérias, as correções liberadas e os valores que cada professor escolheu são apagados e não voltam.',
};
export function GradingSection() {
  const { panel, busy, change } = usePanel();
  const [asked, setAsked] = useState<TeachersPanelV1['source'] | null>(null);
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
              onChange={(source) => source !== panel.source && setAsked(source)}
              items={[
                { id: 'portal', label: 'Portal' },
                { id: 'planilhas', label: 'Planilhas' },
              ]}
            />
          </DeskGroupV1>
        </DeskPanelV1>
      }
    >
      {asked ? (
        <Confirm
          title={`Lançar as notas de ${panel.year} ${asked === 'portal' ? 'no Portal do Professor' : 'nas planilhas'}?`}
          yes="Mudar"
          onYes={() => void change({ operation: 'source', source: asked })}
          onClose={() => setAsked(null)}
        >
          {SOURCES[asked]}
        </Confirm>
      ) : null}
      {panel.source === 'planilhas' ? (
        <DeskCardV1 icon={FileSpreadsheet} title={`Notas de ${panel.year}`}>
          <DeskEmptyV1 icon={FileSpreadsheet}>
            Vêm das planilhas. Prazos e correções são só do Portal do Professor.
          </DeskEmptyV1>
        </DeskCardV1>
      ) : (
        <PortalGrading />
      )}
    </DeskV1>
  );
}
