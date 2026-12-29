import type { ReactNode } from 'react';
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { StudentRecordsPageV1 } from '../../../src/features/gradebook/records/student-records-page-v1';
import {
  forgetStudentRecordsV1,
  readStampsV1,
} from '../../../src/features/gradebook/records/student-records-read-v1';
import { useStudentRecordsV1 } from '../../../src/features/gradebook/records/use-student-records-v1';
import { notifyLiveChangeV1 } from '../../../src/shared/live-data/live-refresh-v1';
import {
  GradebookYearContext,
  type GradebookYearContextValue,
} from '../../../src/platform/gradebook-year-context';
import type { StudentRecordsResponseV1 } from '../../../shared/gradebook-contracts/records/student-records-v1';
import { POINTS_V1 } from '../../support/year-points-v1';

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
type ReadyV1 = Extract<StudentRecordsResponseV1, { state: 'ready' }>;
const RECORDS: ReadyV1 = {
  contractVersion: 1,
  state: 'ready',
  year: 2026,
  stamp: '1',
  grades: '1',
  classGroup: { id: 10, label: '6A', name: '6º ANO A' },
  regime: [
    { maximumMilli: 30000, minimumMilli: 18000 },
    { maximumMilli: 30000, minimumMilli: 18000 },
    { maximumMilli: 40000, minimumMilli: 24000 },
  ],
  schoolDays: 200,
  students: [
    student(1, 'ALUNO SINTETICO UM', 'APROVADO DIRETO', 60000),
    student(2, 'ALUNO SINTETICO DOIS', 'REPROVADO PELO CONSELHO', 30000),
    student(3, 'ALUNO SINTETICO TRES', 'REPROVADO APÓS RECUPERAÇÃO', 40000),
  ],
};
const CLASSES = {
  transportVersion: 2,
  state: 'ready',
  context: { ...POINTS_V1, year: 2026, maxCouncilComponents: 2 },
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

const OTHER: ReadyV1 = {
  ...RECORDS,
  classGroup: { id: 11, label: '6B', name: '6º ANO B' },
  students: [student(4, 'ALUNO SINTETICO QUATRO', 'APROVADO DIRETO', 70000)],
};
type AskedV1 = { classId?: number; operation?: string };
/** The server: the classes of the year and, for each class, its sheets, its roster (what the
 * sheets say of who the students are) and the stamp of the data. `before` runs ahead of an answer
 * of the Ficha's route, to hold or fail it. */
function serverV1({
  sheets = [RECORDS],
  classes = sheets.map((item) => ({ id: item.classGroup.id, label: item.classGroup.label })),
  stamp = () => '1',
  grades = stamp,
  before = async () => undefined,
}: {
  sheets?: readonly ReadyV1[];
  classes?: readonly { id: number; label: string }[];
  stamp?: () => string;
  /** The stamp of the gradebook's tables alone; the same as `stamp` unless given. */
  grades?: () => string;
  before?: (asked: AskedV1) => Promise<Response | undefined>;
} = {}) {
  return vi.fn(async (url: string, init?: RequestInit) => {
    if (!String(url).endsWith('/student-records')) return Response.json({ ...CLASSES, classes });
    const asked = JSON.parse(String(init?.body)) as AskedV1;
    const held = await before(asked);
    if (held) return held;
    if (asked.operation === 'stamp')
      return Response.json({
        contractVersion: 1,
        state: 'stamp',
        stamp: stamp(),
        grades: grades(),
      });
    if (asked.operation === 'rosters')
      return Response.json({
        contractVersion: 1,
        state: 'rosters',
        year: 2026,
        stamp: grades(),
        classes: sheets.map((item) => ({
          classGroup: item.classGroup,
          students: item.students.map(({ id, name, situation }) => ({ id, name, situation })),
        })),
      });
    const read = sheets.find((item) => item.classGroup.id === asked.classId);
    if (!read) return Response.json({ contractVersion: 1, state: 'not-found' }, { status: 404 });
    if (asked.operation !== 'roster')
      return Response.json({ ...read, stamp: stamp(), grades: grades() });
    return Response.json({
      contractVersion: 1,
      state: 'roster',
      year: read.year,
      stamp: grades(),
      classGroup: read.classGroup,
      students: read.students.map(({ id, name, situation }) => ({ id, name, situation })),
    });
  });
}
/** How many times the Ficha's route was asked for an operation ('sheets': the sheets of a class). */
const askedV1 = (fetcher: ReturnType<typeof serverV1>, operation: string, classId?: number) =>
  fetcher.mock.calls.filter(([url, init]) => {
    if (!String(url).endsWith('/student-records')) return false;
    const asked = JSON.parse(String(init?.body)) as AskedV1;
    return (
      (asked.operation ?? 'sheets') === operation &&
      (classId === undefined || asked.classId === classId)
    );
  }).length;
const page = () =>
  render(
    <GradebookYearContext.Provider value={YEAR}>
      <StudentRecordsPageV1 />
    </GradebookYearContext.Provider>,
  );
/** A promise and what lets it go. */
function gateV1() {
  let open = () => {};
  const closed = new Promise<undefined>((resolve) => {
    open = () => resolve(undefined);
  });
  return { open, closed };
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  // Each test opens with nothing in the page's memory and no class chosen before.
  forgetStudentRecordsV1();
  window.sessionStorage.clear();
});

it('opens on a class, filters by situation, keeps the batch and shows the sheet of the student chosen', async () => {
  const fetcher = serverV1();
  vi.stubGlobal('fetch', fetcher);
  page();
  const list = await screen.findByRole('complementary', { name: 'Alunos' });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(3));
  // The first class of the year was read without a choice.
  expect(screen.getByRole('button', { name: '6A' }).getAttribute('aria-pressed')).toBe('true');
  expect(askedV1(fetcher, 'sheets', 10)).toBe(1);

  // The sheet of the first student, with what the school's records and the attendance brought.
  const sheet = await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' });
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

  // Every situation is there, each in its place (the year under way, the ways of passing and the
  // enrolments that end it; then what is still to decide and the ways of failing); only those some
  // student has are open. The ways of failing count together.
  const situations = screen.getByRole('group', { name: 'Situação' });
  const chips = within(situations).getAllByRole('button');
  expect(chips.map((item) => item.textContent)).toEqual([
    'Em curso0',
    'Aprovado direto1',
    'Aprovado pela recuperação0',
    'Aprovado pelo conselho0',
    'Assistido0',
    'Transferido0',
    'Desistente0',
    'Em recuperação0',
    'Aguardando conselho0',
    'Reprovado2',
    'Reprovado pelo regimento0',
    'Reprovado por N/C0',
    'Reprovado por falta0',
    'Não reprova0',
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

it('counts a special student apart, by the name the Desempenho gives it', async () => {
  const special: ReadyV1 = {
    ...RECORDS,
    students: [...RECORDS.students, student(5, 'ALUNO SINTETICO CINCO', 'APROVADO', 70000)],
  };
  vi.stubGlobal('fetch', serverV1({ sheets: [special] }));
  page();
  const list = await screen.findByRole('complementary', { name: 'Alunos' });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(4));
  const situations = screen.getByRole('group', { name: 'Situação' });
  const chips = within(situations).getAllByRole('button');
  // A rare one: after the others, only while some student has it.
  expect(chips.slice(-2).map((item) => item.textContent)).toEqual(['Não reprova1', 'Limpar']);
  fireEvent.click(chips.find((item) => item.title === 'Não reprova')!);
  expect(within(list).getAllByRole('listitem')).toHaveLength(1);
});

it('tells who missed the recovery (N/C) from who the Conselho failed for absence', async () => {
  const apart: ReadyV1 = {
    ...RECORDS,
    students: [
      student(5, 'ALUNO SINTETICO CINCO', 'REPROVADO POR NÃO COMPARECIMENTO', 50000),
      student(6, 'ALUNO SINTETICO SEIS', 'REPROVADO POR FALTA', 50000),
    ],
  };
  vi.stubGlobal('fetch', serverV1({ sheets: [apart] }));
  page();
  const list = await screen.findByRole('complementary', { name: 'Alunos' });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(2));
  const situations = screen.getByRole('group', { name: 'Situação' });
  const listed = () =>
    within(list)
      .getAllByRole('listitem')
      .map((item) => item.textContent);
  for (const [filter, name] of [
    ['Reprovado por N/C', 'ALUNO SINTETICO CINCO'],
    ['Reprovado por falta', 'ALUNO SINTETICO SEIS'],
  ] as const) {
    const chip = within(situations).getByTitle(filter);
    expect(chip.textContent).toBe(`${filter}1`);
    fireEvent.click(chip);
    expect(listed()).toEqual([expect.stringContaining(name)]);
    fireEvent.click(chip);
  }
});

it('lays the batch out apart from the screen, prints it once and clears it after the print', async () => {
  const fetcher = serverV1();
  vi.stubGlobal('fetch', fetcher);
  const print = vi.fn();
  vi.stubGlobal('print', print);
  page();
  const button = await screen.findByRole('button', { name: 'Imprimir lote · 3' });
  await waitFor(() => expect(button.hasAttribute('data-pending')).toBe(false));
  fireEvent.click(button);
  const paper = () => document.querySelector('body > .record-print');
  await waitFor(() => expect(paper()?.querySelectorAll('.record-sheet')).toHaveLength(3));
  // What is in memory with the stamp of now goes to paper as it is: only the stamp is asked.
  expect(askedV1(fetcher, 'stamp')).toBe(1);
  expect(askedV1(fetcher, 'sheets')).toBe(1);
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

it('reads again, before printing, the class whose data changed since it was read', async () => {
  let stamp = '1';
  const fetcher = serverV1({ stamp: () => stamp });
  vi.stubGlobal('fetch', fetcher);
  vi.stubGlobal('print', vi.fn());
  page();
  const button = await screen.findByRole('button', { name: 'Imprimir lote · 3' });
  await waitFor(() => expect(button.hasAttribute('data-pending')).toBe(false));
  stamp = '2';
  fireEvent.click(button);
  await waitFor(() =>
    expect(document.querySelectorAll('body > .record-print .record-sheet')).toHaveLength(3),
  );
  expect(askedV1(fetcher, 'sheets', 10)).toBe(2);
  fireEvent(window, new Event('afterprint'));
}, 30_000);

it('makes the print buttons wait, spinning, while the class is read, and frees them once it comes', async () => {
  const gate = gateV1();
  vi.stubGlobal('fetch', serverV1({ before: () => gate.closed }));
  vi.stubGlobal('print', vi.fn());
  page();
  const batch = await screen.findByRole('button', { name: /Imprimir lote/u });
  const one = screen.getByRole('button', { name: /Imprimir ficha/u });
  expect(batch.hasAttribute('data-pending')).toBe(true);
  expect(one.hasAttribute('data-pending')).toBe(true);
  // A press while the data comes prints nothing, then or later.
  fireEvent.click(batch);
  expect(document.querySelector('body > .record-print')).toBeNull();
  gate.open();
  const ready = await screen.findByRole('button', { name: 'Imprimir lote · 3' });
  await waitFor(() => expect(ready.hasAttribute('data-pending')).toBe(false));
  expect(document.querySelector('body > .record-print')).toBeNull();
  fireEvent.click(ready);
  await waitFor(() =>
    expect(document.querySelectorAll('body > .record-print .record-sheet')).toHaveLength(3),
  );
  fireEvent(window, new Event('afterprint'));
}, 30_000);

it('reads changed data again with nothing moving on screen and the print not held', async () => {
  let stamp = '1';
  let gate: ReturnType<typeof gateV1> | null = null;
  const fetcher = serverV1({
    stamp: () => stamp,
    before: async (asked) => (asked.operation === 'stamp' ? undefined : gate?.closed),
  });
  vi.stubGlobal('fetch', fetcher);
  page();
  const batch = await screen.findByRole('button', { name: 'Imprimir lote · 3' });
  await waitFor(() => expect(batch.hasAttribute('data-pending')).toBe(false));
  // The border of the first reading is done fading before anything else is read.
  const phase = () => document.querySelector('.reading-trace')?.getAttribute('data-phase');
  await waitFor(() => expect(phase()).toBe('idle'));
  // The data changed after the first reading, and the person comes back to the window: the page
  // reads again by itself.
  stamp = '2';
  gate = gateV1();
  window.dispatchEvent(new Event('focus'));
  await waitFor(() => expect(askedV1(fetcher, 'sheets')).toBe(2), { timeout: 4_000 });
  // No border drawn for a reading nobody asked for, and the print is not held by it: what goes to
  // paper is checked by the print itself.
  expect(phase()).toBe('idle');
  expect(batch.hasAttribute('data-pending')).toBe(false);
  gate.open();
  await waitFor(() => expect(batch.hasAttribute('data-pending')).toBe(false));
  expect(phase()).toBe('idle');
}, 30_000);

/** Every class of the year chosen and the sheets of both asked for, as with every report card on
 * screen; the gradebook's stamp is known before, as after the Desempenho opened. */
async function everySheetV1(fetcher: ReturnType<typeof serverV1>) {
  vi.stubGlobal('fetch', fetcher);
  await readStampsV1(2026);
  const hook = renderHook(() => useStudentRecordsV1(true), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <GradebookYearContext.Provider value={YEAR}>{children}</GradebookYearContext.Provider>
    ),
  });
  act(() => {
    hook.result.current.select('all');
    hook.result.current.need('10,11');
  });
  await waitFor(() => expect(askedV1(fetcher, 'sheets')).toBe(2));
  await waitFor(() => expect(hook.result.current.reading).toBe(false));
  return hook;
}
/** The person comes back to the window, and the check that follows has had its time. */
async function comesBackV1(fetcher: ReturnType<typeof serverV1>, stamps: number) {
  window.dispatchEvent(new Event('focus'));
  await waitFor(() => expect(askedV1(fetcher, 'stamp')).toBe(stamps), { timeout: 4_000 });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
  });
}

it('reads a class once when it reaches the memory while the reading of others waits its turn', async () => {
  const third: ReadyV1 = {
    ...RECORDS,
    classGroup: { id: 12, label: '6C', name: '6º ANO C' },
    students: [student(5, 'ALUNO SINTETICO CINCO', 'APROVADO DIRETO', 70000)],
  };
  const held = new Map([
    [10, gateV1()],
    [12, gateV1()],
  ]);
  const fetcher = serverV1({
    sheets: [RECORDS, OTHER, third],
    before: async (asked) =>
      asked.operation === undefined ? held.get(asked.classId!)?.closed : undefined,
  });
  vi.stubGlobal('fetch', fetcher);
  const hook = renderHook(() => useStudentRecordsV1(true), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <GradebookYearContext.Provider value={YEAR}>{children}</GradebookYearContext.Provider>
    ),
  });
  act(() => {
    hook.result.current.select('all');
    hook.result.current.need('12');
  });
  await waitFor(() => expect(askedV1(fetcher, 'sheets', 12)).toBe(1));
  // More classes asked for while 6C is on its way: 6A takes the other turn and 6B waits for one.
  act(() => hook.result.current.need('10,11,12'));
  await waitFor(() => expect(askedV1(fetcher, 'sheets', 10)).toBe(1));
  held.get(12)!.open();
  await waitFor(() => expect(askedV1(fetcher, 'sheets', 11)).toBe(1));
  held.get(10)!.open();
  await waitFor(() => expect(hook.result.current.reading).toBe(false));
  // 6C came in while it waited in line: it is not read a second time in its turn.
  expect(askedV1(fetcher, 'sheets', 12)).toBe(1);
}, 30_000);

it('reads the class on top again for the attendance alone only once its reading is minutes old', async () => {
  let stamp = '1';
  const fetcher = serverV1({ sheets: [RECORDS, OTHER], stamp: () => stamp, grades: () => '1' });
  await everySheetV1(fetcher);
  // A collector sent the diary: the marks are the same, and the sheets were just read.
  stamp = '2';
  await comesBackV1(fetcher, 2);
  expect(askedV1(fetcher, 'sheets')).toBe(2);
  // Minutes later, another diary: the class on top alone.
  const clock = Date.now.bind(Date);
  vi.spyOn(Date, 'now').mockImplementation(() => clock() + 5 * 60_000);
  stamp = '3';
  await comesBackV1(fetcher, 3);
  expect(askedV1(fetcher, 'sheets', 10)).toBe(2);
  expect(askedV1(fetcher, 'sheets', 11)).toBe(1);
  // The lists, which do not read the attendance, are not read again either.
  expect([askedV1(fetcher, 'rosters'), askedV1(fetcher, 'roster')]).toEqual([1, 0]);
}, 30_000);

it('reads every class drawn again when the marks changed', async () => {
  let stamp = '1';
  const fetcher = serverV1({ sheets: [RECORDS, OTHER], stamp: () => stamp });
  await everySheetV1(fetcher);
  stamp = '2';
  await comesBackV1(fetcher, 2);
  await waitFor(() => expect(askedV1(fetcher, 'sheets', 11)).toBe(2));
  expect(askedV1(fetcher, 'sheets', 10)).toBe(2);
}, 30_000);

it('reads the list of a class read again only with its sheets', async () => {
  let stamp = '1';
  const fetcher = serverV1({ sheets: [RECORDS, OTHER], stamp: () => stamp });
  await everySheetV1(fetcher);
  const lists = () => [askedV1(fetcher, 'rosters'), askedV1(fetcher, 'roster')];
  const before = lists();
  stamp = '2';
  await comesBackV1(fetcher, 2);
  await waitFor(() => expect(askedV1(fetcher, 'sheets', 11)).toBe(2));
  // Each class's list comes with its sheets: not asked for again on its own.
  expect(lists()).toEqual(before);
}, 30_000);

it('reads only the class on top again when nothing tells whether the data changed', async () => {
  let told = true;
  const fetcher = serverV1({
    sheets: [RECORDS, OTHER],
    before: async (asked) =>
      asked.operation === 'stamp' && !told ? new Response(null, { status: 503 }) : undefined,
  });
  await everySheetV1(fetcher);
  told = false;
  await comesBackV1(fetcher, 2);
  expect(askedV1(fetcher, 'sheets', 10)).toBe(2);
  expect(askedV1(fetcher, 'sheets', 11)).toBe(1);
}, 30_000);

it('keeps the class before on screen until the next one lists its students, then holds the place of its sheet', async () => {
  const roster = gateV1();
  const sheets = gateV1();
  const fetcher = serverV1({
    sheets: [RECORDS, OTHER],
    before: async (asked) => {
      if (asked.classId !== 11) return undefined;
      return asked.operation === 'roster' ? roster.closed : sheets.closed;
    },
  });
  vi.stubGlobal('fetch', fetcher);
  page();
  const list = await screen.findByRole('complementary', { name: 'Alunos' });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(3));
  await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' });
  const situations = screen.getByRole('group', { name: 'Situação' });
  const before = within(situations).getAllByRole('button');

  fireEvent.click(screen.getByRole('button', { name: '6B' }));
  // On its way: the students, the situations and the sheet of 6A stay, none a placeholder.
  expect(within(list).getAllByRole('listitem')).toHaveLength(3);
  expect(list.querySelector('.records-row--skeleton')).toBeNull();
  expect(within(situations).getAllByRole('button')).toEqual(before);
  expect(screen.getByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' })).toBeTruthy();

  // Who the students are comes first: the list and the counts change, the sheet's place waits.
  roster.open();
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(1));
  expect(within(situations).getAllByRole('button')).toEqual(before);
  expect(before.find((item) => item.title === 'Aprovado direto')?.textContent).toBe(
    'Aprovado direto1',
  );
  expect(before.find((item) => item.title === 'Reprovado')?.hasAttribute('disabled')).toBe(true);
  expect(screen.queryByRole('article')).toBeNull();
  expect(document.querySelector('.records-sheet-skeleton')).toBeTruthy();

  sheets.open();
  expect(
    await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO QUATRO' }),
  ).toBeTruthy();
}, 30_000);

it('shows a class seen before at once and reads it again only when the data changed', async () => {
  let stamp = '1';
  const fetcher = serverV1({ sheets: [RECORDS, OTHER], stamp: () => stamp });
  vi.stubGlobal('fetch', fetcher);
  page();
  await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' });
  fireEvent.click(screen.getByRole('button', { name: '6B' }));
  await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO QUATRO' });

  // Back to 6A: its students and its sheet at once, from memory, with only the stamp asked.
  const stamps = askedV1(fetcher, 'stamp');
  fireEvent.click(screen.getByRole('button', { name: '6A' }));
  expect(screen.getByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Imprimir lote · 3' })).toBeTruthy();
  await waitFor(() => expect(askedV1(fetcher, 'stamp')).toBeGreaterThan(stamps));
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(askedV1(fetcher, 'sheets', 10)).toBe(1);
  expect(askedV1(fetcher, 'roster', 10)).toBe(1);

  // The data changed: 6B comes from memory all the same, and is read again behind it.
  stamp = '2';
  fireEvent.click(screen.getByRole('button', { name: '6B' }));
  expect(screen.getByRole('article', { name: 'Ficha de ALUNO SINTETICO QUATRO' })).toBeTruthy();
  await waitFor(() => expect(askedV1(fetcher, 'sheets', 11)).toBe(2));
}, 30_000);

it('reads again what this browser changed in the Banco, whatever the stamp says', async () => {
  const fetcher = serverV1({ sheets: [RECORDS, OTHER] });
  vi.stubGlobal('fetch', fetcher);
  vi.stubGlobal('print', vi.fn());
  page();
  await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' });
  fireEvent.click(screen.getByRole('button', { name: '6B' }));
  await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO QUATRO' });
  // A decision of the Conselho, an import, a setting: the stamp only tells it seconds later.
  notifyLiveChangeV1('gradebook', { broadcast: false });
  fireEvent.click(screen.getByRole('button', { name: '6A' }));
  // What was read before stays on screen, and is read again behind it.
  expect(screen.getByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' })).toBeTruthy();
  await waitFor(() => expect(askedV1(fetcher, 'sheets', 10)).toBe(2));
  // Its list comes with the sheets: not asked for again on its own.
  expect(askedV1(fetcher, 'roster', 10)).toBe(1);
  // The print takes nothing from before the change either.
  const batch = screen.getByRole('button', { name: 'Imprimir lote · 3' });
  await waitFor(() => expect(batch.hasAttribute('data-pending')).toBe(false));
  notifyLiveChangeV1('gradebook', { broadcast: false });
  fireEvent.click(batch);
  await waitFor(() =>
    expect(document.querySelectorAll('body > .record-print .record-sheet')).toHaveLength(3),
  );
  expect(askedV1(fetcher, 'sheets', 10)).toBe(3);
  fireEvent(window, new Event('afterprint'));
}, 30_000);

it('lists the whole school from the rosters and reads only the sheets it shows or prints', async () => {
  const fetcher = serverV1({ sheets: [RECORDS, OTHER] });
  vi.stubGlobal('fetch', fetcher);
  vi.stubGlobal('print', vi.fn());
  page();
  await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' });
  // Nothing of the other class is read until it is asked for.
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(askedV1(fetcher, 'roster', 11)).toBe(0);
  fireEvent.click(screen.getByRole('button', { name: 'Todas' }));
  const list = screen.getByRole('complementary', { name: 'Alunos' });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(4));
  const batch = screen.getByRole('button', { name: 'Imprimir lote · 4' });
  await waitFor(() => expect(batch.hasAttribute('data-pending')).toBe(false));
  // Every student is listed and counted, and the sheets of 6B were not read for it.
  expect(askedV1(fetcher, 'sheets', 11)).toBe(0);

  // A student of the other class on top: its class's sheets are read then.
  fireEvent.click(within(list).getByRole('button', { name: /ALUNO SINTETICO QUATRO/u }));
  expect(
    await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO QUATRO' }),
  ).toBeTruthy();
  expect(askedV1(fetcher, 'sheets', 11)).toBe(1);
  expect(askedV1(fetcher, 'sheets', 10)).toBe(1);
}, 30_000);

it('opens on every class with one reading of the lists, the first class sheets asked for with it', async () => {
  const lists = gateV1();
  const third: ReadyV1 = {
    ...RECORDS,
    classGroup: { id: 12, label: '6C', name: '6º ANO C' },
    students: [student(5, 'ALUNO SINTETICO CINCO', 'APROVADO DIRETO', 70000)],
  };
  const fetcher = serverV1({
    sheets: [RECORDS, OTHER, third],
    before: (asked) => (asked.operation === 'rosters' ? lists.closed : Promise.resolve(undefined)),
  });
  vi.stubGlobal('fetch', fetcher);
  window.sessionStorage.setItem('ecossistema-view-v1:records-class:2026', JSON.stringify('all'));
  page();
  // The first student is on screen before the lists of the school arrive.
  await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' });
  expect(askedV1(fetcher, 'sheets')).toBe(1);
  lists.open();
  const list = screen.getByRole('complementary', { name: 'Alunos' });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(5));
  expect(askedV1(fetcher, 'rosters')).toBe(1);
  expect(askedV1(fetcher, 'roster')).toBe(0);
}, 30_000);

it('reads each class by itself when the lists of the year do not come', async () => {
  const fetcher = serverV1({
    sheets: [RECORDS, OTHER],
    before: async (asked) =>
      asked.operation === 'rosters'
        ? Response.json({ contractVersion: 1, state: 'invalid-request' }, { status: 400 })
        : undefined,
  });
  vi.stubGlobal('fetch', fetcher);
  window.sessionStorage.setItem('ecossistema-view-v1:records-class:2026', JSON.stringify('all'));
  page();
  const list = await screen.findByRole('complementary', { name: 'Alunos' });
  await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(4));
}, 30_000);

it('prints students whose sheets are not in memory yet, reading their classes first', async () => {
  const fetcher = serverV1({ sheets: [RECORDS, OTHER] });
  vi.stubGlobal('fetch', fetcher);
  vi.stubGlobal('print', vi.fn());
  page();
  await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' });
  fireEvent.click(screen.getByRole('button', { name: 'Todas' }));
  const batch = await screen.findByRole('button', { name: 'Imprimir lote · 4' });
  await waitFor(() => expect(batch.hasAttribute('data-pending')).toBe(false));
  expect(askedV1(fetcher, 'sheets', 11)).toBe(0);
  fireEvent.click(batch);
  await waitFor(() =>
    expect(document.querySelectorAll('body > .record-print .record-sheet')).toHaveLength(4),
  );
  expect(askedV1(fetcher, 'sheets', 11)).toBe(1);
  fireEvent(window, new Event('afterprint'));
}, 30_000);

it('finds the students of the other classes in a search, reading only the sheets of the one on top', async () => {
  const third: ReadyV1 = {
    ...RECORDS,
    classGroup: { id: 12, label: '6C', name: '6º ANO C' },
    students: [student(5, 'ALUNO SINTETICO CINCO', 'APROVADO DIRETO', 70000)],
  };
  const fetcher = serverV1({ sheets: [RECORDS, OTHER, third] });
  vi.stubGlobal('fetch', fetcher);
  page();
  await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' });
  fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar aluno' }), {
    target: { value: 'quatro' },
  });
  const list = screen.getByRole('complementary', { name: 'Alunos' });
  expect(await within(list).findByText('Outras turmas')).toBeTruthy();
  expect(await within(list).findByRole('button', { name: /ALUNO SINTETICO QUATRO/u })).toBeTruthy();
  // The only student found goes on top, with the sheets of its class; no other class's are read.
  expect(
    await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO QUATRO' }),
  ).toBeTruthy();
  expect(askedV1(fetcher, 'rosters')).toBe(1);
  expect(askedV1(fetcher, 'roster', 12)).toBe(0);
  expect(askedV1(fetcher, 'sheets', 12)).toBe(0);
}, 30_000);

it('starts reading the other classes for a search at its first click, before any key', async () => {
  const fetcher = serverV1({ sheets: [RECORDS, OTHER] });
  vi.stubGlobal('fetch', fetcher);
  page();
  await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' });
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(askedV1(fetcher, 'roster', 11)).toBe(0);
  act(() => screen.getByRole('searchbox', { name: 'Buscar aluno' }).focus());
  await waitFor(() => expect(askedV1(fetcher, 'roster', 11)).toBe(1));
  expect(askedV1(fetcher, 'sheets', 11)).toBe(0);
}, 30_000);

it('reads, with every report card on screen, the classes whose cards come near it and those right after, never the whole list', async () => {
  // Seven students in 6A, forty-five in 6B, then 6C: the first cards are drawn at once, the others
  // as they come near the screen; a class is read forty cards before it is reached.
  const many: ReadyV1 = {
    ...RECORDS,
    students: [1, 2, 3, 4, 5, 6, 7].map((id) =>
      student(id, `ALUNO SINTETICO ${id}`, 'APROVADO DIRETO', 70000),
    ),
  };
  const observed: { element: Element; callback: IntersectionObserverCallback }[] = [];
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private readonly callback: IntersectionObserverCallback) {}
      observe(element: Element) {
        observed.push({ element, callback: this.callback });
      }
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    },
  );
  window.sessionStorage.setItem('ecossistema-view-v1:records-kind', JSON.stringify('report'));
  window.sessionStorage.setItem(
    'ecossistema-view-v1:records-report',
    JSON.stringify({ mono: false, upTo: 3, printedOn: '', all: true }),
  );
  window.sessionStorage.setItem('ecossistema-view-v1:records-class:2026', JSON.stringify('all'));
  const second: ReadyV1 = {
    ...RECORDS,
    classGroup: { id: 11, label: '6B', name: '6º ANO B' },
    students: Array.from({ length: 45 }, (_, index) =>
      student(101 + index, `ALUNO SINTETICO B${index + 1}`, 'APROVADO DIRETO', 70000),
    ),
  };
  const third: ReadyV1 = { ...OTHER, classGroup: { id: 12, label: '6C', name: '6º ANO C' } };
  const fetcher = serverV1({ sheets: [many, second, third] });
  vi.stubGlobal('fetch', fetcher);
  page();
  await screen.findByRole('article', { name: 'Boletim de ALUNO SINTETICO 1' });
  await waitFor(() => expect(document.querySelectorAll('.records-reports__item')).toHaveLength(53));
  // 6B comes right after the cards on screen: it is read ahead. 6C is more than forty cards below.
  await waitFor(() => expect(askedV1(fetcher, 'sheets', 11)).toBe(1));
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(askedV1(fetcher, 'sheets', 10)).toBe(1);
  expect(askedV1(fetcher, 'sheets', 12)).toBe(0);
  const near = (id: string) => {
    const card = observed.find((item) => item.element.id === id)!;
    act(() =>
      card.callback(
        [{ isIntersecting: true, target: card.element } as unknown as IntersectionObserverEntry],
        {} as IntersectionObserver,
      ),
    );
  };
  // A card of 6B comes near: 6C, right after it, is read before its own card is reached.
  near('report-11:101');
  await waitFor(() => expect(askedV1(fetcher, 'sheets', 12)).toBe(1));
  near('report-12:4');
  expect(
    await screen.findByRole('article', { name: 'Boletim de ALUNO SINTETICO QUATRO' }),
  ).toBeTruthy();
  expect(askedV1(fetcher, 'sheets', 12)).toBe(1);
}, 30_000);

it('draws first the report cards on screen when their class is read, and the rest of it right after', async () => {
  window.sessionStorage.setItem('ecossistema-view-v1:records-kind', JSON.stringify('report'));
  window.sessionStorage.setItem(
    'ecossistema-view-v1:records-report',
    JSON.stringify({ mono: false, upTo: 3, printedOn: '', all: true }),
  );
  const many: ReadyV1 = {
    ...RECORDS,
    students: Array.from({ length: 20 }, (_, index) =>
      student(index + 1, `ALUNO SINTETICO ${index + 1}`, 'APROVADO DIRETO', 70000),
    ),
  };
  const gate = gateV1();
  vi.stubGlobal(
    'fetch',
    serverV1({
      sheets: [many],
      before: async ({ operation = 'sheets' }) =>
        operation === 'sheets' ? gate.closed : undefined,
    }),
  );
  page();
  await waitFor(() => expect(document.querySelectorAll('.records-reports__item')).toHaveLength(20));
  const cards = () => document.querySelectorAll('.report-card').length;
  const drawn = [cards()];
  const observer = new MutationObserver(() => {
    if (cards() !== drawn.at(-1)) drawn.push(cards());
  });
  observer.observe(document.body, { childList: true, subtree: true });
  gate.open();
  await waitFor(() => expect(cards()).toBe(20));
  observer.disconnect();
  // Three cards fit on this screen.
  expect(drawn).toEqual([0, 3, 20]);
});

it('tells the family in the Boletim what the Portal does while the Conselho has not voted', async () => {
  window.sessionStorage.setItem('ecossistema-view-v1:records-class:2026', '10');
  const waiting = {
    ...RECORDS,
    students: [student(1, 'ALUNO SINTETICO UM', 'AGUARDANDO CONSELHO', 57000)],
  };
  vi.stubGlobal('fetch', serverV1({ sheets: [waiting] }));
  page();
  // The Ficha and the list are the school's: they say who the Conselho still has to vote on.
  const sheet = await screen.findByRole('article', { name: /ALUNO SINTETICO UM/ });
  expect(sheet.querySelector('.record-seal strong')?.textContent).toBe('Aguardando conselho');
  fireEvent.click(screen.getByRole('tab', { name: 'Boletim' }));
  const card = await screen.findByRole('article', { name: 'Boletim de ALUNO SINTETICO UM' });
  expect(card.querySelector('.report-card__situation strong')?.textContent).toBe('EM RECUPERAÇÃO');
});

it('shows the selos of a report card once the Portal counts them, their place kept till then', async () => {
  const school = serverV1();
  const gate = gateV1();
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (!String(url).endsWith('/report-card-seals')) return school(url, init);
    await gate.closed;
    const { studentIds } = JSON.parse(String(init?.body)) as { studentIds: number[] };
    const seals = studentIds.map((studentId) => ({ studentId, seals: studentId + 4 }));
    return Response.json({ contractVersion: 1, state: 'ready', seals });
  });
  page();
  fireEvent.click(await screen.findByRole('tab', { name: 'Boletim' }));
  // The card is read and shown without waiting for the count: the line is there, unseen.
  const line = await waitFor(() => {
    const found = document.querySelector('.records-preview .report-card__seals');
    expect(found).not.toBeNull();
    return found!;
  });
  expect(line.getAttribute('aria-hidden')).toBe('true');
  gate.open();
  await waitFor(() => expect(line.textContent).toBe('5 selos Brilhante'));
  expect(line.getAttribute('aria-hidden')).toBe('false');
});

it('marks with the dot, in the Boletim, who did not do some assessment', async () => {
  window.sessionStorage.setItem('ecossistema-view-v1:records-class:2026', '10');
  const base = student(1, 'ALUNO SINTETICO UM', 'APROVADO DIRETO', 60000);
  const [component] = base.components as unknown as [{ terms: object[]; annual: object }];
  const partial = {
    ...base,
    components: [
      {
        ...component,
        terms: [{ ...component.terms[0], state: 'partial' }, ...component.terms.slice(1)],
        annual: { ...component.annual, state: 'partial' },
      },
    ] as unknown as [never],
  };
  vi.stubGlobal('fetch', serverV1({ sheets: [{ ...RECORDS, students: [partial] }] }));
  page();
  fireEvent.click(await screen.findByRole('tab', { name: 'Boletim' }));
  const card = await screen.findByRole('article', { name: 'Boletim de ALUNO SINTETICO UM' });
  expect(
    [...card.querySelectorAll('.report-table [data-partial]')].map((item) => item.textContent),
  ).toEqual(['20,0 (parcial)', '60,0 (parcial)']);
});

it('moves the report cards themselves between Um a um and Todos, with the click', async () => {
  window.sessionStorage.setItem('ecossistema-view-v1:records-class:2026', '10');
  vi.stubGlobal('fetch', serverV1());
  // Every card where a screen would have it: 300px from the one before.
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const at = [...document.querySelectorAll('.records-reports__item')].indexOf(this);
    return new DOMRect(0, Math.max(at, 0) * 300, 700, 250);
  });
  const moved: string[] = [];
  // Where each card leaves from, the shift at the head of its transform (a fading face has none).
  const animate = vi.fn(function (this: Element, frames: Keyframe[]) {
    const shift = /^translate\(([^)]*)\)/u.exec(String(frames[0]!.transform))?.[1];
    if (shift) moved.push(`${this.className}:${shift}`);
    return { finished: Promise.resolve() };
  });
  Object.defineProperty(Element.prototype, 'animate', { configurable: true, value: animate });
  try {
    page();
    fireEvent.click(await screen.findByRole('tab', { name: 'Boletim' }));
    await screen.findByRole('article', { name: 'Boletim de ALUNO SINTETICO UM' });
    fireEvent.click(screen.getByRole('radio', { name: 'Todos' }));
    // Already there and moving when the click ends: nothing waited for.
    expect(screen.getAllByRole('article', { name: /^Boletim de/u }).length).toBeGreaterThan(1);
    expect(moved.map((item) => item.replace(/^.*:/u, ''))).toEqual([
      '0px, 0px',
      '0px, -300px',
      '0px, -600px',
    ]);
    moved.length = 0;
    fireEvent.click(screen.getByRole('radio', { name: 'Um a um' }));
    expect(screen.getAllByRole('article', { name: /^Boletim de/u })).toHaveLength(1);
    expect(moved[0]).toBe('records-preview__paper:0px, 0px');
    expect(moved).toHaveLength(3);
  } finally {
    Reflect.deleteProperty(Element.prototype, 'animate');
    vi.restoreAllMocks();
  }
});

it('opens on the class chosen before, read together with the classes', async () => {
  window.sessionStorage.setItem('ecossistema-view-v1:records-class:2026', '11');
  const classes = gateV1();
  const sheets = serverV1({ sheets: [RECORDS, OTHER] });
  const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
    if (!String(url).endsWith('/student-records')) await classes.closed;
    return sheets(url, init);
  });
  vi.stubGlobal('fetch', fetcher);
  page();
  // Before the classes are in, the class kept is already asked for.
  await waitFor(() => expect(askedV1(sheets, 'sheets', 11)).toBe(1));
  classes.open();
  expect(
    await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO QUATRO' }),
  ).toBeTruthy();
  expect(screen.getByRole('button', { name: '6B' }).getAttribute('aria-pressed')).toBe('true');
  expect(askedV1(sheets, 'sheets', 10)).toBe(0);
}, 30_000);

it('says the session may not read when the server refuses, keeps nothing and reads again on request', async () => {
  let refused = false;
  const sheets = serverV1();
  const fetcher = vi.fn(async (url: string, init?: RequestInit) =>
    refused && String(url).endsWith('/student-records')
      ? new Response(null, { status: 403 })
      : sheets(url, init),
  );
  vi.stubGlobal('fetch', fetcher);
  page();
  await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' });
  // The session lost the area; the person comes back to the window.
  refused = true;
  window.dispatchEvent(new Event('focus'));
  const alert = await screen.findByRole('alert', {}, { timeout: 4_000 });
  expect(alert.textContent).toContain('Sua sessão não possui autorização para ler as fichas.');
  // Nothing read before stays on screen, and nothing waits spinning.
  expect(screen.queryByRole('article')).toBeNull();
  expect(screen.queryByText('ALUNO SINTETICO UM')).toBeNull();
  expect(screen.getByRole('button', { name: /Imprimir lote/u }).hasAttribute('data-pending')).toBe(
    false,
  );
  refused = false;
  fireEvent.click(within(alert).getByRole('button', { name: 'Tentar de novo' }));
  expect(await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' })).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
}, 30_000);

it('reads the classes again when it was their reading that failed', async () => {
  let failing = true;
  const sheets = serverV1();
  const fetcher = vi.fn(async (url: string, init?: RequestInit) =>
    failing && !String(url).endsWith('/student-records')
      ? new Response(null, { status: 503 })
      : sheets(url, init),
  );
  vi.stubGlobal('fetch', fetcher);
  page();
  const classes = screen.getByRole('group', { name: 'Turma' });
  // What is under the classes waits for them unseen, but not once they did not come.
  expect(classes.dataset.waiting).toBe('true');
  const retry = await screen.findByRole('button', { name: 'Tentar de novo' });
  expect(classes.dataset.waiting).toBeUndefined();
  failing = false;
  fireEvent.click(retry);
  expect(await screen.findByRole('button', { name: '6A' })).toBeTruthy();
  await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' });
});

it("dates the Ficha with the school's reference date and keeps a new one for everyone", async () => {
  const records = serverV1();
  const kept: unknown[] = [];
  const school = (referenceDate: string) =>
    Response.json({
      contractVersion: 1,
      state: 'ready',
      notice: '',
      size: 'medium',
      referenceDate,
    });
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      if (!String(url).endsWith('/report-card-notice')) return records(url, init);
      if (init?.method !== 'PUT') return school('2026-12-03');
      kept.push(JSON.parse(String(init.body)));
      return school('2026-12-04');
    }),
  );
  page();
  // The date another operator chose is the one on every Ficha.
  const sheet = await screen.findByRole('article', { name: 'Ficha de ALUNO SINTETICO UM' });
  await waitFor(() => expect(sheet.textContent).toContain('3 de dezembro de 2026'));
  const user = userEvent.setup();
  const day = screen.getByRole('spinbutton', { name: /^dia,/i });
  act(() => day.focus());
  await user.keyboard('04{Tab}');
  await waitFor(() => expect(sheet.textContent).toContain('4 de dezembro de 2026'));
  // Kept for the school, alone: the notice is not sent again with it.
  expect(kept).toEqual([{ contractVersion: 1, referenceDate: '2026-12-04' }]);
});
