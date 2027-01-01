import { useEffect, useRef, useState } from 'react';
import { Button, ToggleButton, ToggleButtonGroup } from '@heroui/react';
import { Volume2 } from 'lucide-react';
import type { AloudReadyV1, AloudSampleV1 } from '../../../shared/teachers/aloud-v1';
import { TEACHERS_PANEL_PATH_V1, type TeachersPanelV1 } from '../../../shared/teachers/panel-v1';
import {
  LETTERS_A_MONTH_V1,
  PACES_V1,
  SPEAKERS_V1,
  type RobotVoiceV1,
  type SpeakerV1,
} from '../../../shared/teachers/robot-voice-v1';
import { DeskBarV1, DeskCardV1, DeskChoiceV1, DeskGroupV1 } from '../../shared/ui/desk-v1';
import { play, soundIn, type Playing } from '../../teachers/home/aloud/sound';
import { usePanel } from './panel-data';

const SPEAKERS = (Object.keys(SPEAKERS_V1) as SpeakerV1[]).map((id) => ({
  id,
  ...SPEAKERS_V1[id],
}));
const KINDS = [
  { label: 'Vozes femininas', isShe: true },
  { label: 'Vozes masculinas', isShe: false },
];
const PACE_NAMES = { 85: 'Devagar', 100: 'Normal', 120: 'Rápida' } as const;
const PACES = PACES_V1.map((pace) => ({ id: String(pace), label: PACE_NAMES[pace] }));
const SIZES = [
  { id: 'full', label: 'Completa' },
  { id: 'brief', label: 'Curta' },
] as const;
/** Longer than this it will not come. */
const PATIENCE_MS = 20_000;
async function askVoice<Answer>(
  year: number,
  query: Readonly<Record<string, string>>,
  method: 'GET' | 'POST' = 'GET',
): Promise<Answer> {
  const asked = new URLSearchParams({ ano: String(year), ...query });
  const response = await fetch(`${TEACHERS_PANEL_PATH_V1}?${asked}`, {
    method,
    credentials: 'same-origin',
    signal: AbortSignal.timeout(PATIENCE_MS),
  });
  if (!response.ok) throw new Error(`teachers-panel ${response.status}`);
  return (await response.json()) as Answer;
}

/** A voice said out loud, one at a time: which one is on its way or is being heard, and whether the last one never came. */
function useSample(year: number, onLetters: (letters: number) => void) {
  const [heard, setHeard] = useState<{ speaker: SpeakerV1; isOn: boolean } | 'away' | null>(null);
  const context = useRef<AudioContext | null>(null);
  const playing = useRef<Playing | null>(null);
  const run = useRef(0);
  const stop = () => {
    run.current += 1;
    playing.current?.stop();
    playing.current = null;
  };
  useEffect(
    () => () => {
      stop();
      void context.current?.close();
    },
    [],
  );
  const hear = async ({ speaker, pace, brief }: RobotVoiceV1) => {
    stop();
    const mine = run.current;
    // At the touch itself: no browser lets a page speak before one.
    context.current ??= new AudioContext();
    void context.current.resume();
    setHeard({ speaker, isOn: false });
    const answer = await askVoice<AloudSampleV1>(year, {
      ouvir: speaker,
      ritmo: String(pace),
      ...(brief && { curta: '1' }),
    }).catch(() => null);
    if (answer) onLetters(answer.letters);
    const sound = answer?.state === 'said' ? await soundIn(context.current, answer.audio) : null;
    if (mine !== run.current) return;
    setHeard(sound ? { speaker, isOn: true } : 'away');
    if (sound)
      playing.current = play(context.current, sound, () => mine === run.current && setHeard(null));
  };
  return { heard, hear };
}

/** Whose voice it is now, and what it has had of the letters of the month. */
function Whose({
  sounds,
  letters,
}: Readonly<Pick<TeachersPanelV1['assistant'], 'sounds' | 'letters'>>) {
  const isSpent = letters >= LETTERS_A_MONTH_V1 * 0.99;
  const said = `${letters.toLocaleString('pt-BR')} de ${LETTERS_A_MONTH_V1.toLocaleString('pt-BR')} letras grátis no mês`;
  let whose = `Voz do Google · ${said}`;
  if (!sounds) whose = 'Voz do navegador de cada um: falta a chave do Google.';
  else if (isSpent) whose = `Voz do navegador até o mês virar · ${said}`;
  return (
    <div className="tpanel-whose" data-away={!sounds || isSpent}>
      <span>{whose}</span>
      {sounds ? <DeskBarV1 share={letters / LETTERS_A_MONTH_V1} /> : null}
    </div>
  );
}

/** A touch on a voice is heard at once, and nothing changes for the teachers until it is the one. */
function Chooser({
  now,
  year,
  sounds,
  onLetters,
  onChoose,
}: Readonly<{
  now: RobotVoiceV1;
  year: number;
  sounds: boolean;
  onLetters: (letters: number) => void;
  onChoose: (voice: RobotVoiceV1) => void;
}>) {
  const [wanted, setWanted] = useState(now);
  const { heard, hear } = useSample(year, onLetters);
  const want = (change: Partial<RobotVoiceV1>) => {
    const next = { ...wanted, ...change };
    setWanted(next);
    if (sounds) void hear(next);
  };
  const isNow = (Object.keys(now) as (keyof RobotVoiceV1)[]).every(
    (key) => now[key] === wanted[key],
  );
  return (
    <>
      {KINDS.map(({ label, isShe }) => (
        <DeskGroupV1 key={label} label={label}>
          <ToggleButtonGroup
            className="tpanel-speakers"
            aria-label={label}
            size="sm"
            isDetached
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[wanted.speaker]}
          >
            {SPEAKERS.filter((one) => one.isShe === isShe).map(({ id, name }) => (
              <ToggleButton
                key={id}
                id={id}
                data-now={id === now.speaker}
                data-heard={heard !== 'away' && heard?.speaker === id ? heard.isOn : undefined}
                onPress={() => want({ speaker: id })}
              >
                {name}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </DeskGroupV1>
      ))}
      <div className="tpanel-two">
        <DeskGroupV1 label="Velocidade">
          <DeskChoiceV1
            label="Velocidade da voz"
            items={PACES}
            value={String(wanted.pace)}
            onChange={(id) => want({ pace: PACES_V1.find((pace) => String(pace) === id)! })}
          />
        </DeskGroupV1>
        <DeskGroupV1 label="Fala">
          <DeskChoiceV1
            label="Quanto ele fala"
            items={SIZES}
            value={wanted.brief ? 'brief' : 'full'}
            onChange={(id) => want({ brief: id === 'brief' })}
          />
        </DeskGroupV1>
      </div>
      <div className="tpanel-sent">
        <Button variant="secondary" isDisabled={!sounds} onPress={() => void hear(wanted)}>
          <Volume2 size={16} aria-hidden="true" />
          Ouvir
        </Button>
        <Button variant="primary" isDisabled={isNow} onPress={() => onChoose(wanted)}>
          Usar esta voz
        </Button>
        <output className="tpanel-note">
          {heard === 'away' ? 'O Google não respondeu. Toque de novo.' : null}
        </output>
      </div>
    </>
  );
}

/** How the robot sounds for every teacher. */
export function RobotVoice() {
  const { panel, change } = usePanel();
  const { speaker, pace, brief, letters, sounds = false } = panel.assistant;
  /** How many of the phrases it says the most are still to be made in this voice. */
  const [left, setLeft] = useState(0);
  /** With what was heard and made here, after the panel was read. */
  const [spent, setSpent] = useState(letters);
  const run = useRef(0);
  useEffect(
    () => () => {
      run.current += 1;
    },
    [],
  );
  const choose = async (voice: RobotVoiceV1) => {
    run.current += 1;
    const mine = run.current;
    if (!(await change({ operation: 'assistant', ...voice })) || !sounds) return;
    // Whatever is not made now is made when somebody asks for it.
    let ready: AloudReadyV1 | null;
    do {
      ready = await askVoice<AloudReadyV1>(panel.year, { frases: '1' }, 'POST').catch(() => null);
      if (mine !== run.current) return;
      if (ready) setSpent(ready.letters);
      if (ready?.isAway) ready = null;
      setLeft(ready?.left ?? 0);
    } while (ready?.left);
  };
  return (
    <DeskCardV1
      icon={Volume2}
      title="Voz do robô"
      actions={
        <output className="tpanel-note">
          {left ? `Preparando as frases: faltam ${left}` : null}
        </output>
      }
    >
      <div className="tpanel-voice">
        <Chooser
          key={`${speaker} ${pace} ${brief}`}
          now={{ speaker, pace, brief }}
          year={panel.year}
          sounds={sounds}
          onLetters={setSpent}
          onChoose={(voice) => void choose(voice)}
        />
        <Whose sounds={sounds} letters={Math.max(spent, letters)} />
      </div>
    </DeskCardV1>
  );
}
