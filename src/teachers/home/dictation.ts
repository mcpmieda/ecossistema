/** Whoever turns speech into words. It is `asking` while the browser waits for a yes to the microphone:
 * nothing said until then is heard, and the yes itself (`let`) only opens it for the next time. */
export type Dictation = {
  start: (options: { language: string }) => Promise<void>;
  stop: () => Promise<void>;
  onPartial: (handler: (event: { text: string }) => void) => () => void;
  onFinal: (handler: (event: { text: string }) => void) => () => void;
  onState: (
    handler: (event: { state: 'asking' | 'listening' | 'idle'; reason?: string }) => void,
  ) => () => void;
};

type Heard = { isFinal: boolean; 0: { transcript: string } };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onresult: ((event: { resultIndex: number; results: ArrayLike<Heard> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type Voice = {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

function handlers<T>() {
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
/** What ends the listening for good; anything else, as a silence, only makes it start again. */
const REFUSED: Record<string, string> = {
  'not-allowed': 'not_granted',
  'service-not-allowed': 'unavailable',
  'audio-capture': 'unavailable',
  'language-not-supported': 'unavailable',
  network: 'unavailable',
};

/** Nobody answers the browser faster than this: when it starts sooner, it had nothing to ask. */
const ANSWERED_MS = 400;
/** What this page may do with the microphone; null where the browser does not say. */
const microphone = async (): Promise<PermissionStatus | null> => {
  try {
    return await navigator.permissions.query({ name: 'microphone' as PermissionName });
  } catch {
    return null;
  }
};

/** The browser's own; none where it has none. Its maker, and not the school, does the listening. */
export function browserDictation(): Dictation | null {
  const { SpeechRecognition, webkitSpeechRecognition } = window as Voice;
  const Listener = SpeechRecognition ?? webkitSpeechRecognition;
  if (!Listener) return null;
  const partial = handlers<{ text: string }>();
  const final = handlers<{ text: string }>();
  const state = handlers<{ state: 'asking' | 'listening' | 'idle'; reason?: string }>();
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
  return {
    start: async ({ language }) => {
      let refused: string | undefined;
      let asks = !isLet;
      const began = performance.now();
      const own = new Listener();
      own.lang = language;
      own.interimResults = true;
      // On Android each of a long listening's results repeats the ones before.
      own.continuous = !/Android/u.test(navigator.userAgent);
      own.onstart = () => {
        if (!asks) return;
        asks = false;
        isLet = true;
        if (performance.now() - began < ANSWERED_MS) return state.tell({ state: 'listening' });
        // Whoever said yes to the browser is not holding the button any more.
        refused = 'let';
        own.abort();
      };
      own.onresult = ({ resultIndex, results }) => {
        let coming = '';
        for (const result of Array.from(results).slice(resultIndex))
          if (result.isFinal) final.tell({ text: `${result[0].transcript.trim()} ` });
          else coming += result[0].transcript;
        if (coming) partial.tell({ text: coming });
      };
      own.onerror = ({ error }) => {
        refused = REFUSED[error] ?? refused;
      };
      own.onend = () => {
        // It stops by itself at a pause: whoever still holds the button is still speaking.
        if (listener === own && !refused) return own.start();
        listener = null;
        const end = (reason: string) => state.tell({ state: 'idle', reason });
        if (refused !== 'not_granted') return end(refused ?? 'stopped');
        // Said no for good, the browser does not ask again; closed without an answer, it does.
        void microphone().then((status) =>
          end(status?.state === 'denied' ? 'blocked' : 'not_granted'),
        );
      };
      listener = own;
      state.tell({ state: asks ? 'asking' : 'listening' });
      own.start();
    },
    stop: async () => {
      const own = listener;
      listener = null;
      own?.stop();
    },
    onPartial: partial.on,
    onFinal: final.on,
    onState: state.on,
  };
}
