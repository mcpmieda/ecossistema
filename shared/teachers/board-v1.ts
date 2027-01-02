/** A board of the Lousa (o quadro): a lesson in screens, each drawn by Claude (BN-DEC-237). It is kept whole, as the
 * `piece` of the keep (`keep-v1.ts`). */

/** How the teacher wants the lesson. */
export type BoardChoicesV1 = {
  minutes: 50 | 30 | 20;
  level: 'easy' | 'medium' | 'hard';
  telling: 'direct' | 'middle' | 'detailed';
  words: 'few' | 'some' | 'many';
  /** `mixed`: Claude chooses for each screen. */
  moves: ScreenMovesV1 | 'mixed';
  shape: ScreenShapeV1;
  /** "6º ano", when it was said. */
  for: string;
};

/** Every screen is drawn with levers, numbers that change it. Still, they stay where they begin; moving, they go by
 * themselves; live, the teacher pulls them. Going from one to another is of the page, and costs nothing. */
export type ScreenMovesV1 = 'still' | 'moving' | 'live';
export type ScreenShapeV1 = 'wide' | 'tall';
/** For the projector, and for a phone. */
export const SCREEN_SIZES_V1 = {
  wide: { width: 1600, height: 900 },
  tall: { width: 900, height: 1600 },
} as const satisfies Record<ScreenShapeV1, object>;
/** The smallest letters: what is read from the back of the room. */
export const SCREEN_LETTERS_V1 = { wide: 26, tall: 30 } as const satisfies Record<
  ScreenShapeV1,
  number
>;
/** The longest drawing, with its script. */
export const SCREEN_BYTES_V1 = 60 * 1024;

export type ScreenV1 = {
  id: string;
  title: string;
  /** What is seen in it, in one line: the outline the teacher reads before anything is drawn. */
  shows: string;
  moves: ScreenMovesV1;
  minutes: number;
  /** An `<svg>` and, when it has levers, its `<script type="tela">`; null until it is drawn. It is only ever opened in the
   * closed box. */
  drawn: string | null;
  /** What the teacher may say while it is shown: only they see it. */
  says: string;
};
/** A figure of the board. Its file is in the teacher's own Nuvem, in the folder ARQUIVOS, and the drawing has its place
 * (`<image data-figura="…">`, with the mark). */
export type BoardFigureV1 = {
  mark: string;
  /** The number of the file, which goes with it wherever it is moved to. */
  file: string;
  alt: string;
  tall: number;
  /** The page of the internet it came from. */
  source?: string;
};
export type BoardV1 = {
  topic: string;
  choices: BoardChoicesV1;
  style: string;
  screens: readonly ScreenV1[];
  figures: readonly BoardFigureV1[];
  /** When the teacher said that it is good to be shown. It is theirs to know, and stops nothing. */
  approved: string | null;
};

/** Where the levers of a screen are, by their names: all there is to tell the projector. */
export type LeversV1 = Readonly<Record<string, number>>;
