import { allowDraftNavigationV1, allowLeavingToV1 } from '../shared/forms/draft-navigation-v1';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Alert, Button, Chip, ListBox, Select } from '@heroui/react';
import type {
  OperationalWorkspaceResponseV2,
  WorkspaceYearV2,
} from '../../shared/gradebook-contracts/operational-workspace/operational-workspace-transport-v2';
import { requestOperationalWorkspaceV2 } from '../features/gradebook/operational-workspace/operational-workspace-client-v2';
import { GradebookYearContext, useGradebookYear } from './gradebook-year-context';
import { publishBancoYearV1 } from './banco-year-v1';
import type { TestYearV1 } from '../../shared/test-year-v1';
import {
  isInTestYearV1,
  openTestYearV1,
  requestTestYearV1,
  TEST_WEEKS_V1,
} from '../shared/test-year/test-year-v1';
import { keepYearChoiceV1, readYearChoiceV1 } from '../shared/ui/year-choice-v1';

/**
 * The year somebody chose, other than the one in course: this device opens the Centro on it until another is
 * chosen or the person signs out. Whoever is in the year in course follows it, and turns with it.
 */
let chosenYearV1: number | null = null;
const keptYearV1 = () => chosenYearV1 ?? (Number(readYearChoiceV1('ano-escolhido')) || null);
function keepYearV1(year: number | null) {
  chosenYearV1 = year;
  keepYearChoiceV1('ano-escolhido', year === null ? null : String(year));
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

/** Forgets the year of this load; tests use it as a reload of the page. */
export function forgetGradebookYearV1() {
  chosenYearV1 = null;
}

/** The school year of the whole Centro; read only for who has an area that uses it (`enabled`). */
export function GradebookYearProvider({
  enabled = true,
  children,
}: Readonly<{ enabled?: boolean; children: ReactNode }>) {
  const [year, setYear] = useState<number | null>(null);
  const [years, setYears] = useState<readonly WorkspaceYearV2[]>([]);
  const [testYear, setTestYear] = useState<TestYearV1 | null>(null);
  const [currentYear, setCurrentYear] = useState<number | null>(null);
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
    publishBancoYearV1(null);
    setYears([]);
    setCurrentYear(null);
    setYear(null);
    setLoading(false);
    setFailure('A sessão não possui autorização. Entre novamente com uma conta autorizada.');
  }, []);
  const retryAuthorization = useCallback(() => {
    setFailure(null);
    setEpoch((current) => current + 1);
  }, []);
  const applyYear = useCallback(
    (nextYear: number | null, chosen: boolean, inCourse: number | null) => {
      const previous = yearRef.current;
      const kept = keptYearV1();
      const choice = nextYear !== inCourse && (chosen || kept === nextYear) ? nextYear : null;
      // Where nobody chose anything, what another tab chose is left alone.
      if (chosen || choice !== kept) keepYearV1(choice);
      yearRef.current = nextYear;
      publishBancoYearV1(nextYear);
      setYear(nextYear);
      if (nextYear !== previous) setEpoch((value) => value + 1);
    },
    [],
  );
  const selectYear = useCallback(
    (nextYear: number) => {
      // Reject a stale selection callback once access was withdrawn, before the next render.
      if (yearRef.current === null || (yearRef.current === nextYear && !isInTestYearV1)) return;
      if (!years.some((item) => item.year === nextYear)) return;
      // An edit still open is asked about, as by the links of the areas.
      if (!allowLeavingToV1(window.location.href)) return;
      // From the test year which one is in course is not known: the copy has its own.
      applyYear(nextYear, true, isInTestYearV1 ? null : currentYear);
      // The years of the list are the school's: the test year is left.
      if (isInTestYearV1) openTestYearV1(null);
    },
    [years, currentYear, applyYear],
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
        // The test year this page was in may have been deleted: then it is in the school again.
        if (isInTestYearV1 && (await requestTestYearV1()) === null) return openTestYearV1(null);
        setFailure('Não foi possível carregar os anos letivos disponíveis.');
        setLoading(false);
        return;
      }
      setFailure(null);
      setYears(response.years);
      setCurrentYear(response.currentYear);
      void requestTestYearV1().then((found) => {
        // The copy was made again since this device opened it, and its day is another.
        if (isInTestYearV1 && found && found.weeks !== TEST_WEEKS_V1)
          return openTestYearV1(found.weeks);
        setTestYear(found ?? null);
      });
      // An edit still open in another area keeps the tab in its year.
      const wanted = preferredYear !== undefined && allowDraftNavigationV1() ? preferredYear : null;
      const kept = isInTestYearV1 ? null : keptYearV1();
      const opening = openingYearV1(response, wanted, yearRef.current ?? kept);
      applyYear(opening, opening !== null && opening === wanted, response.currentYear);
      setLoading(false);
    },
    [applyYear, forgetAuthorization],
  );
  useEffect(() => {
    if (enabled) void refreshYears();
    return () => {
      requestSequence.current += 1;
    };
  }, [enabled, refreshYears]);
  const value = useMemo(
    () => ({
      year,
      years,
      testYear,
      currentYear,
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
      testYear,
      currentYear,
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

/** Why the year could not be read, on the pages that need it. */
export function GradebookYearFailureV1() {
  const scope = useGradebookYear();
  if (!scope?.failure) return null;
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

/** The test year in the list of the years. */
const TEST_CHOICE_V1 = 'teste';
const MISSING_LABELS_V1 = { calendar: 'Faltam dias', students: 'Sem alunos' } as const;

/** The school year in use, in the top of the Centro: what one is seeing and its selector. */
export function GradebookYearSelectV1() {
  const scope = useGradebookYear();
  if (!scope || scope.year === null) return null;
  const { testYear } = scope;
  const isReady = testYear !== null && testYear.done === testYear.steps;
  const missing = scope.years.find((item) => item.year === scope.year)?.missing;
  const choices = [
    // In it, also before the school has told of it.
    ...(isInTestYearV1 || isReady
      ? [{ id: TEST_CHOICE_V1, label: `${testYear?.year ?? scope.year} teste` }]
      : []),
    ...scope.years.map(({ year }) => ({ id: String(year), label: String(year) })),
  ];
  return (
    <div className="shell-year">
      {missing ? (
        <Chip size="sm" color="warning" variant="soft">
          <Chip.Label>{MISSING_LABELS_V1[missing]}</Chip.Label>
        </Chip>
      ) : null}
      <Select
        aria-label="Ano letivo"
        selectedKey={isInTestYearV1 ? TEST_CHOICE_V1 : String(scope.year)}
        onSelectionChange={(key) => {
          if (key === null) return;
          if (key !== TEST_CHOICE_V1) scope.selectYear(Number(key));
          else if (!isInTestYearV1 && allowLeavingToV1(window.location.href))
            openTestYearV1(testYear!.weeks);
        }}
      >
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover className="min-w-28">
          <ListBox>
            {choices.map(({ id, label }) => (
              <ListBox.Item key={id} id={id} textValue={label}>
                {label}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
    </div>
  );
}
