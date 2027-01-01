import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { schoolNowV1 } from '../../shared/test-year/test-year-v1';
import { ASKED_PAGE_V1, type AskedLineV1 } from '../../../shared/teachers/assistant-v1';
import {
  MARK_HISTORY_PAGE_V1,
  TEACHERS_PANEL_PATH_V1,
  type MarkHistoryV1,
  type SchoolClassV1,
  type SecondAssessmentClassV1,
  type TeacherV1,
  type TeachersPanelChangeV1,
  type TeachersPanelV1,
  type TermIdV1,
} from '../../../shared/teachers/panel-v1';

/** It does not fit what the school has: most of the times, somebody else changed it first. */
export class LateChange extends Error {}
/** Longer than this, on a phone, it will not come. */
const PATIENCE_MS = 30_000;
/** The whole panel comes in one answer, and so does what it became after each change. */
export async function askPanel(
  year: number,
  change?: TeachersPanelChangeV1,
): Promise<TeachersPanelV1> {
  const response = await fetch(`${TEACHERS_PANEL_PATH_V1}?ano=${year}`, {
    credentials: 'same-origin',
    signal: AbortSignal.timeout(PATIENCE_MS),
    ...(change && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(change),
    }),
  });
  if (response.status === 409) throw new LateChange();
  if (!response.ok) throw new Error(`teachers-panel ${response.status}`);
  return (await response.json()) as TeachersPanelV1;
}

/** Every class with the grades of its second assessment in a trimester. */
export async function askSecondAssessment(
  year: number,
  term: TermIdV1,
): Promise<SecondAssessmentClassV1[]> {
  const response = await fetch(`${TEACHERS_PANEL_PATH_V1}?ano=${year}&segunda=${term}`, {
    credentials: 'same-origin',
  });
  if (!response.ok) throw new Error(`teachers-panel ${response.status}`);
  return (await response.json()) as SecondAssessmentClassV1[];
}

type Asked = Record<string, string | null | undefined>;
/** Lines of the panel, as what is asked for has them: those that come a page at a time, from the newest. */
export async function askLines<Line>(year: number, asked: Asked): Promise<Line[]> {
  const query = new URLSearchParams({ ano: String(year) });
  for (const [name, value] of Object.entries(asked)) if (value) query.set(name, value);
  const response = await fetch(`${TEACHERS_PANEL_PATH_V1}?${query}`, {
    credentials: 'same-origin',
  });
  if (!response.ok) throw new Error(`teachers-panel ${response.status}`);
  return (await response.json()) as Line[];
}
export type Pages<Line> = {
  /** Null while the first ones are on their way. */
  lines: readonly Line[] | null;
  failed: boolean;
  /** There are others before the last one. */
  more: boolean;
  next: () => void;
};
/** The pages of a list, begun again when what is asked for changes. */
function usePages<Line extends { id: string }>(asked: Asked, size: number): Pages<Line> {
  const { year } = usePanel().panel;
  const [found, setFound] = useState<{ lines: Line[]; more: boolean } | null>(null);
  const [failed, setFailed] = useState(false);
  /** An answer of a choice no longer on screen is left out. */
  const turn = useRef(0);
  const what = JSON.stringify(asked);
  const ask = useCallback(
    async (before: Line[]) => {
      turn.current += 1;
      const mine = turn.current;
      setFailed(false);
      try {
        const of = JSON.parse(what) as Asked;
        const page = await askLines<Line>(year, { ...of, antes: before.at(-1)?.id ?? null });
        if (mine === turn.current)
          setFound({ lines: [...before, ...page], more: page.length === size });
      } catch {
        if (mine === turn.current) setFailed(true);
      }
    },
    [year, what, size],
  );
  useEffect(() => {
    setFound(null);
    void ask([]);
  }, [ask]);
  return {
    lines: found?.lines ?? null,
    failed,
    more: found?.more ?? false,
    next: () => void ask(found?.lines ?? []),
  };
}
/** The history of the grades: of a class, of a subject, by a teacher or of all. */
export const useMarkHistory = (of: { turma?: string; materia?: string; professor?: string }) =>
  usePages<MarkHistoryV1>({ historico: '1', ...of }, MARK_HISTORY_PAGE_V1);
/** What a teacher asked of the robot, and only what was understood by whom. */
export const useAsked = (oid: string, quem: AskedLineV1['by'] | null) =>
  usePages<AskedLineV1>({ pedidos: oid, quem }, ASKED_PAGE_V1);

/** What is looked at of a teacher in their record. */
export type RecordTab = 'qr' | 'notas' | 'robo' | 'conta';
export type PanelValue = {
  panel: TeachersPanelV1;
  busy: boolean;
  /** Whether it was saved. */
  change: (change: TeachersPanelChangeV1) => Promise<boolean>;
  /** Opens the record of who used the portal, on one of its tabs. */
  openRecord: (oid: string, tab?: RecordTab) => void;
};
export const PanelContext = createContext<PanelValue | null>(null);
export function usePanel(): PanelValue {
  const value = useContext(PanelContext);
  if (!value) throw new Error('PanelContext missing');
  return value;
}

export const byName = <T extends { name: string }>(a: T, b: T) =>
  a.name.localeCompare(b.name, 'pt-BR');
export const byCode = (a: SchoolClassV1, b: SchoolClassV1) => a.code.localeCompare(b.code);
export const firstNames = (name: string) => name.split(' ').slice(0, 2).join(' ');
export const initials = (name: string) => {
  const parts = name.split(' ');
  return `${parts[0]?.[0] ?? ''}${parts.length > 1 ? parts.at(-1)![0] : ''}`;
};
export const shortDay = (day: string) => day.split('-').reverse().slice(0, 2).join('/');
/** 'AAAA-MM-DD'. */
export const today = () => schoolNowV1().toLocaleDateString('sv-SE');

/** What each account teaches: every subject with its classes, by the names linked to it. */
export function teachingOf(
  { smecel, classes }: TeachersPanelV1,
  { oid }: TeacherV1,
): { subject: string; classes: string[] }[] {
  const codes = new Set(smecel.filter((item) => item.oid === oid).map(({ code }) => code));
  const bySubject = new Map<string, string[]>();
  for (const { code, offers } of [...classes].sort(byCode))
    for (const { subject, teachers } of offers)
      if (teachers.some((teacher) => codes.has(teacher)))
        bySubject.set(subject, [...(bySubject.get(subject) ?? []), code]);
  return [...bySubject].map(([subject, list]) => ({ subject, classes: list }));
}
/** Classes that would be in the same room at the same time. */
export const crowdedRooms = (classes: readonly SchoolClassV1[]) =>
  new Set(
    classes
      .filter(({ id, room, shift }) =>
        classes.some(
          (other) =>
            other.id !== id && room !== null && other.room === room && other.shift === shift,
        ),
      )
      .map(({ id }) => id),
  );
