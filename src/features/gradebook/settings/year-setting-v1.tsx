import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Chip } from '@heroui/react';
import { notifyLiveChangeV1 } from '../../../shared/live-data/live-refresh-v1';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import { requestAssessmentNamesV1 } from './assessment-names-client-v1';
import type {
  AssessmentNamesReadyV1,
  AssessmentNamesRequestV1,
  AssessmentNamesResponseV1,
} from '../../../../shared/gradebook-contracts/settings/assessment-names-v1';

/** A request that never throws: a network failure reads as unavailable. */
export const askYearSettingsV1 = (
  input: AssessmentNamesRequestV1,
): Promise<AssessmentNamesResponseV1> =>
  requestAssessmentNamesV1(input).catch(() => ({ contractVersion: 1, state: 'unavailable' }));

export type YearSettingStateV1<T> =
  | { phase: 'loading' }
  | { phase: 'failed'; saved: T | null; what: 'load' | 'save' }
  | { phase: 'ready' | 'saving'; saved: T };

/**
 * One value of the year's settings (Banco de notas › Configurações): read, saved at once on each
 * change, and read again when the gradebook changes elsewhere. Saving tells the gradebook and the
 * Portal, which publishes again.
 */
export function useYearSettingV1<T extends number | boolean>({
  year,
  isActive,
  onAuthorizationLost,
  pick,
  request,
}: Readonly<{
  year: number;
  isActive: boolean;
  onAuthorizationLost: () => void;
  pick: (ready: AssessmentNamesReadyV1) => T;
  request: (value: T) => AssessmentNamesRequestV1;
}>) {
  const [state, setState] = useState<YearSettingStateV1<T>>({ phase: 'loading' });
  // A change goes even while a reading is on its way; that reading then leaves it as it is.
  const reading = useRef(false);
  const saving = useRef(false);
  const pickNow = useRef(pick);
  pickNow.current = pick;
  const load = useCallback(async () => {
    if (reading.current || saving.current) return;
    reading.current = true;
    const response = await askYearSettingsV1({ contractVersion: 1, operation: 'read', year });
    reading.current = false;
    if (response.state === 'not-authorized') onAuthorizationLost();
    if (saving.current) return;
    setState((current) =>
      response.state === 'ready'
        ? { phase: 'ready', saved: pickNow.current(response) }
        : { phase: 'failed', saved: 'saved' in current ? current.saved : null, what: 'load' },
    );
  }, [year, onAuthorizationLost]);
  useEffect(() => {
    if (isActive) void load();
  }, [isActive, load]);
  useLiveRefreshV1(load, {
    enabled: isActive,
    canRefresh: () => !reading.current && !saving.current,
  });
  const save = async (value: T) => {
    if (saving.current) return;
    if ('saved' in state && state.saved === value) return;
    saving.current = true;
    setState({ phase: 'saving', saved: value });
    const response = await askYearSettingsV1(request(value));
    saving.current = false;
    if (response.state === 'not-authorized') onAuthorizationLost();
    if (response.state !== 'ready') {
      setState({ phase: 'failed', saved: null, what: 'save' });
      return;
    }
    setState({ phase: 'ready', saved: pickNow.current(response) });
    notifyLiveChangeV1('gradebook');
    notifyLiveChangeV1('portal');
  };
  return { state, load, save };
}

/** Salvando…, Não salvo or Salvo, beside the title of the card. */
export function YearSettingChipV1({ state }: Readonly<{ state: YearSettingStateV1<unknown> }>) {
  let chip: { label: string; color: 'success' | 'warning' | 'danger' } | null = null;
  if (state.phase === 'saving') chip = { label: 'Salvando…', color: 'warning' };
  else if (state.phase === 'failed' && state.saved === null)
    chip = { label: 'Não salvo', color: 'danger' };
  else if (state.phase === 'ready') chip = { label: 'Salvo', color: 'success' };
  return chip ? (
    <Chip size="sm" color={chip.color} variant="soft">
      <Chip.Label aria-live="polite">{chip.label}</Chip.Label>
    </Chip>
  ) : null;
}

/** The failure to read or to save, with a way to read again. */
export function YearSettingFailureV1({
  state,
  onRetry,
}: Readonly<{ state: YearSettingStateV1<unknown>; onRetry: () => void }>) {
  if (state.phase !== 'failed') return null;
  return (
    <div role="alert" className="mt-3 flex flex-wrap items-center gap-2 text-sm">
      <span className="text-danger">
        {state.what === 'save' ? 'Não foi possível salvar.' : 'Não foi possível carregar.'}
      </span>
      <Button size="sm" variant="secondary" onPress={onRetry}>
        Tentar novamente
      </Button>
    </div>
  );
}
