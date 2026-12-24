import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Button } from '@heroui/react';
import { Award, CalendarClock, Eye, EyeOff, type LucideIcon } from 'lucide-react';
import {
  settingsOverrideV1,
  type EffectiveSettingsV1,
} from '../../../../shared/student-portal-contracts/policy-v1';
import {
  accessOpenAtV1,
  anticipateAccessV1,
  nextAccessChangeV1,
  type AccessEventV1,
  type AccessPlanV1,
} from '../../../../shared/student-portal-contracts/access-schedule-v1';
import { DeskCardV1, DeskValueV1, type DeskToneV1 } from '../../../shared/ui/desk-v1';
import { InfoV1 } from '../shared/info-v1';
import {
  AccessPlanSummaryV1,
  PlanTimelineV1,
  planStepsV1,
  type PlanWordsV1,
} from './access-plan-v1';
import { ownsSettingV1, scopeSubjectV1 } from './settings-values-v1';
import {
  GRADE_LABELS_V1,
  calendarWithGradePlanV1,
  gradeOfV1,
  gradePlanOfV1,
  gradesFromCalendarV1,
  type GradeKeyV1,
} from './grades-agenda-v1';
import { publicationPartialV1, type PublicationItemV1 } from '../publication/publication-values-v1';
import {
  DraftSaveV1,
  PolicyRowV1,
  PolicyStateV1,
  PolicySwitchV1,
  PolicyWordsV1,
} from './policy-parts-v1';
import {
  ScheduleEditorV1,
  parseScheduleRowsV1,
  scheduleWhenV1,
  useScheduleClockV1,
  useScheduleRowsV1,
} from './schedule-editor-v1';

type OverrideV1 = ReturnType<typeof settingsOverrideV1.parse>;
type GradeReviewIntentV1 = {
  field: 'calendar';
  draftKey: string;
  inherit: false;
  value: OverrideV1;
  presentation: { title: string; body: ReactNode };
};

const GRADE_WORDS_V1: PlanWordsV1 = {
  openNow: 'Visível para os alunos agora.',
  closedNow: 'Oculto para os alunos agora.',
  open: 'Mostrar',
  close: 'Ocultar',
  becameOpen: 'Os alunos passam a ver assim que você confirmar (se estiver publicado).',
  becameClosed: 'Os alunos deixam de ver agora.',
};

export type GradeSeenV1 = Readonly<{ tone: DeskToneV1; icon: LucideIcon; text: string }>;
const notSeenV1 = (text: string): GradeSeenV1 => ({ tone: 'neutral', icon: EyeOff, text });
/** What students see of a trimester now, the publication and its agenda together: nothing is shown
 * without a publication, whatever the agenda says. */
export function gradeSeenV1(
  settings: EffectiveSettingsV1,
  item: PublicationItemV1,
  now: number,
): GradeSeenV1 {
  if (item.state === 'no-data') return notSeenV1('Sem notas no Banco ainda');
  if (item.state === 'available') return notSeenV1('Ainda não publicadas');
  const plan = gradePlanOfV1(settings.value, item.period);
  if (accessOpenAtV1(plan, now)) {
    // A7: the publication may reach only some of the students of this scope.
    const partial = publicationPartialV1(item);
    if (!partial) return { tone: 'success', icon: Eye, text: 'Os alunos veem agora' };
    const { published, total } = partial;
    return { tone: 'warning', icon: Eye, text: `Só ${published} de ${total} alunos veem agora` };
  }
  const opens = nextAccessChangeV1(plan, now, true);
  if (opens === null) return notSeenV1('Oculto para os alunos');
  return { tone: 'warning', icon: CalendarClock, text: `Aparece em ${scheduleWhenV1(opens)}` };
}

const gradesNamedV1 = (gradeKey: GradeKeyV1) =>
  gradeKey === 'final' ? 'o resultado anual' : `as notas ${gradeOfV1(gradeKey)}`;

/** The schedule actions name the annual result or the trimester's grades. */
function scheduleLabelsV1(gradeKey: GradeKeyV1) {
  return {
    open: gradeKey === 'final' ? 'Mostrar o resultado' : 'Mostrar as notas',
    close: gradeKey === 'final' ? 'Ocultar o resultado' : 'Ocultar as notas',
    noEffect: 'Sem efeito: a ação seguinte é igual.',
  };
}

/** What goes with the state: the lock of unsaved schedules, or how long it lasts. */
function gradeNoteV1(openNow: boolean, unsaved: boolean, until: string | null) {
  if (unsaved) return 'Salve ou desfaça os agendamentos antes de usar a chave.';
  if (until) return `até ${scheduleWhenV1(until)}`;
  return openNow ? 'até alguém ocultar' : 'até alguém mostrar';
}

type GradePropsV1 = Readonly<{
  settings: EffectiveSettingsV1;
  gradeKey: GradeKeyV1;
  /** Its own band; without a title it is a line of the trimester's. */
  title?: string;
  /** Nothing published yet: with the switch on, students still see nothing. */
  unpublished?: boolean;
  canWrite: boolean;
  disabled: boolean;
  review: (intent: GradeReviewIntentV1) => void;
  onDirtyChange: (key: string, dirty: boolean) => void;
}>;

/**
 * "Mostrar para os alunos": the switch (state now) and its Mostrar/Ocultar, saved together into
 * the calendar. The same rule as access: before an action the grades are in its opposite state.
 */
export function GradeShowV1({
  settings,
  gradeKey,
  title,
  unpublished = false,
  canWrite,
  disabled,
  review,
  onDirtyChange,
}: GradePropsV1) {
  const now = useScheduleClockV1();
  const plan = useMemo(() => gradePlanOfV1(settings.value, gradeKey), [settings, gradeKey]);
  const fromCalendar = gradesFromCalendarV1(settings.value, gradeKey);
  const { saved, rows, setRows, dirty, pending } = useScheduleRowsV1(plan, now);
  const [error, setError] = useState<string | null>(null);
  const dirtyKey = 'grades:' + gradeKey;
  useEffect(() => {
    onDirtyChange(dirtyKey, dirty);
    return () => onDirtyChange(dirtyKey, false);
  }, [dirty, dirtyKey, onDirtyChange]);
  const steps = planStepsV1(plan, now);
  const openNow = steps[0]!.open;
  const submit = (next: AccessPlanV1) =>
    review({
      field: 'calendar',
      draftKey: dirtyKey,
      inherit: false,
      value: calendarWithGradePlanV1(settings.value, gradeKey, next, Date.now()),
      presentation: {
        title: gradeKey === 'final' ? 'Resultado anual' : `Notas ${gradeOfV1(gradeKey)}`,
        body: (
          <>
            <AccessPlanSummaryV1
              plan={next}
              now={Date.now()}
              wasOpen={accessOpenAtV1(plan, Date.now())}
              words={GRADE_WORDS_V1}
            />
            <OwnDatesConsequenceV1 settings={settings} />
          </>
        ),
      },
    });
  const save = () => {
    try {
      const current = Date.now();
      // Saved actions that already happened are part of the state now, not pending rows.
      const schedule: AccessEventV1[] = parseScheduleRowsV1(pending(current), current);
      setError(null);
      submit({ enabled: accessOpenAtV1(plan, current), schedule });
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : 'Confira os agendamentos.');
    }
  };
  const shown = unpublished ? 'Assim que publicar' : 'Mostrando agora';
  const words = {
    state: openNow ? shown : 'Oculto agora',
    note: gradeNoteV1(openNow, canWrite && dirty, steps[1]?.at ?? null),
  };
  const control = canWrite ? (
    <PolicySwitchV1
      label={`Mostrar ${gradesNamedV1(gradeKey)} agora`}
      on={openNow}
      disabled={disabled || dirty}
      onChange={(value) => submit(anticipateAccessV1(plan, Date.now(), value))}
    />
  ) : null;
  let agenda: ReactNode = null;
  if (canWrite)
    agenda = (
      <ScheduleEditorV1
        rows={rows}
        onRowsChange={(next) => {
          setRows(next);
          setError(null);
        }}
        labels={scheduleLabelsV1(gradeKey)}
        openNow={openNow}
        disabled={disabled}
        error={error}
        empty="Nenhum agendamento."
        notice={
          fromCalendar && saved.schedule.length && !dirty ? (
            <p className="pa-settings-hint">
              Vieram das datas do Calendário. Ao salvar, passam a valer daqui.
            </p>
          ) : null
        }
        actions={
          dirty ? (
            <DraftSaveV1
              name={GRADE_LABELS_V1[gradeKey]}
              category="grades"
              label={`Salvar agendamentos ${gradeOfV1(gradeKey)}`}
              disabled={disabled}
              onSave={save}
            >
              Salvar
            </DraftSaveV1>
          ) : null
        }
      />
    );
  // The words already tell the next change.
  else if (steps.length > 2)
    agenda = (
      <PlanTimelineV1
        steps={steps}
        words={{ open: 'Visível', closed: 'Oculto', opens: 'Mostra', closes: 'Oculta' }}
      />
    );
  if (!title)
    return (
      <>
        <PolicyRowV1 label="Mostrar para os alunos" beside={<PolicyWordsV1 {...words} />}>
          {control}
        </PolicyRowV1>
        {agenda}
      </>
    );
  return (
    <PolicyStateV1
      inside
      icon={openNow ? Eye : EyeOff}
      tone={openNow ? 'success' : 'neutral'}
      title={title}
      {...words}
      control={control}
    >
      {agenda}
    </PolicyStateV1>
  );
}

/** Saving the calendar from a turma, turno or aluno gives it dates of its own. */
function OwnDatesConsequenceV1({ settings }: Readonly<{ settings: EffectiveSettingsV1 }>) {
  if (settings.scope.kind === 'school' || ownsSettingV1(settings, 'calendar')) return null;
  return (
    <p className="pa-access-consequence">
      {scopeSubjectV1(settings.scope.kind)} passa a ter datas próprias: as mudanças que a escola
      fizer no Calendário e nas Notas deixam de valer aqui até alguém usar “Usar padrão”.
    </p>
  );
}

/**
 * The result before the recoveries (Aprovado direto or Em recuperação) shows with the 3º
 * trimestre; off, nothing of the result shows until "Depois da recuperação" does.
 */
function FinalWithT3V1({
  settings,
  canWrite,
  disabled,
  review,
}: Omit<GradePropsV1, 'gradeKey' | 'onDirtyChange'>) {
  const on = settings.value.calendar.finalWithT3 === true;
  const submit = (value: boolean) =>
    review({
      field: 'calendar',
      draftKey: 'grades:finalWithT3',
      inherit: false,
      value: settingsOverrideV1.parse({
        calendar: { ...settings.value.calendar, finalWithT3: value },
      }),
      presentation: {
        title: 'Resultado anual com o 3º trimestre',
        body: (
          <>
            <p>
              {value
                ? 'Os alunos passam a ver Reprovado pelo regimento; quem vê o 3º trimestre, também Aprovado direto ou Em recuperação.'
                : 'O resultado só aparece quando for mostrado depois da recuperação.'}
            </p>
            <OwnDatesConsequenceV1 settings={settings} />
          </>
        ),
      },
    });
  return (
    <PolicyStateV1
      inside
      icon={on ? Eye : EyeOff}
      tone={on ? 'success' : 'neutral'}
      title="Antes da recuperação"
      state={on ? 'Junto com o 3º trimestre' : 'Oculto'}
      note={on ? null : 'O resultado só aparece depois da recuperação.'}
      control={
        canWrite ? (
          <PolicySwitchV1
            label="Resultado anual junto com o 3º trimestre"
            on={on}
            disabled={disabled}
            onChange={submit}
          />
        ) : null
      }
    />
  );
}

/**
 * Resultado anual in two steps: as it stands before the recoveries, with the 3º trimestre, and
 * after the recoveries and the Council, by its own agenda. Only the official result the school
 * authorized in the Banco.
 */
export function FinalResultCardV1(props: Omit<GradePropsV1, 'gradeKey' | 'title'>) {
  return (
    <DeskCardV1
      icon={Award}
      title="Resultado anual"
      note={
        <InfoV1 title="Sobre o resultado anual">
          <p>Como a escola oficializou. Só aparece depois de autorizado no Banco.</p>
          <p>
            <strong>Antes da recuperação:</strong> aprovado direto, em recuperação ou reprovado pelo
            regimento.
          </p>
          <p>
            <strong>Depois da recuperação:</strong> notas da recuperação e o resultado, aprovado ou
            reprovado, inclusive pelo Conselho.
          </p>
        </InfoV1>
      }
    >
      <FinalWithT3V1 {...props} />
      <GradeShowV1 {...props} gradeKey="final" title="Depois da recuperação" />
    </DeskCardV1>
  );
}

/** What the options of the Notas tab do. */
export function GradesHelpV1() {
  return (
    <InfoV1 title="O que cada opção faz">
      <p>
        <strong>Notas de cada atividade:</strong> o aluno vê a nota de cada avaliação e atividade,
        além da nota do trimestre.
      </p>
      <p>
        <strong>Publicar notas novas sozinho:</strong> quando o Banco tiver notas mais novas de um
        período já publicado, elas são publicadas sem precisar clicar. A primeira publicação de cada
        período continua manual.
      </p>
    </InfoV1>
  );
}

/** How the grades of a trimester reach the students. */
export function TrimestersHelpV1() {
  return (
    <InfoV1 title="Como funciona">
      <p>
        Para o aluno ver as notas de um trimestre: <strong>1. publique</strong> a versão do Banco e{' '}
        <strong>2. mostre</strong> agora ou agende.
      </p>
      <p>
        Antes de um “Mostrar”, as notas ficam ocultas; antes de um “Ocultar”, ficam visíveis.
        Horários de Brasília.
      </p>
      <p>
        O acesso de cada aluno continua sujeito à matrícula, ao calendário e às permissões vigentes.
      </p>
    </InfoV1>
  );
}

/**
 * Class or student level: whether these dates follow the school, and the way back. Grade agendas
 * live in the calendar, so saving here gives this level its own whole calendar.
 */
export function GradesScopeNoteV1({
  settings,
  sourceLabel,
  canWrite,
  disabled,
  onInherit,
}: Readonly<{
  settings: EffectiveSettingsV1;
  sourceLabel: string;
  canWrite: boolean;
  disabled: boolean;
  onInherit: () => void;
}>) {
  if (settings.scope.kind === 'school') return null;
  const level = scopeSubjectV1(settings.scope.kind);
  const owns = ownsSettingV1(settings, 'calendar');
  const fromSchool = settings.sources.calendar.kind === 'school';
  let origin = 'Datas próprias';
  if (!owns) origin = fromSchool ? 'Padrão da escola' : 'Padrão de ' + sourceLabel;
  let explanation: string;
  if (owns) {
    explanation = `${level} tem datas próprias: mudanças da escola no Calendário e nas Notas não valem aqui.`;
  } else if (settings.scope.kind === 'class' && settings.sources.calendar.kind === 'shift') {
    explanation = `${level} segue as datas de ${sourceLabel}.`;
  } else {
    const source = fromSchool ? 'da escola' : 'de ' + sourceLabel;
    const pronoun = level === 'Esta turma' ? 'ela' : 'ele';
    explanation = `${level} segue as datas ${source}. Salvar um agendamento aqui cria datas próprias para ${pronoun}.`;
  }
  return (
    <div className="pa-row pa-row--note" role="note">
      <DeskValueV1 tone={owns ? 'accent' : 'neutral'}>{origin}</DeskValueV1>
      <p>{explanation}</p>
      {owns && canWrite ? (
        <Button
          size="sm"
          variant="ghost"
          isDisabled={disabled}
          aria-label="Usar padrão das datas"
          onPress={onInherit}
        >
          Usar padrão
        </Button>
      ) : null}
    </div>
  );
}
