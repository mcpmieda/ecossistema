import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Card, Chip, Label, NumberField, Skeleton } from '@heroui/react';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { notifyLiveChangeV1 } from '../../../shared/live-data/live-refresh-v1';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import { requestAssessmentNamesV1 } from './assessment-names-client-v1';
import type { AssessmentNamesResponseV1 } from '../../../../shared/gradebook-contracts/settings/assessment-names-v1';

/** A request that never throws: a network failure reads as unavailable. */
const askV1 = (
  input: Parameters<typeof requestAssessmentNamesV1>[0],
): Promise<AssessmentNamesResponseV1> =>
  requestAssessmentNamesV1(input).catch(() => ({ contractVersion: 1, state: 'unavailable' }));

type StateV1 =
  | { phase: 'loading' }
  | { phase: 'failed'; saved: number | null; what: 'load' | 'save' }
  | { phase: 'ready' | 'saving'; saved: number };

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
  const [state, setState] = useState<StateV1>({ phase: 'loading' });
  const busy = useRef(false);
  const load = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    const response = await askV1({
      contractVersion: 1,
      operation: 'read',
      year,
    });
    busy.current = false;
    if (response.state === 'not-authorized') onAuthorizationLost();
    setState((current) =>
      response.state === 'ready'
        ? { phase: 'ready', saved: response.regimentLimit }
        : { phase: 'failed', saved: 'saved' in current ? current.saved : null, what: 'load' },
    );
  }, [year, onAuthorizationLost]);
  useEffect(() => {
    if (isActive) void load();
  }, [isActive, load]);
  useLiveRefreshV1(load, {
    enabled: isActive,
    domains: ['gradebook'],
    canRefresh: () => !busy.current,
  });
  const save = async (value: number) => {
    if (busy.current || !Number.isInteger(value) || value < 0 || value > 999) return;
    if ('saved' in state && state.saved === value) return;
    busy.current = true;
    setState({ phase: 'saving', saved: value });
    const response = await askV1({
      contractVersion: 1,
      operation: 'save-regiment',
      year,
      regimentLimit: value,
    });
    busy.current = false;
    if (response.state === 'not-authorized') onAuthorizationLost();
    if (response.state !== 'ready') {
      setState({ phase: 'failed', saved: null, what: 'save' });
      return;
    }
    setState({ phase: 'ready', saved: response.regimentLimit });
    notifyLiveChangeV1('gradebook');
    notifyLiveChangeV1('portal');
  };
  let chip: { label: string; color: 'success' | 'warning' | 'danger' } | null = null;
  if (state.phase === 'saving') chip = { label: 'Salvando…', color: 'warning' };
  else if (state.phase === 'failed' && state.saved === null)
    chip = { label: 'Não salvo', color: 'danger' };
  else if (state.phase === 'ready') chip = { label: 'Salvo', color: 'success' };
  return (
    <Card aria-label="Reprovação pelo regimento">
      <Card.Header className="flex-row items-center justify-between gap-3">
        <Card.Title>Reprovação pelo regimento</Card.Title>
        {chip ? (
          <Chip size="sm" color={chip.color} variant="soft">
            <Chip.Label aria-live="polite">{chip.label}</Chip.Label>
          </Chip>
        ) : null}
      </Card.Header>
      <Card.Content>
        {state.phase === 'loading' ? <Skeleton className="h-16 rounded-xl" /> : null}
        {state.phase !== 'loading' && 'saved' in state && state.saved !== null ? (
          <NumberField
            className="max-w-xs"
            minValue={0}
            maxValue={999}
            step={1}
            value={state.saved}
            onChange={(value) => void save(value)}
          >
            <Label>Recuperações no ano que reprovam o aluno</Label>
            <NumberField.Group>
              <NumberField.DecrementButton />
              <NumberField.Input />
              <NumberField.IncrementButton />
            </NumberField.Group>
          </NumberField>
        ) : null}
        {state.phase !== 'loading' && 'saved' in state && state.saved !== null ? (
          <p className="mt-2 text-xs text-muted">0 desliga a regra.</p>
        ) : null}
        {state.phase === 'failed' ? (
          <div role="alert" className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-danger">
              {state.what === 'save' ? 'Não foi possível salvar.' : 'Não foi possível carregar.'}
            </span>
            <Button size="sm" variant="secondary" onPress={() => void load()}>
              Tentar novamente
            </Button>
          </div>
        ) : null}
      </Card.Content>
    </Card>
  );
}
