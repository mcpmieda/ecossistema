import { useEffect, useMemo, useState } from 'react';
import { Button } from '@heroui/react';
import { CalendarClock, DoorClosed, DoorOpen } from 'lucide-react';
import {
  settingsOverrideV1,
  type EffectiveSettingsV1,
} from '../../../../shared/student-portal-contracts/policy-v1';
import {
  accessOpenAtV1,
  accessPlanOfV1,
  anticipateAccessV1,
  combineAccessPlansV1,
  type AccessEventV1,
  type AccessPlanV1,
} from '../../../../shared/student-portal-contracts/access-schedule-v1';
import { DeskCardV1, type DeskToneV1 } from '../../../shared/ui/desk-v1';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { InfoV1 } from '../shared/info-v1';
import { ownsSettingV1, scopeSubjectV1, settingsScopeKeyV1 } from './settings-values-v1';
import { DraftSaveV1, PolicyStateV1, PolicySwitchV1, SettingOriginV1 } from './policy-parts-v1';
import {
  ScheduleEditorV1,
  parseScheduleRowsV1,
  scheduleWhenV1,
  useScheduleClockV1,
  useScheduleRowsV1,
} from './schedule-editor-v1';

type OverrideV1 = ReturnType<typeof settingsOverrideV1.parse>;
type AccessReviewIntentV1 =
  | { field: 'accessEnabled'; inherit: true }
  | { field: 'accessEnabled'; inherit: false; value: OverrideV1 };

/**
 * The plan this level follows, as the server resolves it: its own switch and schedules, or — for
 * a level that never used schedules — the old "Quando o aluno pode entrar" window of the Calendário.
 */
export function accessPlanOfSettingsV1(settings: EffectiveSettingsV1): {
  plan: AccessPlanV1;
  fromCalendar: boolean;
} {
  const { value, sources } = settings;
  // The switch and its schedules are one unit: schedules from another level never act on it.
  const sameLevel =
    settingsScopeKeyV1(sources.accessSchedule) === settingsScopeKeyV1(sources.accessEnabled);
  const own = sameLevel ? value : { ...value, accessSchedule: null };
  return { plan: accessPlanOfV1(own), fromCalendar: own.accessSchedule === null };
}

/** Whether the school lets nobody in now, whatever this class, shift or student says. */
export const schoolClosedV1 = ({ schoolAccess }: EffectiveSettingsV1, now: number) =>
  schoolAccess !== undefined && !accessOpenAtV1(schoolAccess, now);

export type PlanWordsV1 = {
  openNow: string;
  closedNow: string;
  open: string;
  close: string;
  becameOpen: string;
  becameClosed: string;
};
/** The year of a switch still to begin, which says nothing of the Portal now: that one follows the
 * year in course. Null for any other year. */
function useComingYearV1(year: number): number | null {
  const current = useGradebookYear()?.currentYear ?? year;
  return year > current ? year : null;
}
const whenV1 = (coming: number | null) => (coming === null ? 'agora' : `em ${coming}`);
const accessWordsV1 = (coming: number | null): PlanWordsV1 => ({
  openNow: `Aberto ${whenV1(coming)}.`,
  closedNow: `Fechado ${whenV1(coming)}.`,
  open: 'Abrir',
  close: 'Fechar',
  becameOpen:
    coming === null
      ? 'Os alunos poderão entrar assim que você confirmar.'
      : `Os alunos poderão entrar em ${coming}.`,
  becameClosed:
    coming === null
      ? 'Ninguém mais poderá entrar, e quem estiver conectado sai do Portal agora.'
      : `Ninguém poderá entrar em ${coming}.`,
});

/** The access of a level in the confirmation, in the words of its year. */
export function AccessReviewSummaryV1({
  year,
  ...summary
}: Readonly<{ year: number } & Omit<Parameters<typeof AccessPlanSummaryV1>[0], 'words'>>) {
  return <AccessPlanSummaryV1 {...summary} words={accessWordsV1(useComingYearV1(year))} />;
}

/** Plain-language reading of a plan, in the confirmation. */
export function AccessPlanSummaryV1({
  plan,
  now,
  wasOpen,
  schoolClosed = false,
  words,
}: Readonly<{
  plan: AccessPlanV1;
  now: number;
  /** The state before this change, to say what happens to students right away. */
  wasOpen: boolean;
  schoolClosed?: boolean;
  words: PlanWordsV1;
}>) {
  const open = accessOpenAtV1(plan, now);
  const held = open && schoolClosed;
  const upcoming = plan.schedule.filter((event) => Date.parse(event.at) > now);
  let consequence: string | null = null;
  if (held) consequence = 'A escola está fechada: os alunos só entram quando ela abrir.';
  else if (open !== wasOpen) consequence = open ? words.becameOpen : words.becameClosed;
  let state = open ? words.openNow : words.closedNow;
  if (held) state = 'Aberto aqui.';
  return (
    <div className="pa-access-summary">
      {consequence ? <p className="pa-access-consequence">{consequence}</p> : null}
      <p>
        <strong>{state}</strong> {upcoming.length ? 'Depois disso:' : 'Nenhuma mudança agendada.'}
      </p>
      {upcoming.length ? (
        <ul>
          {upcoming.map((event) => (
            <li key={event.at}>
              <strong>{event.action === 'open' ? words.open : words.close}</strong> em{' '}
              {scheduleWhenV1(event.at)}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** The state now and each change of it still ahead; an Abrir with it already open is none. */
export function planStepsV1(plan: AccessPlanV1, now: number) {
  const steps: { at: string | null; open: boolean }[] = [
    { at: null, open: accessOpenAtV1(plan, now) },
  ];
  for (const event of plan.schedule) {
    const open = accessOpenAtV1(plan, Date.parse(event.at));
    if (Date.parse(event.at) > now && open !== steps.at(-1)!.open)
      steps.push({ at: event.at, open });
  }
  return steps;
}

/** The agenda as a line in the colour of each state, from now on. Nothing ahead: no line. */
export function PlanTimelineV1({
  steps,
  words,
}: Readonly<{
  steps: ReturnType<typeof planStepsV1>;
  /** Each state now, and what brings it later. */
  words: { open: string; closed: string; opens: string; closes: string };
}>) {
  if (steps.length < 2) return null;
  return (
    <ol className="pa-timeline" aria-label="Próximas mudanças">
      {steps.map(({ at, open }) => {
        const [opened, shut] =
          at === null ? [words.open, words.closed] : [words.opens, words.closes];
        return (
          <li key={at ?? 'now'} data-tone={open ? 'success' : 'danger'}>
            <strong>{open ? opened : shut}</strong>
            <small>{at === null ? 'agora' : scheduleWhenV1(at)}</small>
          </li>
        );
      })}
    </ol>
  );
}

function AccessHelpV1({ scope }: Readonly<{ scope: EffectiveSettingsV1['scope'] }>) {
  return (
    <InfoV1 title="Como funciona">
      <ul className="grid list-disc gap-1.5 pl-4">
        <li>
          O Portal segue a agenda: antes de um <strong>Abrir</strong>, fica fechado; antes de um{' '}
          <strong>Fechar</strong>, aberto. Vale assim que você salvar.
        </li>
        <li>
          Exemplo: com o Portal aberto, agendar “Abrir às 10:00” fecha agora e abre às 10:00. Com
          ele fechado, agendar “Fechar às 18:00” abre agora e fecha às 18:00.
        </li>
        <li>Depois do último agendamento, fica como ele deixou, até alguém usar a chave.</li>
        <li>Usar a chave antecipa o próximo agendamento; os seguintes continuam valendo.</li>
        <li>
          Fechado com uma abertura agendada, os alunos veem a contagem regressiva na tela de
          entrada.
        </li>
        <li>No horário de Fechar, quem estiver conectado sai do Portal.</li>
        <li>
          {scope.kind === 'school'
            ? 'Turmas e alunos podem ter a própria chave e os próprios agendamentos, mas só entram quando a escola também estiver aberta.'
            : `A escola prevalece: ${scopeSubjectV1(scope.kind).toLowerCase()} só entra enquanto a escola também estiver aberta.`}
        </li>
        <li>Horários de Brasília.</li>
      </ul>
    </InfoV1>
  );
}

/** What goes with the state: the lock of unsaved schedules, the school closed over this level, or
 * how long it lasts, unless the agenda's line shows it. */
function accessNoteV1(
  openNow: boolean,
  dirty: boolean,
  held: boolean,
  scheduled: boolean,
  coming: boolean,
) {
  if (dirty) return 'Salve ou desfaça os agendamentos antes de usar a chave.';
  if (held) return 'Aberto aqui, mas a escola está fechada.';
  if (scheduled) return null;
  if (!openNow) return 'até alguém abrir';
  return coming ? 'a partir do primeiro dia de aula' : 'até alguém fechar';
}

/** What the agenda offers: to save what was changed or, untouched, to take the dates that still
 * come from the Calendário as its own. */
function AgendaActionV1({
  dirty,
  owns,
  legacy,
  disabled,
  onSave,
}: Readonly<{
  dirty: boolean;
  owns: boolean;
  legacy: boolean;
  disabled: boolean;
  onSave: () => void;
}>) {
  if (dirty)
    return (
      <DraftSaveV1
        name="Entrada no Portal"
        category="access"
        label={owns ? 'Salvar agendamentos' : 'Personalizar Entrada no Portal'}
        disabled={disabled}
        onSave={onSave}
      >
        {owns ? 'Salvar' : 'Personalizar'}
      </DraftSaveV1>
    );
  if (!legacy) return null;
  return (
    <Button size="sm" isDisabled={disabled} onPress={onSave}>
      Salvar agendamentos
    </Button>
  );
}

/**
 * Entrada no Portal: the switch (state now) and its scheduled Abrir/Fechar, edited and saved
 * together as one unit for this level.
 */
export function AccessPlanCardV1({
  settings,
  canWrite,
  disabled,
  sourceLabel,
  review,
  onDirtyChange,
}: Readonly<{
  settings: EffectiveSettingsV1;
  canWrite: boolean;
  disabled: boolean;
  sourceLabel: string;
  review: (intent: AccessReviewIntentV1) => void;
  onDirtyChange: (field: 'accessEnabled', dirty: boolean) => void;
}>) {
  const now = useScheduleClockV1();
  const coming = useComingYearV1(settings.scope.academicYear);
  const school = settings.scope.kind === 'school';
  const owns = ownsSettingV1(settings, 'accessEnabled');
  const { plan, fromCalendar } = useMemo(() => accessPlanOfSettingsV1(settings), [settings]);
  // The switch is the state now and the rows are what is still ahead.
  const { saved, rows, setRows, dirty, pending } = useScheduleRowsV1(plan, now);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    onDirtyChange('accessEnabled', dirty);
    return () => onDirtyChange('accessEnabled', false);
  }, [dirty, onDirtyChange]);

  // Where the switch of this level is and what its students meet: nobody passes a closed school.
  const on = accessOpenAtV1(plan, now);
  const { schoolAccess } = settings;
  const steps = planStepsV1(schoolAccess ? combineAccessPlansV1(plan, schoolAccess) : plan, now);
  const openNow = steps[0]!.open;
  const held = on && !openNow;
  let tone: DeskToneV1 = openNow ? 'success' : 'danger';
  if (held) tone = 'warning';
  const submit = (enabled: boolean, schedule: AccessEventV1[]) =>
    review({
      field: 'accessEnabled',
      inherit: false,
      value: settingsOverrideV1.parse({ accessEnabled: enabled, accessSchedule: schedule }),
    });
  const saveSchedule = () => {
    try {
      const current = Date.now();
      const schedule = parseScheduleRowsV1(pending(current), current);
      setError(null);
      submit(accessOpenAtV1(plan, current), schedule);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : 'Confira os agendamentos.');
    }
  };
  const legacy = fromCalendar && owns && saved.schedule.length > 0;
  return (
    <>
      <PolicyStateV1
        strong
        icon={openNow ? DoorOpen : DoorClosed}
        tone={tone}
        title="Entrada no Portal"
        state={
          `${openNow ? 'Aberto' : 'Fechado'} ${whenV1(coming)}` +
          (school ? '' : ` para ${scopeSubjectV1(settings.scope.kind).toLowerCase()}`)
        }
        note={accessNoteV1(openNow, canWrite && dirty, held, steps.length > 1, coming !== null)}
        origin={
          <SettingOriginV1 settings={settings} field="accessEnabled" sourceLabel={sourceLabel} />
        }
        info={<AccessHelpV1 scope={settings.scope} />}
        actions={
          canWrite && owns && !school ? (
            <Button
              size="sm"
              variant="ghost"
              isDisabled={disabled}
              aria-label="Usar padrão de Entrada no Portal"
              onPress={() => review({ field: 'accessEnabled', inherit: true })}
            >
              Usar padrão
            </Button>
          ) : null
        }
        control={
          canWrite ? (
            <PolicySwitchV1
              large
              label={`Portal aberto ${whenV1(coming)}`}
              on={on}
              disabled={disabled || dirty}
              onChange={(value) => {
                const anticipated = anticipateAccessV1(plan, Date.now(), value);
                submit(anticipated.enabled, [...anticipated.schedule]);
              }}
            />
          ) : null
        }
      >
        <PlanTimelineV1
          steps={steps}
          words={{ open: 'Aberto', closed: 'Fechado', opens: 'Abre', closes: 'Fecha' }}
        />
      </PolicyStateV1>
      {canWrite ? (
        <DeskCardV1 icon={CalendarClock} title="Agendamentos" count={rows.length || null}>
          <ScheduleEditorV1
            rows={rows}
            onRowsChange={(next) => {
              setRows(next);
              setError(null);
            }}
            labels={{
              open: 'Abrir o Portal',
              close: 'Fechar o Portal',
              noEffect:
                'Sem efeito: a ação seguinte é igual, então o Portal só muda no horário dela.',
            }}
            openNow={on}
            disabled={disabled}
            error={error}
            empty="Nenhum agendamento. O Portal fica como a chave estiver."
            notice={
              legacy ? (
                <p className="pa-settings-hint">
                  Estes horários vieram de “Quando o aluno pode entrar”, do Calendário. Ao salvar,
                  eles passam a valer daqui.
                </p>
              ) : null
            }
            actions={
              <AgendaActionV1
                dirty={dirty}
                owns={owns}
                legacy={legacy}
                disabled={disabled}
                onSave={saveSchedule}
              />
            }
          />
        </DeskCardV1>
      ) : null}
    </>
  );
}
