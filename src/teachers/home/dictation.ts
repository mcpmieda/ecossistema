/** Whoever turns speech into words: the page this demonstration is in, or the browser. */
export type Dictation = {
  start: (options: { language: string }) => Promise<void>;
  stop: () => Promise<void>;
  onPartial: (handler: (event: { text: string }) => void) => () => void;
  onFinal: (handler: (event: { text: string }) => void) => () => void;
  onState: (handler: (event: { state: string; reason?: string }) => void) => () => void;
};

type Heard = { isFinal: boolean; 0: { transcript: string } };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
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
      return () => void all.delete(handler);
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

/** The browser's own; none where it has none. Its maker, and not the school, does the listening. */
export function browserDictation(): Dictation | null {
  const { SpeechRecognition, webkitSpeechRecognition } = window as Voice;
  const Listener = SpeechRecognition ?? webkitSpeechRecognition;
  if (!Listener) return null;
  const partial = handlers<{ text: string }>();
  const final = handlers<{ text: string }>();
  const state = handlers<{ state: string; reason?: string }>();
  let listener: Recognition | null = null;
  return {
    start: async ({ language }) => {
      let refused: string | undefined;
      const own = new Listener();
      own.lang = language;
      own.interimResults = true;
      // On Android each of a long listening's results repeats the ones before.
      own.continuous = !/Android/u.test(navigator.userAgent);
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
        state.tell({ state: 'idle', reason: refused ?? 'stopped' });
      };
      own.start();
      listener = own;
      state.tell({ state: 'listening' });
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
