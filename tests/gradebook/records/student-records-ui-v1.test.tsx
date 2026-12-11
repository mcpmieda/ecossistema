import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { StudentRecordsPageV1 } from '../../../src/features/gradebook/records/student-records-page-v1';
import {
  GradebookYearContext,
  type GradebookYearContextValue,
} from '../../../src/platform/gradebook-year-context';
import type { StudentRecordsResponseV1 } from '../../../shared/gradebook-contracts/records/student-records-v1';

const grade = (valueMilli: number | null, level: 'at-or-above' | 'below' | 'not-classified') => ({
  valueMilli,
  state: valueMilli === null ? ('not-recorded' as const) : ('complete' as const),
  level,
});
const blank = grade(null, 'not-classified');
const student = (id: number, name: string, situation: string, final: number) => ({
  id,
  name,
  number: id,
  situation,
  enrollment: id === 2 ? 'Estava no 6B' : null,
  components: [
    {
      offerId: 10,
      subject: 'MATEMATICA',
      terms: [
        grade(20000, 'at-or-above'),
        grade(20000, 'at-or-above'),
        grade(20000, 'at-or-above'),
      ],
      termRecoveries: [blank, blank, blank],
      annual: grade(final, final >= 60000 ? 'at-or-above' : 'below'),
      recovery: blank,
      result: 'approved-direct' as const,
    },
  ] as [never],
  profile:
    id === 1
      ? {
          birthDate: '2014-03-09',
          birthPlace: 'CIDADE SINTETICA - BA',
          filiation: ['RESPONSAVEL SINTETICO'],
          address: 'RUA SINTETICA, 10',
        }
      : null,
  frequency:
    id === 1
      ? {
          lessons: 200,
          absences: 10,
          months: [0, 2, 8, ...Array.from({ length: 9 }, () => null)],
          terms: [10, null, null],
          // February has an absence in a lesson the timetable does not name: only its total is
          // given. The attendance names the subject its official way, the component as the Notas
          // write it.
          subjects: [
            {
              subject: 'MATEMÁTICA',
              months: [null, null, 3, ...Array.from({ length: 9 }, () => null)],
              absences: null,
            },
          ],
        }
      : null,
});
const RECORDS: StudentRecordsResponseV1 = {
  contractVersion: 1,
  state: 'ready',
  year: 2026,
  stamp: '1',
  classGroup: { id: 10, label: '6A', name: '6º ANO A' },
  regime: [
    { maximumMilli: 30000, minimumMilli: 18000 },
    { maximumMilli: 30000, minimumMilli: 18000 },
    { maximumMilli: 40000, minimumMilli: 24000 },
  ],
  schoolDays: 200,
  students: [
    student(1, 'ALUNO SINTETICO UM', 'APROVADO DIRETO', 60000),
    student(2, 'ALUNO SINTETICO DOIS', 'REPROVADO PELO CONSELHO ANTERIOR', 30000),
    student(3, 'ALUNO SINTETICO TRES', 'REPROVADO APÓS RECUPERAÇÃO', 40000),
  ],
};
const CLASSES = {
  transportVersion: 2,
  state: 'ready',
  context: { year: 2026, minimumApprovalMilli: 60000, maxCouncilComponents: 2 },
  readAt: '2026-12-06T12:00:00.000Z',
  authority: 'calculated-preview',
  operation: 'classes',
  statusOptions: [{ value: null, label: 'Em curso' }],
  classes: [{ id: 10, label: '6A' }],
  nextOffset: null,
};
const YEAR = {
  year: 2026,
  years: [],
  loading: false,
  epoch: 0,
  failure: null,
} as Partial<GradebookYearContextValue> as GradebookYearContextValue;

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('opens on a class, filters by situation, keeps the batch and shows the sheet of the student chosen', async () => {
  const fetcher = vi.fn(async (url: string, _init?: RequestInit) =>
    Response.json(String(url).endsWith('/student-records') ? RECORDS : CLASSES),
  );
  vi.stubGlobal('fetch', fetcher);
  render(
    <GradebookYearContext.Provider value={YEAR}>
      <StudentRecordsPageV1 />
    </GradebookYearContext.Provider>,
  );
  const list = await screen.findByRole('complementary', { name: 'Alunos' });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(3));
  // The first class of the year was read without a choice.
  expect(screen.getByRole('button', { name: '6A' }).getAttribute('aria-pressed')).toBe('true');
  const asked = fetcher.mock.calls.find(([url]) => String(url).endsWith('/student-records'));
  expect(JSON.parse(String((asked?.[1] as RequestInit | undefined)?.body))).toEqual({
    contractVersion: 1,
    year: 2026,
    classId: 10,
  });

  // The sheet of the first student, with what the school's records and the attendance brought.
  const sheet = screen.getByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' });
  expect(within(sheet).getByText('09/03/2014')).toBeTruthy();
  expect(within(sheet).getByText('Aprovado direto')).toBeTruthy();
  expect(within(sheet).getByText('95,0%')).toBeTruthy();
  // The lessons the student was in: the lessons given less the absences.
  expect(within(sheet).getByText('190')).toBeTruthy();
  expect(within(sheet).getByText('de 200 dadas')).toBeTruthy();
  const row = (within_: HTMLElement, label: string) =>
    within(within_).getByRole('rowheader', { name: label }).closest('tr')?.textContent;
  // The month's absences under their subject once the timetable is known, and the month's total; a
  // dash where there is none or no count.
  expect(row(sheet, 'Fevereiro')).toBe('Fevereiro–2');
  expect(row(sheet, 'Março')).toBe('Março38');
  // Each term's absences close its row of grades; a term not known stays blank, the year sums.
  const absences = (label: string) =>
    within(sheet).getAllByRole('rowheader', { name: label })[0]?.closest('tr')?.lastElementChild
      ?.textContent;
  expect(['I trimestre', 'II trimestre', 'Total'].map(absences)).toEqual(['10', '', '10']);
  expect(within(sheet).getByRole('table', { name: 'Regime de avaliação' }).textContent).toContain(
    'III trimestre2440Total60100',
  );

  // Only the situations some student has are offered; the ways of failing count together, the
  // previous Conselho's included (BN-DEC-070).
  const situations = screen.getByRole('group', { name: 'Situação' });
  expect(
    within(situations)
      .getAllByRole('button')
      .map((item) => item.textContent),
  ).toEqual(['Aprovado direto1', 'Reprovado2']);
  fireEvent.click(within(situations).getByRole('button', { name: /Reprovado/u }));
  expect(within(list).getAllByRole('listitem')).toHaveLength(2);
  const failed = screen.getByRole('article', { name: 'Ficha de ALUNO SINTETICO DOIS' });
  // Nothing came for this student: the attendance and the enrolment lines stay blank.
  expect(row(failed, 'Março')).toBe('Março––');
  // The class the student was in, under the situation.
  expect(within(failed).getByText('Estava no 6B')).toBeTruthy();

  // Nobody comes marked: the batch is everyone listed until some are chosen.
  const pick = screen.getByRole('checkbox', { name: 'Incluir ALUNO SINTETICO DOIS no lote' });
  expect((pick as HTMLInputElement).checked).toBe(false);
  expect(screen.getByText('Todos os 2 no lote')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Imprimir lote · 2' })).toBeTruthy();
  fireEvent.click(pick);
  expect(screen.getByRole('button', { name: 'Imprimir lote · 1' })).toBeTruthy();
  expect(screen.getByText('1 de 2 no lote')).toBeTruthy();
  fireEvent.click(within(list).getByRole('button', { name: /ALUNO SINTETICO TRES/u }));
  expect(screen.getByRole('article', { name: 'Ficha de ALUNO SINTETICO TRES' })).toBeTruthy();
});

it('lays the batch out apart from the screen, prints it once and clears it after the print', async () => {
  const fetcher = vi.fn(async (url: string) =>
    Response.json(String(url).endsWith('/student-records') ? RECORDS : CLASSES),
  );
  vi.stubGlobal('fetch', fetcher);
  const reads = () =>
    fetcher.mock.calls.filter(([url]) => String(url).endsWith('/student-records')).length;
  const print = vi.fn();
  vi.stubGlobal('print', print);
  render(
    <GradebookYearContext.Provider value={YEAR}>
      <StudentRecordsPageV1 />
    </GradebookYearContext.Provider>,
  );
  const button = await screen.findByRole('button', { name: 'Imprimir lote · 3' });
  const before = reads();
  fireEvent.click(button);
  const paper = () => document.querySelector('body > .record-print');
  // What goes to paper is what the screen last read: printing reads nothing again.
  await waitFor(() => expect(paper()?.querySelectorAll('.record-sheet')).toHaveLength(3));
  expect(reads()).toBe(before);
  // While the sheets are prepared nothing else is sent to the printer.
  expect(screen.getByRole('button', { name: 'Imprimir ficha' }).hasAttribute('disabled')).toBe(
    true,
  );
  await waitFor(() => expect(print).toHaveBeenCalledTimes(1), { timeout: 20_000 });
  expect(document.documentElement.classList.contains('record-printing')).toBe(true);
  fireEvent(window, new Event('afterprint'));
  await waitFor(() => expect(paper()).toBeNull());
  expect(document.documentElement.classList.contains('record-printing')).toBe(false);
}, 30_000);

it('keeps the print buttons ready while the class is read and prints when it comes', async () => {
  let arrive = () => {};
  const arrived = new Promise<void>((resolve) => {
    arrive = resolve;
  });
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (!String(url).endsWith('/student-records')) return Response.json(CLASSES);
      await arrived;
      return Response.json(RECORDS);
    }),
  );
  vi.stubGlobal('print', vi.fn());
  render(
    <GradebookYearContext.Provider value={YEAR}>
      <StudentRecordsPageV1 />
    </GradebookYearContext.Provider>,
  );
  const batch = await screen.findByRole('button', { name: 'Imprimir lote' });
  expect(batch.hasAttribute('disabled')).toBe(false);
  expect(screen.getByRole('button', { name: 'Imprimir ficha' }).hasAttribute('disabled')).toBe(
    false,
  );
  fireEvent.click(batch);
  expect(document.querySelector('body > .record-print')).toBeNull();
  arrive();
  await waitFor(() =>
    expect(document.querySelectorAll('body > .record-print .record-sheet')).toHaveLength(3),
  );
  fireEvent(window, new Event('afterprint'));
}, 30_000);

it('reads the classes again when it was their reading that failed', async () => {
  let failing = true;
  const fetcher = vi.fn(async (url: string) => {
    if (String(url).endsWith('/student-records')) return Response.json(RECORDS);
    return failing ? new Response(null, { status: 503 }) : Response.json(CLASSES);
  });
  vi.stubGlobal('fetch', fetcher);
  render(
    <GradebookYearContext.Provider value={YEAR}>
      <StudentRecordsPageV1 />
    </GradebookYearContext.Provider>,
  );
  const retry = await screen.findByRole('button', { name: 'Tentar de novo' });
  failing = false;
  fireEvent.click(retry);
  expect(await screen.findByRole('button', { name: '6A' })).toBeTruthy();
  await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' });
});
