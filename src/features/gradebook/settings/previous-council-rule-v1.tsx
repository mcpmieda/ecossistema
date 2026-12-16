import { Card, Label, Skeleton, Switch } from '@heroui/react';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { useYearSettingV1, YearSettingChipV1, YearSettingFailureV1 } from './year-setting-v1';

/** Conselho anterior: a student the previous year's Conselho approved fails at the first component
 * lost, with no vote (BN-DEC-070/100). Off by default; the marks are made in Cadastros. */
export function PreviousCouncilRuleV1({ isActive = true }: Readonly<{ isActive?: boolean }>) {
  const scope = useGradebookYear();
  if (!scope?.year) return null;
  return (
    <PreviousCouncilRuleEditorV1
      key={`${scope.epoch}:${scope.year}`}
      year={scope.year}
      isActive={isActive}
      onAuthorizationLost={scope.clearAuthorization}
    />
  );
}

function PreviousCouncilRuleEditorV1({
  year,
  isActive,
  onAuthorizationLost,
}: Readonly<{ year: number; isActive: boolean; onAuthorizationLost: () => void }>) {
  const { state, load, save } = useYearSettingV1({
    year,
    isActive,
    onAuthorizationLost,
    pick: (ready) => ready.previousCouncilRule,
    request: (previousCouncilRule) => ({
      contractVersion: 1,
      operation: 'save-previous-council-rule',
      year,
      previousCouncilRule,
    }),
  });
  const saved = state.phase !== 'loading' && state.saved !== null ? state.saved : null;
  return (
    <Card aria-label="Conselho anterior">
      <Card.Header className="flex-row items-center justify-between gap-3">
        <Card.Title>Conselho anterior</Card.Title>
        <YearSettingChipV1 state={state} />
      </Card.Header>
      <Card.Content>
        {state.phase === 'loading' ? <Skeleton className="h-10 rounded-xl" /> : null}
        {saved === null ? null : (
          <Switch isSelected={saved} onChange={(value) => void save(value)}>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            <Switch.Content>
              <Label>Aprovado no conselho anterior é reprovado se perder uma disciplina</Label>
            </Switch.Content>
          </Switch>
        )}
        <YearSettingFailureV1 state={state} onRetry={() => void load()} />
      </Card.Content>
    </Card>
  );
}
