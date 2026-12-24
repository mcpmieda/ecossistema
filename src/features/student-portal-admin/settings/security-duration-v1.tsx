import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Input, Label, ListBox, Select } from '@heroui/react';
import { ShieldCheck } from 'lucide-react';
import {
  riskPolicyV1,
  type EffectiveSettingsV1,
} from '../../../../shared/student-portal-contracts/policy-v1';
import { DeskCardV1 } from '../../../shared/ui/desk-v1';
import { InfoV1 } from '../shared/info-v1';
import { DraftSaveV1, PolicyRowV1, PolicyRowsV1, SettingOriginV1 } from './policy-parts-v1';
import { SETTINGS_LABELS_V1, ownsSettingV1 } from './settings-values-v1';
import {
  RISK_LABELS_V1,
  parseRiskDraftV1,
  riskDraftV1,
  type RiskDraftV1,
} from './settings-draft-v1';

const RISK_HELP_V1: Record<keyof RiskDraftV1, string> = {
  persistentSeconds:
    'Duração máxima do acesso quando o aluno marca Permanecer conectado. Alterar este limite também pode encurtar sessões existentes.',
  shortSeconds:
    'Duração do acesso sem marcar Permanecer conectado. Não pode ser maior que o tempo de quem marca.',
  challengeAfter:
    'Após este número de tentativas incorretas, o aluno precisa concluir uma verificação de segurança.',
  blockAfter:
    'Número de tentativas incorretas que gera um bloqueio temporário. Deve ser maior que o número para pedir verificação.',
  blockSeconds:
    'Quanto tempo o aluno aguarda para tentar novamente depois de atingir o limite de tentativas.',
  failureWindowSeconds:
    'Intervalo usado para somar tentativas incorretas. Tentativas anteriores a esse intervalo deixam de contar.',
  challengeTtlSeconds:
    'No primeiro acesso, tempo que o aluno tem para criar a senha depois de digitar o ano de nascimento.',
};
export function durationLabelV1(seconds: number): string {
  if (!Number.isFinite(seconds)) return 'Não definido';
  const parts: string[] = [];
  let rest = seconds;
  for (const [size, label] of [
    [86400, 'dia'],
    [3600, 'h'],
    [60, 'min'],
    [1, 's'],
  ] as const) {
    const n = Math.floor(rest / size);
    if (n) {
      parts.push(`${n} ${label}${label === 'dia' && n !== 1 ? 's' : ''}`);
      rest -= n * size;
    }
  }
  return parts.join(' ') || '0 s';
}
export const riskLimitTextV1 = (name: keyof RiskDraftV1, value: number) =>
  name.endsWith('Seconds') ? durationLabelV1(value) : `${value} tentativas`;
/** Presets are seconds on the wire. An existing custom value is kept exactly, not rounded. */
export function DurationEditorV1({
  label,
  value,
  min,
  max,
  disabled,
  onChange,
}: Readonly<{
  label: string;
  value: string;
  min: number;
  max: number;
  disabled: boolean;
  onChange: (seconds: string) => void;
}>) {
  const presets = [
    30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 14400, 28800, 43200, 86400, 259200, 604800,
    1209600, 2592000, 7776000, 31536000,
  ];
  const current = Number(value);
  const options = [
    ...new Set([
      ...presets,
      ...(Number.isSafeInteger(current) && current >= min && current <= max ? [current] : []),
    ]),
  ]
    .filter((n) => n >= min && n <= max)
    .sort((a, b) => a - b);
  return (
    <Select
      className="pa-control"
      variant="secondary"
      selectedKey={options.includes(current) ? String(current) : null}
      isDisabled={disabled}
      onSelectionChange={(key) => {
        if (key !== null && options.includes(Number(key))) onChange(String(key));
      }}
    >
      <Label className="sr-only">{label}</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {options.map((n) => (
            <ListBox.Item key={n} id={String(n)} textValue={durationLabelV1(n)}>
              {durationLabelV1(n)}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

/** The limits by what they are about, in two even columns. */
const RISK_GROUPS_V1: readonly (readonly [string, readonly (keyof RiskDraftV1)[]])[] = [
  ['Tempo de conexão', ['persistentSeconds', 'shortSeconds', 'challengeTtlSeconds']],
  [
    'Tentativas incorretas',
    ['challengeAfter', 'blockAfter', 'blockSeconds', 'failureWindowSeconds'],
  ],
];

/** Segurança do acesso: how long a connection lasts and what wrong passwords lead to, edited and
 * saved together. */
export function SecurityCardV1({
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
  review: (
    intent:
      | { field: 'risk'; inherit: true }
      | { field: 'risk'; inherit: false; value: ReturnType<typeof parseRiskDraftV1> },
  ) => void;
  onDirtyChange: (field: 'risk', dirty: boolean) => void;
}>) {
  const source = useMemo(() => riskDraftV1(settings.value.risk), [settings]);
  const sourceKey = JSON.stringify(source);
  const [draft, setDraft] = useState(source);
  const precedingSource = useRef(sourceKey);
  const [error, setError] = useState(false);
  const dirty = JSON.stringify(draft) !== sourceKey;
  useEffect(() => {
    const wasDirty = JSON.stringify(draft) !== precedingSource.current;
    precedingSource.current = sourceKey;
    if (!wasDirty) setDraft(source);
  }, [source, sourceKey]);
  useEffect(() => {
    onDirtyChange('risk', dirty);
    return () => onDirtyChange('risk', false);
  }, [dirty, onDirtyChange]);
  const owns = ownsSettingV1(settings, 'risk');
  const label = SETTINGS_LABELS_V1.risk;
  const change = (name: keyof RiskDraftV1, value: string) => {
    setDraft({ ...draft, [name]: value });
    setError(false);
  };
  const save = () => {
    try {
      const value = parseRiskDraftV1(draft);
      setError(false);
      review({ field: 'risk', inherit: false, value });
    } catch {
      setError(true);
    }
  };
  const control = (name: keyof RiskDraftV1) => {
    const { minValue, maxValue } = riskPolicyV1.shape[name];
    if (!canWrite) return <strong>{riskLimitTextV1(name, settings.value.risk[name])}</strong>;
    if (name.endsWith('Seconds'))
      return (
        <DurationEditorV1
          label={RISK_LABELS_V1[name]}
          value={draft[name]}
          disabled={disabled}
          min={minValue ?? 1}
          max={maxValue ?? 31_536_000}
          onChange={(value) => change(name, value)}
        />
      );
    return (
      <span className="pa-control pa-attempts">
        <Input
          variant="secondary"
          aria-label={RISK_LABELS_V1[name]}
          type="number"
          inputMode="numeric"
          step={1}
          min={minValue ?? undefined}
          max={maxValue ?? undefined}
          disabled={disabled}
          value={draft[name]}
          onChange={(event) => change(name, event.currentTarget.value)}
        />
        <span aria-hidden="true">tentativas</span>
      </span>
    );
  };
  return (
    <DeskCardV1
      icon={ShieldCheck}
      title={label}
      note={
        <InfoV1 title="O que cada limite faz">
          <dl className="grid gap-1.5">
            {RISK_GROUPS_V1.flatMap(([, names]) => names).map((name) => (
              <div key={name}>
                <dt className="font-semibold">{RISK_LABELS_V1[name]}</dt>
                <dd>{RISK_HELP_V1[name]}</dd>
              </div>
            ))}
          </dl>
        </InfoV1>
      }
      actions={
        <>
          <SettingOriginV1 settings={settings} field="risk" sourceLabel={sourceLabel} />
          {canWrite && owns && settings.scope.kind !== 'school' ? (
            <Button
              size="sm"
              variant="ghost"
              isDisabled={disabled}
              aria-label={`Usar padrão de ${label}`}
              onPress={() => review({ field: 'risk', inherit: true })}
            >
              Usar padrão
            </Button>
          ) : null}
        </>
      }
    >
      <div className="pa-groups">
        {RISK_GROUPS_V1.map(([group, names]) => (
          <PolicyRowsV1 key={group} label={group}>
            {names.map((name) => (
              <PolicyRowV1 key={name} label={RISK_LABELS_V1[name]}>
                {control(name)}
              </PolicyRowV1>
            ))}
          </PolicyRowsV1>
        ))}
      </div>
      {error ? (
        <p className="pa-note" data-tone="danger" role="alert">
          Confira os limites: quem não marca Permanecer conectado não pode ficar mais tempo que quem
          marca, e a verificação vem antes do bloqueio.
        </p>
      ) : null}
      {dirty ? (
        <DraftSaveV1
          name={label}
          category="security"
          label={`Revisar ${label}`}
          disabled={disabled}
          onSave={save}
        >
          {owns ? 'Salvar' : 'Personalizar'}
        </DraftSaveV1>
      ) : null}
    </DeskCardV1>
  );
}
