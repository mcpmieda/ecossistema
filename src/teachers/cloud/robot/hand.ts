/*
 * Between the robot, which is of the whole portal, and the Nuvem, which is only there while its page is open: the page
 * lends it a hand with the files, and takes it back as it closes.
 */
import type { CloudReadV1, CloudTrailV1, FilesOrderV1 } from '../../../../shared/teachers/cloud-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';

/** What came of a request, for the robot to tell. */
export type FilesAnswer = {
  readonly line: string;
  /** What may be answered to it, the yes first; each goes on from there. */
  readonly ways?: readonly { readonly label: string; readonly act: () => Promise<FilesAnswer> }[];
  /** What was done, as it is written down to be undone (`past.ts`), when something of it may come back. */
  readonly undo?: string;
  /** It could not be done. */
  readonly isFailed?: boolean;
  /** The page shows it by itself: nothing else has to be said. */
  readonly isSeen?: boolean;
  /** Who understood it and, in millionths of a dollar, what it cost. */
  readonly by: 'page' | 'claude';
  readonly cost: number;
};
export type OpenFolder = {
  readonly trail: CloudTrailV1;
  /** From the first folder down, and nothing at the top: "Provas › 1º trimestre". */
  readonly place: string;
  /** The teacher puts things in it, and nobody else sees them. */
  readonly isOwn: boolean;
  /** What the things in it are called. */
  readonly names: readonly string[];
};
type How = {
  /** Of what was already done of this same request, which went on. */
  readonly isInstead: boolean;
  /** Of one request, whatever it takes to do it. */
  readonly signal: AbortSignal;
  /** What is being done now, step after step. */
  readonly onStep: (line: string) => void;
};
export type FilesHand = {
  /** What was asked of the files, as the page understands it alone; null when it is of something else, or not known whole. */
  readonly ask: (text: string, how: How) => Promise<FilesAnswer | null>;
  /** What Claude says to do with them, each by its place in the list that was told last (BN-DEC-229): what came of it, in
   * words for Claude too, and what is written in the ones it read. */
  readonly does: (
    steps: readonly FilesOrderV1[],
    /** `isLast`: nothing comes after it. */
    how: How & { readonly isLast: boolean },
  ) => Promise<FilesAnswer & { readonly told: string; readonly read: readonly CloudReadV1[] }>;
  /** What was asked along with a reading, for when nothing more is changed because of it; null when there is none. */
  readonly ends: (how: How) => Promise<FilesAnswer | null>;
  /** The files there are to choose from now, each with its number. */
  readonly told: () => readonly string[];
  /** The next thing that is wrong in the test that is open and was not told yet; each is told once. */
  readonly notice: () => string | null;
  /** Claude looks for more of them, once for each test; null when there is nothing to look in. */
  readonly review: () => Promise<void> | null;
  /** Whether it is of the files for sure, and whether it may be. */
  readonly isOfFiles: (text: string) => boolean;
  readonly mayBeOfFiles: (text: string) => boolean;
  /** What the page does by itself, and nothing is lost if more is said: of the document that is open and not saved. */
  readonly isAtOnce: (text: string) => boolean;
  /** A file is open over the page: what is asked may be of it, before all else. */
  readonly hasOpen: () => boolean;
  /** The folder that is open; null of what others sent and of the bin. */
  readonly folder: () => OpenFolder | null;
  /** Nobody waits for a yes any more. */
  readonly drop: () => void;
};
/** What is shown in the field, to begin with. */
export const FILE_EXAMPLES = [
  { id: 'nuvem-procura', label: 'Procurar um arquivo', text: 'Procura ' },
  { id: 'nuvem-le', label: 'Ler e resumir', text: 'Lê e resume ' },
  { id: 'nuvem-muda', label: 'Mudar um texto', text: 'No arquivo ' },
  { id: 'nuvem-pasta', label: 'Criar uma pasta', text: 'Cria a pasta ' },
  { id: 'nuvem-todos', label: 'Mandar para todos', text: 'Manda para todos o arquivo ' },
  { id: 'nuvem-volta', label: 'Trazer da lixeira', text: 'Recupera o arquivo ' },
];
let lent: FilesHand | null = null;
const waiting = new Set<(hand: FilesHand) => void>();
export const lendHand = (hand: FilesHand | null): void => {
  lent = hand;
  if (!hand) return;
  for (const go of waiting) go(hand);
  waiting.clear();
};
export const filesHand = () => lent;
/** The hand for what takes nobody to the Nuvem, which only comes when it is wanted. */
let far: typeof import('./afar') | null = null;
export const bringAfar = async () => (far ??= await import('./afar'));
/** The files there are to choose from, in the Nuvem or found from another page. */
export const filesTold = (): readonly string[] => (lent ?? far?.afarHand)?.told() ?? [];
/** What was asked along with a reading, once the request ends. */
export const endsFiles: FilesHand['ends'] = async (how) =>
  (await (lent ?? far?.afarHand)?.ends(how)) ?? null;
/** The hand of the page that is about to open; null when it does not come. */
const COMES_MS = 15_000;
export const comingHand = (): Promise<FilesHand | null> =>
  new Promise((resolve) => {
    if (lent) return resolve(lent);
    waiting.add(resolve);
    setTimeout(() => {
      waiting.delete(resolve);
      resolve(null);
    }, COMES_MS);
  });

/** Of the files for sure, said from any other page: with "prova" and "lista" alone it may be of the grades. */
const KINDS =
  'provas?|avaliac(?:ao|oes)|planos?|planilhas?|listas?|textos?|trabalhos?|atividades?|roteiros?|slides?|fotos?';
const FROM_AFAR = new RegExp(
  String.raw`\b(?:arquivos?|documentos?|planilhas?|slides?|apresentac(?:ao|oes)|pdfs?|word|excel|power ?point|onedrive|(?:na|da|minha) nuvem|lixeira)\b|\bpastas? (?!d[ao] alun)|^(?:\S+ ){0,3}(?:abr|mostr|acha|ache|procur|cade|onde|baix|le|leia|imprim|apag|exclu|renome|mand|envi|edit)[a-z]* (?:\S+ ){0,2}(?:minhas?|meus?) (?:${KINDS})\b`,
  'u',
);
export const isOfFilesFromAfar = (text: string) => FROM_AFAR.test(plainV1(text));
