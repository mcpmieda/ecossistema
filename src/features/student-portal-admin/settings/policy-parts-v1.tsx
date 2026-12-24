import { createContext, useContext, useId, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Button, Skeleton, Switch } from '@heroui/react';
import { CircleAlert, type LucideIcon } from 'lucide-react';
import type { EffectiveSettingsV1 } from '../../../../shared/student-portal-contracts/policy-v1';
import { DeskValueV1, type DeskToneV1 } from '../../../shared/ui/desk-v1';
import { ownsSettingV1, type SettingsFieldV1 } from './settings-values-v1';

/** In a word what it does now, and what goes with it. */
export function PolicyWordsV1({ state, note }: Readonly<{ state: string; note?: ReactNode }>) {
  return (
    <p className="pa-words">
      <strong>{state}</strong>
      {note ? <span>{note}</span> : null}
    </p>
  );
}

/** A policy as one band in the colour of what it does now: its name and state at the left, the
 * control that changes it at the right; what depends on it goes under them. */
export function PolicyStateV1({
  icon: Icon,
  tone,
  title,
  state,
  note,
  origin,
  info,
  actions,
  control,
  strong = false,
  inside = false,
  children,
}: Readonly<{
  icon: LucideIcon;
  tone: DeskToneV1;
  /** None where what is around it names it already. */
  title?: string;
  state: string;
  note?: ReactNode;
  /** Who set it, outside the school's own policies. */
  origin?: ReactNode;
  info?: ReactNode;
  actions?: ReactNode;
  /** None for who only reads. */
  control?: ReactNode;
  /** The page's main state, larger than the others. */
  strong?: boolean;
  /** One of the bands of a card, not a card. */
  inside?: boolean;
  children?: ReactNode;
}>) {
  const id = useId();
  const Title = inside ? 'h4' : 'h3';
  return (
    <section
      className={inside ? 'pa-state' : 'desk-card pa-state'}
      data-tone={tone}
      data-strong={strong || undefined}
      aria-labelledby={title ? id : undefined}
    >
      <div className="pa-state__line">
        <span className="desk-icon" aria-hidden="true">
          <Icon />
        </span>
        <div className="pa-state__text">
          {title ? (
            <div className="pa-state__title">
              <Title id={id}>{title}</Title>
              {info}
              {origin}
            </div>
          ) : null}
          <PolicyWordsV1 state={state} note={note} />
        </div>
        {actions || control ? (
          <div className="desk-card__actions">
            {actions}
            {control}
          </div>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/** The band of what is on its way, with its lines in their places. */
export function PolicyReadingV1({
  icon: Icon,
  strong = false,
  inside = false,
  children,
}: Readonly<{ icon: LucideIcon; strong?: boolean; inside?: boolean; children?: ReactNode }>) {
  return (
    <div
      className={inside ? 'pa-state' : 'desk-card pa-state'}
      data-tone="neutral"
      data-strong={strong || undefined}
      data-reading
      aria-hidden="true"
    >
      <div className="pa-state__line">
        <span className="desk-icon">
          <Icon />
        </span>
        <div className="grid flex-1 gap-2">
          <Skeleton className="h-3.5 w-40 rounded-lg" />
          <Skeleton className="h-3 w-3/5 rounded-lg" />
        </div>
        <Skeleton className="h-5 w-10 rounded-full" />
      </div>
      {children}
    </div>
  );
}

/** Options one under the other, apart by a thin line, in even columns where there is room. */
export function PolicyRowsV1({
  label,
  children,
}: Readonly<{ label?: string; children: ReactNode }>) {
  return (
    <div className="pa-rows" role={label ? 'group' : undefined} aria-label={label}>
      {label ? <p className="pa-rows__label">{label}</p> : null}
      {children}
    </div>
  );
}

/** One option: its name at the left, with what goes by it (who set it, how it is now), and at the
 * right its control (or its value, for who only reads). */
export function PolicyRowV1({
  label,
  beside,
  children,
}: Readonly<{ label: string; beside?: ReactNode; children?: ReactNode }>) {
  return (
    <div className="pa-row">
      <div className="pa-row__name">
        {label}
        {beside}
      </div>
      {children}
    </div>
  );
}

/** Why what stood here could not be read. */
export function PolicyFailureV1({
  disabled = false,
  onRetry,
  children,
}: Readonly<{ disabled?: boolean; onRetry: () => void; children: string }>) {
  return (
    <div role="alert" className="pa-note" data-tone="danger">
      <CircleAlert size={15} aria-hidden="true" />
      <p>{children}</p>
      <Button size="sm" variant="secondary" isDisabled={disabled} onPress={onRetry}>
        Tentar novamente
      </Button>
    </div>
  );
}

/** Who set an option of a class, a shift or a student: this level, or the one it follows. The
 * school's own options follow nobody. */
export function SettingOriginV1({
  settings,
  field,
  sourceLabel,
}: Readonly<{ settings: EffectiveSettingsV1; field: SettingsFieldV1; sourceLabel: string }>) {
  if (settings.scope.kind === 'school') return null;
  if (ownsSettingV1(settings, field)) return <DeskValueV1 tone="accent">Definido aqui</DeskValueV1>;
  return (
    <DeskValueV1 tone="neutral">
      {settings.sources[field].kind === 'school' ? 'Padrão da escola' : `Padrão de ${sourceLabel}`}
    </DeskValueV1>
  );
}

/** On or off, named for who does not see where it stands. */
export function PolicySwitchV1({
  label,
  on,
  disabled,
  large = false,
  onChange,
}: Readonly<{
  label: string;
  on: boolean;
  disabled: boolean;
  large?: boolean;
  onChange: (on: boolean) => void;
}>) {
  return (
    <Switch
      size={large ? 'lg' : 'md'}
      aria-label={label}
      isSelected={on}
      isDisabled={disabled}
      onChange={onChange}
    >
      <Switch.Content>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
      </Switch.Content>
    </Switch>
  );
}

/** The bar at the foot of the settings: every draft is saved there from any tab, and what a part
 * saves by itself says there what became of it. */
export const SettingsDockV1 = createContext<{
  readonly bar: HTMLElement | null;
  /** Its place for the drafts. */
  readonly drafts: HTMLElement | null;
  /** Opens the tab a draft is on, so what its save refuses is seen. */
  readonly show: (category: string) => void;
}>({ bar: null, drafts: null, show: () => undefined });

/** Saves one draft, named in the bar; where there is no bar, the button stands in its place. */
export function DraftSaveV1({
  name,
  category,
  label,
  disabled,
  onSave,
  children,
}: Readonly<{
  name: string;
  category: string;
  label: string;
  disabled: boolean;
  onSave: () => void;
  children: ReactNode;
}>) {
  const { drafts, show } = useContext(SettingsDockV1);
  const save = (
    <span className="pa-dock__draft">
      {name}
      <Button
        size="sm"
        isDisabled={disabled}
        aria-label={label}
        onPress={() => {
          show(category);
          onSave();
        }}
      >
        {children}
      </Button>
    </span>
  );
  return drafts ? createPortal(save, drafts) : save;
}

/** A line of the bar: what happened and what can be done about it. */
export function DockLineV1({
  failed = false,
  actions,
  children,
}: Readonly<{ failed?: boolean; actions?: ReactNode; children: ReactNode }>) {
  return (
    <div
      className="pa-dock__line"
      data-tone={failed ? 'danger' : undefined}
      role={failed ? 'alert' : 'status'}
    >
      {failed ? <CircleAlert size={16} aria-hidden="true" /> : null}
      <p>{children}</p>
      {actions}
    </div>
  );
}
