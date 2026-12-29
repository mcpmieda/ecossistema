import { Button, Drawer } from '@heroui/react';
import { ArrowRight, History } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { WrittenMarkV1 } from '../../../shared/teachers/panel-v1';
import type {
  ActivityWasV1,
  ClassChangeV1,
  ClassHistoryV1,
} from '../../../shared/teachers/portal-v1';
import { FilterTagsV1 } from '../../shared/ui/filter-tags-v1';
import {
  dateOf,
  isoOf,
  longDay,
  pointsText,
  SCHOOL,
  shortDay,
  type ClassTerm,
  type SchoolClass,
} from '../school';
import { subjectName } from '../subjects';
import { levelIn, type Level } from './standing';
import './history.css';

/** One grade of a student: of an assessment or, without its id, the final recovery of the trimester. */
export type HistoryOf = {
  student: string;
  name: string;
  part: string | null;
  partName: string;
  term: number | null;
};
type Change<Kind extends ClassChangeV1['kind']> = Extract<ClassChangeV1, { kind: Kind }>;

const gradeText = (mark: WrittenMarkV1) => {
  if (mark === null) return 'sem nota';
  if (mark === 'NF') return 'Não fez';
  return mark === 'NC' ? 'N/C' : pointsText(mark);
};
/** Its colour as in the table, by what the assessment is worth now; none for one that is gone. */
function levelOf(mark: WrittenMarkV1, part: string | null, term: ClassTerm): Level {
  if (mark === null) return 'none';
  if (mark === 'NC') return 'below';
  if (part === null) return mark === 'NF' || mark < term.min ? 'below' : 'passing';
  const own = [...term.parts, term.parallel].find((item) => item?.id === part);
  return own ? levelIn(mark, own, term) : 'none';
}
/** Whoever was signed in: another teacher by name, and the office as such. */
const whoOf = ({ name, as }: ClassChangeV1['by']) =>
  as === 'office' ? `Secretaria (${name})` : name;
const timeOf = (at: string) =>
  new Date(at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const dayOf = (at: string) => {
  const day = isoOf(new Date(at));
  const away = Math.round((SCHOOL.today.date.getTime() - dateOf(day).getTime()) / 86_400_000);
  if (away < 2) return away < 1 ? 'Hoje' : 'Ontem';
  return longDay(dateOf(day));
};

const daysOf = ({ from, to }: ActivityWasV1) => {
  if (!from || !to) return 'sem dia';
  return from === to ? shortDay(from) : `${shortDay(from)} a ${shortDay(to)}`;
};
const worthOf = ({ max }: ActivityWasV1) => (max === null ? 'sem valor' : pointsText(max));
/** Only what is not the same any more. */
function activityLine({ before, after }: Change<'activity'>): string {
  if (!after) return `Apagada. Valia ${worthOf(before!)}.`;
  if (!before) return `Criada. Vale ${worthOf(after)}, ${daysOf(after)}.`;
  const changed = [
    before.name !== after.name && `Chamava-se ${before.name ?? 'Atividade'}`,
    before.max !== after.max && `Valor: ${worthOf(before)} → ${worthOf(after)}`,
    daysOf(before) !== daysOf(after) && `Dias: ${daysOf(before)} → ${daysOf(after)}`,
  ];
  return `${changed.filter(Boolean).join('. ')}.`;
}
const PERIOD = (term: number | null) => (term === 4 ? 'Recuperação final' : `${term}º trimestre`);
/** What was done, in the words of the page. */
function toldOf(change: Exclude<ClassChangeV1, { kind: 'mark' }>, term: ClassTerm) {
  const named = (kind: 'primeira' | 'segunda') =>
    term.parts.find((part) => part.kind === kind)?.name ?? 'Avaliação';
  const points = (value: number | null) => (value === null ? '–' : pointsText(value));
  switch (change.kind) {
    case 'activity':
      return {
        title: (change.after ?? change.before)!.name ?? 'Atividade',
        line: activityLine(change),
      };
    case 'assessments': {
      const { before, after } = change;
      return {
        title: 'Valor das avaliações',
        line: `${named('primeira')}: ${points(before.first)} → ${points(after.first)}. ${named('segunda')}: ${points(before.second)} → ${points(after.second)}.`,
      };
    }
    case 'release':
      return {
        title: PERIOD(change.term),
        line: change.after ? `Reaberto até ${shortDay(change.after)}.` : 'Fechado de novo.',
      };
    case 'settled':
      return { title: change.name, line: 'Saiu da lista: não há mais nota para lançar.' };
    case 'seats':
      return { title: 'Mapa de Sala', line: 'Mudou quem senta em cada lugar.' };
    case 'room':
      return {
        title: 'Sala da turma',
        line: `${change.before ?? 'sem sala'} → ${change.after ?? 'sem sala'}`,
      };
  }
}
/** Someone who arranges the class moves many, one after the other: they are one change. */
const isSameSeats = (change: ClassChangeV1, next: ClassChangeV1 | undefined) =>
  change.kind === 'seats' &&
  next?.kind === 'seats' &&
  next.by.name === change.by.name &&
  dayOf(next.at) === dayOf(change.at);

const VIEWS = [
  { id: 'tudo', label: 'Tudo' },
  { id: 'notas', label: 'Notas' },
  { id: 'turma', label: 'Turma' },
] as const;
type View = (typeof VIEWS)[number]['id'];
const isIn = (view: View, { kind }: ClassChangeV1) =>
  view === 'tudo' || (kind === 'mark') === (view === 'notas');

/** A grade as it was and as it became. */
function Versions({
  change: { before, after, part },
  term,
}: Readonly<{ change: Change<'mark'>; term: ClassTerm }>) {
  return (
    <span className="tl-versions">
      <s>{gradeText(before)}</s>
      <ArrowRight size={12} aria-label="passou a" />
      <b data-level={levelOf(after, part, term)}>{gradeText(after)}</b>
    </span>
  );
}

/** Every version of one grade, the one of now first. */
function OneGrade({
  changes,
  term,
}: Readonly<{ changes: readonly Change<'mark'>[]; term: ClassTerm }>) {
  if (!changes.length) return <p className="tl-empty">Ninguém lançou esta nota ainda.</p>;
  return (
    <ol className="tl-list">
      {changes.map((change, index) => (
        <li key={change.id}>
          <p>
            <strong>{whoOf(change.by)}</strong>
            <small>
              {dayOf(change.at)}, {timeOf(change.at)}
              {index ? null : <em>Agora</em>}
            </small>
          </p>
          <Versions change={change} term={term} />
        </li>
      ))}
    </ol>
  );
}
/** All that somebody did in the class, by day. */
function WholeClass({
  changes,
  term,
  onGrade,
}: Readonly<{
  changes: readonly ClassChangeV1[];
  term: ClassTerm;
  onGrade: (of: HistoryOf) => void;
}>) {
  const [view, setView] = useState<View>('tudo');
  const days = new Map<string, ClassChangeV1[]>();
  for (const change of changes.filter((one) => isIn(view, one)))
    days.set(dayOf(change.at), [...(days.get(dayOf(change.at)) ?? []), change]);
  return (
    <>
      <FilterTagsV1
        inline
        single
        label="Mostrar"
        selected={new Set([view])}
        onChange={(keys) => setView(([...keys][0] as View | undefined) ?? 'tudo')}
        options={VIEWS.map(({ id, label }) => ({
          ...{ id, label, count: changes.filter((change) => isIn(id, change)).length },
        }))}
      />
      {days.size ? null : <p className="tl-empty">Nada mudou ainda.</p>}
      {[...days].map(([day, list]) => (
        <section key={day}>
          <h3>{day}</h3>
          <ol className="tl-list">
            {list.map((change) => {
              const by = `${timeOf(change.at)}, ${whoOf(change.by)}`;
              if (change.kind !== 'mark') {
                const { title, line } = toldOf(change, term);
                return (
                  <li key={change.id}>
                    <p>
                      <strong>{title}</strong>
                      <span>{line}</span>
                      <small>{by}</small>
                    </p>
                  </li>
                );
              }
              const { student, name, part, partName, term: of } = change;
              return (
                <li key={change.id}>
                  <button
                    type="button"
                    title="Ver só esta nota"
                    onClick={() => onGrade({ student, name, part, partName, term: of })}
                  >
                    <p>
                      <strong>{name}</strong>
                      <small>
                        {partName}, {by}
                      </small>
                    </p>
                    <Versions change={change} term={term} />
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </>
  );
}

/** Who changed what in the class's subject, and when: every version of a grade, or everything. */
export function HistoryDrawer({
  group,
  term,
  recovers,
  of,
  phone,
  onRead,
  onOf,
  onClose,
}: Readonly<{
  group: SchoolClass;
  term: ClassTerm;
  /** Of the final recoveries, whatever the trimester. */
  recovers: boolean;
  /** One grade alone. */
  of: HistoryOf | null;
  phone: boolean;
  onRead: () => Promise<ClassHistoryV1 | null>;
  onOf: (of: HistoryOf | null) => void;
  onClose: () => void;
}>) {
  /** Nothing while it is read; null when it could not be. */
  const [found, setFound] = useState<ClassHistoryV1 | null>();
  const ask = async () => {
    setFound(undefined);
    setFound(await onRead());
  };
  useEffect(() => void ask(), []);
  const here = useMemo(
    () =>
      (found ?? [])
        .filter((change) => {
          if (recovers)
            return change.term === 4 || (change.kind === 'mark' && change.part === null);
          if (change.kind === 'mark') return change.part !== null && change.term === term.id;
          return change.term === null || change.term === term.id;
        })
        .filter((change, index, all) => !isSameSeats(change, all[index - 1])),
    [found, term.id, recovers],
  );
  const period = recovers ? 'Recuperação final' : term.name;
  return (
    <Drawer.Backdrop isOpen onOpenChange={(open) => open || onClose()}>
      <Drawer.Content placement={phone ? 'bottom' : 'right'}>
        <Drawer.Dialog className="tl">
          {phone ? <Drawer.Handle /> : null}
          <Drawer.CloseTrigger aria-label="Fechar" />
          <Drawer.Header>
            <Drawer.Heading>{of ? of.name : `Histórico do ${group.label}`}</Drawer.Heading>
            <p>
              {of ? `${of.partName}, ${group.label}` : `${subjectName(group.subject)}, ${period}`}
            </p>
            {of ? (
              <Button size="sm" variant="secondary" onPress={() => onOf(null)}>
                <History size={14} aria-hidden="true" />
                Ver a turma toda
              </Button>
            ) : null}
          </Drawer.Header>
          <Drawer.Body>
            {found === undefined ? (
              <p className="tl-wait" role="status" aria-label="Lendo" />
            ) : null}
            {found === null ? (
              <div className="tl-empty">
                <p>Sem conexão: não deu para ler o histórico.</p>
                <Button size="sm" variant="secondary" onPress={() => void ask()}>
                  Tentar de novo
                </Button>
              </div>
            ) : null}
            {found && of ? (
              <OneGrade
                term={term}
                changes={here.filter(
                  (change): change is Change<'mark'> =>
                    change.kind === 'mark' &&
                    change.student === of.student &&
                    change.part === of.part &&
                    change.term === of.term,
                )}
              />
            ) : null}
            {found && !of ? <WholeClass changes={here} term={term} onGrade={onOf} /> : null}
          </Drawer.Body>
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
