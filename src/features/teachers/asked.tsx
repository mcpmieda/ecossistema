import { useState } from 'react';
import { Button } from '@heroui/react';
import { ArrowLeft, MessagesSquare, Mic } from 'lucide-react';
import {
  ASSISTANT_EARS_V1,
  type AskedLineV1,
  type EarsTriedV1,
} from '../../../shared/teachers/assistant-v1';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskTableV1,
  DeskValueV1,
  type DeskToneV1,
} from '../../shared/ui/desk-v1';
import { firstNames, useAsked, usePanel } from './panel-data';
import { nameOf, PagedLines, when } from './parts';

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
const FROM = { voice: 'Falou', typed: 'Escreveu', card: 'Tocou' } as const;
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
    ['Abriu o microfone', opened],
    ['Fala', spoken],
    ['Escreveu', written],
    ['Respondeu', answered],
  ].filter((step): step is [string, number] => step[1] !== null);

/** What a teacher asked of the robot, from the newest: what was heard and answered, who understood it, for
 * how much and how fast. */
export function AskedOf({ oid, onBack }: Readonly<{ oid: string; onBack: () => void }>) {
  const { panel } = usePanel();
  const [shown, setShown] = useState<By | 'all'>('all');
  const pages = useAsked(oid, shown === 'all' ? null : shown);
  return (
    <DeskCardV1
      icon={MessagesSquare}
      title={`Pedidos de ${firstNames(nameOf(panel.teachers, oid))}`}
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
          <DeskTableV1
            label="Pedidos ao robô"
            region="O que foi pedido e respondido"
            columns={['Quando', 'Pedido e resposta', 'Quem entendeu', 'Tempo']}
          >
            {lines.map((line) => (
              <tr key={line.id} className="table__row desk-line tpanel-asked">
                <td className="table__cell">
                  {when(line.at)}
                  <small>{line.where}</small>
                </td>
                <td className="table__cell">
                  <small>
                    {[FROM[line.from], line.ears && ASSISTANT_EARS_V1[line.ears]]
                      .filter(Boolean)
                      .join(', ')}
                  </small>
                  <strong>{line.text}</strong>
                  <span>{line.said}</span>
                </td>
                <td className="table__cell">
                  <DeskValueV1 tone={BY[line.by].tone}>{BY[line.by].label}</DeskValueV1>
                  {line.cost ? <small>{price(line.cost)}</small> : null}
                </td>
                <td className="table__cell">
                  <dl>
                    {timesOf(line).map(([step, ms]) => (
                      <div key={step}>
                        <dt>{step}</dt>
                        <dd>{seconds(ms)}</dd>
                      </div>
                    ))}
                  </dl>
                </td>
              </tr>
            ))}
          </DeskTableV1>
        )}
      </PagedLines>
    </DeskCardV1>
  );
}

/** Those who write down what is said to the robot, side by side: the middle one of all the times. */
export function EarsTried({ tried }: Readonly<{ tried: readonly EarsTriedV1[] }>) {
  return (
    <DeskCardV1 icon={Mic} title="Quem ouve melhor">
      <DeskTableV1
        label="Quem ouve melhor"
        region="Navegador e Cloudflare, lado a lado"
        columns={['Quem escreve', 'Falas', 'Saíram grátis', 'Abre o microfone', 'Escreve em']}
      >
        {tried.map(({ ears, many, free, opened, written }) => (
          <tr key={ears} className="table__row desk-line">
            <td className="table__cell">{ASSISTANT_EARS_V1[ears]}</td>
            <td className="table__cell">{many}</td>
            <td className="table__cell">{Math.round((free / many) * 100)}%</td>
            <td className="table__cell">{seconds(opened)}</td>
            <td className="table__cell">{seconds(written)}</td>
          </tr>
        ))}
      </DeskTableV1>
    </DeskCardV1>
  );
}
