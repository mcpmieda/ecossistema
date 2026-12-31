import './desk-v1.css';
import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import { Button } from '@heroui/react/button';
import { Tabs } from '@heroui/react/tabs';
import { ChevronDown, SlidersHorizontal, type LucideIcon } from 'lucide-react';
import { centerInStripV1 } from './center-in-strip-v1';
import { ReadingTraceV1 } from './reading-trace-v1';

/** What a colour says on every desk: never the colour alone, always with its word or icon. */
export type DeskToneV1 = 'accent' | 'success' | 'warning' | 'danger' | 'neutral';

/** A working page laid out as the Desempenho: what it shows at the left and every choice in one
 * card at the right that stays in sight. Where the page is narrow the card comes first and its
 * groups slide sideways. */
export function DeskV1({
  panel,
  under,
  children,
}: Readonly<{
  panel: ReactNode;
  /** Another card under the panel, in the same column (after the content on a narrow page). */
  under?: ReactNode;
  children: ReactNode;
}>) {
  return (
    <div className="desk">
      <div className="desk__body">
        <div className="desk__side">
          {panel}
          {under ? <div className="desk__under">{under}</div> : null}
        </div>
        <div className="desk__main">{children}</div>
      </div>
    </div>
  );
}

/** The card of the choices: the page's name, what it is about now, and its groups. */
export function DeskPanelV1({
  icon: Icon,
  photo,
  title,
  note,
  action,
  children,
}: Readonly<{
  icon: LucideIcon;
  /** Of the person it is about, in the place of the icon. */
  photo?: ReactNode;
  title: string;
  note?: ReactNode;
  /** At the right of the title: a round button, a state. */
  action?: ReactNode;
  children?: ReactNode;
}>) {
  return (
    <aside className="desk-panel" aria-label={`Controles de ${title}`}>
      <header className="desk-panel__head">
        {photo ?? (
          <span className="desk-icon" aria-hidden="true">
            <Icon size={18} />
          </span>
        )}
        <div className="desk-panel__title">
          <h2>{title}</h2>
          {note ? <p>{note}</p> : null}
        </div>
        {action ? <div className="desk-panel__action">{action}</div> : null}
      </header>
      {children}
    </aside>
  );
}

/** The panel's groups a phone keeps folded behind one button, so the list starts on the first
 * screen; a wide page always shows them. */
export function DeskMoreV1({
  label,
  active = 0,
  open,
  onOpenChange,
  children,
}: Readonly<{
  label: string;
  /** How many of the folded choices are narrowing the page now. */
  active?: number;
  /** Where something else opens it too. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}>) {
  const id = useId();
  const [pressed, setPressed] = useState(false);
  const shown = open ?? pressed;
  return (
    <>
      <Button
        className="desk-more__button"
        size="sm"
        variant="tertiary"
        aria-expanded={shown}
        aria-controls={id}
        onPress={() => (onOpenChange ?? setPressed)(!shown)}
      >
        <SlidersHorizontal size={14} aria-hidden />
        {label}
        {active > 0 ? <span className="desk-count">{active}</span> : null}
        <ChevronDown className="desk-more__arrow" size={14} aria-hidden />
      </Button>
      <div id={id} className="desk-more" data-open={shown || undefined}>
        {children}
      </div>
    </>
  );
}

/** Choices that go together, apart from the ones before by a line. */
export function DeskGroupV1({
  label,
  columns,
  look,
  waiting = false,
  children,
  mount,
}: Readonly<{
  /** Its name on screen; without one the group's own content says what it is. */
  label?: string;
  /** How many even columns its tabs take on a wide page. */
  columns?: number;
  /** `pills`: round buttons with no box around them, as the classes. */
  look?: 'pills';
  /** Its choices are still on their way: what they would push down comes with them. */
  waiting?: boolean;
  children?: ReactNode;
  /** Where another component draws its list. */
  mount?: (element: HTMLDivElement | null) => void;
}>) {
  return (
    <div
      ref={mount}
      className="desk-group"
      data-look={look}
      data-waiting={waiting || undefined}
      style={columns ? ({ '--desk-columns': columns } as CSSProperties) : undefined}
    >
      {label ? <span className="desk-group__label">{label}</span> : null}
      {children}
    </div>
  );
}

export interface DeskChoiceItemV1<Id extends string> {
  readonly id: Id;
  readonly label: string;
  readonly icon?: ReactNode;
  /** How many there are, at the end of the button. */
  readonly count?: number | string;
  /** Alone on its line, across every column ("Toda a escola"), or over two of them. */
  readonly wide?: 'line' | 'two';
}

/** One of a few, in a box of even columns (`vertical`: names too long for them, one a line); the
 * chosen one slides from place to place. `strong` fills it with the accent: the page's main
 * choice. */
export function DeskChoiceV1<Id extends string>({
  label,
  items,
  value,
  onChange,
  strong = false,
  vertical = false,
  disabled = false,
}: Readonly<{
  label: string;
  items: readonly DeskChoiceItemV1<Id>[];
  value: Id;
  onChange: (id: Id) => void;
  strong?: boolean;
  vertical?: boolean;
  disabled?: boolean;
}>) {
  return (
    <Tabs
      className="desk-choice"
      orientation={vertical ? 'vertical' : 'horizontal'}
      data-strong={strong || undefined}
      isDisabled={disabled}
      selectedKey={value}
      keyboardActivation="manual"
      onSelectionChange={(key) => {
        // The library reports a click on the one already chosen too: nothing to change.
        const next = items.find((item) => item.id === key);
        if (next && next.id !== value) onChange(next.id);
      }}
    >
      {/* The strip only measures itself when drawn: items that arrive later draw it again. */}
      <Tabs.ListContainer key={items.length}>
        <Tabs.List aria-label={label}>
          {items.map((item) => (
            <Tabs.Tab
              key={item.id}
              id={item.id}
              ref={item.id === value ? centerInStripV1 : undefined}
              data-wide={item.wide}
            >
              {item.icon}
              <span className="desk-choice__label">{item.label}</span>
              {item.count === undefined ? null : (
                <span className="desk-choice__count">{item.count}</span>
              )}
              <Tabs.Indicator />
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.ListContainer>
    </Tabs>
  );
}

/** A white card of the content: its icon, name and count on one line, its own actions at the
 * end. */
export function DeskCardV1({
  icon: Icon,
  tone = 'accent',
  title,
  count,
  note,
  actions,
  reading = false,
  children,
}: Readonly<{
  icon: LucideIcon;
  tone?: DeskToneV1;
  title: string;
  count?: ReactNode;
  note?: ReactNode;
  actions?: ReactNode;
  /** Its data is on its way: the border is drawn round while it comes, and nothing moves. */
  reading?: boolean;
  children?: ReactNode;
}>) {
  const id = useId();
  return (
    <section className="desk-card" aria-labelledby={id} aria-busy={reading || undefined}>
      <ReadingTraceV1 active={reading} share={null} />
      <header className="desk-card__head">
        <span className="desk-icon" data-tone={tone} aria-hidden="true">
          <Icon size={16} />
        </span>
        <h3 id={id}>{title}</h3>
        {count === undefined || count === null ? null : <span className="desk-count">{count}</span>}
        {note ? <p className="desk-card__note">{note}</p> : null}
        {actions ? <div className="desk-card__actions">{actions}</div> : null}
      </header>
      {children}
    </section>
  );
}

/** A number in the colour of what it means. With `onOpen` the whole tile leads to who is
 * counted. */
export function DeskStatV1({
  icon: Icon,
  tone = 'accent',
  label,
  value,
  note,
  share,
  onOpen,
  pressed,
  disabled,
}: Readonly<{
  icon: LucideIcon;
  tone?: DeskToneV1;
  label: string;
  value: ReactNode;
  /** Beside the number: its share, what it is of. */
  note?: ReactNode;
  /** From 0 to 1: a thin bar under the number. */
  share?: number;
  onOpen?: () => void;
  /** The number filters the list: whether it is the one chosen. */
  pressed?: boolean;
  disabled?: boolean;
}>) {
  const inside = (
    <>
      <span className="desk-stat__label">
        <Icon size={15} aria-hidden="true" />
        <span>{label}</span>
      </span>
      <span className="desk-stat__figures">
        <strong>{value}</strong>
        {note ? <span>{note}</span> : null}
      </span>
      {share === undefined ? null : <DeskBarV1 share={share} />}
    </>
  );
  return (
    <li className="desk-stat" data-tone={tone}>
      {onOpen ? (
        <button
          type="button"
          className="desk-stat__tile"
          aria-pressed={pressed}
          disabled={disabled}
          onClick={onOpen}
        >
          {inside}
        </button>
      ) : (
        <div className="desk-stat__tile">{inside}</div>
      )}
    </li>
  );
}

/** The page's numbers side by side, all of one width. */
export function DeskStatsV1({ label, children }: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <ul className="desk-stats" aria-label={label}>
      {children}
    </ul>
  );
}

const shareOfV1 = (part: number, whole: number) => (whole > 0 ? part / whole : 0);

/** A thin bar of how much of the whole (0 to 1), in the colour of where it stands. */
export function DeskBarV1({ share }: Readonly<{ share: number }>) {
  return (
    <span className="desk-bar" aria-hidden="true">
      <span style={{ inlineSize: `${Math.min(Math.max(share, 0), 1) * 100}%` }} />
    </span>
  );
}

export interface DeskPartV1 {
  readonly id: string;
  readonly label: string;
  readonly tone: DeskToneV1;
  readonly value: number;
}
const partsTextV1 = (parts: readonly DeskPartV1[]) =>
  parts.map((part) => `${part.label}: ${part.value.toLocaleString('pt-BR')}`).join('; ');

/** A whole in its parts, side by side in one thin bar. */
export function DeskSplitV1({ parts }: Readonly<{ parts: readonly DeskPartV1[] }>) {
  return (
    <span className="desk-split" role="img" aria-label={partsTextV1(parts)}>
      {parts.map((part) => (
        <span key={part.id} data-tone={part.tone} style={{ flexGrow: part.value }} />
      ))}
    </span>
  );
}

/** A whole in its parts round a ring, with what leads in the middle. */
export function DeskRingV1({
  parts,
  children,
}: Readonly<{ parts: readonly DeskPartV1[]; children: ReactNode }>) {
  const whole = parts.reduce((total, part) => total + part.value, 0);
  let before = 0;
  return (
    <div className="desk-ring">
      <svg viewBox="0 0 40 40" role="img" aria-label={partsTextV1(parts)}>
        <circle className="desk-ring__track" cx="20" cy="20" r="17" />
        {parts.map((part) => {
          const share = shareOfV1(part.value, whole) * 100;
          const start = before;
          before += share;
          return (
            <circle
              key={part.id}
              data-tone={part.tone}
              cx="20"
              cy="20"
              r="17"
              pathLength={100}
              style={{ strokeDasharray: `${share} 100`, strokeDashoffset: -start }}
            />
          );
        })}
      </svg>
      <div className="desk-ring__middle">{children}</div>
    </div>
  );
}

/** A person in a line of a table: the photo, the name and, under it, what they are now in the
 * colour of the line. */
export function DeskPersonV1({
  photo,
  name,
  note,
}: Readonly<{ photo?: ReactNode; name: ReactNode; note?: ReactNode }>) {
  return (
    <span className="desk-person">
      {photo}
      <span className="desk-person__text">
        <strong>{name}</strong>
        {note ? <small>{note}</small> : null}
      </span>
    </span>
  );
}

/** A number of a table in the soft pill of what it means; none of them is a quiet dash. */
export function DeskValueV1({
  tone,
  children,
}: Readonly<{ tone?: DeskToneV1; children: ReactNode }>) {
  return (
    <span className="desk-value" data-tone={tone}>
      {children}
    </span>
  );
}

/** A list that is only read, in the look of the library's table and scrolling under its own header.
 * The library's rebuilds every line at each change, which only pays off to select or sort them. */
export function DeskTableV1({
  label,
  region,
  columns,
  children,
}: Readonly<{
  label: string;
  /** The name of the part that scrolls. */
  region: string;
  /** A name, or a name and the class of its cells. */
  columns: readonly (string | readonly [name: string, className: string])[];
  /** Its lines: `tr.table__row.desk-line`. */
  children: ReactNode;
}>) {
  // What scrolls is reached by the keyboard too.
  const scroller = { tabIndex: 0, 'aria-label': region };
  return (
    <div className="table-root table-root--primary">
      <section className="table__scroll-container desk-scroll" {...scroller}>
        <table className="table__content" aria-label={label}>
          <thead className="table__header">
            <tr>
              {columns.map((column) => {
                const [name, className = ''] = typeof column === 'string' ? [column] : column;
                return (
                  <th key={name} scope="col" className={`table__column ${className}`}>
                    {name}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="table__body">{children}</tbody>
        </table>
      </section>
    </div>
  );
}

/** Nothing to show, in one line with its icon. */
export function DeskEmptyV1({
  icon: Icon,
  children,
}: Readonly<{ icon: LucideIcon; children: ReactNode }>) {
  return (
    <div className="desk-empty">
      <span className="desk-icon" data-tone="neutral" aria-hidden="true">
        <Icon size={18} />
      </span>
      <p>{children}</p>
    </div>
  );
}

/** Lines in place while a list is read for the first time: the list takes their place, nothing is
 * pushed down. */
export function DeskLinesSkeletonV1({ lines = 8 }: Readonly<{ lines?: number }>) {
  return (
    <div className="desk-lines-skeleton" aria-hidden="true">
      {Array.from({ length: lines }, (_, index) => (
        <span key={index} />
      ))}
    </div>
  );
}
