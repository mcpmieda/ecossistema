import { useEffect, useRef, useState } from 'react';
import { Button, Chip, Label, TextArea, TextField } from '@heroui/react';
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
  ASSISTANT_WAYS_V1,
  LESSONS_MOST_V1,
  type AssistantEarsV1,
  type AssistantModelV1,
  type AssistantWayV1,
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
  DeskV1,
} from '../../shared/ui/desk-v1';
import { askerOf, EarsTried, manyOf } from './asked';
import { Improve } from './improve';
import { Confirm, Line, NumberBox, numberIn, TeacherAvatar, Toggle } from './parts';
import { usePanel } from './panel-data';
import { RobotVoice } from './robot-voice';

const MODELS = (Object.keys(ASSISTANT_MODELS_V1) as AssistantModelV1[]).map((id) => ({
  id,
  label: ASSISTANT_MODELS_V1[id],
}));
const EARS = (Object.keys(ASSISTANT_EARS_V1) as AssistantEarsV1[]).map((id) => ({
  id,
  label: ASSISTANT_EARS_V1[id],
}));
const WAYS = (Object.keys(ASSISTANT_WAYS_V1) as AssistantWayV1[]).map((id) => ({
  id,
  label: ASSISTANT_WAYS_V1[id],
}));
const WAY_TOLD: Readonly<Record<AssistantWayV1, string>> = {
  both: 'A página responde na hora, sem custo, o que entende por inteiro. O resto vai à IA.',
  claude:
    'Todo pedido escrito ou falado vai à IA: leva alguns segundos e custa cerca de US$ 0,02 cada um.',
};
const share = (value: number) => `${Math.round(value * 100)}%`;
const money = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'USD' });

function Limits() {
  const { panel, busy, change } = usePanel();
  const { perDay, monthLimit } = panel.assistant;
  const [day, setDay] = useState(String(perDay));
  const [month, setMonth] = useState(String(monthLimit));
  const wanted = { perDay: numberIn(day), monthLimit: numberIn(month) };
  const isWhole = (value: number | null, least: number, most = Infinity) =>
    value !== null && Number.isInteger(value) && value >= least && value <= most;
  const [dayFits, monthFits] = [isWhole(wanted.perDay, 1), isWhole(wanted.monthLimit, 0, 1000)];
  return (
    <DeskCardV1 icon={Gauge} title="Limites">
      <div className="tpanel-form">
        <NumberBox
          label="Pedidos por dia, por professor"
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

/** The rules of what is kept, a line each. */
const rulesIn = (lessons: string) => [
  ...new Set(
    lessons
      .split('\n')
      .map((rule) => rule.trim())
      .filter(Boolean),
  ),
];
const KEPT = {
  saved: { label: 'Salvo', color: 'success' },
  saving: { label: 'Salvando…', color: 'warning' },
  failed: { label: 'Não salvo', color: 'danger' },
} as const;
/** What the school teaches the robot, in its own words, a rule at a time; `begun` is how the next one begins, when it is
 * asked for somewhere else on the page. */
function Lessons({ begun }: Readonly<{ begun: { text: string } | null }>) {
  const { panel, change } = usePanel();
  const { lessons } = panel.assistant;
  const rules = rulesIn(lessons);
  const [text, setText] = useState('');
  const field = useRef<HTMLTextAreaElement>(null);
  /** The rule that is being written again, and the one to be taken away. */
  const [old, setOld] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<string | null>(null);
  const [kept, setKept] = useState<keyof typeof KEPT>('saved');
  useEffect(() => {
    if (!begun) return;
    setText(begun.text);
    setOld(null);
    field.current?.focus();
  }, [begun]);
  const keep = async (next: readonly string[]) => {
    setKept('saving');
    const isKept = await change({
      operation: 'lessons',
      before: lessons,
      lessons: next.join('\n'),
    });
    setKept(isKept ? 'saved' : 'failed');
    return isKept;
  };
  const teach = async () => {
    setText('');
    setOld(null);
    const next = rules.includes(old!)
      ? rules.map((rule) => (rule === old ? text : rule))
      : [text, ...rules];
    // What the school did not keep is back in the box, to be sent again.
    if (!(await keep(rulesIn(next.join('\n'))))) setText((now) => now || text);
  };
  const room = LESSONS_MOST_V1 - lessons.length + (old?.length ?? -1);
  return (
    <DeskCardV1
      icon={GraduationCap}
      title="Ensinar o robô"
      count={rules.length}
      actions={
        rules.length || kept !== 'saved' ? (
          <Chip size="sm" color={KEPT[kept].color} variant="soft">
            <Chip.Label aria-live="polite">{KEPT[kept].label}</Chip.Label>
          </Chip>
        ) : null
      }
    >
      <div className="tpanel-form">
        <TextField className="tpanel-lessons" value={text} onChange={setText}>
          <Label>
            {old === null ? 'Regra nova' : 'Mudar a regra'}, sem nome de aluno. Vale no próximo
            pedido que for à IA.
          </Label>
          <TextArea
            ref={field}
            rows={2}
            maxLength={Math.max(0, room)}
            placeholder="AV1 é a Prova e AV2 é o Simulado."
          />
        </TextField>
        <Button variant="primary" isDisabled={!text.trim()} onPress={() => void teach()}>
          Ensinar
        </Button>
        {old === null ? null : (
          <Button
            variant="ghost"
            onPress={() => {
              setText('');
              setOld(null);
            }}
          >
            Voltar
          </Button>
        )}
      </div>
      {rules.length ? (
        <ul className="tpanel-lines" aria-label="O que ele aprendeu">
          {rules.map((rule) => (
            <Line
              key={rule}
              edit={`Mudar a regra: ${rule}`}
              onEdit={() => {
                setText(rule);
                setOld(rule);
              }}
              remove={`Tirar a regra: ${rule}`}
              onRemove={() => setLeaving(rule)}
            >
              {rule}
            </Line>
          ))}
        </ul>
      ) : null}
      {leaving === null ? null : (
        <Confirm
          title="Tirar esta regra?"
          yes="Tirar"
          onYes={() => void keep(rules.filter((rule) => rule !== leaving))}
          onClose={() => setLeaving(null)}
        >
          {leaving}
        </Confirm>
      )}
    </DeskCardV1>
  );
}

export function AssistantSection() {
  const { panel, busy, change, openRecord } = usePanel();
  const { assistant } = panel;
  const [begun, setBegun] = useState<{ text: string } | null>(null);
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
          <DeskGroupV1 label="Quem entende o pedido">
            <DeskChoiceV1<AssistantWayV1>
              label="Quem entende o pedido"
              items={WAYS}
              value={assistant.way}
              disabled={busy || !assistant.on}
              onChange={(way) => void change({ operation: 'assistant', way })}
            />
            <p className="tpanel-note">{WAY_TOLD[assistant.way]}</p>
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
            {rule(`Guardar os pedidos e os arquivos por ${ASKED_DAYS_V1} dias`, 'keeps')}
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
          note={`${share(free)} grátis`}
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
      <Improve onTeach={(text) => setBegun({ text })} />
      <Lessons begun={begun} />
      <RobotVoice />
      <Limits key={`${assistant.perDay} ${assistant.monthLimit}`} />
      {assistant.tried.length ? <EarsTried tried={assistant.tried} /> : null}
      <DeskCardV1 icon={MessagesSquare} title="Quem usou" count={assistant.used.length}>
        {assistant.used.length ? (
          <ul className="tpanel-users">
            {assistant.used.map((one) => {
              const [name, many] = [askerOf(panel, one.oid), manyOf(one)];
              const asked = `${many} ${many === 1 ? 'pedido' : 'pedidos'}`;
              return (
                <li key={one.oid}>
                  <button type="button" onClick={() => openRecord(one.oid, 'robo')}>
                    <DeskPersonV1
                      photo={<TeacherAvatar oid={one.oid} name={name} />}
                      name={name}
                      note={many ? `${asked} · ${share(one.free / many)} grátis` : 'Nada neste mês'}
                    />
                    <span>{money(one.spent)}</span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <DeskEmptyV1 icon={MessagesSquare}>Ninguém usou ainda.</DeskEmptyV1>
        )}
      </DeskCardV1>
    </DeskV1>
  );
}
