import {
  createContext,
  memo,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Chip } from '@heroui/react';
import { CellButtonV1 } from '../../../shared/ui/cell-button-v1';
import { useGridNavigationV1 } from '../../../shared/ui/grid-navigation-v1';
import { MarqueeTextV1 } from '../../../shared/ui/marquee-text-v1';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import '../../student-portal-admin/shared/student-avatar-v1.css';
import type { PerformanceRowV2 } from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';

interface PerformanceGridColumnV2 {
  readonly key: string;
  readonly label: string;
  readonly title: string;
  readonly offerId: number;
}
interface PerformanceGridRowV2 {
  readonly student: PerformanceRowV2['student'];
  readonly values: readonly ReactNode[];
  /** Per value column, whether this student is below the minimum there. */
  readonly below?: readonly boolean[];
  /** The year's result in words ("APROVADO DIRETO"), when the grid is of the whole year: it takes
   * the place of the enrolment status in the student's chip. */
  readonly annual?: string | null;
}
const STATUS_SHORT: Record<Exclude<PerformanceRowV2['student']['status'], null>, string> = {
  1: 'Especial',
  2: 'Assistido',
  3: 'Desistente',
  4: 'Transferido',
  5: 'Falecido',
  7: 'Estava no',
};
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

/** Value columns start after number, situation and student. */
const FIXED_COLUMNS = 3;
const byName = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true });

/** The status chip's text: in progress, the transfer's own label, or the short status. */
function statusShort(student: PerformanceRowV2['student']) {
  if (student.status === null) return 'Em curso';
  return student.status === 7 ? student.statusLabel : STATUS_SHORT[student.status];
}
/** The colour of a year's result: each way of passing its own, yellow for recovery pending (no
 * other chip is yellow), red for failing, grey for the year still under way. A result that is
 * none of these keeps the enrolment status' colour. */
function annualTone(annual: string): string | null {
  if (annual === 'APROVADO PELA RECUPERAÇÃO') return 'approved-recovery';
  if (annual === 'APROVADO PELO CONSELHO') return 'approved-council';
  if (annual.startsWith('APROVADO')) return 'regular';
  if (annual.startsWith('REPROVADO')) return 'withdrawn';
  if (annual === 'EM RECUPERAÇÃO') return 'recovery';
  return annual === 'EM CURSO' ? 'deceased' : null;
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
/** The student's chip: the year's result when the grid has it, the enrolment status otherwise. */
function statusChip(row: PerformanceGridRowV2): {
  label: string;
  title: string;
  tone: string;
  year: boolean;
} {
  const { student, annual } = row;
  const status = student.status === null ? 'regular' : STATUS_TONE[student.status];
  if (!annual)
    return { label: statusShort(student), title: student.statusLabel, tone: status, year: false };
  const label = annual.charAt(0) + annual.slice(1).toLocaleLowerCase('pt-BR');
  return { label, title: label, tone: annualTone(annual) ?? status, year: true };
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
}: {
  readonly row: PerformanceGridOrderedRowV2;
  readonly headers: readonly PerformanceGridHeaderV2[];
  readonly columns: readonly PerformanceGridColumnV2[];
  readonly open: (studentId: number, offerId?: number) => void;
  readonly academicYear: number | null;
  readonly gridId: string;
}) {
  const studentCell = `${gridId}-${row.id}-student`;
  return (
    <tr
      role="row"
      tabIndex={-1}
      data-slot="table-row"
      data-key={row.id}
      aria-labelledby={studentCell}
      className="table__row performance-grid__row"
    >
      {headers.map((header, column) => {
        const index = column - FIXED_COLUMNS;
        let content: ReactNode;
        if (header.id === 'number') {
          content = <span className="tabular-nums">{row.position}</span>;
        } else if (header.id === 'status') {
          const chip = statusChip(row);
          content = (
            <Chip
              size="sm"
              variant="soft"
              title={chip.title}
              aria-label={chip.title}
              className={`performance-status-chip performance-status-chip--${chip.tone}${chip.year ? ' performance-status-chip--year' : ''}`}
            >
              <Chip.Label className="whitespace-nowrap">
                {/* A result longer than the chip slides inside it, so the column stays narrow. */}
                {chip.year ? <MarqueeTextV1>{chip.label}</MarqueeTextV1> : chip.label}
              </Chip.Label>
            </Chip>
          );
        } else if (header.id === 'student') {
          content = (
            <span className="flex min-w-0 items-center gap-1.5">
              {academicYear === null ? null : (
                // 20px inside a 24px row: the photo never makes the line taller.
                <LinkedStudentPhotoAvatarV1
                  decorative
                  size="sm"
                  className="pa-student-avatar size-5 shrink-0"
                  fallbackTone={row.student.id % 6}
                  subject={{ source: 'gradebook', academicYear, studentIds: [row.student.id] }}
                />
              )}
              <CellButtonV1
                tabIndex={-1}
                className="min-h-6 h-auto min-w-0 flex-1 justify-start whitespace-normal break-words px-1.5 py-0 text-left text-xs leading-4"
                onClick={() => open(row.student.id)}
              >
                {row.student.name}
              </CellButtonV1>
            </span>
          );
        } else {
          content = (
            <CellButtonV1
              tabIndex={-1}
              className="min-h-6 h-auto w-full min-w-0 px-0 py-0 text-xs"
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
            id={header.id === 'student' ? studentCell : undefined}
            role={header.id === 'student' ? 'rowheader' : 'gridcell'}
            tabIndex={-1}
            data-slot="table-cell"
            className={`table__cell performance-grid__cell py-0.5 ${header.id === 'student' ? 'pl-1 pr-2' : 'px-0.5'}${header.id === 'number' ? ' text-center' : ''}${header.id === 'number' || header.id === 'status' ? ' performance-grid__fit' : ''}`}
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
}: {
  readonly columns: readonly PerformanceGridColumnV2[];
  readonly rows: readonly PerformanceGridRowV2[];
  readonly open: (studentId: number, offerId?: number) => void;
  readonly focusOffer?: (offerId: number) => void;
  readonly label: string;
}) {
  const academicYear = useContext(PerformanceGridYearV2);
  const barTop = useContext(PerformanceGridBarV2);
  // The year's result is a little longer than a status; a long one slides inside its chip.
  const annual = rows.some((row) => row.annual);
  const headers = useMemo(
    () => [
      { id: 'number', label: 'Nº', width: 28 },
      { id: 'status', label: 'Situação', width: annual ? 146 : 72 },
      { id: 'student', label: 'Aluno', width: 192 },
      ...columns.map((column) => ({
        id: `value-${column.key}`,
        label: column.label,
        width: column.label.length > 5 ? 112 : 44,
      })),
    ],
    [columns, annual],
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
  /** The cells of the column under the pointer, so the next column clears only those. */
  const marked = useRef<HTMLTableCellElement[]>([]);
  const markColumn = (column: number) => {
    marked.current.forEach((cell) => delete cell.dataset.colHover);
    marked.current = [];
    if (column < FIXED_COLUMNS) return;
    for (const line of root.current?.querySelector('tbody')?.rows ?? []) {
      const cell = line.cells[column];
      if (!cell) continue;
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
      'transform',
      `translateX(${-scroller.scrollLeft}px)`,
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
        alignLatest.current(sized);
      });
    };
    const onScroll = () => schedule(false);
    const onResize = () => schedule(true);
    const scroller = root.current?.querySelector('.table__scroll-container');
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onResize);
    if (scroller) observer?.observe(scroller);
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
      // How many columns of marks share the room the table has left for them.
      style={{ '--performance-marks': columns.length || 1 } as CSSProperties}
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
          >
            <thead data-slot="table-header" className="table__header">
              <tr role="row">
                {headers.map((header, index) => {
                  const column = columns.find((item) => `value-${item.key}` === header.id);
                  // A component's column opens its assessments when the page offers that.
                  let title: ReactNode = header.label;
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
                      className={`table__column performance-grid__head py-1 ${header.id === 'student' ? 'px-2' : 'px-0.5'}${header.id === 'number' || header.id === 'status' ? ' performance-grid__fit' : ''}${column && header.width === 44 ? ' performance-grid__mark' : ''}`}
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
