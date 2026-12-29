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
  type ClassTerm,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import { REFUSALS, saveChange } from '../server';
import { subjectName } from '../subjects';
import { DayBoxes } from './day-boxes';
import { hasStarted } from './standing';
import './activity.css';

const POINTS = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const cents = (value: number) => Math.round(value * 100) / 100;
/** The points a text stands for; null while it is not a number over zero. */
const pointsIn = (text: string) => {
  const value = /^\d+(,\d{0,2})?$/u.test(text) ? Number(text.replace(',', '.')) : 0;
  return value > 0 ? value : null;
};
/** Points typed with a comma. */
function Worth({
  label,
  value,
  isWrong,
  onChange,
}: Readonly<{ label: string; value: string; isWrong: boolean; onChange: (text: string) => void }>) {
  return (
    <TextField
      value={value}
      onChange={(text) => onChange(text.replace('.', ',').replace(/[^\d,]/gu, ''))}
      isInvalid={isWrong}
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

/** The other classes, for the same thing to be done in them at once. The ones it does not fit in are
 * out of reach. */
function AlsoIn({
  others,
  fits,
  why,
  chosen,
  onChange,
}: Readonly<{
  others: readonly ClassHere[];
  fits: readonly string[];
  why: string;
  chosen: readonly string[];
  onChange: (chosen: readonly string[]) => void;
}>) {
  const all = fits.length > 0 && chosen.length === fits.length;
  return (
    <div className="ac-also">
      <p>
        <span>Também em</span>
        {fits.length < others.length ? <small>{why}</small> : null}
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
        aria-label="Também em"
        className="tp-choices"
        isDetached
        selectionMode="multiple"
        selectedKeys={chosen}
        onSelectionChange={(keys) => onChange([...keys].map(String))}
      >
        {others.map(({ group: { id, label } }) => (
          <ToggleButton key={id} id={id} isDisabled={!fits.includes(id)}>
            {label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </div>
  );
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
    const where = answer?.at ? `${classOf(answer.at).label}: ` : '';
    setProblem(answer ? where + REFUSALS[answer.reason] : 'Sem internet. Tente de novo.');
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
                <AlsoIn others={others} fits={able} why={why} chosen={also} onChange={setPicked} />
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

/** What is wrong with the period, or what it says; nothing while there is no day. */
function periodOf(from: string | null | undefined, to: string | null | undefined) {
  if (from === undefined || to === undefined) return { problem: 'Esse dia não existe.' };
  if (from && to && to < from) return { problem: 'O fim vem antes do início.' };
  const [start, end] = [from ?? to, to ?? from];
  if (!start || !end) return {};
  return {
    text:
      start === end
        ? `Só no dia ${longDay(dateOf(start))}.`
        : `De ${longDay(dateOf(start))} a ${longDay(dateOf(end))}.`,
  };
}
/** The activities of a trimester but one, what they are worth and what is left to give. */
function givenIn({ parts, activities }: ClassTerm, but?: string) {
  const others = parts.filter(({ kind, id }) => kind === 'atividade' && id !== but);
  const given = others.reduce((sum, { max }) => sum + (max ?? 0), 0);
  return { others, given, free: cents(activities - given) };
}

/**
 * An activity of the teacher: what it is called, what it is worth and when it happens. One day alone
 * is the whole period. Here, and only here, is what the activities of the trimester still have to
 * give.
 */
export function ActivityDialog({
  part,
  ...window
}: WindowOf &
  Readonly<{
    /** The one to change; without it, a new one. */
    part?: Part;
  }>) {
  const { group, students, term } = window.here;
  const [name, setName] = useState(part?.name ?? '');
  const [worth, setWorth] = useState(part?.max ? POINTS.format(part.max) : '');
  const [from, setFrom] = useState<string | null | undefined>(part?.from ?? null);
  const [to, setTo] = useState<string | null | undefined>(
    part && part.to !== part.from ? part.to : null,
  );
  const { others, given, free } = givenIn(term, part?.id);
  const max = pointsIn(worth);
  const over = max !== null && max > free;
  const left = Math.max(0, cents(free - (max ?? 0)));
  const period = periodOf(from, to);
  const share = (points: number) => `${(points / term.activities) * 100}%`;
  return (
    <PartsWindow
      {...window}
      others={part ? [] : window.others}
      title={part ? 'Mudar atividade' : 'Nova atividade'}
      verb={part ? 'Salvar' : 'Criar'}
      isReady={name.trim() !== '' && max !== null && !over && period.text !== undefined}
      fits={(other) => {
        const there = givenIn(other.term);
        return there.free >= (max ?? 0.01) && there.others.length < MOST_ACTIVITIES_V1;
      }}
      why="As apagadas não têm esses pontos."
      save={(also) =>
        saveChange({
          operation: 'activity',
          id: group.id,
          also,
          part: part?.id ?? null,
          term: term.id,
          name: name.trim(),
          max: max!,
          from: from ?? null,
          to: to ?? null,
        })
      }
      drop={
        part && !hasStarted(students, part.id)
          ? () => saveChange({ operation: 'drop-activity', id: group.id, part: part.id })
          : undefined
      }
    >
      <TextField autoFocus={!part} value={name} onChange={setName} maxLength={80}>
        <Label>Nome</Label>
        <Input placeholder="Mapa do relevo" />
      </TextField>
      <div className="ac-worth">
        <Worth label="Vale" value={worth} isWrong={over} onChange={setWorth} />
        <div className="ac-balance" data-over={over} role="status">
          <p>
            {over ? 'Passou. ' : null}
            <strong>{POINTS.format(over ? free : left)}</strong>
            {over ? ' é o máximo agora' : ' para distribuir'}
          </p>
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
        <DayBoxes label="Início" year={SCHOOL.year} value={from ?? null} onChange={setFrom} />
        <DayBoxes
          label="Fim"
          hint="se durar mais"
          year={SCHOOL.year}
          value={to ?? null}
          onChange={setTo}
        />
        <p data-problem={period.problem !== undefined} role="status">
          {period.problem ?? period.text ?? 'Um dia só já basta.'}
        </p>
      </div>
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
        <div className="ac-balance" data-over={passed !== undefined} role="status">
          <div aria-hidden="true">
            <i
              data-this="true"
              style={{ '--share': `${((worth[0] ?? 0) / whole) * 100}%` } as CSSProperties}
            />
            <i style={{ '--share': `${((worth[1] ?? 0) / whole) * 100}%` } as CSSProperties} />
          </div>
          <p>
            {passed
              ? `Já há nota ${pointsText(highestIn(students, passed))} em ${passed.name}.`
              : `As duas valem ${pointsText(whole)} juntas.`}
          </p>
        </div>
      </div>
    </PartsWindow>
  );
}
