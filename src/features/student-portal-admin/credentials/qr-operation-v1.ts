import {
  adminCommandV1,
  type AdminCommandV1,
} from '../../../../shared/student-portal-contracts/admin-v1';
import { PortalClientErrorV1, isPortalRetryableV1 } from '../../student-portal/shared/transport-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { validatePrintCardsV1, type PrintCardV1, type QrArtifactV1 } from './qr-values-v1';
import { copyQrImageV1, createQrDownloadsV1 } from './qr-browser-v1';

export type QrCommandV1 = Extract<AdminCommandV1, { operation: 'qr-reprint' | 'qr-batch' }>;
export type QrOperationStateV1 =
  | { state: 'idle' | 'expired' }
  | { state: 'requesting'; count: number }
  | { state: 'rendering'; completed: number; total: number }
  | {
      state: 'ready';
      /** The version of the accounts these cards were read at. */
      version: number;
      copy: 'none' | 'pending' | 'copied' | 'download-required';
      downloadFailed: boolean;
    }
  | {
      state: 'error';
      stage: 'request' | 'render';
      error: PortalClientErrorV1;
      retryable: boolean;
      retryAt: number;
    };
/** Draws the cards. It is called when the request leaves, so what does not depend on the answer
 * (the portraits, the art) is already on its way; what it returns draws the cards that came. The
 * signal ends both. */
export type QrDrawingV1 = (
  signal: AbortSignal,
) => (
  cards: PrintCardV1[],
  progress: (completed: number, total: number) => void,
) => Promise<QrArtifactV1>;

function orderedCardsV1(received: PrintCardV1[], captured: QrCommandV1, responseVersion: number) {
  const ids = captured.operation === 'qr-batch' ? captured.accountIds : [captured.accountId];
  const mode = captured.operation === 'qr-batch' ? captured.mode : 'qr-only';
  const byId = new Map(received.map((card) => [card.accountId.toLowerCase(), card]));
  const missing = ids.some((id) => !byId.has(id.toLowerCase()));
  const wrongMode = received.some((card) => card.mode !== mode);
  if (
    received.length !== ids.length ||
    missing ||
    wrongMode ||
    responseVersion < captured.expectedVersion
  )
    throw new PortalClientErrorV1('invalid-response');
  return ids.map((id) => byId.get(id.toLowerCase())!);
}

/** How many cards a command asks for. */
const commandSizeV1 = (command: QrCommandV1) =>
  command.operation === 'qr-batch' ? command.accountIds.length : 1;

/** The cards of an answer, checked; anything malformed is an invalid answer. */
function receivedCardsV1(cards: unknown): PrintCardV1[] {
  try {
    return validatePrintCardsV1(cards);
  } catch {
    throw new PortalClientErrorV1('invalid-response');
  }
}

/** Credentials/blobs never enter React state, errors, URLs or persistent storage. */
export function createQrOperationV1({
  client,
  publish,
  now = Date.now,
  onAuthorizationLost,
}: Readonly<{
  client: PortalAdminClientV1;
  publish: (state: QrOperationStateV1) => void;
  now?: () => number;
  onAuthorizationLost?: (error: PortalClientErrorV1) => void;
}>) {
  let state: QrOperationStateV1 = { state: 'idle' };
  let generation = 0;
  let active: AbortController | undefined;
  let prepared: ReturnType<PortalAdminClientV1['prepareCommand']> | undefined;
  let command: QrCommandV1 | undefined;
  let draw: QrDrawingV1 | undefined;
  let answer: { cards: PrintCardV1[]; version: number } | undefined;
  let artifact: QrArtifactV1 | undefined;
  let startedAt = 0;
  const downloads = createQrDownloadsV1();

  function emit(next: QrOperationStateV1) {
    state = next;
    publish(next);
  }

  function clear(next: 'idle' | 'expired' = 'idle') {
    generation++;
    active?.abort();
    active = prepared = command = draw = answer = artifact = undefined;
    downloads.clear();
    emit({ state: next });
  }

  async function requestCards(current: number, controller: AbortController) {
    const captured = command!;
    emit({ state: 'requesting', count: commandSizeV1(captured) });
    const response = await prepared!.execute(controller.signal);
    if (current !== generation) return;
    if (response.state !== 'qr') throw new PortalClientErrorV1('invalid-response');
    answer = {
      cards: orderedCardsV1(receivedCardsV1(response.cards), captured, response.version),
      version: response.version,
    };
    prepared = command = undefined;
  }

  async function drawCards(finish: ReturnType<QrDrawingV1>, current: number) {
    const { cards, version } = answer!;
    emit({ state: 'rendering', completed: 0, total: cards.length });
    const drawn = await finish(cards, (completed, total) => {
      if (current === generation) emit({ state: 'rendering', completed, total });
    });
    if (current !== generation) return;
    artifact = drawn;
    emit({ state: 'ready', version, copy: 'none', downloadFailed: false });
  }

  function handleFailure(error: unknown, stage: 'request' | 'render') {
    const failure =
      error instanceof PortalClientErrorV1 ? error : new PortalClientErrorV1('unavailable');
    if (failure.state === 'unauthenticated' || failure.state === 'forbidden') {
      clear();
      emit({ state: 'error', stage, error: failure, retryable: false, retryAt: 0 });
      onAuthorizationLost?.(failure);
      return;
    }
    const retryable = stage === 'render' || isPortalRetryableV1(failure);
    if (!retryable) prepared = command = undefined;
    emit({
      state: 'error',
      stage,
      error: failure,
      retryable,
      retryAt: now() + (failure.retryAfterSeconds ?? 0) * 1000,
    });
  }

  async function run() {
    if (active || (!prepared && !answer) || (state.state === 'error' && now() < state.retryAt))
      return;
    if (prepared && now() - startedAt >= 23 * 3_600_000) {
      clear('expired');
      return;
    }

    const current = ++generation;
    const controller = new AbortController();
    active = controller;
    try {
      const finish = draw!(controller.signal);
      if (prepared) await requestCards(current, controller);
      if (current === generation) await drawCards(finish, current);
    } catch (error) {
      if (current === generation) handleFailure(error, answer ? 'render' : 'request');
    } finally {
      // Whatever was started ahead ends with the run it was started for.
      controller.abort();
      if (active === controller) active = undefined;
    }
  }

  return {
    async submit(input: QrCommandV1, drawing: QrDrawingV1) {
      if (active || prepared || answer) return;
      const parsed = adminCommandV1.safeParse(input);
      if (!parsed.success) throw new PortalClientErrorV1('invalid-request');
      command = parsed.data as QrCommandV1;
      draw = drawing;
      prepared = client.prepareCommand(command);
      startedAt = now();
      await run();
    },
    retry: run,
    /** What the cards are drawn with changed (the portrait): the same cards, drawn again. */
    async redraw() {
      active?.abort();
      active = undefined;
      await run();
    },
    async copy() {
      if (!artifact || state.state !== 'ready' || state.copy === 'pending') return;
      const current = generation;
      const ready = state;
      emit({ ...ready, copy: 'pending' });
      const result = await copyQrImageV1(artifact);
      if (current === generation) emit({ ...ready, copy: result });
    },
    /** The card on screen. While it is drawn again, the one before stays. */
    imageUrl: () => artifact?.imageUrl ?? null,
    download(filename: string) {
      if (!artifact || state.state !== 'ready') return;
      try {
        downloads.download(artifact, filename);
        emit({ ...state, downloadFailed: false });
      } catch {
        emit({ ...state, downloadFailed: true });
      }
    },
    clear: () => clear(),
  };
}
