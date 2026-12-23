import { isGradebookAcademicYearV2 } from '../academic-year-v2';
import { isPlainRecordV1 as object } from '../../plain-record-v1';
const WORKSPACE_PAGE_LIMIT_V2 = 200;
export const WORKSPACE_MAX_OFFSET_V2 = 100_000;
export const WORKSPACE_MAX_YEARS_V2 = 200;

export interface WorkspaceYearV2 {
  readonly year: number;
  readonly minimumApprovalMilli: number;
  readonly maxCouncilComponents: number;
  /** What a year still to begin lacks: its complete calendar or its students. */
  readonly missing?: 'calendar' | 'students';
}
export interface WorkspaceLinkV2 {
  readonly kind: 'class-group';
  readonly id: number;
  readonly label: string;
}
export interface WorkspaceSearchItemV2 {
  readonly entity: WorkspaceLinkV2;
  readonly description: string | null;
}
interface PageV2 {
  readonly offset: number;
  readonly limit: number;
}
/** The year catalog and the class search; the retired Centrais' reads went with them (ENX-002). */
export type OperationalWorkspaceRequestV2 =
  | { readonly contractVersion: 2; readonly operation: 'bootstrap' }
  | ({
      readonly contractVersion: 2;
      readonly operation: 'search';
      readonly year: number;
      readonly kind: 'class-group';
      readonly query: string;
    } & PageV2);
export type WorkspaceFailureStateV2 =
  'not-found' | 'invalid-request' | 'unavailable' | 'not-authorized';
export type OperationalWorkspaceResponseV2 =
  | { readonly contractVersion: 2; readonly state: WorkspaceFailureStateV2 }
  | {
      readonly contractVersion: 2;
      readonly state: 'ready';
      readonly operation: 'bootstrap';
      readonly years: readonly WorkspaceYearV2[];
      /** The one whose classes began last; null while none did. */
      readonly currentYear: number | null;
    }
  | {
      readonly contractVersion: 2;
      readonly state: 'ready';
      readonly operation: 'search';
      readonly context: WorkspaceYearV2;
      readonly items: readonly WorkspaceSearchItemV2[];
      readonly nextOffset: number | null;
    };

function integer(value: unknown, min: number, max = 2_147_483_647): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
}
function text(value: unknown, max = 500): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= max &&
    !value.includes('\0')
  );
}
function keys(value: Record<string, unknown>, allowed: readonly string[]): boolean {
  return Object.keys(value).every((key) => allowed.includes(key));
}
function year(value: unknown): value is WorkspaceYearV2 {
  return (
    object(value) &&
    isGradebookAcademicYearV2(value.year) &&
    integer(value.minimumApprovalMilli, 0) &&
    integer(value.maxCouncilComponents, 0, 32767) &&
    (value.missing === undefined || value.missing === 'calendar' || value.missing === 'students')
  );
}
function link(value: unknown): value is WorkspaceLinkV2 {
  return object(value) && value.kind === 'class-group' && integer(value.id, 1) && text(value.label);
}
function offset(value: unknown): value is number | null {
  return value === null || integer(value, 1, WORKSPACE_MAX_OFFSET_V2);
}
function list<T>(
  value: unknown,
  check: (item: unknown) => item is T,
  maximum = WORKSPACE_PAGE_LIMIT_V2,
): value is T[] {
  return Array.isArray(value) && value.length <= maximum && value.every(check);
}
export function isOperationalWorkspaceRequestV2(
  value: unknown,
): value is OperationalWorkspaceRequestV2 {
  if (!object(value) || value.contractVersion !== 2) return false;
  const base = ['contractVersion', 'operation'];
  if (value.operation === 'bootstrap') return keys(value, base);
  return (
    value.operation === 'search' &&
    isGradebookAcademicYearV2(value.year) &&
    integer(value.limit, 1, WORKSPACE_PAGE_LIMIT_V2) &&
    integer(value.offset, 0, WORKSPACE_MAX_OFFSET_V2) &&
    keys(value, [...base, 'year', 'kind', 'query', 'offset', 'limit']) &&
    value.kind === 'class-group' &&
    typeof value.query === 'string' &&
    value.query.length <= 80 &&
    !value.query.includes('\0')
  );
}

export function isOperationalWorkspaceResponseV2(
  value: unknown,
): value is OperationalWorkspaceResponseV2 {
  if (!object(value) || value.contractVersion !== 2) return false;
  if (value.state !== 'ready')
    return ['not-found', 'invalid-request', 'unavailable', 'not-authorized'].includes(
      String(value.state),
    );
  if (value.operation === 'bootstrap') {
    return (
      list(value.years, year, WORKSPACE_MAX_YEARS_V2) &&
      value.years.every(
        (item, index, years) => index === 0 || years[index - 1]!.year > item.year,
      ) &&
      (value.currentYear === null || value.years.some((item) => item.year === value.currentYear))
    );
  }
  return (
    value.operation === 'search' &&
    year(value.context) &&
    offset(value.nextOffset) &&
    list(
      value.items,
      (item): item is WorkspaceSearchItemV2 =>
        object(item) && link(item.entity) && (item.description === null || text(item.description)),
    )
  );
}

/** A valid response to a different context is not a valid response to this request. */
export function workspaceResponseMatchesRequestV2(
  request: OperationalWorkspaceRequestV2,
  response: OperationalWorkspaceResponseV2,
): boolean {
  if (response.state !== 'ready') return true;
  if (request.operation === 'bootstrap') return response.operation === 'bootstrap';
  return (
    response.operation === 'search' &&
    response.context.year === request.year &&
    response.items.length <= request.limit &&
    (response.nextOffset === null || response.nextOffset === request.offset + request.limit)
  );
}
