/*
 * Between the robot, which is of the whole portal, and the Nuvem, which is only there while its page is open: the page
 * lends it a hand with the files, and takes it back as it closes.
 */
/** What came of a request, for the robot to tell. */
export type FilesAnswer = {
  readonly line: string;
  /** What may be answered to it, the yes first; each goes on from there. */
  readonly ways?: readonly { readonly label: string; readonly act: () => Promise<FilesAnswer> }[];
  /** How to go back on what was done. */
  readonly undo?: { readonly label: string; readonly act: () => void };
  /** It could not be done. */
  readonly isFailed?: boolean;
  /** The page shows it by itself: nothing else has to be said. */
  readonly isSeen?: boolean;
  /** Who understood it and, in millionths of a dollar, what it cost. */
  readonly by: 'page' | 'claude';
  readonly cost: number;
};
export type FilesHand = {
  /** What was asked of the files; null when it is of something else. */
  readonly ask: (
    text: string,
    how: { isSpoken: boolean; signal: AbortSignal },
  ) => Promise<FilesAnswer | null>;
  /** Whether it is of the files for sure, and whether it may be. */
  readonly isOfFiles: (text: string) => boolean;
  readonly mayBeOfFiles: (text: string) => boolean;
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
export const lendHand = (hand: FilesHand | null): void => {
  lent = hand;
};
export const filesHand = () => lent;
