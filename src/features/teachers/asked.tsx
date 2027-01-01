import { useState } from 'react';
import { Button } from '@heroui/react';
import { ArrowLeft, MessagesSquare, Mic, Paperclip } from 'lucide-react';
import {
  ASSISTANT_EARS_V1,
  type AskedLineV1,
  type EarsTriedV1,
} from '../../../shared/teachers/assistant-v1';
import { TEACHERS_PANEL_PATH_V1 } from '../../../shared/teachers/panel-v1';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskTableV1,
  DeskValueV1,
  type DeskToneV1,
} from '../../shared/ui/desk-v1';
import { inThisYearV1 } from '../../shared/test-year/test-year-v1';
import { useAsked, usePanel } from './panel-data';
import { nameOf, PagedLines, when } from './parts';

/** Whoever is none of the teachers was in the place of one. */
export const askerOf = (teachers: Parameters<typeof nameOf>[0], oid: string) =>
  teachers.some((one) => one.oid === oid) ? nameOf(teachers, oid) : 'Administração';

type By = AskedLineV1['by'];
const BY: Readonly<Record<By, { label: string; tone: DeskToneV1 }>> = {
  page: { label: 'Grátis', tone: 'success' },
  claude: { label: 'IA', tone: 'accent' },
  nobody: { label: 'Não entendeu', tone: 'warning' },
};
const SHOWN: readonly { id: By | 'all'; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'page', label: 'Grátis' },
  { id: 'claude', label: 'IA' },
  { id: 'nobody', label: 'Não entendidos' },
];
const FROM = { voice: 'Falou', typed: 'Escreveu', card: 'Tocou', paper: 'Mandou' } as const;
/** So little of a dollar takes four places. */
const price = (micros: number) =>
  (micros / 1_000_000).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 4,
  });
const seconds = (ms: number) => `${(ms / 1000).toFixed(1).replace('.', ',')} s`;
/** How long each step took: the first three are only of who spoke. */
const timesOf = ({ opened, spoken, written, answered }: AskedLineV1) =>
  [
    ['abriu', opened],
    ['falou', spoken],
    ['escreveu', written],
    ['respondeu', answered],
  ].flatMap(([step, ms]) => (typeof ms === 'number' ? [`${step} ${seconds(ms)}`] : []));

/** What was sent to the robot, as the teacher sent it: a PDF or a photo in a page of its own. */
function Paper({ id }: Readonly<Pick<AskedLineV1, 'id'>>) {
  const { year } = usePanel().panel;
  return (
    <a
      className="button button--sm button--secondary"
      href={inThisYearV1(`${TEACHERS_PANEL_PATH_V1}?ano=${year}&arquivo=${id}`)}
      target="_blank"
      rel="noreferrer"
    >
      <Paperclip size={14} aria-hidden="true" />
      Abrir o arquivo
    </a>
  );
}
function Asked({ line }: Readonly<{ line: AskedLineV1 }>) {
  const { label, tone } = BY[line.by];
  const how = [FROM[line.from], line.where, line.ears && ASSISTANT_EARS_V1[line.ears]];
  return (
    <li>
      <header>
        <DeskValueV1 tone={tone}>
          {label}
          {line.by !== 'page' && line.cost ? ` ${price(line.cost)}` : null}
        </DeskValueV1>
        <small>{how.filter(Boolean).join(' · ')}</small>
        <time dateTime={line.at}>{when(line.at)}</time>
      </header>
      <strong>{line.text}</strong>
      {line.file ? <Paper id={line.id} /> : null}
      <p>{line.said}</p>
      <small>{timesOf(line).join(' · ')}</small>
    </li>
  );
}
/** What a teacher asked of the robot, from the newest: what was heard and answered, who understood it, for
 * how much and how fast. */
export function AskedOf({ oid, onBack }: Readonly<{ oid: string; onBack: () => void }>) {
  const { panel } = usePanel();
  const [shown, setShown] = useState<By | 'all'>('all');
  const pages = useAsked(oid, shown === 'all' ? null : shown);
  return (
    <DeskCardV1
      icon={MessagesSquare}
      title={`Pedidos de ${askerOf(panel.teachers, oid)}`}
      actions={
        <Button size="sm" variant="secondary" onPress={onBack}>
          <ArrowLeft size={16} />
          Voltar
        </Button>
      }
    >
      <DeskChoiceV1
        label="Quem entendeu"
        items={SHOWN.map(({ id, label }) => ({ id, label }))}
        value={shown}
        onChange={setShown}
      />
      <PagedLines
        pages={pages}
        icon={MessagesSquare}
        empty="Nenhum pedido."
        failed="Não foi possível ler os pedidos."
      >
        {(lines) => (
          <ul className="tpanel-asked">
            {lines.map((line) => (
              <Asked key={line.id} line={line} />
            ))}
          </ul>
        )}
      </PagedLines>
    </DeskCardV1>
  );
}

/** What is measured of who writes down what is said to the robot: the middle one of all the times. */
const MEASURES: readonly (readonly [label: string, of: (one: EarsTriedV1) => string])[] = [
  ['Falas', ({ many }) => String(many)],
  ['Saíram grátis', ({ many, free }) => `${Math.round((free / many) * 100)}%`],
  ['Abre o microfone em', ({ opened }) => seconds(opened)],
  ['Escreve em', ({ written }) => seconds(written)],
];
export function EarsTried({ tried }: Readonly<{ tried: readonly EarsTriedV1[] }>) {
  return (
    <DeskCardV1 icon={Mic} title="Quem ouve melhor">
      <DeskTableV1
        label="Quem ouve melhor"
        region="Navegador e Cloudflare, lado a lado"
        columns={['Medida', ...tried.map(({ ears }) => ASSISTANT_EARS_V1[ears])]}
      >
        {MEASURES.map(([label, of]) => (
          <tr key={label} className="table__row desk-line">
            <td className="table__cell">{label}</td>
            {tried.map((one) => (
              <td key={one.ears} className="table__cell">
                {of(one)}
              </td>
            ))}
          </tr>
        ))}
      </DeskTableV1>
    </DeskCardV1>
  );
}
