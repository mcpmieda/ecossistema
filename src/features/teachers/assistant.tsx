import { useState } from 'react';
import { Button, Label, TextArea, TextField } from '@heroui/react';
import {
  Bot,
  ChevronRight,
  Gauge,
  GraduationCap,
  KeyRound,
  MessagesSquare,
  Wallet,
} from 'lucide-react';
import {
  ASKED_DAYS_V1,
  ASSISTANT_EARS_V1,
  ASSISTANT_MODELS_V1,
  LESSONS_MOST_V1,
  type AssistantEarsV1,
  type AssistantModelV1,
} from '../../../shared/teachers/assistant-v1';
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
} from '../../shared/ui/desk-v1';
import { AskedOf, EarsTried } from './asked';
import { nameOf, NumberBox, numberIn, TeacherAvatar, Toggle } from './parts';
import { usePanel } from './panel-data';

const MODELS = (Object.keys(ASSISTANT_MODELS_V1) as AssistantModelV1[]).map((id) => ({
  id,
  label: ASSISTANT_MODELS_V1[id],
}));
const EARS = (Object.keys(ASSISTANT_EARS_V1) as AssistantEarsV1[]).map((id) => ({
  id,
  label: ASSISTANT_EARS_V1[id],
}));
const money = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'USD' });

function Limits() {
  const { panel, busy, change } = usePanel();
  const { perDay, monthLimit } = panel.assistant;
  const [day, setDay] = useState(String(perDay));
  const [month, setMonth] = useState(String(monthLimit));
  const wanted = { perDay: numberIn(day), monthLimit: numberIn(month) };
  const isWhole = (value: number | null, least: number, most: number) =>
    value !== null && Number.isInteger(value) && value >= least && value <= most;
  const [dayFits, monthFits] = [
    isWhole(wanted.perDay, 1, 500),
    isWhole(wanted.monthLimit, 0, 1000),
  ];
  return (
    <DeskCardV1 icon={Gauge} title="Limites">
      <div className="tpanel-form">
        <NumberBox
          label="Pedidos por dia, por professor (1 a 500)"
          value={day}
          isWrong={!dayFits}
          onChange={setDay}
        />
        <NumberBox
          label="Gasto por mês (US$, até 1.000)"
          value={month}
          isWrong={!monthFits}
          onChange={setMonth}
        />
        <Button
          variant="primary"
          isDisabled={
            !dayFits ||
            !monthFits ||
            busy ||
            (wanted.perDay === perDay && wanted.monthLimit === monthLimit)
          }
          onPress={() =>
            void change({
              operation: 'assistant',
              perDay: wanted.perDay!,
              monthLimit: wanted.monthLimit!,
            })
          }
        >
          Salvar
        </Button>
      </div>
    </DeskCardV1>
  );
}

const LESSONS = `AV1 é a Prova e AV2 é o Simulado.
Quem perguntar de ocorrência deve procurar a coordenação.
“Fechar a caderneta” é ver quem ficou abaixo no ano.`;
/** What the school teaches the robot, in its own words. */
function Lessons() {
  const { panel, busy, change } = usePanel();
  const { lessons } = panel.assistant;
  const [text, setText] = useState(lessons);
  const wanted = text.trim();
  return (
    <DeskCardV1 icon={GraduationCap} title="Ensinar o robô">
      <div className="tpanel-form">
        <TextField className="tpanel-lessons" value={text} onChange={setText}>
          <Label>Uma regra por linha, sem nome de aluno. Vale na pergunta seguinte.</Label>
          <TextArea rows={6} maxLength={LESSONS_MOST_V1} placeholder={LESSONS} />
        </TextField>
        <Button
          variant="primary"
          isDisabled={busy || wanted === lessons}
          onPress={() => void change({ operation: 'assistant', lessons: wanted })}
        >
          Ensinar
        </Button>
      </div>
    </DeskCardV1>
  );
}

export function AssistantSection() {
  const { panel, busy, change } = usePanel();
  const { assistant } = panel;
  const [whose, setWhose] = useState<string | null>(null);
  const manyOf = ({ free, claude, nobody }: (typeof assistant.used)[number]) =>
    free + claude + nobody;
  const requests = assistant.used.reduce((sum, one) => sum + manyOf(one), 0);
  const free = assistant.used.reduce((sum, one) => sum + one.free, 0) / Math.max(1, requests);
  const rule = (label: string, key: 'grades' | 'bookings' | 'voice' | 'keeps') => (
    <Toggle
      label={label}
      value={assistant[key]}
      isDisabled={busy || !assistant.on}
      onChange={(on) => void change({ operation: 'assistant', [key]: on })}
    />
  );
  return (
    <DeskV1
      panel={
        <DeskPanelV1 icon={Bot} title="Assistente" note="O robô do Portal do Professor">
          <DeskGroupV1>
            <Toggle
              label="Assistente ligado"
              value={assistant.on}
              isDisabled={busy}
              onChange={(on) => void change({ operation: 'assistant', on })}
            />
          </DeskGroupV1>
          <DeskGroupV1 label="Modelo">
            <DeskChoiceV1<AssistantModelV1>
              label="Modelo da inteligência artificial"
              vertical
              items={MODELS}
              value={assistant.model}
              disabled={busy}
              onChange={(model) => void change({ operation: 'assistant', model })}
            />
          </DeskGroupV1>
          <DeskGroupV1 label="Quem escreve o que ele fala">
            <DeskChoiceV1<AssistantEarsV1>
              label="Quem escreve o que o professor fala"
              items={EARS}
              value={assistant.ears}
              disabled={busy || !assistant.voice}
              onChange={(ears) => void change({ operation: 'assistant', ears })}
            />
          </DeskGroupV1>
          <DeskGroupV1 label="O professor pode pedir">
            <div className="tpanel-toggles">
              {rule('Lançar notas', 'grades')}
              {rule('Reservar', 'bookings')}
              {rule('Falar no microfone', 'voice')}
            </div>
          </DeskGroupV1>
          <DeskGroupV1 label="Treino">
            {rule(`Guardar os pedidos por ${ASKED_DAYS_V1} dias`, 'keeps')}
          </DeskGroupV1>
        </DeskPanelV1>
      }
    >
      <DeskStatsV1 label="Uso neste mês">
        <DeskStatV1
          icon={KeyRound}
          tone={assistant.ready ? 'success' : 'warning'}
          label="Inteligência artificial"
          value={assistant.ready ? 'Pronta' : 'Sem chave'}
        />
        <DeskStatV1
          icon={MessagesSquare}
          label="Pedidos no mês"
          value={requests}
          note={`${Math.round(free * 100)}% grátis`}
          share={free}
        />
        <DeskStatV1
          icon={Wallet}
          tone={assistant.spent >= assistant.monthLimit * 0.8 ? 'warning' : 'accent'}
          label="Gasto no mês"
          value={money(assistant.spent)}
          note={`de ${money(assistant.monthLimit)}`}
          share={assistant.spent / Math.max(1, assistant.monthLimit)}
        />
      </DeskStatsV1>
      <Lessons key={assistant.lessons} />
      <Limits key={`${assistant.perDay} ${assistant.monthLimit}`} />
      {assistant.tried.length ? <EarsTried tried={assistant.tried} /> : null}
      {whose ? (
        <AskedOf key={whose} oid={whose} onBack={() => setWhose(null)} />
      ) : (
        <DeskCardV1 icon={MessagesSquare} title="Quem usou" count={assistant.used.length}>
          {assistant.used.length ? (
            <DeskTableV1
              label="Quem usou"
              region="Pedidos de cada professor no mês"
              columns={['Professor', 'Pedidos no mês', 'Grátis', 'IA', 'Não entendidos', 'Gasto']}
            >
              {assistant.used.map((one) => {
                const name = nameOf(panel.teachers, one.oid);
                return (
                  <tr key={one.oid} className="table__row desk-line">
                    <td className="table__cell">
                      <button
                        type="button"
                        className="tpanel-who"
                        aria-label={`Ver os pedidos de ${name}`}
                        onClick={() => setWhose(one.oid)}
                      >
                        <DeskPersonV1
                          photo={<TeacherAvatar oid={one.oid} name={name} />}
                          name={name}
                        />
                        <ChevronRight size={16} aria-hidden="true" />
                      </button>
                    </td>
                    <td className="table__cell">{manyOf(one)}</td>
                    <td className="table__cell">{one.free}</td>
                    <td className="table__cell">{one.claude}</td>
                    <td className="table__cell">{one.nobody}</td>
                    <td className="table__cell">{money(one.spent)}</td>
                  </tr>
                );
              })}
            </DeskTableV1>
          ) : (
            <DeskEmptyV1 icon={MessagesSquare}>Ninguém usou neste mês.</DeskEmptyV1>
          )}
        </DeskCardV1>
      )}
    </DeskV1>
  );
}
