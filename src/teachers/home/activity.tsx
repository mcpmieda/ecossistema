import {
  Button,
  Input,
  Label,
  Modal,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from '@heroui/react';
import { Trash2 } from 'lucide-react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { MOST_ACTIVITIES_V1 } from '../../../shared/gradebook-contracts/settings/year-points-v1';
import type { TeachersPortalAnswerV1 } from '../../../shared/teachers/portal-v1';
import {
  classOf,
  dateOf,
  longDay,
  markOf,
  pointsText,
  SCHOOL,
  whyOff,
  type ClassTerm,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import { REFUSALS, saveChange } from '../server';
import { subjectName } from '../subjects';
import { DayBoxes } from './day-boxes';
import { nameOf } from './measures';
import { hasStarted } from './standing';
import './activity.css';

/** Points as they are typed: 2,5. */
export const POINTS = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const cents = (value: number) => Math.round(value * 100) / 100;
/** The points a text stands for; null while it is not a number over zero. */
export const pointsIn = (text: string) => {
  const value = /^\d+(,\d{0,2})?$/u.test(text) ? Number(text.replace(',', '.')) : 0;
  return value > 0 ? value : null;
};
/** Points typed with a comma. */
export function Worth({
  label,
  value,
  isWrong,
  onChange,
  onEnd,
}: Readonly<{
  label: string;
  value: string;
  isWrong: boolean;
  onChange: (text: string) => void;
  /** What was typed is whole. */
  onEnd?: () => void;
}>) {
  return (
    <TextField
      value={value}
      onChange={(text) => onChange(text.replace('.', ',').replace(/[^\d,]/gu, ''))}
      isInvalid={isWrong}
      onBlur={onEnd}
      onKeyDown={({ key }) => {
        if (key === 'Enter') onEnd?.();
      }}
    >
      <Label>{label}</Label>
      <Input inputMode="decimal" placeholder="0" maxLength={6} />
    </TextField>
  );
}

/** A class of the teacher in the trimester, with who is graded in it. */
export type ClassHere = {
  group: SchoolClass;
  students: readonly Student[];
  term: ClassTerm;
};
type Saved = (parts: Readonly<Record<string, readonly Part[]>>) => void;
/** What a window does in the class it was opened in and, if the teacher wants, in the other ones. */
type WindowOf = Readonly<{
  here: ClassHere;
  /** The teacher's other classes of the subject that take grades in the trimester. */
  others: readonly ClassHere[];
  onSaved: Saved;
  onClose: () => void;
}>;

/** The classes for the same thing to be done in at once. The ones it does not fit in are out of reach. */
export function ClassesFor({
  label: title,
  classes,
  fits,
  why,
  chosen,
  onChange,
}: Readonly<{
  label: string;
  classes: readonly ClassHere[];
  fits: readonly string[];
  why: string;
  chosen: readonly string[];
  onChange: (chosen: readonly string[]) => void;
}>) {
  const all = fits.length > 0 && chosen.length === fits.length;
  return (
    <div className="ac-also">
      <p>
        <span>{title}</span>
        {fits.length < classes.length ? <small>{why}</small> : null}
        <Button
          size="sm"
          variant="ghost"
          isDisabled={!fits.length}
          onPress={() => onChange(all ? [] : fits)}
        >
          {all ? 'Nenhuma' : 'Todas'}
        </Button>
      </p>
      <ToggleButtonGroup
        aria-label={title}
        className="tp-choices"
        isDetached
        selectionMode="multiple"
        selectedKeys={chosen}
        onSelectionChange={(keys) => onChange([...keys].map(String))}
      >
        {classes.map(({ group }) => (
          <ToggleButton
            key={group.id}
            id={group.id}
            isDisabled={!fits.includes(group.id) && !chosen.includes(group.id)}
          >
            {nameOf(group)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </div>
  );
}

/** Why the school did not take it, and in which class; without an answer it was not reached. */
export function whyNot(answer: Extract<TeachersPortalAnswerV1, { state: 'refused' }> | null) {
  if (!answer) return 'Sem internet. Tente de novo.';
  return (answer.at ? `${classOf(answer.at).label}: ` : '') + REFUSALS[answer.reason];
}

/** The window itself: its fields, the other classes it is for too and, when the school does not take
 * it, why. */
function PartsWindow({
  here,
  others,
  onSaved,
  onClose,
  title,
  verb,
  isReady,
  fits,
  why,
  save,
  drop,
  children,
}: WindowOf &
  Readonly<{
    title: string;
    /** What the button does. */
    verb: string;
    isReady: boolean;
    /** Whether it can be done in another class as it is typed, and what the others lack. */
    fits: (other: ClassHere) => boolean;
    why: string;
    /** Sends it, with the other classes it is for. */
    save: (also: readonly string[]) => Promise<TeachersPortalAnswerV1>;
    /** Sends its end, when it can end. */
    drop?: () => Promise<TeachersPortalAnswerV1>;
    children: ReactNode;
  }>) {
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<readonly string[]>([]);
  const able = others.filter(fits).map(({ group }) => group.id);
  const also = picked.filter((id) => able.includes(id));
  const send = async (asked: Promise<TeachersPortalAnswerV1>) => {
    setBusy(true);
    setProblem('');
    const answer = await asked.catch(() => null);
    setBusy(false);
    if (answer?.state === 'saved') {
      onSaved(answer.parts!);
      return onClose();
    }
    setProblem(whyNot(answer));
  };
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => open || onClose()}>
      <Modal.Container size="sm" placement="center">
        <Modal.Dialog className="ac">
          <Modal.CloseTrigger aria-label="Fechar" />
          <Modal.Header>
            <Modal.Heading>{title}</Modal.Heading>
            <p>
              {here.group.label}, {subjectName(here.group.subject)}, {here.term.name}
            </p>
          </Modal.Header>
          <Modal.Body>
            <form
              id="parte"
              onSubmit={(event) => {
                event.preventDefault();
                if (isReady && !busy) void send(save(also));
              }}
            >
              {children}
              {others.length ? (
                <ClassesFor
                  label="Também em"
                  classes={others}
                  fits={able}
                  why={why}
                  chosen={also}
                  onChange={setPicked}
                />
              ) : null}
            </form>
            {problem ? (
              <p className="ac-problem" role="alert">
                {problem}
              </p>
            ) : null}
          </Modal.Body>
          <Modal.Footer>
            {drop ? (
              <Button
                variant="ghost"
                className="ac-drop"
                isDisabled={busy}
                onPress={() => void send(drop())}
              >
                <Trash2 size={15} aria-hidden="true" />
                Excluir
              </Button>
            ) : null}
            <Button variant="secondary" onPress={onClose}>
              Cancelar
            </Button>
            <Button type="submit" form="parte" isDisabled={!isReady} isPending={busy}>
              {also.length ? `${verb} em ${also.length + 1} turmas` : verb}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

/** "Sábado" or "domingo", when a day is one of them and has no lessons. */
export function weekendOf(day: string): 'sábado' | 'domingo' | null {
  const weekday = dateOf(day).getDay();
  if (weekday === 0) return 'domingo';
  return weekday === 6 && !SCHOOL.saturdays.has(day) ? 'sábado' : null;
}
/** "21 de abril, sem aula (Tiradentes)", "13 de março, sábado", "20 de março, sábado letivo" or only the day. */
function dayTold(day: string): string {
  const why = whyOff(day);
  const off = why === null ? null : `sem aula${why}`;
  const special = SCHOOL.saturdays.has(day) ? 'sábado letivo' : (weekendOf(day) ?? off);
  return [longDay(dateOf(day)), special].filter(Boolean).join(', ');
}
/** What is wrong with the period, or what it says; nothing while there is no day. */
function periodOf(from: string | null | undefined, to: string | null | undefined) {
  if (from === undefined || to === undefined) return { problem: 'Esse dia não existe.' };
  if (from && to && to < from) return { problem: 'O fim vem antes do início.' };
  const [start, end] = [from ?? to, to ?? from];
  if (!start || !end) return {};
  return {
    text:
      start === end ? `Só no dia ${dayTold(start)}.` : `De ${dayTold(start)} a ${dayTold(end)}.`,
  };
}
/** The activities of a trimester but one, what they are worth and what is left to give. */
function givenIn({ parts, activities }: ClassTerm, but?: string) {
  const others = parts.filter(({ kind, id }) => kind === 'atividade' && id !== but);
  const given = others.reduce((sum, { max }) => sum + (max ?? 0), 0);
  return { others, given, free: cents(activities - given) };
}

/** The longest name the school takes. */
export const LONGEST_NAME = 80;
/** An activity as it is typed. A day is undefined while what is there is none. */
export type Typed = {
  name: string;
  worth: string;
  from: string | null | undefined;
  to: string | null | undefined;
};
/** What is made of it in a trimester of a class: its points, whether they are over what is left to give, and
 * its days. It `isReady` once the school may take it. */
export function typedIn({ name, worth, from, to }: Typed, term: ClassTerm, but?: string) {
  const { others, given, free } = givenIn(term, but);
  const max = pointsIn(worth);
  const over = max !== null && max > free;
  const period = periodOf(from, to);
  const isReady = name.trim() !== '' && max !== null && !over && period.text !== undefined;
  return { others, given, free, max, over, period, isReady };
}
/** Why one more may not fit in a class. */
export const NO_ROOM = 'As apagadas não têm esses pontos.';
/** Whether one more, worth that many points, fits in a class. */
export function hasRoom({ term }: ClassHere, max: number | null): boolean {
  const { free, others } = givenIn(term);
  return free >= (max ?? 0.01) && others.length < MOST_ACTIVITIES_V1;
}

/** The fields of an activity: what it is called, what it is worth and when it happens. One day alone is the
 * whole period. Here, and only here, is what the activities of the trimester still have to give. */
export function ActivityFields({
  typed,
  term,
  part,
  autoFocus = false,
  onChange,
}: Readonly<{
  typed: Typed;
  term: ClassTerm;
  /** The one that changes; without it, a new one. */
  part?: Part;
  autoFocus?: boolean;
  onChange: (change: Partial<Typed>) => void;
}>) {
  const { others, given, free, max, over, period } = typedIn(typed, term, part?.id);
  const left = Math.max(0, cents(free - (max ?? 0)));
  const share = (points: number) => `${(points / term.activities) * 100}%`;
  return (
    <>
      <TextField
        autoFocus={autoFocus}
        value={typed.name}
        onChange={(name) => onChange({ name })}
        maxLength={LONGEST_NAME}
      >
        <Label>Nome</Label>
        <Input placeholder="Mapa do relevo" />
      </TextField>
      <div className="ac-worth">
        <Worth
          label="Vale"
          value={typed.worth}
          isWrong={over}
          onChange={(worth) => onChange({ worth })}
        />
        <div className="ac-balance" data-over={over}>
          <output>
            {over ? 'Passou. ' : null}
            <strong>{POINTS.format(over ? free : left)}</strong>
            {over ? ' é o máximo agora' : ' para distribuir'}
          </output>
          <div aria-hidden="true">
            {others.map(({ id, name: other, max: points }) => (
              <i
                key={id}
                title={other}
                style={{ '--share': share(points ?? 0) } as CSSProperties}
              />
            ))}
            <i
              data-this="true"
              style={{ '--share': share(Math.min(free, max ?? 0)) } as CSSProperties}
            />
          </div>
          <small>
            {pointsText(given)} de {pointsText(term.activities)} pontos já têm atividade
          </small>
        </div>
      </div>
      <div className="ac-period">
        <DayBoxes
          label="Início"
          year={SCHOOL.year}
          value={typed.from ?? null}
          onChange={(from) => onChange({ from })}
        />
        <DayBoxes
          label="Fim"
          hint="se durar mais"
          year={SCHOOL.year}
          value={typed.to ?? null}
          near={typed.from}
          onChange={(to) => onChange({ to })}
        />
        <output data-problem={period.problem !== undefined}>
          {period.problem ?? period.text ?? 'Um dia só já basta.'}
        </output>
      </div>
    </>
  );
}

/** An activity of the teacher, new or to be changed. */
export function ActivityDialog({
  part,
  ...window
}: WindowOf &
  Readonly<{
    /** The one to change; without it, a new one. */
    part?: Part;
  }>) {
  const { group, students, term } = window.here;
  const [typed, setTyped] = useState<Typed>({
    name: part?.name ?? '',
    worth: part?.max ? POINTS.format(part.max) : '',
    from: part?.from ?? null,
    to: part && part.to !== part.from ? part.to : null,
  });
  const { max, isReady } = typedIn(typed, term, part?.id);
  return (
    <PartsWindow
      {...window}
      others={part ? [] : window.others}
      title={part ? 'Mudar atividade' : 'Nova atividade'}
      verb={part ? 'Salvar' : 'Criar'}
      isReady={isReady}
      fits={(other) => hasRoom(other, max)}
      why={NO_ROOM}
      save={(also) =>
        saveChange({
          operation: 'activity',
          id: group.id,
          also,
          part: part?.id ?? null,
          term: term.id,
          name: typed.name.trim(),
          max: max!,
          from: typed.from ?? null,
          to: typed.to ?? null,
        })
      }
      drop={
        part && !hasStarted(students, part.id)
          ? () => saveChange({ operation: 'drop-activity', id: group.id, part: part.id })
          : undefined
      }
    >
      <ActivityFields
        typed={typed}
        term={term}
        part={part}
        autoFocus={!part}
        onChange={(change) => setTyped((now) => ({ ...now, ...change }))}
      />
    </PartsWindow>
  );
}

/** The highest grade of the class in an assessment. */
const highestIn = (students: readonly Student[], part: Part) =>
  Math.max(0, ...students.map((student) => Number(markOf(student, part.id)) || 0));
const assessmentsOf = ({ parts }: ClassTerm) =>
  (['primeira', 'segunda'] as const).map((wanted) =>
    parts.find(({ kind }) => kind === wanted)!,
  ) as [Part, Part];
/**
 * What each of the two assessments is worth, when the school leaves it to the teachers: always as much
 * as it gives the two together, so what one gains the other loses.
 */
export function AssessmentsDialog(window: WindowOf) {
  const { group, students, term } = window.here;
  const both = assessmentsOf(term);
  const whole = cents(term.max - term.activities);
  const [typed, setTyped] = useState(
    both.map(({ max }) => POINTS.format(max!)) as [string, string],
  );
  const worth = typed.map(pointsIn);
  const type = (at: 0 | 1, text: string) => {
    const points = pointsIn(text);
    const rest = points !== null && points < whole ? POINTS.format(cents(whole - points)) : '';
    setTyped(at ? [rest, text] : [text, rest]);
  };
  const isTyped = worth.every((points) => points !== null);
  /** Whether no grade of the class is over what its assessment would be worth. */
  const holds = (of: readonly Student[], parts: readonly Part[]) =>
    parts.every((part, at) => highestIn(of, part) <= (worth[at] ?? whole));
  const passed = both.find((part, at) => highestIn(students, part) > (worth[at] ?? whole));
  return (
    <PartsWindow
      {...window}
      title="Valor das avaliações"
      verb="Salvar"
      isReady={isTyped && !passed}
      fits={(other) => holds(other.students, assessmentsOf(other.term))}
      why="As apagadas já têm nota maior."
      save={(also) =>
        saveChange({
          operation: 'assessments',
          id: group.id,
          also,
          term: term.id,
          first: worth[0]!,
        })
      }
    >
      <div className="ac-both">
        {both.map((part, at) => (
          <Worth
            key={part.id}
            label={part.name}
            value={typed[at]!}
            isWrong={part === passed}
            onChange={(text) => type(at as 0 | 1, text)}
          />
        ))}
        <div className="ac-balance" data-over={passed !== undefined}>
          <div aria-hidden="true">
            <i
              data-this="true"
              style={{ '--share': `${((worth[0] ?? 0) / whole) * 100}%` } as CSSProperties}
            />
            <i style={{ '--share': `${((worth[1] ?? 0) / whole) * 100}%` } as CSSProperties} />
          </div>
          <output>
            {passed
              ? `Já há nota ${pointsText(highestIn(students, passed))} em ${passed.name}.`
              : `As duas valem ${pointsText(whole)} juntas.`}
          </output>
        </div>
      </div>
    </PartsWindow>
  );
}
