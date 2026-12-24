import { Label, ListBox, Select } from '@heroui/react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import type { EffectiveSettingsV1 } from '../../../../shared/student-portal-contracts/policy-v1';
import { PolicyRowV1, PolicyStateV1, PolicySwitchV1, SettingOriginV1 } from './policy-parts-v1';
import {
  SETTINGS_LABELS_V1,
  booleanLabelsV1,
  ownsSettingV1,
  singleSettingV1,
} from './settings-values-v1';

/** An option of the Portal with a page of its own here. */
export type SectionFieldV1 = 'showTermClosing' | 'showFrequency' | 'showIncidents' | 'showSchedule';
/** An option that is a line of another subject. */
type LineFieldV1 = 'showPartials' | 'autoUpdate' | 'termClosingConclusive';
type OptionFieldV1 = SectionFieldV1 | LineFieldV1;
type OptionReviewV1 =
  | { field: OptionFieldV1; inherit: true }
  | { field: OptionFieldV1; inherit: false; value: ReturnType<typeof singleSettingV1> };
type OptionPropsV1<Field extends OptionFieldV1 = OptionFieldV1> = Readonly<{
  field: Field;
  settings: EffectiveSettingsV1;
  canWrite: boolean;
  disabled: boolean;
  sourceLabel: string;
  review: (intent: OptionReviewV1) => void;
}>;

/** What the student (or the family) meets with each section on and off. */
const SECTION_TEXT_V1: Record<SectionFieldV1, readonly [on: string, off: string]> = {
  showTermClosing: [
    'O aluno lê uma orientação por disciplina, com as frases aprovadas pela escola.',
    'O aluno não recebe a orientação do trimestre.',
  ],
  showFrequency: [
    'O aluno vê a frequência do mês.',
    'A seção some do Portal e a consulta é recusada.',
  ],
  showIncidents: [
    'A família vê as ocorrências do aluno no Smecel, com a descrição completa, para confirmar a ciência.',
    'A aba some do Portal.',
  ],
  showSchedule: [
    'O aluno vê a grade semanal da turma, como está no Smecel.',
    'A aba some do Portal e a consulta é recusada.',
  ],
};

/** A yes/no option: the school turns it on or off; the levels under it may also follow. */
function OptionControlV1({
  field,
  settings,
  disabled,
  review,
}: Pick<OptionPropsV1, 'field' | 'settings' | 'disabled' | 'review'>) {
  const value = settings.value[field];
  const school = settings.scope.kind === 'school';
  const change = (next: boolean) =>
    review({ field, inherit: false, value: singleSettingV1(field, next) });
  if (school && field !== 'termClosingConclusive')
    return (
      <PolicySwitchV1
        label={SETTINGS_LABELS_V1[field]}
        on={value}
        disabled={disabled}
        onChange={change}
      />
    );
  const owns = ownsSettingV1(settings, field);
  const [onLabel, offLabel] = booleanLabelsV1(field);
  const inherited = `Padrão · ${value ? onLabel : offLabel}`;
  const selectedKey = !owns && !school ? 'inherit' : String(value);
  return (
    <Select
      className="pa-control"
      variant="secondary"
      selectedKey={selectedKey}
      isDisabled={disabled}
      onSelectionChange={(key) => {
        if (key === selectedKey) return;
        if (key === 'inherit') review({ field, inherit: true });
        else if (key === 'true' || key === 'false') change(key === 'true');
      }}
    >
      <Label className="sr-only">{SETTINGS_LABELS_V1[field]}</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {!school ? (
            <ListBox.Item id="inherit" textValue="Usar padrão">
              {owns ? 'Usar padrão' : inherited}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ) : null}
          <ListBox.Item id="true" textValue={onLabel}>
            {onLabel}
            <ListBox.ItemIndicator />
          </ListBox.Item>
          <ListBox.Item id="false" textValue={offLabel}>
            {offLabel}
            <ListBox.ItemIndicator />
          </ListBox.Item>
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

/** A section of the Portal, shown to the students or not. */
export function PolicySectionV1({
  icon,
  children,
  ...option
}: OptionPropsV1<SectionFieldV1> & Readonly<{ icon: LucideIcon; children?: ReactNode }>) {
  const { field, settings, canWrite, sourceLabel } = option;
  const on = settings.value[field];
  return (
    <PolicyStateV1
      icon={icon}
      tone={on ? 'success' : 'neutral'}
      title={SETTINGS_LABELS_V1[field]}
      state={booleanLabelsV1(field)[on ? 0 : 1]}
      note={SECTION_TEXT_V1[field][on ? 0 : 1]}
      origin={<SettingOriginV1 settings={settings} field={field} sourceLabel={sourceLabel} />}
      control={canWrite ? <OptionControlV1 {...option} /> : null}
    >
      {children}
    </PolicyStateV1>
  );
}

/** An option as a line of its subject's card. */
export function PolicyOptionV1(option: OptionPropsV1<LineFieldV1>) {
  const { field, settings, canWrite, sourceLabel } = option;
  return (
    <PolicyRowV1
      label={SETTINGS_LABELS_V1[field]}
      beside={<SettingOriginV1 settings={settings} field={field} sourceLabel={sourceLabel} />}
    >
      {canWrite ? (
        <OptionControlV1 {...option} />
      ) : (
        <strong>{booleanLabelsV1(field)[settings.value[field] ? 0 : 1]}</strong>
      )}
    </PolicyRowV1>
  );
}
