import { allowDraftNavigationV1 } from '../shared/forms/draft-navigation-v1';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Alert, Button, Label, ListBox, Select, Spinner } from '@heroui/react';
import type {
  OperationalWorkspaceResponseV2,
  WorkspaceYearV2,
} from '../../shared/gradebook-contracts/operational-workspace/operational-workspace-transport-v2';
import { requestOperationalWorkspaceV2 } from '../features/gradebook/operational-workspace/operational-workspace-client-v2';
import {
  GradebookYearContext,
  useGradebookYear,
  type GradebookYearContextValue,
} from './gradebook-year-context';
import { publishBancoYearV1, useBancoYearV1 } from './banco-year-v1';
import { useSideColumnReaderV1 } from './sidebar-health-v1';
import { readSessionViewV1, storedIdV1, writeSessionViewV1 } from '../shared/ui/session-view-v1';

/**
 * The effective year, so the settings and the Banco de notas reopen in the same year; each screen
 * still reads the catalogue by itself. Kept with this tab's views (session-view-v1): a reload
 * keeps the year chosen (asked by the responsável on 07/12/2026), while a new tab, or another
 * person in the same tab, starts on the year in course. Not saved to the account, so another day
 * never opens on an old year unnoticed.
 */
const YEAR_VIEW_KEY_V1 = 'gradebook-year';
let chosenYearV1: number | null = null;
const keptYearV1 = () => chosenYearV1 ?? readSessionViewV1(YEAR_VIEW_KEY_V1, storedIdV1);
function keepYearV1(year: number | null) {
  chosenYearV1 = year;
  writeSessionViewV1(YEAR_VIEW_KEY_V1, year, false);
}

/** The first wanted year that exists; with none, the year in course. */
const openingYearV1 = (
  { years, currentYear }: Extract<OperationalWorkspaceResponseV2, { operation: 'bootstrap' }>,
  ...wanted: (number | null | undefined)[]
) =>
  wanted.find((year) => years.some((item) => item.year === year)) ??
  currentYear ??
  years[0]?.year ??
  null;

const readOpeningYearV1 = async (signal: AbortSignal) => {
  const response = await requestOperationalWorkspaceV2(
    { contractVersion: 2, operation: 'bootstrap' },
    signal,
  );
  return response.state === 'ready' && response.operation === 'bootstrap'
    ? openingYearV1(response, keptYearV1())
    : null;
};
const publishOpeningYearV1 = (year: number | null) => {
  if (year !== null) publishBancoYearV1(year);
};
/** With another area opened first, the side column asks which year the Banco would open in. */
export function useOpeningYearReaderV1(enabled: boolean): void {
  const known = useBancoYearV1() !== null;
  useSideColumnReaderV1(readOpeningYearV1, publishOpeningYearV1, { enabled: enabled && !known });
}

/** Forgets the year of this load; tests use it as a reload of the page. */
export function forgetGradebookYearV1() {
  chosenYearV1 = null;
}

export function GradebookYearProvider({ children }: { readonly children: ReactNode }) {
  const [year, setYear] = useState<number | null>(null);
  const [years, setYears] = useState<readonly WorkspaceYearV2[]>([]);
  const [loading, setLoading] = useState(true);
  const [epoch, setEpoch] = useState(0);
  const [failure, setFailure] = useState<string | null>(null);
  const requestSequence = useRef(0);
  const yearRef = useRef<number | null>(null);
  const clearAuthorization = useCallback(() => {
    // A denial from an academic consumer keeps the year on screen, as before, but invalidates any
    // older catalogue request: its delayed success must not dismiss this failure.
    requestSequence.current += 1;
    setLoading(false);
    setFailure('A sessão não possui autorização. Entre novamente com uma conta autorizada.');
  }, []);
  const forgetAuthorization = useCallback(() => {
    // The catalogue itself denied access: nothing of the previous choice survives.
    keepYearV1(null);
    yearRef.current = null;
    setYears([]);
    setYear(null);
    setLoading(false);
    setFailure('A sessão não possui autorização. Entre novamente com uma conta autorizada.');
  }, []);
  const retryAuthorization = useCallback(() => {
    setFailure(null);
    setEpoch((current) => current + 1);
  }, []);
  const applyYear = useCallback((nextYear: number | null) => {
    const previous = yearRef.current;
    // Every accepted transition, including import follow-up and catalogue fallback, must
    // update the kept year before another page can mount its provider.
    keepYearV1(nextYear);
    yearRef.current = nextYear;
    publishBancoYearV1(nextYear);
    setYear(nextYear);
    if (nextYear !== previous) setEpoch((value) => value + 1);
  }, []);
  const selectYear = useCallback(
    (nextYear: number) => {
      // Reject a stale selection callback once access was withdrawn, before the next render.
      if (yearRef.current === null || !allowDraftNavigationV1()) return;
      if (!years.some((item) => item.year === nextYear)) return;
      if (yearRef.current === nextYear) return;
      applyYear(nextYear);
    },
    [years, applyYear],
  );
  const refreshYears = useCallback(
    async (preferredYear?: number) => {
      const ticket = ++requestSequence.current;
      setLoading(true);
      let response;
      try {
        response = await requestOperationalWorkspaceV2({
          contractVersion: 2,
          operation: 'bootstrap',
        });
      } catch {
        if (ticket === requestSequence.current) {
          setFailure('Não foi possível carregar os anos letivos disponíveis.');
          setLoading(false);
        }
        return;
      }
      if (ticket !== requestSequence.current) return;
      if (response.state === 'not-authorized') {
        forgetAuthorization();
        return;
      }
      if (response.state !== 'ready' || response.operation !== 'bootstrap') {
        setFailure('Não foi possível carregar os anos letivos disponíveis.');
        setLoading(false);
        return;
      }
      setFailure(null);
      setYears(response.years);
      // An edit still open in another area keeps the tab in its year.
      const wanted = allowDraftNavigationV1() ? preferredYear : null;
      applyYear(openingYearV1(response, wanted, yearRef.current ?? keptYearV1()));
      setLoading(false);
    },
    [applyYear, forgetAuthorization],
  );
  useEffect(() => {
    void refreshYears();
    return () => {
      requestSequence.current += 1;
    };
  }, [refreshYears]);
  const value = useMemo(
    () => ({
      year,
      years,
      loading,
      epoch,
      failure,
      clearAuthorization,
      retryAuthorization,
      selectYear,
      refreshYears,
    }),
    [
      year,
      years,
      loading,
      epoch,
      failure,
      clearAuthorization,
      retryAuthorization,
      selectYear,
      refreshYears,
    ],
  );
  return <GradebookYearContext.Provider value={value}>{children}</GradebookYearContext.Provider>;
}

function YearFailureV1({ scope }: { readonly scope: GradebookYearContextValue }) {
  if (!scope.failure) return null;
  return (
    <Alert status="warning" className="basis-full">
      <Alert.Content>
        <Alert.Title>Contexto indisponível</Alert.Title>
        <Alert.Description>{scope.failure}</Alert.Description>
      </Alert.Content>
      <Button
        size="sm"
        variant="secondary"
        onPress={() => {
          scope.retryAuthorization();
          void scope.refreshYears();
        }}
      >
        Tentar novamente
      </Button>
    </Alert>
  );
}

/**
 * The school year in use, read-only: it is chosen in the settings of the Centro. With
 * `failureOnly` nothing shows unless the year could not be read.
 */
export function GradebookYearContextBanner({
  failureOnly = false,
}: Readonly<{
  failureOnly?: boolean;
}>) {
  const scope = useGradebookYear();
  if (!scope || (failureOnly && !scope.failure)) return null;
  return (
    <div
      aria-label="Contexto acadêmico atual"
      className="gradebook-year-current flex min-w-0 flex-wrap items-center justify-end gap-2"
    >
      {failureOnly ? null : (
        <p className="flex items-center gap-1.5 text-xs text-muted">
          Ano letivo
          {scope.loading ? (
            <Spinner size="sm" />
          ) : (
            <strong className="text-sm font-semibold text-foreground">{scope.year ?? '—'}</strong>
          )}
        </p>
      )}
      <YearFailureV1 scope={scope} />
    </div>
  );
}

/** The selector of the global school year, in the settings of the Centro. */
export function GradebookYearSelectV1() {
  const scope = useGradebookYear();
  if (!scope) return null;
  return (
    <div className="grid min-w-0 gap-3">
      <Select
        className="max-w-xs"
        selectedKey={scope.year === null ? null : String(scope.year)}
        isDisabled={scope.loading || scope.years.length === 0}
        onSelectionChange={(key) => {
          if (key !== null) scope.selectYear(Number(key));
        }}
      >
        <Label>Ano letivo global</Label>
        <Select.Trigger className="min-h-11 w-full">
          <Select.Value />
          {scope.loading ? <Spinner size="sm" /> : <Select.Indicator />}
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {scope.years.map((item) => (
              <ListBox.Item key={item.year} id={String(item.year)} textValue={String(item.year)}>
                {item.year}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
      <YearFailureV1 scope={scope} />
    </div>
  );
}
