import type { ReactNode } from 'react';
import './class-buttons-v1.css';

/** A class code longer than this takes two places and, past them, ends in an ellipsis.
 * shortcut: the length of a class's code stands for its width (up to two characters fit one
 * place); measure the text if codes of very different widths come. */
const LONG_CLASS_V1 = 2;

export type ClassButtonV1 = {
  readonly id: number;
  readonly label: string;
  /** What the page says of the class, for its colour (`data-state`). */
  readonly state?: string;
  /** Read aloud in place of the code, when the button says more than it (a colour, a count). */
  readonly description?: string;
  /** Drawn after the code, inside the button. */
  readonly extra?: ReactNode;
};

/** The classes of a page, each one its own button; pressing the open one closes it and the page
 * asks for a class again (Conselho, Cadastros). */
export function ClassButtonsV1({
  label,
  classes,
  selectedId,
  disabled,
  onSelect,
}: Readonly<{
  label: string;
  classes: readonly ClassButtonV1[];
  selectedId: number | null;
  disabled: boolean;
  onSelect: (id: number | null) => void;
}>) {
  return (
    <fieldset className="class-buttons" aria-label={label}>
      {classes.map((item) => {
        const long = item.label.length > LONG_CLASS_V1;
        return (
          <button
            key={item.id}
            type="button"
            className="class-button"
            data-selected={item.id === selectedId || undefined}
            data-state={item.state}
            aria-pressed={item.id === selectedId}
            aria-label={item.description}
            data-long={long || undefined}
            title={long ? item.label : undefined}
            disabled={disabled}
            onClick={() => onSelect(item.id === selectedId ? null : item.id)}
          >
            <span className="class-button__label">{item.label}</span>
            {item.extra}
          </button>
        );
      })}
    </fieldset>
  );
}
