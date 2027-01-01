import type { WrittenMarkV1 } from '../../../shared/teachers/panel-v1';
import type {
  ActivityWasV1,
  ClassChangeV1,
  ClassHistoryV1,
} from '../../../shared/teachers/portal-v1';
import {
  dateOf,
  isoOf,
  longDay,
  personName,
  pointsText,
  SCHOOL,
  shortDay,
  type ClassTerm,
} from '../school';
import { together } from './measures';

/*
 * The history of a class in plain words: what each person did in a day, one line for each thing.
 */
export type MarkChange = Extract<ClassChangeV1, { kind: 'mark' }>;
type OtherChange = Exclude<ClassChangeV1, { kind: 'mark' }>;
export type Line = { id: string; at: string } &
  /** A grade that changed or, without one before, the first. */
  (
    | { kind: 'mark'; change: MarkChange }
    /** Grades given for the first time in an assessment, together. */
    | { kind: 'first'; partName: string; changes: readonly MarkChange[] }
    /** Anything else of the class. */
    | { kind: 'other'; change: OtherChange; title: string; details: readonly string[] }
  );
/** All that one person did in a day. */
type Block = { id: string; day: string; by: ClassChangeV1['by']; lines: readonly Line[] };

export const gradeText = (mark: WrittenMarkV1) => {
  if (mark === null) return 'apagada';
  if (mark === 'NF') return 'Não fez';
  return mark === 'NC' ? 'N/C' : pointsText(mark);
};
export const timeOf = (at: string) =>
  new Date(at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
export const dayOf = (at: string) => {
  const day = isoOf(new Date(at));
  const away = Math.round((SCHOOL.today.date.getTime() - dateOf(day).getTime()) / 86_400_000);
  if (away < 2) return away < 1 ? 'Hoje' : 'Ontem';
  return longDay(dateOf(day));
};

const changed = (what: string, before: string, after: string) =>
  before === after ? [] : [`${what}: ${before} → ${after}`];
const named = ({ name }: ActivityWasV1) => name ?? 'Atividade';
const worth = (points: number | null) => (points === null ? 'sem valor' : pointsText(points));
const daysOf = ({ from, to }: ActivityWasV1) => {
  if (!from || !to) return 'sem dia';
  return from === to ? shortDay(from) : `${shortDay(from)} a ${shortDay(to)}`;
};
/** What was done, besides the grades. */
function toldOf(
  change: OtherChange,
  { parts }: ClassTerm,
): { title: string; details: readonly string[] } {
  switch (change.kind) {
    case 'activity': {
      const { before, after } = change;
      if (!after)
        return {
          title: 'Atividade apagada',
          details: [`${named(before!)}, valia ${worth(before!.max)}`],
        };
      if (!before)
        return {
          title: 'Nova atividade',
          details: [`${named(after)}, vale ${worth(after.max)}, ${daysOf(after)}`],
        };
      return {
        title: named(after),
        details: [
          ...changed('Nome', named(before), named(after)),
          ...changed('Valor', worth(before.max), worth(after.max)),
          ...changed('Dias', daysOf(before), daysOf(after)),
        ],
      };
    }
    case 'assessments': {
      const { before, after } = change;
      const nameOf = (kind: 'primeira' | 'segunda') =>
        parts.find((part) => part.kind === kind)?.name ?? 'Avaliação';
      return {
        title: 'Valor das avaliações',
        details: [
          ...changed(nameOf('primeira'), worth(before.first), worth(after.first)),
          ...changed(nameOf('segunda'), worth(before.second), worth(after.second)),
        ],
      };
    }
    case 'release':
      return {
        title: change.term === 4 ? 'Recuperação final' : `${change.term}º trimestre`,
        details: [
          change.after ? `Prazo reaberto até ${shortDay(change.after)}` : 'Prazo fechado de novo',
        ],
      };
    case 'settled':
      return {
        title: change.name,
        details: [change.isBack ? 'De volta à lista' : 'Saiu da lista, sem mais nota para lançar'],
      };
    case 'seats':
      return { title: 'Mapa de Sala', details: ['Lugares mudados'] };
    case 'room':
      return {
        title: 'Sala da turma',
        details: [`De ${change.before ?? 'nenhuma'} para ${change.after ?? 'nenhuma'}`],
      };
    case 'godparents': {
      const people = (names: readonly string[] | null) =>
        names ? together.format(names.map(personName)) : 'ninguém';
      return {
        title: 'Padrinhos da turma',
        details: changed('Padrinhos', people(change.before), people(change.after)),
      };
    }
  }
}

/** A 10 may have got to the school as a 1 first: what one person types in a grade in so little time is
 * one change. */
const ONE_TYPING_MS = 10_000;
const isHalf = (next: MarkChange, change: MarkChange) =>
  next.student === change.student &&
  next.part === change.part &&
  next.term === change.term &&
  next.by.name === change.by.name &&
  next.before === change.after &&
  Date.parse(next.at) - Date.parse(change.at) < ONE_TYPING_MS;
/** The versions of the grades, from the newest, without the ones that were only half typed. */
export function versionsOf(changes: readonly MarkChange[]): MarkChange[] {
  const found: MarkChange[] = [];
  for (const change of changes) {
    const at = found.findIndex((next) => isHalf(next, change));
    if (at < 0) found.push(change);
    else found[at] = { ...found[at]!, before: change.before };
  }
  return found.filter(({ before, after }) => before !== after);
}

/** Who arranges the class moves many, one after the other: all of a day are one change. */
function arrangedOf(changes: readonly OtherChange[]): OtherChange[] {
  const found: OtherChange[] = [];
  let last = -1;
  for (const change of changes) {
    const next = found[last];
    const isMore =
      change.kind === 'seats' &&
      next?.kind === 'seats' &&
      next.by.name === change.by.name &&
      dayOf(next.at) === dayOf(change.at);
    if (isMore) {
      found[last] = { ...next, before: change.before };
      continue;
    }
    if (change.kind === 'seats') last = found.length;
    found.push(change);
  }
  return found;
}

const isMark = (change: ClassChangeV1): change is MarkChange => change.kind === 'mark';
/** All that was done in a class, from the newest. */
export function blocksOf(history: ClassHistoryV1, term: ClassTerm): Block[] {
  const others = history.filter((change): change is OtherChange => !isMark(change));
  const all = [...versionsOf(history.filter(isMark)), ...arrangedOf(others)].sort((a, b) =>
    b.at.localeCompare(a.at),
  );
  const blocks: (Omit<Block, 'lines'> & { lines: Line[] })[] = [];
  for (const change of all) {
    const { id, at, by } = change;
    const day = dayOf(at);
    const block = blocks.find((one) => one.day === day && one.by.name === by.name);
    const lines = block?.lines ?? [];
    if (!block) blocks.push({ id, day, by, lines });
    if (!isMark(change)) {
      lines.push({ id, at, kind: 'other', change, ...toldOf(change, term) });
      continue;
    }
    const { partName, before } = change;
    const together = lines.findIndex((line) => {
      if (before !== null) return false;
      if (line.kind === 'mark')
        return line.change.before === null && line.change.partName === partName;
      return line.kind === 'first' && line.partName === partName;
    });
    const same = lines[together];
    if (same?.kind === 'first') lines[together] = { ...same, changes: [...same.changes, change] };
    else if (same?.kind === 'mark')
      lines[together] = {
        id: same.id,
        at: same.at,
        kind: 'first',
        partName,
        changes: [same.change, change],
      };
    else lines.push({ id, at, kind: 'mark', change });
  }
  return blocks;
}
