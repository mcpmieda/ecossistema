import { Button } from '@heroui/react';
import { CalendarDays } from 'lucide-react';
import { useId, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { DayPopover } from './year-calendar';

const two = (value: number) => String(value).padStart(2, '0');
/** The day the two boxes say; null with both empty, undefined while it is not a day. */
function dayFrom(day: string, month: string, year: number): string | null | undefined {
  if (!day && !month) return null;
  const date = new Date(year, Number(month) - 1, Number(day));
  const real = Number(month) === date.getMonth() + 1 && Number(day) === date.getDate();
  return day && month && real ? `${year}-${two(Number(month))}-${two(Number(day))}` : undefined;
}

/**
 * A day of the school year, a box for each part of it: the two that change are typed one after the
 * other, without touching anything between them, and the year is already there. The calendar at the
 * end is for whoever would rather point.
 */
export function DayBoxes({
  label,
  hint,
  year,
  value,
  near,
  onChange,
}: Readonly<{
  label: string;
  hint?: string;
  year: number;
  /** 'AAAA-MM-DD'; null while empty. */
  value: string | null;
  /** Where its calendar opens while it is empty. */
  near?: string | null;
  /** Undefined while what is typed is not a day. */
  onChange: (day: string | null | undefined) => void;
}>) {
  const id = useId();
  const [, wasMonth = '', wasDay = ''] = value?.split('-') ?? [];
  const [text, setText] = useState({ day: wasDay, month: wasMonth });
  const boxes = { day: useRef<HTMLInputElement>(null), month: useRef<HTMLInputElement>(null) };
  const invalid = dayFrom(text.day, text.month, year) === undefined;
  const put = (next: typeof text) => {
    setText(next);
    onChange(dayFrom(next.day, next.month, year));
  };
  const write = (box: 'day' | 'month', typed: string) => {
    const digits = typed.replace(/\D/gu, '').slice(0, 2);
    // No day has another digit after a 4, nor a month after a 2.
    const whole = digits.length === 2 || Number(digits) > (box === 'day' ? 3 : 1);
    put({ ...text, [box]: whole && digits.length === 1 ? `0${digits}` : digits });
    if (box === 'day' && whole) boxes.month.current?.focus();
  };
  const paste = (event: ClipboardEvent) => {
    const [day, month] = event.clipboardData.getData('text').match(/\d{1,2}/gu) ?? [];
    if (!day || !month) return;
    event.preventDefault();
    put({ day: two(Number(day)), month: two(Number(month)) });
  };
  const back = (event: KeyboardEvent) => {
    if (event.key !== 'Backspace' || text.month) return;
    event.preventDefault();
    boxes.day.current?.focus();
  };
  const box = (name: 'day' | 'month', title: string, sample: string) => (
    <input
      ref={boxes[name]}
      inputMode="numeric"
      autoComplete="off"
      aria-label={`${label}, ${title}`}
      aria-invalid={invalid && text[name].length === 2}
      placeholder={sample}
      value={text[name]}
      onChange={(event) => write(name, event.target.value)}
      onFocus={(event) => event.currentTarget.select()}
      onPaste={paste}
      onKeyDown={name === 'month' ? back : undefined}
    />
  );
  return (
    <fieldset className="ac-day" aria-labelledby={id} data-invalid={invalid}>
      <span id={id}>
        {label}
        {hint ? <small>{hint}</small> : null}
      </span>
      <div>
        {box('day', 'dia', 'dia')}
        {box('month', 'mês', 'mês')}
        <b>{year}</b>
        <DayPopover
          label={label}
          placement="bottom end"
          day={value}
          near={near}
          isAnyDay
          onDay={(chosen) => {
            const [, month = '', day = ''] = chosen.split('-');
            put({ day, month });
          }}
        >
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label={`Escolher no calendário: ${label}`}
          >
            <CalendarDays size={17} aria-hidden="true" />
          </Button>
        </DayPopover>
      </div>
    </fieldset>
  );
}
