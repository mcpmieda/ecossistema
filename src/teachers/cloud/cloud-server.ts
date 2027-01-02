import {
  CLOUD_MINE_V1,
  CLOUD_PART_BYTES_V1,
  TEACHERS_CLOUD_FILE_PATH_V1,
  TEACHERS_CLOUD_PATH_V1,
  type CloudAnswerV1,
  type CloudAskV1,
  type CloudClashV1,
  type CloudClosedV1,
  type CloudDroppedV1,
  type CloudFolderV1,
  type CloudFoundV1,
  type CloudItemV1,
  type CloudOrderedV1,
  type CloudReadV1,
  type CloudReviewedV1,
  type CloudPicturesV1,
  type CloudRefusalV1,
  type CloudOutcomeV1,
  CloudRequestV1,
  type CloudSharedV1,
  type CloudTrailV1,
  type CloudVersionV1,
  type CloudWholeV1,
} from '../../../shared/teachers/cloud-v1';
import { inThisYearV1 } from '../../shared/test-year/test-year-v1';
import { inPlaceOf } from '../server';

/** The teacher's own folder, and the way down from it. */
export const TOP: CloudTrailV1 = { from: CLOUD_MINE_V1, ids: [] };
export const under = ({ from, ids }: CloudTrailV1, ...more: string[]): CloudTrailV1 => ({
  from,
  ids: [...ids, ...more],
});
/** The folder it is in. */
export const above = ({ from, ids }: CloudTrailV1): CloudTrailV1 => ({
  from,
  ids: ids.slice(0, -1),
});
export const keyOf = ({ from, ids }: CloudTrailV1) => [from, ...ids].join('/');
export const isMine = ({ from }: CloudTrailV1) => from === CLOUD_MINE_V1;

/** What the school refuses, or there is no folder of the teacher to read anything from. */
export type Why = CloudRefusalV1 | 'closed';
/** Why something was not done, in plain words. */
export const WHY: Readonly<Record<Why, string>> = {
  closed: 'Sua pasta ainda não chegou.',
  taken: 'Já existe outro com esse nome aqui.',
  locked: 'Está aberto em algum programa. Feche e tente de novo.',
  changed: 'O arquivo mudou enquanto isso. Atualize e tente de novo.',
  gone: 'Não está mais aqui. Atualize a página.',
  name: String.raw`O nome não pode ter " * : < > ? / \ | nem acabar com ponto.`,
  'inside-itself': 'Uma pasta não cabe dentro dela mesma.',
  'too-large': 'O arquivo é grande demais.',
  empty: 'O arquivo está vazio.',
  full: 'O OneDrive da escola está cheio. Avise a secretaria.',
  'read-only': 'É de outra pessoa: dá para ver, baixar e copiar.',
  'has-others': 'Há arquivos de outras pessoas nessa pasta. Você muda só os seus.',
  off: 'A secretaria deixou isso desligado.',
  away: 'O OneDrive não respondeu. Tente de novo.',
};
/** The cloud did not take the request, and why. */
export class CloudError extends Error {
  constructor(readonly reason: Why) {
    super(reason);
  }
}
export const whyOf = (cause: unknown) => WHY[cause instanceof CloudError ? cause.reason : 'away'];

function addressOf(path: string, what: Record<string, string | null>): string {
  const query = new URLSearchParams();
  const teacher = inPlaceOf();
  for (const [name, value] of Object.entries({ professor: teacher, ...what }))
    if (value !== null) query.set(name, value);
  // Some of these open by themselves, without the header of the page's own requests.
  return inThisYearV1(`${path}?${query}`);
}
const trailIn = ({ from, ids }: CloudTrailV1) => ({ em: from, trilha: ids.join('/') });
/** Longer than Microsoft ever takes. */
const PATIENCE_MS = 40_000;

async function answerOf<Answer>(response: Response): Promise<Answer> {
  const told = (await response.json().catch(() => null)) as
    (Answer & { state?: string; reason?: CloudRefusalV1 }) | null;
  if (response.ok && told) return told;
  throw new CloudError((told?.state === 'refused' && told.reason) || 'away');
}
async function read<Answer>(what: Record<string, string | null>, signal?: AbortSignal) {
  const response = await fetch(addressOf(TEACHERS_CLOUD_PATH_V1, what), {
    credentials: 'same-origin',
    cache: 'no-store',
    signal: signal ?? AbortSignal.timeout(PATIENCE_MS),
  }).catch(() => {
    throw new CloudError('away');
  });
  return answerOf<Answer>(response);
}
async function post<Answer>(body: object, what: Record<string, string> = {}): Promise<Answer> {
  const response = await fetch(addressOf(TEACHERS_CLOUD_PATH_V1, what), {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(PATIENCE_MS),
  }).catch(() => {
    throw new CloudError('away');
  });
  return answerOf<Answer>(response);
}

export const readFolder = (trail: CloudTrailV1) =>
  read<CloudFolderV1 | CloudClosedV1>(trailIn(trail));
/** What there is only with a folder: without one, the school answers that there is none. */
async function readOpen<Answer extends object>(what: Record<string, string>): Promise<Answer> {
  const answer = await read<Answer | CloudClosedV1>(what);
  if ('state' in answer) throw new CloudError('closed');
  return answer;
}
export const readBin = () => readOpen<readonly CloudDroppedV1[]>({ lixeira: '1' });
export const readShared = () => readOpen<CloudSharedV1>({ enviados: '1' });
export const readVersions = (trail: CloudTrailV1) =>
  read<readonly CloudVersionV1[]>({ ...trailIn(trail), versoes: '1' });
/** How much there is in a folder and in the ones in it. */
export const readWhole = (trail: CloudTrailV1) =>
  read<CloudWholeV1>({ ...trailIn(trail), inteira: '1' });
export const readPictures = (trail: CloudTrailV1, ids: readonly string[]) =>
  read<CloudPicturesV1>({ ...trailIn(trail), imagens: ids.join(',') });
export const search = (at: CloudTrailV1, text: string, next: string | null) =>
  post<CloudFoundV1>({ at, text, next }, { procura: '1' });

/** Whoever has to know what went to the bin: a sheet that is open here may be of that file. */
let hearsDrops: ((ids: ReadonlySet<string>) => void) | null = null;
export const hearDrops = (next: typeof hearsDrops): void => {
  hearsDrops = next;
};
export function tellDrops(request: CloudRequestV1, outcomes: readonly CloudOutcomeV1[]): void {
  if (request.operation !== 'drop') return;
  const gone = request.items.filter((_, at) => outcomes[at]?.done).map(({ ids }) => ids.at(-1)!);
  if (gone.length) hearsDrops?.(new Set(gone));
}
/** Asks for a change; what came of each thing, in the order they were asked. */
export async function change(request: CloudRequestV1) {
  const answer = await post<CloudAnswerV1>(request);
  if (answer.state === 'refused') throw new CloudError(answer.reason);
  const outcomes = answer.state === 'done' ? answer.outcomes : [];
  tellDrops(request, outcomes);
  return outcomes;
}

/** What the teacher wants of their files, as Claude reads it. */
export const askRobot = (asked: CloudAskV1) => post<CloudOrderedV1>(asked, { robo: '1' });
/** What is wrong in a test, as Claude sees it. */
export const askReview = (file: CloudReadV1) => post<CloudReviewedV1>(file, { revisa: '1' });

/** Where the content of a file is, for the page to show or for the browser to save, or all of a folder (`zip`). */
export const contentOf = (
  trail: CloudTrailV1,
  how: 'file' | 'show' | 'pdf' | 'picture' | 'zip' = 'file',
  /** As it was in one of before. */
  version: string | null = null,
) => addressOf(TEACHERS_CLOUD_FILE_PATH_V1, { ...trailIn(trail), como: how, versao: version });
async function bytesOf(address: string, init: RequestInit): Promise<ArrayBuffer> {
  const response = await fetch(address, {
    credentials: 'same-origin',
    cache: 'no-store',
    ...init,
  });
  if (!response.ok) await answerOf(response);
  return response.arrayBuffer();
}
export const readContent = (
  trail: CloudTrailV1,
  how: 'file' | 'pdf',
  signal?: AbortSignal,
  version?: string,
): Promise<ArrayBuffer> => bytesOf(contentOf(trail, how, version), { signal });
/** The pages of a file that is too large for Microsoft to draw, out of a copy of it that is not. */
export const showLight = (trail: CloudTrailV1, copy: Blob): Promise<ArrayBuffer> =>
  bytesOf(addressOf(TEACHERS_CLOUD_FILE_PATH_V1, { ...trailIn(trail), como: 'leve' }), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: copy,
  });
/** The browser saves it, as any other download. */
export function save(trail: CloudTrailV1, name: string, how: 'file' | 'zip' = 'file'): void {
  const link = document.createElement('a');
  link.href = contentOf(trail, how);
  link.download = name;
  link.click();
}

type SendingV1 = {
  signal?: AbortSignal;
  /** How much of it is there, from 0 to 1. */
  onProgress?: (share: number) => void;
  isRobot?: boolean;
};
/** One request with bytes, told how far it is: `fetch` does not say it. */
function put(
  what: Record<string, string | null>,
  body: Blob,
  { signal, onProgress }: Pick<SendingV1, 'signal' | 'onProgress'>,
  pass?: string,
): Promise<CloudAnswerV1> {
  return new Promise((done, failed) => {
    const request = new XMLHttpRequest();
    request.open('PUT', addressOf(TEACHERS_CLOUD_FILE_PATH_V1, what));
    request.setRequestHeader('Content-Type', 'application/octet-stream');
    if (pass) request.setRequestHeader('x-nuvem-envio', pass);
    request.upload.onprogress = ({ loaded }) => onProgress?.(loaded);
    request.onload = () => {
      try {
        const answer = JSON.parse(request.responseText) as CloudAnswerV1;
        if (answer.state === 'refused') failed(new CloudError(answer.reason));
        else done(answer);
      } catch {
        failed(new CloudError('away'));
      }
    };
    request.onerror = () => failed(new CloudError('away'));
    request.onabort = () => failed(new DOMException('', 'AbortError'));
    signal?.addEventListener('abort', () => request.abort());
    if (signal?.aborted) request.abort();
    else request.send(body);
  });
}
const itemIn = (answer: CloudAnswerV1): CloudItemV1 => {
  const outcome = answer.state === 'done' ? answer.outcomes[0] : undefined;
  if (outcome?.done && outcome.item) return outcome.item;
  throw new CloudError(outcome && !outcome.done ? outcome.reason : 'away');
};
const WAITS_MS = [1_000, 4_000, 10_000];
/** What only failed on the way is asked again: a phone walks out of the wifi. */
async function insist<Done>(work: () => Promise<Done>, signal?: AbortSignal): Promise<Done> {
  for (const wait of WAITS_MS) {
    try {
      return await work();
    } catch (cause) {
      if (signal?.aborted || !(cause instanceof CloudError) || cause.reason !== 'away') throw cause;
      await new Promise((next) => setTimeout(next, wait));
    }
  }
  return work();
}

/** Sends a file into a folder: whole when it is small and, when it is not, part after part. */
export async function sendFile(
  into: CloudTrailV1,
  { name, body, clash }: { name: string; body: Blob; clash: CloudClashV1 },
  { signal, onProgress, isRobot = false }: SendingV1 = {},
): Promise<CloudItemV1> {
  const tell = (from: number) => (loaded: number) =>
    onProgress?.(Math.min(1, (from + loaded) / Math.max(1, body.size)));
  if (body.size <= CLOUD_PART_BYTES_V1) {
    const what = {
      ...trailIn(into),
      nome: name,
      repetido: clash,
      robo: isRobot ? '1' : null,
    };
    return itemIn(await put(what, body, { signal, onProgress: tell(0) }));
  }
  const way = await post<CloudAnswerV1>({
    operation: 'upload',
    into,
    name,
    size: body.size,
    clash,
  } satisfies CloudRequestV1);
  if (way.state !== 'upload') throw new CloudError(way.state === 'refused' ? way.reason : 'away');
  for (let from = 0; ; from += CLOUD_PART_BYTES_V1) {
    const part = body.slice(from, from + CLOUD_PART_BYTES_V1);
    const answer = await insist(
      () => put({ de: String(from) }, part, { signal, onProgress: tell(from) }, way.pass),
      signal,
    );
    if (answer.state !== 'part') return itemIn(answer);
  }
}
/** Writes over a file with what was made of the one that was read, and never over another. */
export const writeOver = async (
  at: CloudTrailV1,
  version: string,
  body: Blob,
  isRobot = false,
): Promise<CloudItemV1> =>
  itemIn(await put({ ...trailIn(at), versao: version, robo: isRobot ? '1' : null }, body, {}));
