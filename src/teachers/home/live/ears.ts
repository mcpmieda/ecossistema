import type { AssistantEarsV1 } from '../../../../shared/teachers/assistant-v1';

/** What was heard of the request that is being said, from its beginning. */
export type Heard = {
  text: string;
  /** What else it may have been. */
  others: readonly string[];
  /** All that was said until now is in the text: nobody spoke after it, and nothing is being written down. */
  isWhole: boolean;
  /** Whoever writes it down says that the sentence is over. */
  isOver: boolean;
  /** What writing it down cost, in millionths of a dollar. */
  cost: number;
  /** What was heard before it and taken for the robot's own voice. */
  dropped?: readonly string[];
};
/** Why nobody listens any more: nothing when it was told to stop. */
export type Lost =
  'asking' | 'refused' | 'blocked' | 'unavailable' | 'offline' | 'taken' | 'over' | 'away';
/** Whoever listens to one request after another, until told to stop. */
export type LiveEars = {
  ears: AssistantEarsV1;
  /** The phone makes a sound of its own each time it starts. */
  rings: boolean;
  start: (words: () => string) => Promise<void>;
  /** What was heard is a request: what comes is of the next one. */
  next: () => void;
  /** Somebody is about to speak: resting between two times it listens, it begins the next one now. It may have gone deaf
   * (`isDeaf`) when something loud was not heard. */
  awake?: (isDeaf?: boolean) => void;
  /** Deaf for a while, with the microphone closed. */
  stop: () => void;
  on: (told: {
    /** It hears from now on, or nothing until it is open again. */
    open: () => void;
    closed?: () => void;
    /** Somebody speaks. */
    voice: () => void;
    heard: (heard: Heard) => void;
    /** What was heard is of nobody who speaks to it: nothing comes of it. */
    nothing?: () => void;
    lost: (why: Lost) => void;
  }) => void;
};
