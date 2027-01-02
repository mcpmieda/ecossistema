import { Avatar, Button, Drawer } from '@heroui/react';
import {
  Armchair,
  ArrowRight,
  CalendarClock,
  ChevronDown,
  ClipboardList,
  DoorOpen,
  History,
  LayoutGrid,
  LogOut,
  PencilLine,
  Scale,
  Undo2,
} from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { WrittenMarkV1 } from '../../../shared/teachers/panel-v1';
import {
  teacherPhotoSrcV1,
  type ClassChangeV1,
  type ClassHistoryV1,
} from '../../../shared/teachers/portal-v1';
import { initials, SCHOOL, type ClassTerm, type SchoolClass } from '../school';
import { subjectName, subjectObjects } from '../subjects';
import { Face } from '../ui';
import {
  blocksOf,
  dayOf,
  gradeText,
  timeOf,
  versionsOf,
  type Line,
  type MarkChange,
} from './history-lines';
import { backTo, undoOf, type Here, type Undo } from './history-undo';
import { levelIn, type Level } from './standing';
import './history.css';

/** Whose history it is: a student's, an assessment's or, with both, of one grade; without either, all
 * of the class. */
export type HistoryOf = {
  student?: { id: string; name: string };
  /** Without its id, the final recovery of the trimester. */
  part?: { id: string | null; name: string; term: number | null };
};
export const WHOLE_CLASS: HistoryOf = {};
/** The history that is open, of the whole class or of something in it, and the one it came from. It is of one class, and is
 * shut when another one comes to the page. */
export function usePast(classId: string) {
  const [opened, setOpened] = useState({ classId, past: [] as readonly HistoryOf[] });
  const setPast = (past: readonly HistoryOf[], id = classId) => setOpened({ classId: id, past });
  useEffect(() => {
    if (opened.classId !== classId) setPast([]);
  }, [classId]);
  return [opened.classId === classId ? opened.past : [], setPast] as const;
}
const gradeOf = ({ student, name, part, partName, term }: MarkChange): HistoryOf => ({
  student: { id: student, name },
  part: { id: part, name: partName, term },
});
const isOf = (change: ClassChangeV1, { student, part }: HistoryOf, { parts }: ClassTerm) => {
  if (student && !('student' in change && change.student === student.id)) return false;
  if (!part) return true;
  if ('part' in change) return change.part === part.id && change.term === part.term;
  // What the two assessments are worth is of each of them too.
  const own = parts.find(({ id }) => id === part.id);
  return change.kind === 'assessments' && own !== undefined && own.kind !== 'atividade';
};

/** The colour of a grade as in the table: by what the assessment is worth now, or by the trimester a final
 * recovery stands for; none for an assessment that is gone. */
function levelOf(
  mark: WrittenMarkV1,
  { part, term: at }: Pick<MarkChange, 'part' | 'term'>,
  term: ClassTerm,
): Level {
  if (mark === null) return 'none';
  if (mark === 'NC') return 'below';
  if (part === null) {
    const { min } = SCHOOL.terms.find(({ id }) => id === at)!;
    return mark === 'NF' || mark < min ? 'below' : 'passing';
  }
  const own = [...term.parts, term.parallel].find((item) => item?.id === part);
  return own ? levelIn(mark, own, term) : 'none';
}
/** A grade in the colours of the table and, when it took the place of another, the one it was. */
function Became({ change, term }: Readonly<{ change: MarkChange; term: ClassTerm }>) {
  const { before, after } = change;
  return (
    <span className="tl-grade">
      {before === null ? null : (
        <>
          <s>{gradeText(before)}</s>
          <ArrowRight size={12} aria-label="passou a" />
        </>
      )}
      <b data-level={levelOf(after, change, term)}>{gradeText(after)}</b>
    </span>
  );
}
/** Whoever was signed in, by their picture. */
function Person({ by: { name, oid } }: Readonly<{ by: ClassChangeV1['by'] }>) {
  return (
    <Avatar size="sm">
      {oid ? <Avatar.Image src={teacherPhotoSrcV1(oid)} alt="" /> : null}
      <Avatar.Fallback>{initials(name)}</Avatar.Fallback>
    </Avatar>
  );
}
const AREAS = {
  activity: ClipboardList,
  assessments: Scale,
  release: CalendarClock,
  settled: LogOut,
  seats: LayoutGrid,
  room: DoorOpen,
  godparents: Armchair,
};

type Shared = Readonly<{
  here: Here;
  of: HistoryOf;
  /** As the school has it, for what can still be undone. */
  history: ClassHistoryV1;
  /** The change that is being undone. */
  working: string | null;
  onUndo: (id: string, undo: Undo) => void;
  onOf: (of: HistoryOf) => void;
}>;
/** Goes back on a change; nothing where there is no going back. */
function Back({
  id,
  undo,
  about,
  text = 'Desfazer',
  icon = false,
  working,
  onUndo,
}: Pick<Shared, 'working' | 'onUndo'> &
  Readonly<{
    id: string;
    undo: Undo | null;
    /** What it is of, for who does not see the line. */
    about: string;
    text?: string;
    /** Where there is only room for its symbol. */
    icon?: boolean;
  }>) {
  if (!undo) return null;
  return (
    <button
      type="button"
      className="tl-back"
      aria-label={`${text}: ${about}`}
      title={icon ? text : undefined}
      disabled={working !== null}
      data-working={working === id}
      onClick={() => onUndo(id, undo)}
    >
      <Undo2 size={13} aria-hidden="true" />
      {icon ? null : text}
    </button>
  );
}
/** One stop of the timeline: whose or what it is of, by a picture on the line, and what happened. */
function Stop({
  picture,
  title,
  details,
  at,
  isOpen,
  onPress,
  back,
  children,
}: Readonly<{
  picture: ReactNode;
  title: string;
  details: readonly string[];
  at: string;
  /** Whether what it has inside is in sight. */
  isOpen?: boolean;
  onPress?: () => void;
  /** Going back on it, beside the hour. */
  back?: ReactNode;
  /** At the end of the line, over the hour. */
  children?: ReactNode;
}>) {
  const what = (
    <>
      <i>{picture}</i>
      <span>
        <strong>{title}</strong>
        {details.map((detail) => (
          <small key={detail}>{detail}</small>
        ))}
      </span>
    </>
  );
  return (
    <div className="tl-stop">
      {onPress ? (
        <button type="button" aria-expanded={isOpen} onClick={onPress}>
          {what}
        </button>
      ) : (
        <div>{what}</div>
      )}
      <p>
        {children}
        <span>
          {back}
          <time dateTime={at}>{timeOf(at)}</time>
        </span>
      </p>
    </div>
  );
}

/** A student by the picture; who is not in the class any more, by the name. */
const faceOf = ({ students, gone }: SchoolClass, { id, name }: { id: string; name: string }) => (
  <Face
    student={[...students, ...gone].find((one) => one.id === id) ?? { id, name, number: 0 }}
    size="sm"
  />
);
/** One thing somebody did. */
function Done({ line, ...shared }: Shared & Readonly<{ line: Line }>) {
  const [isOpen, setOpen] = useState(false);
  const { here, of, history, onOf } = shared;
  const { group, term } = here;
  const { id, at } = line;
  if (line.kind === 'other') {
    const { change, title, details } = line;
    const Icon = AREAS[change.kind];
    return (
      <li>
        <Stop
          {...{ at, title, details }}
          picture={<Icon size={15} aria-hidden="true" />}
          back={<Back {...shared} id={id} undo={undoOf(change, here, history)} about={title} />}
        />
      </li>
    );
  }
  const backOf = (change: MarkChange, icon = false) => (
    <Back
      {...shared}
      id={change.id}
      icon={icon}
      undo={undoOf(change, here, history)}
      about={`${change.partName} de ${change.name}`}
    />
  );
  if (line.kind === 'mark') {
    const { change } = line;
    const grade = gradeOf(change);
    // What the whole history is of does not have to be said again in each line.
    return (
      <li>
        <Stop
          picture={
            of.student ? <PencilLine size={15} aria-hidden="true" /> : faceOf(group, grade.student!)
          }
          title={of.student ? change.partName : change.name}
          details={of.student || of.part ? [] : [change.partName]}
          at={at}
          onPress={() => onOf(grade)}
          back={backOf(change)}
        >
          <Became change={change} term={term} />
        </Stop>
      </li>
    );
  }
  return (
    <li>
      <Stop
        picture={<PencilLine size={15} aria-hidden="true" />}
        title={`${line.changes.length} notas lançadas`}
        details={[line.partName]}
        at={at}
        isOpen={isOpen}
        onPress={() => setOpen(!isOpen)}
      >
        <span className="tl-more" data-open={isOpen}>
          Ver <ChevronDown size={14} aria-hidden="true" />
        </span>
      </Stop>
      {isOpen ? (
        <ul>
          {line.changes.map((change) => (
            <li key={change.id}>
              <button type="button" onClick={() => onOf(gradeOf(change))}>
                {faceOf(group, { id: change.student, name: change.name })}
                <span>{change.name}</span>
                <Became change={change} term={term} />
              </button>
              {backOf(change, true)}
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
/** All that was done: a block for each person and day. */
function Everything({ changes, ...shared }: Shared & Readonly<{ changes: ClassHistoryV1 }>) {
  const { term } = shared.here;
  const blocks = useMemo(() => blocksOf(changes, term), [changes, term]);
  if (!blocks.length) return <p className="tl-empty">Nada mudou aqui ainda.</p>;
  return blocks.map(({ id, day, by, lines }) => (
    <section key={id}>
      <h3>
        <Person by={by} />
        <div>
          {by.name}
          {by.as === 'office' ? <small>Secretaria</small> : null}
        </div>
        <em>{day}</em>
      </h3>
      <ol>
        {lines.map((line) => (
          <Done key={line.id} line={line} {...shared} />
        ))}
      </ol>
    </section>
  ));
}
/** Every version of one grade: the one of now, and those before it, each to be the one of now again. */
function OneGrade({ changes, ...shared }: Shared & Readonly<{ changes: readonly MarkChange[] }>) {
  const { here } = shared;
  const oldest = changes.at(-1);
  if (!oldest) return <p className="tl-empty">Esta nota ainda não foi lançada.</p>;
  const grade = (mark: WrittenMarkV1) => (
    <b data-level={levelOf(mark, oldest, here.term)}>{gradeText(mark)}</b>
  );
  const again = (id: string, mark: WrittenMarkV1) => (
    <Back
      {...shared}
      id={id}
      undo={backTo(oldest, mark, here)}
      text="Voltar a esta"
      about={gradeText(mark)}
    />
  );
  return (
    <section>
      <ol>
        {changes.map(({ id, at, by, after }, index) => (
          <li key={id} data-now={index === 0}>
            <Stop
              picture={<Person by={by} />}
              title={by.name}
              details={[by.as === 'office' ? `Secretaria, ${dayOf(at)}` : dayOf(at)]}
              at={at}
              back={index ? again(id, after) : null}
            >
              <span className="tl-grade">
                {index ? null : <small>Nota atual</small>}
                {grade(after)}
              </span>
            </Stop>
          </li>
        ))}
      </ol>
      <p className="tl-before">
        Antes disso {oldest.before === null ? 'sem nota' : grade(oldest.before)}
        {again('antes', oldest.before)}
      </p>
    </section>
  );
}

/** What the drawer is about: a title and, under it, where. */
function namesOf({ student, part }: HistoryOf, { group, term }: Here, recovers: boolean) {
  const subject = subjectName(group.subject);
  const when = recovers ? 'recuperação final' : term.name;
  if (student) return [student.name, `${part ? part.name : when}, ${group.label}`] as const;
  if (part) return [part.name, `${subject}, ${group.label}`] as const;
  return [`Histórico do ${group.label}`, `${subject}, ${when}`] as const;
}
/** Who changed what in the class's subject, and when. Any of it can be undone, one by one. */
export function HistoryDrawer({
  here,
  recovers,
  of,
  isInside,
  phone,
  onRead,
  onUndo,
  onOf,
  onClose,
}: Readonly<{
  here: Here;
  /** Of the final recoveries, whatever the trimester. */
  recovers: boolean;
  of: HistoryOf;
  /** It was opened from the history of the class, and goes back to it. */
  isInside: boolean;
  phone: boolean;
  onRead: () => Promise<ClassHistoryV1 | null>;
  /** Goes back on a change; what went wrong, if it did. */
  onUndo: (undo: Undo) => Promise<string | null>;
  onOf: (of: HistoryOf) => void;
  onClose: () => void;
}>) {
  /** Nothing while it is read; null when it could not be. */
  const [found, setFound] = useState<ClassHistoryV1 | null>();
  const [working, setWorking] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const ask = async () => {
    setFound(undefined);
    setFound(await onRead());
  };
  useEffect(() => void ask(), []);
  const { group, term } = here;
  const changes = useMemo(
    () =>
      (found ?? [])
        .filter((change) => {
          if (recovers)
            return change.term === 4 || (change.kind === 'mark' && change.part === null);
          if (change.kind === 'mark') return change.part !== null && change.term === term.id;
          return change.term === null || change.term === term.id;
        })
        .filter((change) => isOf(change, of, term)),
    [found, term, recovers, of],
  );
  const undo = async (id: string, what: Undo) => {
    setWorking(id);
    setProblem(await onUndo(what));
    // What was undone is one more line, from the school.
    const now = await onRead();
    if (now) setFound(now);
    setWorking(null);
  };
  const [title, about] = namesOf(of, here, recovers);
  const shared = { here, of, history: found ?? [], working, onUndo: undo, onOf };
  const isOne = of.student !== undefined && of.part !== undefined;
  return (
    <Drawer.Backdrop isOpen onOpenChange={(open) => open || onClose()}>
      <Drawer.Content placement={phone ? 'bottom' : 'right'}>
        <Drawer.Dialog className="tl">
          {phone ? <Drawer.Handle /> : null}
          <Drawer.CloseTrigger aria-label="Fechar" />
          <Drawer.Header>
            {of.student ? (
              faceOf(group, of.student)
            ) : (
              <img src={subjectObjects(group.subject)} alt="" />
            )}
            <div>
              <Drawer.Heading>{title}</Drawer.Heading>
              <p>{about}</p>
            </div>
          </Drawer.Header>
          <Drawer.Body>
            {problem ? (
              <p className="tl-problem" role="alert">
                {problem}
              </p>
            ) : null}
            {found === undefined ? <output className="tl-wait" aria-label="Lendo" /> : null}
            {found === null ? (
              <div className="tl-empty">
                <p>Sem conexão: não deu para ler o histórico.</p>
                <Button size="sm" variant="secondary" onPress={() => void ask()}>
                  Tentar de novo
                </Button>
              </div>
            ) : null}
            {found && isOne ? (
              <OneGrade
                {...shared}
                changes={versionsOf(
                  changes.filter((change): change is MarkChange => change.kind === 'mark'),
                )}
              />
            ) : null}
            {found && !isOne ? <Everything {...shared} changes={changes} /> : null}
          </Drawer.Body>
          {of.student || of.part ? (
            <Drawer.Footer>
              <Button
                fullWidth
                size="sm"
                variant="secondary"
                data-back-step={isInside ? 1 : undefined}
                onPress={() => onOf(WHOLE_CLASS)}
              >
                Histórico da turma
              </Button>
            </Drawer.Footer>
          ) : null}
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}
/** Opens the versions of one grade, beside it. */
export function VersionsButton({ name, onPress }: Readonly<{ name: string; onPress: () => void }>) {
  return (
    <Button
      isIconOnly
      size="sm"
      variant="ghost"
      className="tl-open"
      aria-label={`Versões da nota de ${name}`}
      onPress={onPress}
    >
      <History size={14} aria-hidden="true" />
    </Button>
  );
}
