import { Button } from '@heroui/react';
import { ArrowUp, ChevronUp, Lock, Mic, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { AssistantEarsV1 } from '../../../shared/teachers/assistant-v1';
import type { Dictation } from './dictation';

/** Less than this is a touch and not a held button. With nothing said, it still is one for as long again: nobody
 * touches a phone that fast. */
const HELD_MS = 350;
/** Until the finger goes this far, in px, the button stays where it is. */
const SLACK = 12;
/** How far to the left it is dragged to give up. Let go from halfway there on, nothing is sent, and what was
 * said stays in the field. */
const GIVES_UP = 90;
const DOUBTS = GIVES_UP / 2;
/** And up, for it to go on listening with nobody holding it; let go on the way there, it stays too. */
const LOCKS = 56;
const LOCKS_LET_GO = 28;
/** The grades of a whole class take less than this: then what was said goes by itself. */
const LONGEST_S = 120;
/** The end is told from here. */
const ENDS_S = 10;
/** Let go, it still listens for this long: the finger is faster than the last syllable. */
const TAIL_MS = 300;
/** With nothing heard for this long, it says so. */
const SILENT_MS = 4000;

/** Why nothing came of it: `let` is the yes to the microphone, which is not yet a request. */
export type Unheard =
  | 'touch'
  | 'silence'
  | 'dropped'
  | 'let'
  | 'refused'
  | 'blocked'
  | 'unavailable'
  | 'offline'
  | 'taken'
  /** No more of it is written down today, or nobody answered. */
  | 'over'
  | 'away'
  /** It stopped halfway, and what had been said is in the field, to be checked. */
  | 'cut';
const REASONS: Record<string, Unheard> = {
  let: 'let',
  not_granted: 'refused',
  blocked: 'blocked',
  unavailable: 'unavailable',
  offline: 'offline',
  taken: 'taken',
  over: 'over',
  away: 'away',
};
/** What is known of what was said out loud. */
export type Spoken = {
  /** Who wrote it down, and for how much, in millionths of a dollar. */
  ears: AssistantEarsV1;
  cost: number;
  /** What else it may have been. */
  others: readonly string[];
  /** How long it took, in ms, for the microphone to open, to be spoken and to be written. */
  opened: number;
  spoken: number;
  written: number;
  /** Only of the live voice: the silence that there was until it was taken. */
  quiet?: number;
};
type Told = {
  /** What has been understood until now. */
  write: (text: string) => void;
  send: (text: string, spoken: Spoken) => void;
  /** Words that may be said. */
  words: () => string;
  unheard: (why: Unheard) => void;
};

/** What was heard until now, and how it goes. */
type Now = {
  said: string;
  /** The same with a piece of it as it may also have been. */
  others: readonly string[];
  cost: number;
  coming: string;
  /** When it was touched, began to hear and was let go. */
  from: number;
  heard: number;
  over: number;
  held: boolean;
  dropped: boolean;
  cut: boolean;
};
const NOTHING_SAID: Now = {
  said: '',
  others: [],
  cost: 0,
  coming: '',
  from: 0,
  heard: 0,
  over: 0,
  held: false,
  dropped: false,
  cut: false,
};
/** Of so many the rest is noise. */
const OTHERS = 6;

/** Touched, it is `opening` until the microphone hears, also after each pause where the browser stops by
 * itself. It is `asking` while the browser waits for a yes, and `ending` while only the last words are
 * waited for. */
type Step = 'off' | 'asking' | 'opening' | 'hearing' | 'ending';
/** What was said goes, stays in the field to be checked, or is nothing. */
type Ends = 'send' | 'keep' | 'drop';

/** Held to speak and let go to send; dragged to the left it gives up, and up it stays by itself. None
 * where nobody listens. */
export function useVoice(dictation: Dictation | null, told: Told) {
  const [voice, setVoice] = useState(dictation);
  const [step, setStep] = useState<Step>('off');
  const [locked, setLocked] = useState(false);
  /** It heard something already, or could have. */
  const [began, setBegan] = useState(false);
  const [silent, setSilent] = useState(false);
  const [ready, setReady] = useState(false);
  const now = useRef<Now>({ ...NOTHING_SAID });
  /** Ends it once, whoever says so first: the browser or the clock. */
  const end = useRef<(reason?: string) => void>(() => undefined);
  const timers = useRef({ tail: 0, last: 0, silence: 0 });
  const last = useRef(told);
  last.current = told;
  const lock = () => {
    setLocked(true);
    // Felt under the finger, which is over it; not every browser has it.
    navigator.vibrate?.(30);
  };
  useEffect(() => {
    if (!dictation) return;
    let isOn = false;
    let hasBegun = false;
    end.current = (reason) => {
      if (!isOn) return;
      isOn = false;
      for (const timer of Object.values(timers.current)) clearTimeout(timer);
      const { said, others, cost, coming, from, heard, over, dropped, cut } = now.current;
      const text = (said + coming).trim();
      const why = REASONS[reason ?? ''];
      now.current.held = false;
      setStep('off');
      setLocked(false);
      setBegan(false);
      setSilent(false);
      if (why === 'unavailable') setVoice(null);
      const { write, send, unheard } = last.current;
      // Nothing that was said is lost with what broke it off.
      if (text && !dropped && (cut || why)) {
        write(text);
        return unheard('cut');
      }
      if (why || dropped) {
        write('');
        return unheard(why ?? 'dropped');
      }
      if (text)
        return send(text, {
          ears: dictation.ears,
          cost,
          others: others.map((other) => (other + coming).trim()),
          opened: Math.round(heard - from),
          spoken: Math.round(over - heard),
          written: Math.round(performance.now() - over),
        });
      return unheard((over || performance.now()) - from < HELD_MS * 2 ? 'touch' : 'silence');
    };
    const isHeard = () => {
      clearTimeout(timers.current.silence);
      setSilent(false);
    };
    const off = [
      dictation.onReady(({ isReady }) => setReady(isReady)),
      dictation.onSound(isHeard),
      dictation.onPartial(({ text }) => {
        isHeard();
        now.current.coming = text;
        last.current.write(now.current.said + text);
      }),
      dictation.onFinal(({ text, others, cost }) => {
        isHeard();
        const { said, others: before } = now.current;
        // One piece of it at a time was heard in another way.
        now.current.others = [
          ...before.map((other) => other + text),
          ...others.map((other) => said + other),
        ].slice(0, OTHERS);
        now.current.cost += cost;
        now.current.said = (said + text).trimStart();
        now.current.coming = '';
        last.current.write(now.current.said);
      }),
      dictation.onState(({ state, reason, isAlone }) => {
        if (state === 'idle') return end.current(reason);
        if (!isOn) hasBegun = false;
        isOn = true;
        if (state === 'asking') return setStep('asking');
        // Let go, there is only the end to come; and before it began, nothing at all.
        if (!now.current.held) {
          if (state === 'opening') return;
          dictation.abort();
          return end.current();
        }
        if (state === 'opening') return setStep('opening');
        setStep('hearing');
        if (isAlone) lock();
        if (hasBegun) return;
        hasBegun = true;
        now.current.heard = performance.now();
        setBegan(true);
        navigator.vibrate?.(20);
        timers.current.silence = window.setTimeout(() => setSilent(true), SILENT_MS);
      }),
    ];
    return () => {
      dictation.abort();
      dictation.rest();
      for (const stop of off) stop();
    };
  }, [dictation]);

  const asking = step === 'asking';
  const listening = step !== 'off' && !asking;
  const start = () => {
    if (!voice || step !== 'off') return;
    const from = performance.now();
    now.current = { ...NOTHING_SAID, from, held: true };
    voice.start({ language: 'pt-BR', words: () => last.current.words() }).catch(() => {
      setStep('off');
      last.current.unheard('unavailable');
    });
  };
  const finish = (how: Ends) => {
    if (how === 'drop' && listening) {
      // Given up also while the last words are waited for: none is.
      now.current.dropped = true;
      voice?.abort();
      return end.current();
    }
    if (!now.current.held) return;
    now.current.held = false;
    now.current.over = performance.now();
    // A touch in which nothing was said is for something else, and says it at once.
    const { said, coming, from, over } = now.current;
    const isTouch = !said && !coming && over - from < HELD_MS;
    if (how === 'send' && !asking && !locked && isTouch) {
      voice?.abort();
      return end.current();
    }
    now.current.cut ||= how === 'keep';
    // The browser's question stays until it is answered.
    if (asking) return;
    if (!began) {
      voice?.abort();
      return end.current();
    }
    setStep('ending');
    timers.current.last = window.setTimeout(() => end.current(), voice!.patience);
    timers.current.tail = window.setTimeout(() => voice?.stop(), step === 'hearing' ? TAIL_MS : 0);
  };
  const latest = useRef(finish);
  latest.current = finish;
  useEffect(() => {
    if (!listening) return;
    const timer = setTimeout(() => latest.current('send'), LONGEST_S * 1000);
    /** Out of sight, the room goes on talking: what was said waits, and does not go by itself. */
    const hidden = () => document.hidden && latest.current('keep');
    document.addEventListener('visibilitychange', hidden);
    // Nobody touches the screen while it is locked: it would go off, and the microphone with it.
    const awake = navigator.wakeLock?.request('screen').catch(() => null);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', hidden);
      void awake?.then((screen) => screen?.release());
    };
  }, [listening]);
  return {
    offered: voice !== null,
    /** The microphone is open, and what is said next loses none of its beginning. */
    ready,
    warm: () => voice?.warm(),
    rest: () => voice?.rest(),
    asking,
    listening,
    /** What is said now is heard. */
    open: step === 'hearing',
    ending: step === 'ending',
    began,
    silent,
    locked,
    lock,
    start,
    finish,
  };
}
export type Voice = ReturnType<typeof useVoice>;

export function MicButton({
  voice: { ready, listening, open, ending, locked, lock, start, finish },
}: Readonly<{ voice: Voice }>) {
  /** The finger that holds it: another one that touches the screen says nothing. */
  const finger = useRef<{ id: number; x: number; y: number } | null>(null);
  /** How far it went from there, to the left and up. */
  const gone = useRef({ left: 0, up: 0 });
  const button = useRef<HTMLButtonElement>(null);
  /** It goes with the finger, one way or the other, and does as soon as it is far enough. */
  const follow = () => {
    const { left, up } = gone.current;
    const [aside, above] = [left, Math.min(up, LOCKS)].map((far) => Math.max(0, far - SLACK));
    button.current!.style.translate = left > up ? `${-aside!}px` : `0 ${-above!}px`;
    if (left > up && left > GIVES_UP) finish('drop');
    else if (up > left && up > LOCKS) lock();
  };
  const latest = useRef(follow);
  latest.current = follow;
  useEffect(() => {
    if (!listening) finger.current = null;
    if (!button.current) return;
    // The finger may be up there before it began.
    if (listening) latest.current();
    else button.current.style.translate = '';
  }, [listening]);
  if (locked)
    return (
      <button
        type="button"
        className="ta-send ta-send-voice"
        disabled={ending}
        onClick={() => finish('send')}
      >
        Enviar
        <ArrowUp size={18} strokeWidth={2.4} />
      </button>
    );
  const isHeld = ({ pointerId }: PointerEvent) => finger.current?.id === pointerId;
  const down = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button || finger.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    finger.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    gone.current = { left: 0, up: 0 };
    start();
  };
  const drag = (event: PointerEvent<HTMLButtonElement>) => {
    if (!isHeld(event)) return;
    const { x, y } = finger.current!;
    gone.current = { left: Math.max(0, x - event.clientX), up: Math.max(0, y - event.clientY) };
    if (listening) follow();
  };
  /** Let go or, by the phone, taken away: then nobody asked to send it yet, nor to lose it. */
  const letGo = (event: PointerEvent<HTMLButtonElement>) => {
    if (!isHeld(event)) return;
    finger.current = null;
    const { left, up } = gone.current;
    const isTaken = event.type === 'pointercancel';
    if (left > up && left >= (isTaken ? SLACK : DOUBTS)) finish('keep');
    else if (listening && (isTaken || (up > left && up >= LOCKS_LET_GO))) lock();
    else finish('send');
  };
  return (
    <span className="ta-hold" data-on={listening}>
      <span className="ta-lock" aria-hidden="true">
        <Lock size={17} strokeWidth={2.4} />
        <ChevronUp size={16} />
      </span>
      <button
        ref={button}
        type="button"
        className="ta-mic"
        aria-label={listening ? 'Solte para enviar' : 'Segure para falar'}
        title={`${ready ? 'Microfone pronto: s' : 'S'}egure para falar, solte para enviar`}
        aria-pressed={listening}
        data-open={open}
        data-ready={ready}
        onPointerDown={down}
        onPointerMove={drag}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        // The keyboard of the phone stays as it is, and the button under the finger.
        onMouseDown={(event) => event.preventDefault()}
        onContextMenu={(event) => event.preventDefault()}
        // From the keyboard, the space bar is what is held.
        onKeyDown={(event) => {
          if (event.key === 'Escape') finish('drop');
          if (event.key !== ' ' && event.key !== 'Enter') return;
          event.preventDefault();
          if (!event.repeat) start();
        }}
        onKeyUp={(event) => (event.key === ' ' || event.key === 'Enter') && finish('send')}
      >
        <Mic size={18} />
      </button>
    </span>
  );
}

/** While the browser asks for the microphone. */
export const AskingRow = () => (
  <p>
    <strong>Permita o microfone</strong> no aviso do navegador
  </p>
);

/** What is going on, and what can be done. */
function saidOf({ open, ending, began, silent, locked }: Voice, passed: number): [string, string] {
  const left = LONGEST_S - passed;
  if (ending) return ['Só um instante', 'Escrevendo o que você disse'];
  if (left <= ENDS_S) return ['Quase no fim', `Envia sozinho em ${Math.max(0, left)} s`];
  const next = locked ? 'Toque em Enviar quando terminar' : '← cancela · ↑ trava';
  if (!open) return [began ? 'Um instante' : 'Espere o vermelho', next];
  if (silent) return ['Não estou ouvindo', 'Fale mais perto do microfone'];
  if (passed < 2) return ['Pode falar', next];
  return [locked ? 'Gravação travada' : 'Solte para enviar', next];
}
/** While it listens: for how long already, and what can be done. */
export function ListeningRow({ voice }: Readonly<{ voice: Voice }>) {
  const { locked, open, ending, began, finish } = voice;
  const [passed, setPassed] = useState(0);
  useEffect(() => {
    if (!began) return;
    const timer = setInterval(() => setPassed((before) => before + 1), 1000);
    return () => clearInterval(timer);
  }, [began]);
  const [title, next] = saidOf(voice, passed);
  return (
    <>
      <p className="ta-hearing" data-open={open} data-ending={LONGEST_S - passed <= ENDS_S}>
        <strong>
          <i aria-hidden="true" />
          <span aria-hidden="true">
            {Math.floor(passed / 60)}:{String(passed % 60).padStart(2, '0')}
          </span>
          {locked ? <Lock size={15} strokeWidth={2.6} aria-hidden="true" /> : null}
          {title}
        </strong>
        {next}
      </p>
      {locked || ending ? (
        <Button
          isIconOnly
          size="sm"
          variant="secondary"
          aria-label="Cancelar o áudio"
          onPress={() => finish('drop')}
        >
          <Trash2 size={18} />
        </Button>
      ) : null}
    </>
  );
}
