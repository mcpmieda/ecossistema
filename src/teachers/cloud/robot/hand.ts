/*
 * Between the robot, which is of the whole portal, and the Nuvem, which is only there while its page is open: the page
 * lends it a hand with the files, and takes it back as it closes.
 */
import type { CloudTrailV1 } from '../../../../shared/teachers/cloud-v1';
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
  /** Why Claude, who was asked, said nothing: nothing was done. */
  readonly unanswered?: 'over' | 'off' | 'away';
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
export type FilesHand = {
  /** What was asked of the files; null when it is of something else, or not for the page alone. */
  readonly ask: (
    text: string,
    how: {
      isSpoken: boolean;
      /** Of what was already done of this same request, which went on. */
      isInstead: boolean;
      /** Who is to understand it: the page alone, which gives null for what it does not know whole, or Claude, once the
       * robot decided that it is of the files (BN-DEC-227). */
      by: 'page' | 'claude';
      signal: AbortSignal;
      /** What is being done now, step after step. */
      onStep: (line: string) => void;
    },
  ) => Promise<FilesAnswer | null>;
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
