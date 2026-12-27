import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@heroui/react';
import { CalendarCheck, FileSpreadsheet, FileUser, type LucideIcon } from 'lucide-react';
import { DeskGroupV1, DeskValueV1, type DeskToneV1 } from '../../../shared/ui/desk-v1';
import { schoolShortDateTimeTextV1 } from '../../../../shared/locale-format-v1';
import type {
  FrequencyCollectionKindV2,
  FrequencyCollectionRequestsV2,
} from '../../../../shared/attendance-contracts/frequency-v2';
import type { OneDriveSyncStatusV1 } from '../../../../shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1';
import { FrequencyClientErrorV2 } from '../../student-portal/frequency/client-v2';
import { requestOneDriveSyncV1 } from '../onedrive-sync/onedrive-sync-client-v1';
import { createCollectionClientV2, type CollectionClientV2 } from './frequency-client-v2';
import { frequencyErrorsV2, frequencyFailureCodesV2 } from './frequency-texts-v2';

/** While a reading was asked for and has not ended, the page asks how it goes. */
const FOLLOW_MS_V2 = 5_000;
/** Without an answer for a minute, the page says so and gives the button back. */
const FOLLOW_FAILURES_V2 = 12;
const defaultClient = createCollectionClientV2();

type AnswerV2 = {
  readonly text: string;
  readonly tone: DeskToneV1;
  /** Asked for and still not over: its button waits. */
  readonly busy?: boolean;
};
const refusalOfV2 = (reason: unknown) =>
  reason instanceof FrequencyClientErrorV2 ? reason.state : 'unavailable';
const failed = (text: string): AnswerV2 => ({ text, tone: 'danger' });
const ended = (at: string) => `Concluída em ${schoolShortDateTimeTextV1(at)}`;

function waitingAnswerV2({ computers }: FrequencyCollectionRequestsV2): AnswerV2 {
  if (computers.online === 0)
    return { text: 'Nenhum computador com o Coletor aberto', tone: 'warning', busy: true };
  if (computers.ready === 0)
    return { text: 'Smecel desconectado: entre pelo Coletor', tone: 'warning', busy: true };
  return { text: 'Esperando o computador', tone: 'accent', busy: true };
}
function collectionAnswerV2(
  data: FrequencyCollectionRequestsV2 | null,
  kind: FrequencyCollectionKindV2,
): AnswerV2 | null {
  const last = data?.requests.find((request) => request.kind === kind);
  if (!data || !last) return null;
  switch (last.state) {
    case 'waiting':
      return waitingAnswerV2(data);
    case 'collecting':
      return { text: 'Coletando', tone: 'accent', busy: true };
    case 'done':
      return { text: ended(last.finishedAt!), tone: 'success' };
    case 'failed':
      if (last.code === null) return failed('O computador não terminou a coleta');
      return failed(frequencyFailureCodesV2[last.code] ?? 'A coleta falhou');
    case 'expired':
      return failed('Nenhum computador respondeu');
  }
}

/** Runs `follow` again and again while it says there is more to come and the page is on screen. */
function useFollowV2(follow: (signal: AbortSignal) => Promise<boolean>, start: boolean) {
  const [round, setRound] = useState(start ? 1 : 0);
  useEffect(() => {
    if (round === 0) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const next = async () => {
      const more =
        document.visibilityState === 'hidden' ||
        // A failed read says nothing about the collection: it is asked again.
        (await follow(controller.signal).catch(() => true));
      if (more && !controller.signal.aborted) timer = setTimeout(() => void next(), FOLLOW_MS_V2);
    };
    void next();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [follow, round]);
  return useCallback(() => setRound((value) => value + 1), []);
}

function useCollectionsV2(client: CollectionClientV2, year: number) {
  const [data, setData] = useState<FrequencyCollectionRequestsV2 | null>(null);
  const [refused, setRefused] = useState<Partial<Record<FrequencyCollectionKindV2, string>>>({});
  const failures = useRef(0);
  const follow = useCallback(
    async (signal: AbortSignal) => {
      try {
        const answer = await client.read(year, signal);
        failures.current = 0;
        if (!signal.aborted) setData(answer);
        return answer.requests.some(({ state }) => state === 'waiting' || state === 'collecting');
      } catch (reason) {
        if (signal.aborted) return false;
        failures.current += 1;
        const state = refusalOfV2(reason);
        if (failures.current < FOLLOW_FAILURES_V2 && state === 'unavailable') return true;
        setData(null);
        setRefused({ frequency: state, report: state });
        return false;
      }
    },
    [client, year],
  );
  const again = useFollowV2(follow, true);
  const ask = async (kind: FrequencyCollectionKindV2) => {
    setRefused((current) => ({ ...current, [kind]: undefined }));
    try {
      await client.request(kind, year);
      failures.current = 0;
      again();
    } catch (reason) {
      setRefused((current) => ({ ...current, [kind]: refusalOfV2(reason) }));
    }
  };
  const answer = (kind: FrequencyCollectionKindV2) => {
    const refusal = refused[kind];
    return refusal === undefined
      ? collectionAnswerV2(data, kind)
      : failed(frequencyErrorsV2[refusal] ?? frequencyErrorsV2.unavailable!);
  };
  return { ask, answer };
}

const SETTLED_V2: ReadonlySet<string | null> = new Set(['applied', 'no-changes', 'ignored']);
/** How a reading of every workbook goes, and once none is left, the ones whose grades did not go in. */
function workbooksAnswerV2(status: OneDriveSyncStatusV1): AnswerV2 {
  const files = status.files.filter((file) => !file.removed);
  const ahead = files.filter((file) => file.state !== 'idle').length;
  if (ahead > 0)
    return { text: `Lendo ${files.length - ahead} de ${files.length}`, tone: 'accent', busy: true };
  const held = files.filter((file) => !SETTLED_V2.has(file.lastOutcome)).length;
  const done = ended(new Date().toISOString());
  return held === 0
    ? { text: done, tone: 'success' }
    : { text: `${done}. Com pendência no OneDrive: ${held}`, tone: 'warning' };
}
/** The grades come from the teachers' workbooks, read by the sync: no computer takes part. */
function useGradesV2() {
  const [answer, setAnswer] = useState<AnswerV2 | null>(null);
  const failures = useRef(0);
  const follow = useCallback(async (signal: AbortSignal) => {
    const reply = await requestOneDriveSyncV1({ action: 'status' }, signal);
    if (reply.state !== 'status') {
      failures.current += 1;
      if (failures.current < FOLLOW_FAILURES_V2) return true;
      setAnswer(failed('Leitura das planilhas sem resposta'));
      return false;
    }
    failures.current = 0;
    const now = workbooksAnswerV2(reply.status);
    setAnswer(now);
    return now.busy === true;
  }, []);
  const again = useFollowV2(follow, false);
  const ask = async () => {
    setAnswer({ text: 'Pedindo a leitura', tone: 'accent', busy: true });
    const reply = await requestOneDriveSyncV1({ action: 'read-all' });
    if (reply.state !== 'status')
      setAnswer(
        failed(
          reply.state === 'not-authorized'
            ? 'Sessão expirada. Entre novamente.'
            : 'Leitura das planilhas indisponível',
        ),
      );
    else if (!reply.status.settings.enabled || reply.status.settings.paused)
      setAnswer(failed('A leitura das planilhas está desligada no OneDrive'));
    else {
      failures.current = 0;
      again();
    }
  };
  return { ask, answer };
}

function CollectButtonV2({
  icon: Icon,
  name,
  answer,
  onPress,
}: Readonly<{
  icon: LucideIcon;
  name: string;
  answer: AnswerV2 | null;
  onPress: () => Promise<void>;
}>) {
  const [sending, setSending] = useState(false);
  const busy = sending || answer?.busy === true;
  return (
    <div className="collect-now">
      <Button
        size="sm"
        variant="secondary"
        className="import-step"
        aria-label={`Coletar ${name} agora`}
        isPending={busy}
        onPress={() => {
          setSending(true);
          void onPress().finally(() => setSending(false));
        }}
      >
        <Icon aria-hidden />
        <span>{name}</span>
      </Button>
      <output>{answer ? <DeskValueV1 tone={answer.tone}>{answer.text}</DeskValueV1> : null}</output>
    </div>
  );
}

/** "Coletar agora" (BN-DEC-148): a reading before its time, asked from the Centro. The student list
 * and the frequency come by the Coletor; the grades, by the sync of the teachers' workbooks. */
export function CollectNowV2({
  year,
  client = defaultClient,
}: Readonly<{ year: number; client?: CollectionClientV2 }>) {
  const collections = useCollectionsV2(client, year);
  const grades = useGradesV2();
  return (
    <DeskGroupV1 label="Coletar agora">
      <div className="import-steps">
        <CollectButtonV2
          icon={FileUser}
          name="Relatório"
          answer={collections.answer('report')}
          onPress={() => collections.ask('report')}
        />
        <CollectButtonV2
          icon={CalendarCheck}
          name="Frequência"
          answer={collections.answer('frequency')}
          onPress={() => collections.ask('frequency')}
        />
        <CollectButtonV2
          icon={FileSpreadsheet}
          name="Notas"
          answer={grades.answer}
          onPress={grades.ask}
        />
      </div>
    </DeskGroupV1>
  );
}
