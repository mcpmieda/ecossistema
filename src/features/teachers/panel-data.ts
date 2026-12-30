import { createContext, useContext } from 'react';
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

/** The whole panel comes in one answer, and so does what it became after each change. */
export async function askPanel(
  year: number,
  change?: TeachersPanelChangeV1,
): Promise<TeachersPanelV1> {
  const response = await fetch(`${TEACHERS_PANEL_PATH_V1}?ano=${year}`, {
    credentials: 'same-origin',
    ...(change && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(change),
    }),
  });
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

/** A page of the history of the grades, and whether there is more before it. */
export async function askHistory(
  year: number,
  asked: { turma: string | null; materia: string | null; antes: string | null },
): Promise<{ lines: MarkHistoryV1[]; more: boolean }> {
  const query = new URLSearchParams({ ano: String(year), historico: '1' });
  for (const [name, value] of Object.entries(asked)) if (value !== null) query.set(name, value);
  const response = await fetch(`${TEACHERS_PANEL_PATH_V1}?${query}`, {
    credentials: 'same-origin',
  });
  if (!response.ok) throw new Error(`teachers-panel ${response.status}`);
  const lines = (await response.json()) as MarkHistoryV1[];
  return { lines, more: lines.length === MARK_HISTORY_PAGE_V1 };
}

export type PanelValue = {
  panel: TeachersPanelV1;
  busy: boolean;
  /** Whether it was saved. */
  change: (change: TeachersPanelChangeV1) => Promise<boolean>;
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
export const today = () => new Date().toLocaleDateString('sv-SE');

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
