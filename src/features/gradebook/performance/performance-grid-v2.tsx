import {
  createContext,
  memo,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Chip } from '@heroui/react';
import { CellButtonV1 } from '../../../shared/ui/cell-button-v1';
import { useGridNavigationV1 } from '../../../shared/ui/grid-navigation-v1';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import '../../student-portal-admin/shared/student-avatar-v1.css';
import {
  AWAITING_COUNCIL_V2,
  type PerformanceCellV2,
  type PerformancePeriodV2,
  type PerformanceRowV2,
} from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';

interface PerformanceGridColumnV2 {
  readonly key: string;
  readonly label: string;
  readonly title: string;
  readonly offerId: number;
  /** Its values are fields typed in place, not a button that opens the student. */
  readonly field?: boolean;
}
interface PerformanceGridRowV2 {
  readonly student: PerformanceRowV2['student'];
  readonly values: readonly ReactNode[];
  /** Per value column, whether this student is below the minimum there. */
  readonly below?: readonly boolean[];
  /** The year's result in words ("APROVADO DIRETO"), when the grid is of the whole year: it takes
   * the place of the enrolment status in the student's chip. */
  readonly annual?: string | null;
  /** The colour of the line by its marks (`trimesterToneV2`), null with none that says something;
   * undefined, the line takes the colour of the chip. */
  readonly tone?: string | null;
}
type PerformanceGridPhotoV2 = (student: PerformanceRowV2['student']) => ReactNode;
const STATUS_TONE: Record<Exclude<PerformanceRowV2['student']['status'], null>, string> = {
  1: 'special',
  2: 'assisted',
  3: 'withdrawn',
  4: 'transferred',
  5: 'deceased',
  7: 'origin',
};
/** The academic year of the grids below it; with it each row shows the student's photo. */
export const PerformanceGridYearV2 = createContext<number | null>(null);
/** Where the period bar sticks while it is on screen, or null: the pinned header goes under it. */
export const PerformanceGridBarV2 = createContext<number | null>(null);

/** Value columns start after number and student. */
const FIXED_COLUMNS = 2;
/** How far the marks are dragged, in px, to cover the situation under the name. */
const SITUATION_WIDTH = 120;
const byName = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });

/** The colour of a year's result: each way of passing its own, yellow for recovery pending (no
 * other result is yellow), magenta for waiting for the Conselho, red for failing, grey for the year
 * still under way. A result that is none of these keeps the enrolment status' colour. */
function annualTone(annual: string): string | null {
  if (annual === 'APROVADO PELA RECUPERAÇÃO') return 'approved-recovery';
  if (annual === 'APROVADO PELO CONSELHO') return 'approved-council';
  if (annual.startsWith('APROVADO')) return 'regular';
  if (annual.startsWith('REPROVADO')) return 'withdrawn';
  if (annual === 'EM RECUPERAÇÃO') return 'recovery';
  if (annual === AWAITING_COUNCIL_V2) return 'council';
  return annual === 'EM CURSO' ? 'deceased' : null;
}
/** The colour of a line by the marks in it, the first that applies: red with one below the minimum
 * (or an N/C), yellow with one still to come or not done, green with the rest. */
const MARK_TONES_V2: readonly (readonly [tone: string, marks: readonly string[]])[] = [
  ['withdrawn', ['below', 'no-show']],
  ['recovery', ['recovery-pending', 'not-done']],
  ['regular', ['at-or-above', 'above']],
];
/** The colour of a line by its marks; none without a mark that says something. */
export const marksToneV2 = (marks: readonly string[]): string | null =>
  MARK_TONES_V2.find(([, names]) => marks.some((mark) => names.includes(mark)))?.[0] ?? null;
/** What a grade says of itself for `marksToneV2`: its level or, with none, its state. */
export const cellMarkV2 = (cell: PerformanceCellV2): string =>
  cell.level === 'not-classified' ? cell.state : cell.level;
/** The colour of a student's line in a trimester: that of its marks, not of the year's result. In the
 * year, or for a student whose enrolment decides it (transferred, withdrawn...), the line keeps
 * following the chip. */
export const trimesterToneV2 = (
  period: PerformancePeriodV2,
  student: PerformanceRowV2['student'],
  marks: readonly string[],
): string | null | undefined =>
  period === 'annual' || !student.indicatorEligible ? undefined : marksToneV2(marks);
/** A component's year in the colours of the year's results: passed outright, by the recovery or
 * by the Conselho (its total raised), recovery still to come or lost; none while it has no total. */
export function componentToneV2(
  total: PerformanceCellV2 | undefined,
  recovery: PerformanceCellV2 | undefined,
): string | null {
  if (total?.councilTotalMilli !== undefined) return 'approved-council';
  const tone = total ? marksToneV2([cellMarkV2(total)]) : null;
  return tone === 'withdrawn' ? (recoveryToneV2(recovery) ?? tone) : tone;
}
/** A component's year after its recovery (`total`): passed by it, still to come or lost. */
export function recoveryToneV2(total: PerformanceCellV2 | undefined): string | null {
  const after = total ? marksToneV2([cellMarkV2(total)]) : null;
  return after === 'regular' ? 'approved-recovery' : after;
}
/** A student's result of the year in its chip, with the colours of the grid's: none while the
 * year is still under way. */
export function YearResultChipV2({ result }: Readonly<{ result: string | null }>) {
  if (result === null || result === 'EM CURSO') return null;
  const label = result.charAt(0) + result.slice(1).toLocaleLowerCase('pt-BR');
  return (
    <Chip
      size="sm"
      variant="soft"
      aria-label={`Resultado final: ${label}`}
      className={`performance-status-chip performance-status-chip--${annualTone(result) ?? 'regular'} performance-result-chip`}
    >
      <Chip.Label className="whitespace-nowrap">{label}</Chip.Label>
    </Chip>
  );
}
/** Beside the year's result: the previous year's Conselho had approved the student. */
export function PreviousCouncilChipV2() {
  return (
    <Chip
      size="sm"
      variant="soft"
      className="performance-status-chip performance-status-chip--recovery performance-result-chip"
    >
      <Chip.Label className="whitespace-nowrap">Conselho anterior</Chip.Label>
    </Chip>
  );
}
/** The student's chip: the year's result when the grid has it, the enrolment status otherwise. */
function statusChip(row: PerformanceGridRowV2): {
  label: string;
  tone: string;
  /** Says something of its own: a student simply under way leaves the line white. */
  telling: boolean;
} {
  const { student, annual } = row;
  const status = student.status === null ? 'regular' : STATUS_TONE[student.status];
  if (!annual)
    return { label: student.statusLabel, tone: status, telling: student.status !== null };
  return {
    label: annual.charAt(0) + annual.slice(1).toLocaleLowerCase('pt-BR'),
    tone: annualTone(annual) ?? status,
    telling: annual !== 'EM CURSO',
  };
}

type PerformanceGridHeaderV2 = {
  readonly id: string;
  readonly label: string;
  readonly width: number;
};
type PerformanceGridOrderedRowV2 = PerformanceGridRowV2 & {
  readonly id: number;
  readonly position: number;
};

/** One student's line. Memoized: it renders again only when its own data or the columns change. */
const PerformanceGridLineV2 = memo(function PerformanceGridLineV2({
  row,
  headers,
  columns,
  open,
  academicYear,
  gridId,
  photo,
}: {
  readonly row: PerformanceGridOrderedRowV2;
  readonly headers: readonly PerformanceGridHeaderV2[];
  readonly columns: readonly PerformanceGridColumnV2[];
  readonly open: (studentId: number, offerId?: number) => void;
  readonly academicYear: number | null;
  readonly gridId: string;
  readonly photo?: PerformanceGridPhotoV2;
}) {
  const studentName = `${gridId}-${row.id}-student`;
  const chip = statusChip(row);
  const ownTone = row.tone !== undefined;
  return (
    <tr
      role="row"
      tabIndex={-1}
      data-slot="table-row"
      data-key={row.id}
      data-situation={ownTone ? (row.tone ?? undefined) : chip.tone}
      data-tinted={(ownTone ? row.tone !== null : chip.telling) || undefined}
      aria-labelledby={studentName}
      className="table__row performance-line performance-grid__row"
    >
      {headers.map((header, column) => {
        const index = column - FIXED_COLUMNS;
        let content: ReactNode;
        if (header.id === 'number') {
          // The photo beside the number, so it can stay in view while the name slides away.
          content = (
            <span className="flex items-center gap-[3px]">
              <span className="performance-grid__number tabular-nums text-muted">
                {row.position}
              </span>
              {academicYear === null ? (
                photo?.(row.student)
              ) : (
                <LinkedStudentPhotoAvatarV1
                  decorative
                  size="sm"
                  className="pa-student-avatar performance-grid__photo size-7 shrink-0"
                  fallbackTone={row.student.id % 6}
                  subject={{ source: 'gradebook', academicYear, studentIds: [row.student.id] }}
                />
              )}
            </span>
          );
        } else if (header.id === 'student') {
          content = (
            <span className="performance-grid__student">
              <CellButtonV1
                id={studentName}
                tabIndex={-1}
                className="h-auto min-h-0 max-w-full justify-start whitespace-normal break-words rounded-md px-1 py-0 text-left text-xs leading-3.5"
                onClick={() => open(row.student.id)}
              >
                {row.student.name}
              </CellButtonV1>
              <Chip
                size="sm"
                variant="soft"
                // Approved by the previous year's Conselho: a dot beside the situation, all year.
                aria-label={
                  row.student.previousCouncil
                    ? `${chip.label}, aprovado pelo conselho anterior`
                    : chip.label
                }
                data-previous-council={row.student.previousCouncil}
                className={`performance-status-chip performance-status-chip--${chip.tone}`}
              >
                <Chip.Label className="whitespace-nowrap">{chip.label}</Chip.Label>
              </Chip>
            </span>
          );
        } else if (columns[index]!.field) {
          content = row.values[index];
        } else {
          content = (
            <CellButtonV1
              tabIndex={-1}
              className="performance-mark-button min-h-6 h-auto w-full min-w-0 px-0 py-0 text-xs"
              aria-label={`${row.student.name}, ${columns[index]!.title}`}
              onClick={() => open(row.student.id, columns[index]!.offerId)}
            >
              {row.values[index]}
            </CellButtonV1>
          );
        }
        return (
          <td
            key={header.id}
            role={header.id === 'student' ? 'rowheader' : 'gridcell'}
            tabIndex={-1}
            data-slot="table-cell"
            className={`table__cell performance-grid__cell py-0.5 ${header.id === 'student' ? 'px-1' : 'px-0.5'}${header.id === 'number' ? ' performance-grid__lead' : ''}`}
          >
            {content}
          </td>
        );
      })}
    </tr>
  );
});

/**
 * The grade matrix of the four lenses: a native table with HeroUI's table classes and React Aria's
 * grid keyboard (useGridNavigationV1). React Aria's Table ran its per-cell hooks for about 500
 * cells, which made each trimester switch and the hover slower. Memoized: the matrix renders again
 * only when its own columns, rows or callbacks change.
 */
export const PerformanceGridV2 = memo(function PerformanceGridV2({
  columns,
  rows,
  open,
  focusOffer,
  label,
  photo,
}: {
  readonly columns: readonly PerformanceGridColumnV2[];
  readonly rows: readonly PerformanceGridRowV2[];
  readonly open: (studentId: number, offerId?: number) => void;
  readonly focusOffer?: (offerId: number) => void;
  readonly label: string;
  /** What stands beside the number where there is no academic year to take the photos from. */
  readonly photo?: PerformanceGridPhotoV2;
}) {
  const academicYear = useContext(PerformanceGridYearV2);
  const barTop = useContext(PerformanceGridBarV2);
  const headers = useMemo(
    () => [
      { id: 'number', label: 'Nº', width: 56 },
      { id: 'student', label: 'Aluno', width: 198 },
      ...columns.map((column) => ({
        id: `value-${column.key}`,
        label: column.label,
        width: column.label.length > 5 ? 112 : 44,
      })),
    ],
    [columns],
  );
  // Shown in alphabetical order and counted from 1 over what is listed; the number and the
  // order of the source spreadsheet stay where they are stored.
  const ordered = useMemo(
    () =>
      [...rows]
        .sort((a, b) => byName.compare(a.student.name, b.student.name))
        .map((row, index) => ({ ...row, id: row.student.id, position: index + 1 })),
    [rows],
  );
  const below = useMemo(
    () => new Map(ordered.map((row) => [String(row.student.id), row.below ?? []])),
    [ordered],
  );
  const gridId = useId();
  const navigation = useGridNavigationV1();

  const root = useRef<HTMLDivElement | null>(null);
  const pin = useRef<HTMLDivElement | null>(null);
  /** Whether the pinned copy is on screen. Kept out of React: a scroll never re-renders the grid. */
  const pinned = useRef(false);
  const hovered = useRef<{ row: string | null; column: number }>({ row: null, column: -1 });

  /** The header cells of one column: the table's own and the pinned copy's. */
  const headCells = (index: number) =>
    [
      root.current?.querySelector('thead tr')?.children[index],
      pin.current?.firstElementChild?.children[index],
    ].filter((cell): cell is Element => cell !== undefined && cell !== null);
  const markBelow = (row: string | null) => {
    const flags = row === null ? [] : (below.get(row) ?? []);
    columns.forEach((_, index) =>
      headCells(index + FIXED_COLUMNS).forEach((cell) =>
        cell.toggleAttribute('data-below', flags[index] === true),
      ),
    );
  };
  /** The cells of the column under the pointer, its headers included, so the next column clears
   * only those. */
  const marked = useRef<HTMLElement[]>([]);
  const markColumn = (column: number) => {
    marked.current.forEach((cell) => delete cell.dataset.colHover);
    marked.current = [];
    if (column < FIXED_COLUMNS) return;
    const lines = [...(root.current?.querySelector('tbody')?.rows ?? [])];
    for (const cell of [...headCells(column), ...lines.map((line) => line.cells[column])]) {
      if (!(cell instanceof HTMLElement)) continue;
      cell.dataset.colHover = '';
      marked.current.push(cell);
    }
  };
  const point = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const cell = (event.target as Element).closest<HTMLTableCellElement>('td, th');
    const line = cell?.closest<HTMLTableRowElement>('tbody tr') ?? null;
    const next = { row: line?.dataset.key ?? null, column: cell?.cellIndex ?? -1 };
    if (next.row !== hovered.current.row) markBelow(next.row);
    if (next.column !== hovered.current.column) markColumn(next.column);
    hovered.current = next;
  };
  const leave = () => {
    hovered.current = { row: null, column: -1 };
    markBelow(null);
    markColumn(-1);
  };
  /** A click anywhere on the number, the photo, the name or the situation opens the student, as
   * the name does: the name stays its button for the keyboard. */
  const openStudent = (event: MouseEvent<HTMLTableElement>) => {
    const target = event.target as Element;
    const cell = target.closest<HTMLTableCellElement>('tbody td');
    if (!cell || cell.cellIndex >= FIXED_COLUMNS || target.closest('button')) return;
    const key = Number(cell.parentElement?.dataset.key);
    const line = ordered.find((item) => item.id === key);
    if (line) open(line.student.id);
  };

  /** The width of a column of marks for the room the table has (`--performance-mark`): what is
   * left after about 20rem for the number and the name, shared among the columns, from 2.75rem to
   * 4rem; and the lower lines of a computer from 40rem (`data-wide`). Set when the width or the
   * columns change, never at each layout of the page. */
  const sizeColumns = () => {
    const grid = root.current;
    if (!grid) return;
    const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const width = grid.clientWidth;
    const share = (width - 20 * rem) / Math.max(1, columns.length);
    grid.style.setProperty(
      '--performance-mark',
      `${Math.min(4 * rem, Math.max(2.75 * rem, share))}px`,
    );
    grid.toggleAttribute('data-wide', width >= 40 * rem);
  };
  const sizeLatest = useRef(sizeColumns);
  useLayoutEffect(() => {
    sizeLatest.current = sizeColumns;
    sizeColumns();
  }, [columns.length]);
  /** Gives each column of the pinned copy the width of the table's own: all reads, then writes. */
  const measure = () => {
    const head = root.current?.querySelector('.table__scroll-container thead');
    const track = pin.current?.firstElementChild as HTMLElement | null | undefined;
    if (!head || !track) return;
    const cells = [...(head.querySelector('tr')?.children ?? [])];
    const widths = cells.map((cell) => cell.getBoundingClientRect().width);
    track.style.width = `${head.getBoundingClientRect().width}px`;
    [...track.children].forEach((item, index) => {
      (item as HTMLElement).style.width = `${widths[index] ?? 0}px`;
    });
  };
  /** Places the pinned copy over the table under the shell's top bar, or hides it. */
  const align = (remeasure: boolean) => {
    const scroller = root.current?.querySelector<HTMLElement>('.table__scroll-container');
    const head = scroller?.querySelector('thead');
    const copy = pin.current;
    if (!scroller || !head || !copy) return;
    // Under whatever stays on top of the page: the shell's top bar, under it the area's tabs and,
    // in the grades, the period bar.
    const top = Math.max(
      0,
      ...[
        ...document.querySelectorAll(
          '.shell-topbar, .shell-areabar:not(:empty), .performance-period-bar',
        ),
      ].map((bar) => bar.getBoundingClientRect().bottom),
    );
    const box = scroller.getBoundingClientRect();
    const line = head.getBoundingClientRect();
    // The situation has slid away with the name: the photo takes a ring in its colour.
    root.current?.toggleAttribute('data-photo-only', scroller.scrollLeft > SITUATION_WIDTH);
    const shown = line.height > 0 && line.top < top && box.bottom - line.height * 2 > top;
    const appearing = shown && !pinned.current;
    pinned.current = shown;
    copy.hidden = !shown;
    if (!shown) return;
    if (appearing || remeasure) measure();
    copy.style.top = `${top}px`;
    copy.style.left = `${box.left}px`;
    copy.style.width = `${box.width}px`;
    (copy.firstElementChild as HTMLElement | null)?.style.setProperty(
      '--performance-scroll',
      `${scroller.scrollLeft}px`,
    );
    if (appearing) markBelow(hovered.current.row);
  };
  const alignLatest = useRef(align);
  useEffect(() => {
    alignLatest.current = align;
  });
  useEffect(() => {
    // At most once a frame, however many scroll events the phone sends.
    let frame = 0;
    let remeasure = false;
    const schedule = (sizes: boolean) => {
      remeasure ||= sizes;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const sized = remeasure;
        remeasure = false;
        if (sized) sizeLatest.current();
        alignLatest.current(sized);
      });
    };
    const onScroll = () => schedule(false);
    const onResize = () => schedule(true);
    const scroller = root.current?.querySelector('.table__scroll-container');
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onResize);
    if (scroller) observer?.observe(scroller);
    // The marks' width follows the table's own.
    if (root.current) observer?.observe(root.current);
    // Captured: on a computer the page scrolls inside the sheet, not the window.
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('resize', onResize);
    alignLatest.current(true);
    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('resize', onResize);
    };
  }, []);
  // New columns, labels or rows: the copy on screen takes their widths and marks again. `headers`
  // follows the columns; `below` follows the rows.
  useLayoutEffect(() => {
    if (!pinned.current) return;
    align(true);
    markBelow(hovered.current.row);
  }, [headers, below]);
  // The period bar comes or goes only after the scroll that moved it was aligned: the copy moves
  // under it, or back up, before the page is painted.
  useLayoutEffect(() => {
    align(false);
  }, [barTop]);

  return (
    <div
      ref={root}
      className="performance-grid min-w-0"
      onPointerOver={point}
      onPointerLeave={leave}
    >
      {typeof document === 'undefined'
        ? null
        : createPortal(
            <div ref={pin} className="performance-grid-pin" aria-hidden="true" hidden>
              <div className="performance-grid-pin__track">
                {headers.map((header) => (
                  <span
                    key={header.id}
                    className={
                      header.id.startsWith('value-') ? 'performance-grid-pin__value' : undefined
                    }
                  >
                    <span>{header.label}</span>
                  </span>
                ))}
              </div>
            </div>,
            document.body,
          )}
      <div className="table-root table-root--primary min-w-0" data-slot="table">
        <div
          className="table__scroll-container max-w-full overflow-x-auto rounded-xl border border-separator"
          data-slot="table-scroll-container"
        >
          <table
            ref={navigation.ref}
            role="grid"
            aria-label={label}
            data-slot="table-content"
            className="table__content w-full text-xs"
            style={{ minWidth: headers.reduce((sum, col) => sum + col.width, 0) }}
            onFocus={navigation.onFocus}
            onBlur={navigation.onBlur}
            onKeyDown={navigation.onKeyDown}
            // The number, the photo and the situation widen the name's button for the pointer; the
            // keyboard reaches the student through that button, in the grid's own navigation.
            onClick={openStudent}
          >
            <thead data-slot="table-header" className="table__header">
              <tr role="row">
                {headers.map((header, index) => {
                  const column = columns.find((item) => `value-${item.key}` === header.id);
                  // A component's column opens its assessments when the page offers that.
                  let title: ReactNode =
                    header.id === 'number' ? (
                      <span className="performance-grid__number">{header.label}</span>
                    ) : (
                      header.label
                    );
                  if (column)
                    title = focusOffer ? (
                      <button
                        type="button"
                        // With no rows the grid has no keys and each header button takes Tab.
                        tabIndex={ordered.length === 0 ? undefined : -1}
                        title={column.title}
                        aria-label={`Ver avaliações de ${column.title}`}
                        onClick={() => focusOffer(column.offerId)}
                        className="w-full whitespace-normal break-words text-center font-semibold outline-none focus-visible:ring-2 focus-visible:ring-focus"
                      >
                        {column.label}
                      </button>
                    ) : (
                      <span
                        title={column.title}
                        className="block w-full whitespace-normal break-words text-center font-semibold"
                      >
                        {column.label}
                      </span>
                    );
                  return (
                    <th
                      key={header.id}
                      role="columnheader"
                      aria-colindex={index + 1}
                      tabIndex={-1}
                      data-slot="table-column"
                      data-key={header.id}
                      className={`table__column performance-grid__head py-1 ${header.id === 'student' ? 'pl-2 pr-1' : 'px-0.5'}${header.id === 'number' ? ' performance-grid__lead' : ''}${column && header.width === 44 ? ' performance-grid__mark' : ''}`}
                    >
                      {title}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody data-slot="table-body" className="table__body">
              {ordered.length === 0 ? (
                <tr role="row">
                  <td role="rowheader" colSpan={headers.length}>
                    Nenhum aluno neste recorte.
                  </td>
                </tr>
              ) : (
                ordered.map((row) => (
                  <PerformanceGridLineV2
                    key={row.id}
                    row={row}
                    headers={headers}
                    columns={columns}
                    open={open}
                    academicYear={academicYear}
                    gridId={gridId}
                    photo={photo}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
});
