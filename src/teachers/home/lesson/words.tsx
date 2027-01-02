import { useState } from 'react';

/** Something written on the sheet, which is changed by writing over it. */
export function Words({
  id,
  text,
  label,
  className,
  hint,
  mayBeEmpty = false,
  onText,
}: Readonly<{
  /** Of the piece, when it is a whole one. */
  id?: number;
  text: string;
  label: string;
  className?: string;
  /** In its place while nothing is written there. */
  hint?: string;
  mayBeEmpty?: boolean;
  onText: (next: string) => void;
}>) {
  /** What is being typed, until it ends. */
  const [typed, setTyped] = useState<string | null>(null);
  const shown = typed ?? text;
  return (
    <div
      className={className ? `ls-words ${className}` : 'ls-words'}
      data-text={shown || hint}
      data-piece={id}
    >
      <textarea
        rows={1}
        aria-label={label}
        placeholder={hint}
        value={shown}
        onChange={({ target }) => setTyped(target.value)}
        onBlur={() => {
          const next = shown.trim();
          setTyped(null);
          if (next !== text && (next || mayBeEmpty)) onText(next);
        }}
      />
    </div>
  );
}
