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

  // Every situation is there, each in its place; only those some student has are open. The ways of
  // failing count together, the previous Conselho's included (BN-DEC-070).
  const situations = screen.getByRole('group', { name: 'Situação' });
  const chips = within(situations).getAllByRole('button');
  expect(chips.map((item) => item.textContent)).toEqual([
    'Em curso0',
    'Em recuperação0',
    'Aprovado direto1',
    'Aprovado pela recuperação0',
    'Aprovado pelo conselho0',
    'Reprovado2',
    'Reprovado pelo regimento0',
    'Reprovado por falta0',
    'Assistido0',
    'Transferido0',
    'Desistente0',
    'Limpar',
  ]);
  expect(chips.filter((item) => !item.hasAttribute('disabled')).map((item) => item.title)).toEqual([
    'Aprovado direto',
    'Reprovado',
  ]);
  const clear = within(situations).getByRole('button', { name: 'Limpar' });
  expect(clear.hasAttribute('disabled')).toBe(true);
  fireEvent.click(chips.find((item) => item.title === 'Aprovado direto')!);
  expect(within(list).getAllByRole('listitem')).toHaveLength(1);
  // Limpar takes off every situation chosen: the whole class again.
  fireEvent.click(clear);
  expect(within(list).getAllByRole('listitem')).toHaveLength(3);
  expect(chips.some((item) => item.getAttribute('aria-pressed') === 'true')).toBe(false);
  expect(clear.hasAttribute('disabled')).toBe(true);
  fireEvent.click(chips.find((item) => item.title === 'Reprovado')!);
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

it('makes the print buttons wait, spinning, while the class is read, and frees them once it comes', async () => {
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
  const batch = await screen.findByRole('button', { name: /Imprimir lote/u });
  const one = screen.getByRole('button', { name: /Imprimir ficha/u });
  expect(batch.hasAttribute('data-pending')).toBe(true);
  expect(one.hasAttribute('data-pending')).toBe(true);
  // A press while the data comes prints nothing, then or later.
  fireEvent.click(batch);
  expect(document.querySelector('body > .record-print')).toBeNull();
  arrive();
  const ready = await screen.findByRole('button', { name: 'Imprimir lote · 3' });
  expect(ready.hasAttribute('data-pending')).toBe(false);
  expect(document.querySelector('body > .record-print')).toBeNull();
  fireEvent.click(ready);
  await waitFor(() =>
    expect(document.querySelectorAll('body > .record-print .record-sheet')).toHaveLength(3),
  );
  fireEvent(window, new Event('afterprint'));
}, 30_000);

it('reads changed data again with nothing moving on screen, the print waiting until it is in', async () => {
  let release = () => {};
  let reads = 0;
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!String(url).endsWith('/student-records')) return Response.json(CLASSES);
      const body = JSON.parse(String(init?.body)) as { operation?: string };
      // The data changed after the first reading.
      if (body.operation === 'stamp')
        return Response.json({ contractVersion: 1, state: 'stamp', stamp: '2' });
      reads++;
      if (reads === 1) return Response.json(RECORDS);
      await new Promise<void>((resolve) => {
        release = resolve;
      });
      return Response.json({ ...RECORDS, stamp: '2' });
    }),
  );
  render(
    <GradebookYearContext.Provider value={YEAR}>
      <StudentRecordsPageV1 />
    </GradebookYearContext.Provider>,
  );
  const batch = await screen.findByRole('button', { name: 'Imprimir lote · 3' });
  await waitFor(() => expect(batch.hasAttribute('data-pending')).toBe(false));
  // The border of the first reading is done fading before anything else is read.
  const phase = () => document.querySelector('.reading-trace')?.getAttribute('data-phase');
  await waitFor(() => expect(phase()).toBe('idle'));
  // The person comes back to the window: the page reads again by itself.
  window.dispatchEvent(new Event('focus'));
  await waitFor(() => expect(reads).toBe(2), { timeout: 4_000 });
  // No border drawn for a reading nobody asked for; the print waits for it.
  expect(document.querySelector('.reading-trace')?.getAttribute('data-phase')).toBe('idle');
  expect(batch.hasAttribute('data-pending')).toBe(true);
  release();
  await waitFor(() => expect(batch.hasAttribute('data-pending')).toBe(false));
  expect(document.querySelector('.reading-trace')?.getAttribute('data-phase')).toBe('idle');
}, 30_000);

it('keeps the class before on screen while another is read: only the data changes when it comes', async () => {
  let arrive = () => {};
  const arrived = new Promise<void>((resolve) => {
    arrive = resolve;
  });
  const other: StudentRecordsResponseV1 = {
    ...RECORDS,
    classGroup: { id: 11, label: '6B', name: '6º ANO B' },
    students: [student(4, 'ALUNO SINTETICO QUATRO', 'APROVADO DIRETO', 70000)],
  };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!String(url).endsWith('/student-records'))
        return Response.json({
          ...CLASSES,
          classes: [
            { id: 10, label: '6A' },
            { id: 11, label: '6B' },
          ],
        });
      const { classId } = JSON.parse(String(init?.body)) as { classId: number };
      if (classId === 10) return Response.json(RECORDS);
      await arrived;
      return Response.json(other);
    }),
  );
  render(
    <GradebookYearContext.Provider value={YEAR}>
      <StudentRecordsPageV1 />
    </GradebookYearContext.Provider>,
  );
  const list = await screen.findByRole('complementary', { name: 'Alunos' });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(3));
  const situations = screen.getByRole('group', { name: 'Situação' });
  const before = within(situations).getAllByRole('button');

  fireEvent.click(screen.getByRole('button', { name: '6B' }));
  // On its way: the students, the situations and the sheet of 6A stay, none a placeholder.
  expect(within(list).getAllByRole('listitem')).toHaveLength(3);
  expect(list.querySelector('.records-row--skeleton')).toBeNull();
  expect(within(situations).getAllByRole('button')).toEqual(before);
  expect(screen.getByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' })).toBeTruthy();

  arrive();
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(1));
  expect(screen.getByRole('article', { name: 'Ficha de ALUNO SINTETICO QUATRO' })).toBeTruthy();
  // The same buttons, in the same places, with the new counts.
  expect(within(situations).getAllByRole('button')).toEqual(before);
  expect(before.find((item) => item.title === 'Aprovado direto')?.textContent).toBe(
    'Aprovado direto1',
  );
  expect(before.find((item) => item.title === 'Reprovado')?.hasAttribute('disabled')).toBe(true);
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
