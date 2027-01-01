import type { AssistantEarsV1 } from '../../../shared/teachers/assistant-v1';

/** Whoever turns speech into words. Touched, the microphone is `opening`: nothing said until it is
 * `listening` is heard. It is `asking` while the browser waits for a yes to the microphone, and the yes
 * itself (`let`) only opens it for the next time. */
export type Hearing = {
  state: 'opening' | 'asking' | 'listening' | 'idle';
  reason?: string;
  /** Whether anybody still holds the button is not known: it goes on by itself. */
  isAlone?: boolean;
};
/** Some words that change no more, what else they may be and what writing them down cost, in millionths of a
 * dollar. */
type Final = { text: string; others: string[]; cost: number };
export type Dictation = {
  /** Who writes it down. */
  ears: AssistantEarsV1;
  /** The longest the last words take to come, in ms: then what came is all there is. */
  patience: number;
  /** With words that may be said, for whoever can expect them. */
  start: (options: { language: string; words: () => string }) => Promise<void>;
  /** The last words are still to come. */
  stop: () => void;
  /** And with this, none is. */
  abort: () => void;
  /** It may be spoken to soon: what takes time to open is opened, where nobody has to be asked. */
  warm: () => void;
  /** Nobody will, after all. */
  rest: () => void;
  onPartial: (handler: (event: { text: string }) => void) => () => void;
  onFinal: (handler: (event: Final) => void) => () => void;
  /** Somebody, or something, is heard, before any word is understood. */
  onSound: (handler: (event: object) => void) => () => void;
  onState: (handler: (event: Hearing) => void) => () => void;
  /** Whether the microphone is open already, for the next one. */
  onReady: (handler: (event: { isReady: boolean }) => void) => () => void;
};

/** The likeliest first. */
type Heard = { isFinal: boolean; 0: { transcript: string; confidence?: number } } & ArrayLike<{
  transcript: string;
}>;
export type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onaudiostart: (() => void) | null;
  onsoundstart: (() => void) | null;
  onresult: ((event: { resultIndex: number; results: ArrayLike<Heard> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type Voice = {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

export function handlers<T>() {
  const all = new Set<(event: T) => void>();
  return {
    on: (handler: (event: T) => void) => {
      all.add(handler);
      return () => {
        all.delete(handler);
      };
    },
    tell: (event: T) => {
      for (const handler of all) handler(event);
    },
  };
}
/** What ends the listening; anything else, as a silence, only makes it start again. The internet and a
 * microphone some other app has taken come back: only the rest is of a browser that cannot listen. */
export const REFUSED: Record<string, string> = {
  'not-allowed': 'not_granted',
  'service-not-allowed': 'unavailable',
  'language-not-supported': 'unavailable',
  'audio-capture': 'taken',
  network: 'offline',
};

/** Nobody answers the browser faster than this: when it starts sooner, it had nothing to ask. */
export const ANSWERED_MS = 400;
/** As many guesses of the same words as are worth reading. */
export const GUESSES = 5;
/** A browser that does not say when the microphone opens has it open by then. */
const OPENS_MS = 1500;
/** What this page may do with the microphone; null where the browser does not say. */
export const microphone = async (): Promise<PermissionStatus | null> => {
  try {
    return await navigator.permissions.query({ name: 'microphone' as PermissionName });
  } catch {
    return null;
  }
};

/** On Android each start of the browser's listening is heard, and no page turns that sound off. */
export const rings = () => /Android/u.test(navigator.userAgent);

/** What the browser listens with, where it has it. */
export const listenerOf = () => {
  const { SpeechRecognition, webkitSpeechRecognition } = window as Voice;
  return SpeechRecognition ?? webkitSpeechRecognition ?? null;
};
/** The browser's own; none where it has none. Its maker, and not the school, does the listening. */
export function browserDictation(): Dictation | null {
  const Listener = listenerOf();
  if (!Listener) return null;
  const partial = handlers<{ text: string }>();
  const final = handlers<Final>();
  const sound = handlers<object>();
  const state = handlers<Hearing>();
  let listener: Recognition | null = null;
  let isLet = false;
  void microphone().then((status) => {
    if (!status) return;
    const read = () => {
      isLet = status.state === 'granted';
    };
    read();
    status.onchange = read;
  });
  const begin = (language: string) => {
    let refused: string | undefined;
    let asks = !isLet;
    let isAlone = false;
    let isOpen = false;
    let late = 0;
    const own = new Listener();
    /** Another one listens by now, or none: what this one still has to say is of no use. */
    const isOver = () => listener !== null && listener !== own;
    const open = () => {
      clearTimeout(late);
      if (isOpen || asks || refused || isOver()) return;
      isOpen = true;
      state.tell({ state: 'listening', isAlone });
    };
    const listen = () => {
      isOpen = false;
      state.tell({ state: 'opening' });
      // While it has not begun it may be the browser asking.
      late = window.setTimeout(() => asks && state.tell({ state: 'asking' }), ANSWERED_MS);
      own.start();
    };
    own.lang = language;
    own.interimResults = true;
    own.maxAlternatives = GUESSES;
    // On Android each of a long listening's results repeats the ones before.
    own.continuous = !rings();
    const began = performance.now();
    own.onstart = () => {
      clearTimeout(late);
      late = window.setTimeout(open, OPENS_MS);
      if (!asks) return;
      isLet = true;
      asks = performance.now() - began >= ANSWERED_MS;
      // It asked, or only took long to begin, as an iPhone does.
      if (asks)
        void microphone().then((status) => {
          asks = false;
          isAlone = true;
          if (status?.state !== 'granted') return open();
          // Whoever said yes to the browser is not holding the button any more.
          refused = 'let';
          own.abort();
        });
    };
    own.onaudiostart = open;
    own.onsoundstart = () => isOver() || sound.tell({});
    own.onresult = ({ resultIndex, results }) => {
      open();
      if (!isOpen || isOver()) return;
      let coming = '';
      for (const result of Array.from(results).slice(resultIndex))
        if (result.isFinal) {
          const [text, ...others] = Array.from(result, (one) => `${one.transcript.trim()} `);
          final.tell({ text: text!, others, cost: 0 });
        } else coming += result[0].transcript;
      if (coming) partial.tell({ text: coming });
    };
    own.onerror = ({ error }) => {
      refused = REFUSED[error] ?? refused;
    };
    own.onend = () => {
      clearTimeout(late);
      if (isOver()) return;
      // It stops by itself at a pause: whoever still holds the button is still speaking.
      if (listener === own && !refused) return listen();
      listener = null;
      const end = (reason: string) => state.tell({ state: 'idle', reason });
      if (refused !== 'not_granted') return end(refused ?? 'stopped');
      // Said no for good, the browser does not ask again; closed without an answer, it does.
      void microphone().then((status) =>
        end(status?.state === 'denied' ? 'blocked' : 'not_granted'),
      );
    };
    listener = own;
    listen();
  };
  const take = () => {
    const own = listener;
    listener = null;
    return own;
  };
  return {
    ears: 'browser',
    patience: 4000,
    start: async ({ language }) => begin(language),
    stop: () => take()?.stop(),
    abort: () => take()?.abort(),
    // It is the browser's microphone, and opens at once.
    warm: () => undefined,
    rest: () => undefined,
    onPartial: partial.on,
    onFinal: final.on,
    onSound: sound.on,
    onState: state.on,
    onReady: () => () => undefined,
  };
}
