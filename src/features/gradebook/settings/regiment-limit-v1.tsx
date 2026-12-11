import { Card, Label, NumberField, Skeleton } from '@heroui/react';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { useYearSettingV1, YearSettingChipV1, YearSettingFailureV1 } from './year-setting-v1';

/** Reprovado pelo regimento: the trimester recoveries that fail a student in the year (0: off). */
export function RegimentLimitV1({ isActive = true }: Readonly<{ isActive?: boolean }>) {
  const scope = useGradebookYear();
  if (!scope?.year) return null;
  return (
    <RegimentLimitEditorV1
      key={`${scope.epoch}:${scope.year}`}
      year={scope.year}
      isActive={isActive}
      onAuthorizationLost={scope.clearAuthorization}
    />
  );
}

function RegimentLimitEditorV1({
  year,
  isActive,
  onAuthorizationLost,
}: Readonly<{ year: number; isActive: boolean; onAuthorizationLost: () => void }>) {
  const { state, load, save } = useYearSettingV1({
    year,
    isActive,
    onAuthorizationLost,
    pick: (ready) => ready.regimentLimit,
    request: (regimentLimit) => ({
      contractVersion: 1,
      operation: 'save-regiment',
      year,
      regimentLimit,
    }),
  });
  const saved = state.phase !== 'loading' && state.saved !== null ? state.saved : null;
  return (
    <Card aria-label="Reprovação pelo regimento">
      <Card.Header className="flex-row items-center justify-between gap-3">
        <Card.Title>Reprovação pelo regimento</Card.Title>
        <YearSettingChipV1 state={state} />
      </Card.Header>
      <Card.Content>
        {state.phase === 'loading' ? <Skeleton className="h-16 rounded-xl" /> : null}
        {saved === null ? null : (
          <>
            <NumberField
              className="max-w-xs"
              minValue={0}
              maxValue={999}
              step={1}
              value={saved}
              onChange={(value) => {
                if (Number.isInteger(value) && value >= 0 && value <= 999) void save(value);
              }}
            >
              <Label>Recuperações no ano que reprovam o aluno</Label>
              <NumberField.Group>
                <NumberField.DecrementButton />
                <NumberField.Input />
                <NumberField.IncrementButton />
              </NumberField.Group>
            </NumberField>
            <p className="mt-2 text-xs text-muted">0 desliga a regra.</p>
          </>
        )}
        <YearSettingFailureV1 state={state} onRetry={() => void load()} />
      </Card.Content>
    </Card>
  );
}
