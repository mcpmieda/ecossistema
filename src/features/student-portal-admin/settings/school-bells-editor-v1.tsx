import { memo, useCallback, useEffect, useMemo, useState, type FocusEvent } from 'react';
import { Time } from '@internationalized/date';
import { I18nProvider } from 'react-aria-components';
import { Button, Skeleton, TimeField, ToggleButton, ToggleButtonGroup } from '@heroui/react';
import { Plus, X } from 'lucide-react';
import {
  bellDayV1,
  officialBells2026V1,
  type BellDayV1,
  type BellItemV1,
  type BellShiftV1,
  type SchoolBellsDaysV1,
} from '../../../../shared/student-portal-contracts/school-bells-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { useDraftNavigationGuardV1 } from '../../../shared/forms/draft-navigation-v1';
import { PolicyFailureV1 } from './policy-parts-v1';
import { SchoolNoticeV1, SchoolSaveBarV1, type BehindV1 } from './school-save-bar-v1';
import './school-bells-editor-v1.css';

/*
 * Horário das aulas: the time of each lesson and of the break, per shift
 * and weekday, one for the whole school. The Portal shows each lesson with its time, the break in its
 * place, the lesson going on now and how long until the break or the end. Lessons are numbered in
 * the order they are listed (1ª, 2ª…), so the admin only types times; a day out of order, with
 * overlapping times or with two breaks is shown in red and cannot be saved (the server refuses it
 * too).
 */
const SHIFTS: readonly { id: BellShiftV1; label: string; opens: string }[] = [
  { id: 'matutino', label: 'Matutino', opens: '07:00' },
  { id: 'vespertino', label: 'Vespertino', opens: '13:15' },
];
const DAYS = [
  { weekday: 1, label: 'Segunda' },
  { weekday: 2, label: 'Terça' },
  { weekday: 3, label: 'Quarta' },
  { weekday: 4, label: 'Quinta' },
  { weekday: 5, label: 'Sexta' },
] as const;
type WeekdayV1 = (typeof DAYS)[number]['weekday'];
type ChangeV1 = (list: readonly BellItemV1[]) => readonly BellItemV1[];

/** Lessons numbered by their order in the list, so a removed or added one never leaves a gap. */
const renumbered = (items: readonly BellItemV1[]): BellDayV1 => {
  let slot = 0;
  return items.map((item) =>
    item.kind === 'aula' && item.slot !== ++slot ? { ...item, slot } : item,
  );
};
const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
/** "07:55" plus (or minus) minutes, kept within the day. */
const later = (time: string, minutes: number) => {
  const total = Math.max(0, Math.min(23 * 60 + 59, minutesOf(time) + minutes));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};
/** "07:55" as the field's value, and back. */
const timeOf = (text: string) => new Time(Number(text.slice(0, 2)), Number(text.slice(3, 5)));
const textOf = (time: Time) => time.toString().slice(0, 5);
const nameOf = (item: BellItemV1) => {
  if (item.kind === 'aula') return `${item.slot}ª aula`;
  return item.kind === 'parada' ? 'Parada' : 'Intervalo';
};
/** It ends before it starts, starts before the one above ends, or is a parada between lessons. */
const clashesV1 = (items: readonly BellItemV1[], index: number) => {
  const { kind, start, end } = items[index]!;
  return (
    end <= start ||
    start < (items[index - 1]?.end ?? '') ||
    (kind === 'parada' && index > 0 && index < items.length - 1)
  );
};
/** In the order of their start; the same list when they already are. */
const sortedV1: ChangeV1 = (list) =>
  list.some((item, index) => index > 0 && item.start < list[index - 1]!.start)
    ? [...list].sort((left, right) => left.start.localeCompare(right.start))
    : list;

/**
 * A lesson or the break added at the end of the day. A parada after the lessons stays last: the new
 * item takes its time and the parada follows it, as long as it was.
 */
function withAddedV1(
  list: readonly BellItemV1[],
  kind: 'aula' | 'intervalo',
  opens: string,
): BellItemV1[] {
  const tail = list.at(-1);
  const closing = list.length > 1 && tail?.kind === 'parada' ? tail : null;
  const start = closing ? closing.start : (tail?.end ?? opens);
  const end = later(start, kind === 'aula' ? 50 : 15);
  const added: BellItemV1 = kind === 'aula' ? { kind, slot: 0, start, end } : { kind, start, end };
  if (!closing) return [...list, added];
  const length = minutesOf(closing.end) - minutesOf(closing.start);
  return [...list.slice(0, -1), added, { ...closing, start: end, end: later(end, length) }];
}
/** A parada before the lessons (the usual one) or, when the day already starts with one, after them. */
function withParadaV1(list: readonly BellItemV1[], opens: string): BellItemV1[] {
  const [first] = list;
  const last = list.at(-1)?.end ?? opens;
  if (first?.kind === 'parada')
    return [...list, { kind: 'parada', start: last, end: later(last, 15) }];
  const start = first?.start ?? opens;
  return [{ kind: 'parada', start: later(start, -15), end: start }, ...list];
}

/** The start or the end of a bell. */
function BellTimeV1({
  label,
  value,
  wrong,
  onChange,
}: Readonly<{ label: string; value: string; wrong: boolean; onChange: (value: string) => void }>) {
  const [turn, setTurn] = useState(0);
  return (
    <TimeField
      key={turn}
      aria-label={label}
      value={timeOf(value)}
      onChange={(time) => {
        if (time) onChange(textOf(time));
      }}
      // Left half typed ("––:55"), it starts again from the time that would be saved.
      onBlur={({ currentTarget }) => {
        if (currentTarget.querySelector('[data-placeholder]')) setTurn(turn + 1);
      }}
      hourCycle={24}
      shouldForceLeadingZeros
      isInvalid={wrong}
    >
      <TimeField.Group>
        <TimeField.Input>{(segment) => <TimeField.Segment segment={segment} />}</TimeField.Input>
      </TimeField.Group>
    </TimeField>
  );
}

/** One lesson, the break or a parada: its name and its two times. Drawn again only when it changed:
 * a week has some seventy time fields. */
const BellV1 = memo(function BellV1({
  day,
  weekday,
  item,
  index,
  wrong,
  editable,
  onChange,
}: Readonly<{
  day: string;
  weekday: WeekdayV1;
  item: BellItemV1;
  index: number;
  wrong: boolean;
  editable: boolean;
  onChange: (weekday: WeekdayV1, change: ChangeV1) => void;
}>) {
  const name = nameOf(item);
  const field = (part: 'start' | 'end') => (
    <BellTimeV1
      label={`${day}, ${name}: ${part === 'start' ? 'início' : 'fim'}`}
      value={item[part]}
      wrong={wrong}
      onChange={(value) =>
        onChange(weekday, (list) =>
          list.map((each, at) => (at === index ? { ...each, [part]: value } : each)),
        )
      }
    />
  );
  return (
    <li data-kind={item.kind}>
      <span>{name}</span>
      <span className="pa-bells__times">
        {editable ? field('start') : <time>{item.start}</time>}
        <span aria-hidden="true">–</span>
        {editable ? field('end') : <time>{item.end}</time>}
      </span>
      {editable ? (
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          aria-label={`Remover ${name} de ${day.toLowerCase()}`}
          onPress={() => onChange(weekday, (list) => list.filter((_, at) => at !== index))}
        >
          <X aria-hidden="true" />
        </Button>
      ) : null}
    </li>
  );
});

/** A weekday of the shift, its bells one under the other; null while they are on their way. */
const BellsDayV1 = memo(function BellsDayV1({
  day,
  weekday,
  items,
  opens,
  wrong,
  editable,
  onChange,
}: Readonly<{
  day: string;
  weekday: WeekdayV1;
  items: readonly BellItemV1[] | null;
  /** When the shift begins: the time of what is added to an empty day. */
  opens: string;
  wrong: boolean;
  editable: boolean;
  onChange: (weekday: WeekdayV1, change: ChangeV1) => void;
}>) {
  const count = (kind: BellItemV1['kind']) =>
    items?.filter((item) => item.kind === kind).length ?? 0;
  const lessons = count('aula');
  const full = count('aula') + count('intervalo') + count('parada') >= 10;
  const add = (label: string, isDisabled: boolean, change: ChangeV1) => (
    <Button
      size="sm"
      variant="tertiary"
      isDisabled={isDisabled || full}
      onPress={() => onChange(weekday, change)}
    >
      <Plus aria-hidden="true" />
      {label}
    </Button>
  );
  return (
    <section
      className="pa-bells__day"
      role="group"
      aria-label={day}
      data-wrong={wrong || undefined}
    >
      <h4>
        {day}
        {items ? <span>{lessons === 1 ? '1 aula' : `${lessons} aulas`}</span> : null}
      </h4>
      <ol
        // In the order of their start once the person is done with the day: a line that moved while
        // its times are typed would take the focus to another lesson.
        onBlur={(event: FocusEvent) => {
          if (!event.currentTarget.contains(event.relatedTarget)) onChange(weekday, sortedV1);
        }}
      >
        {items?.map((item, index) => (
          <BellV1
            key={
              index /* NOSONAR bells have no id; a key from their times would remount the field being typed in */
            }
            day={day}
            weekday={weekday}
            item={item}
            index={index}
            wrong={clashesV1(items, index)}
            editable={editable}
            onChange={onChange}
          />
        )) ??
          // The longest day: a parada, six lessons and the break.
          Array.from({ length: 8 }, (_, index) => (
            <li key={index} aria-hidden="true">
              <Skeleton className="h-2.5 rounded" />
            </li>
          ))}
      </ol>
      {editable ? (
        <div className="pa-bells__add">
          {add('Aula', lessons >= 6, (list) => withAddedV1(list, 'aula', opens))}
          {add('Intervalo', count('intervalo') > 0, (list) =>
            withAddedV1(list, 'intervalo', opens),
          )}
          {/* A parada before the lessons and, at most, one after them. */}
          {add('Parada', count('parada') >= 2, (list) => withParadaV1(list, opens))}
        </div>
      ) : null}
    </section>
  );
});

const SAVED_MESSAGE_V1 = 'Horários salvos.';

export function SchoolBellsEditorV1({
  client,
  canWrite,
  year,
}: Readonly<{ client: PortalAdminClientV1; canWrite: boolean; year: number }>) {
  const [saved, setSaved] = useState<{ version: number; bells: SchoolBellsDaysV1 } | null>(null);
  const [draft, setDraft] = useState<SchoolBellsDaysV1 | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'saving' | 'error'>('loading');
  const [message, setMessage] = useState<string | null>(null);
  const [shift, setShift] = useState<BellShiftV1>('matutino');
  const [behind, setBehind] = useState<BehindV1 | null>(null);

  /** Reads the bells; after a save (keepOnFailure), a failure keeps the editor on screen. */
  const load = useCallback(
    async (signal?: AbortSignal, keepOnFailure = false) => {
      setState('loading');
      try {
        const result = await client.query(
          {
            contractVersion: 1,
            operation: 'school-bells',
            scope: { kind: 'school', academicYear: year },
            page: { limit: 1 },
          },
          signal,
        );
        if (result.state !== 'school-bells') throw new PortalClientErrorV1('invalid-response');
        // Nothing saved yet: the school's official sheets of 2026 are already on screen, to save.
        const bells = result.bells?.bells ?? officialBells2026V1();
        setSaved({ version: result.bells?.version ?? 0, bells });
        setDraft(bells);
        setState('ready');
        return true;
      } catch {
        if (!signal?.aborted) setState(keepOnFailure ? 'ready' : 'error');
        return false;
      }
    },
    [client, year],
  );
  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);
  const reload = () => {
    setMessage(null);
    setBehind(null);
    void load();
  };

  /** The days that cannot be saved, of both shifts. */
  const wrong = useMemo(
    () =>
      SHIFTS.flatMap(({ id, label }) =>
        DAYS.filter(({ weekday }) => draft && !bellDayV1.safeParse(draft[id][weekday]).success).map(
          (day) => ({ key: `${id}:${day.weekday}`, name: `${day.label.toLowerCase()} (${label})` }),
        ),
      ),
    [draft],
  );
  const edited = !!draft && !!saved && JSON.stringify(draft) !== JSON.stringify(saved.bells);
  // Nothing saved yet: the official sheets on screen can be saved as they are.
  const unsaved = saved?.version === 0;
  useDraftNavigationGuardV1(canWrite && (edited || state === 'saving'));

  const editDay = useCallback(
    (weekday: WeekdayV1, change: ChangeV1) => {
      setMessage(null);
      setDraft((current) => {
        const list = current?.[shift][weekday];
        const next = list && change(list);
        return !current || !next || next === list
          ? current
          : { ...current, [shift]: { ...current[shift], [weekday]: renumbered(next) } };
      });
    },
    [shift],
  );

  const save = async () => {
    if (!draft || !saved || wrong.length) return;
    setState('saving');
    setMessage(null);
    setBehind(null);
    try {
      const result = await client.command({
        contractVersion: 1,
        operation: 'school-bells-set',
        academicYear: year,
        expectedVersion: saved.version,
        idempotencyKey: crypto.randomUUID(),
        bells: draft,
      });
      // Saved: if reading it back fails, the screen still knows what was saved.
      if (result.state === 'committed') setSaved({ version: result.version, bells: draft });
      setMessage(SAVED_MESSAGE_V1);
      if (!(await load(undefined, true)))
        setBehind({
          tone: 'warning',
          text: 'Salvo, mas não foi possível atualizar a tela. Recarregue para conferir.',
        });
    } catch (error) {
      setState('ready');
      if (error instanceof PortalClientErrorV1 && error.state === 'conflict')
        setBehind({
          tone: 'danger',
          text: 'Outra pessoa alterou os horários. Recarregue para ver a versão atual.',
        });
      else setMessage('Não foi possível salvar agora. Tente de novo.');
    }
  };

  if (state === 'error')
    return (
      <PolicyFailureV1 onRetry={() => void load()}>
        Não foi possível carregar os horários.
      </PolicyFailureV1>
    );
  return (
    <I18nProvider locale="pt-BR">
      <section
        className="pa-bells"
        aria-label="Horário de cada aula"
        aria-busy={!draft}
        data-editing={canWrite || undefined}
      >
        <div className="pa-bells__head">
          <ToggleButtonGroup
            aria-label="Turno"
            size="sm"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[shift]}
            onSelectionChange={(keys) => setShift([...keys][0] as BellShiftV1)}
          >
            {SHIFTS.map((item) => (
              <ToggleButton key={item.id} id={item.id}>
                {item.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          {unsaved ? <p>Horários de 2026. Só valem no Portal depois de salvos.</p> : null}
        </div>
        {/* Out of reach while it is read or saved, with nothing on screen changing for it. */}
        <div className="pa-bells__days" inert={state !== 'ready'}>
          {DAYS.map(({ weekday, label }) => (
            <BellsDayV1
              key={weekday}
              day={label}
              weekday={weekday}
              items={draft && draft[shift][weekday]}
              opens={SHIFTS.find(({ id }) => id === shift)!.opens}
              wrong={wrong.some(({ key }) => key === `${shift}:${weekday}`)}
              editable={canWrite}
              onChange={editDay}
            />
          ))}
        </div>
        {canWrite ? (
          <SchoolSaveBarV1
            label="Salvar horários"
            canUndo={edited}
            canSave={(edited || unsaved) && !wrong.length}
            saving={state === 'saving'}
            onUndo={() => {
              if (saved) setDraft(saved.bells);
              setMessage(null);
            }}
            onSave={() => void save()}
          >
            {wrong.length ? (
              <SchoolNoticeV1 tone="danger">
                Confira os horários de {wrong.map(({ name }) => name).join(', ')}: um começa antes
                do outro acabar, há mais de um intervalo ou uma parada entre as aulas.
              </SchoolNoticeV1>
            ) : null}
            {message ? (
              <SchoolNoticeV1 tone={message === SAVED_MESSAGE_V1 ? 'success' : 'danger'}>
                {message}
              </SchoolNoticeV1>
            ) : null}
            {behind ? (
              <SchoolNoticeV1 tone={behind.tone} onReload={reload}>
                {behind.text}
              </SchoolNoticeV1>
            ) : null}
          </SchoolSaveBarV1>
        ) : null}
      </section>
    </I18nProvider>
  );
}
