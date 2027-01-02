import { Button } from '@heroui/react';
import { ArrowUp, ChevronUp, Lock, Mic, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { AssistantEarsV1 } from '../../../shared/teachers/assistant-v1';
import type { Dictation } from './dictation';
import { asAsked } from './question-mark';
import { checkedAt, drawn, heldLook, SEEN_MS, UNSEEN, useLook, type SpokenLook } from './spoken';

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
/** A microphone that takes longer than this to open is seen to be opening, also once more, where the browser stops by
 * itself at a pause. */
const OPENS_MS = 600;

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
  /** What was said goes to nobody yet: it stays in the field, to be put right. */
  write: (text: string) => void;
  /** Whether it was answered, or stays in the field. */
  send: (text: string, spoken: Spoken) => Promise<boolean>;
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
  const [look, tell] = useLook();
  const now = useRef<Now>({ ...NOTHING_SAID });
  /** Ends it once, whoever says so first: the browser or the clock. */
  const end = useRef<(reason?: string) => void>(() => undefined);
  const timers = useRef({ tail: 0, last: 0, silence: 0, late: 0 });
  /** How many times what is seen was told, and when what was said leaves the field. */
  const seen = useRef({ times: 0, leaves: 0 });
  const last = useRef(told);
  last.current = told;
  const see = (next: SpokenLook) => {
    clearTimeout(seen.current.leaves);
    seen.current.times += 1;
    tell(next);
  };
  const lock = () => {
    setLocked(true);
    // Felt under the finger, which is over it; not every browser has it.
    navigator.vibrate?.(30);
  };
  useEffect(() => {
    if (!dictation) return;
    let isOn = false;
    let hasBegun = false;
    const show = (step: SpokenLook['step']) => {
      const { said, coming } = now.current;
      see(heldLook(dictation.ears, step, (said + coming).trim()));
    };
    /** It is there until it is answered, and for as long as it takes to be checked. */
    const check = async (text: string, send: () => Promise<boolean>) => {
      const from = performance.now();
      const go = (step: 'said' | 'answered' | 'gone') => see(heldLook(dictation.ears, step, text));
      go('said');
      const { times } = seen.current;
      // In the browser it was there already.
      if (dictation.ears === 'cloudflare') await drawn();
      const isDone = await send().catch((cause: unknown) => {
        // Whatever broke, the words are not lost with it.
        console.error(cause);
        last.current.write(text);
        return false;
      });
      // Somebody speaks again, or is at it.
      if (times !== seen.current.times) return;
      if (!isDone) return see(UNSEEN);
      go('answered');
      const left = checkedAt(dictation.ears, text, from) - performance.now();
      seen.current.leaves = window.setTimeout(() => {
        go('gone');
        seen.current.leaves = window.setTimeout(() => see(UNSEEN), SEEN_MS);
      }, left);
    };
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
      if (text && !dropped && !cut && !why) {
        const spoken = {
          ears: dictation.ears,
          cost,
          others: others.map((other) => (other + coming).trim()),
          opened: Math.round(heard - from),
          spoken: Math.round(over - heard),
          written: Math.round(performance.now() - over),
        };
        return void check(asAsked(text), () => send(text, spoken));
      }
      see(UNSEEN);
      // Nothing that was said is lost with what broke it off.
      if (text && !dropped) {
        write(text);
        return unheard('cut');
      }
      if (why || dropped) return unheard(why ?? 'dropped');
      return unheard((over || performance.now()) - from < HELD_MS * 2 ? 'touch' : 'silence');
    };
    const isHeard = () => {
      clearTimeout(timers.current.silence);
      setSilent(false);
    };
    /** More words of it, also after it was let go. */
    const grow = () => show(now.current.held ? 'hearing' : 'writing');
    const off = [
      dictation.onReady(({ isReady }) => setReady(isReady)),
      dictation.onSound(isHeard),
      dictation.onPartial(({ text }) => {
        isHeard();
        now.current.coming = text;
        grow();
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
        grow();
      }),
      dictation.onState(({ state, reason, isAlone }) => {
        if (state === 'idle') return end.current(reason);
        if (!isOn) hasBegun = false;
        isOn = true;
        clearTimeout(timers.current.late);
        if (state === 'asking') {
          see(UNSEEN);
          return setStep('asking');
        }
        // Let go, there is only the end to come; and before it began, nothing at all.
        if (!now.current.held) {
          if (state === 'opening') return;
          dictation.abort();
          return end.current();
        }
        if (state === 'opening') {
          if (!hasBegun) setStep('opening');
          const late = () => {
            setStep('opening');
            show('opening');
          };
          timers.current.late = window.setTimeout(late, OPENS_MS);
          return;
        }
        setStep('hearing');
        show('hearing');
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
    see({ ...UNSEEN, step: 'touched' });
    voice.start({ language: 'pt-BR', words: () => last.current.words() }).catch(() => {
      setStep('off');
      see(UNSEEN);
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
    clearTimeout(timers.current.late);
    see(heldLook(voice!.ears, 'writing', (said + coming).trim()));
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
    look,
    /** Somebody puts right what is there: it is theirs. */
    leave: () => see(UNSEEN),
  };
}
export type Voice = ReturnType<typeof useVoice>;

export function MicButton({
  voice: { ready, listening, open, ending, locked, lock, start, finish },
  isDisabled = false,
}: Readonly<{ voice: Voice; isDisabled?: boolean }>) {
  /** Let go, it is as it was, while what was said is written down. */
  const isHeard = listening && !ending;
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
    if (!isHeard) finger.current = null;
    if (!button.current) return;
    // The finger may be up there before it began.
    if (isHeard) latest.current();
    else button.current.style.translate = '';
  }, [isHeard]);
  if (locked && !ending)
    return (
      <button type="button" className="ta-send ta-send-voice" onClick={() => finish('send')}>
        Enviar
        <ArrowUp size={18} strokeWidth={2.4} />
      </button>
    );
  const isHeld = ({ pointerId }: PointerEvent) => finger.current?.id === pointerId;
  const down = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button || finger.current || isDisabled) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    finger.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    gone.current = { left: 0, up: 0 };
    start();
  };
  const drag = (event: PointerEvent<HTMLButtonElement>) => {
    if (!isHeld(event)) return;
    const { x, y } = finger.current!;
    gone.current = { left: Math.max(0, x - event.clientX), up: Math.max(0, y - event.clientY) };
    if (isHeard) follow();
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
    <span className="ta-hold" data-on={isHeard}>
      <span className="ta-lock" aria-hidden="true">
        <Lock size={17} strokeWidth={2.4} />
        <ChevronUp size={16} />
      </span>
      <button
        ref={button}
        type="button"
        className="ta-mic"
        aria-label={isHeard ? 'Solte para enviar' : 'Segure para falar'}
        title={`${ready ? 'Microfone pronto: s' : 'S'}egure para falar, solte para enviar`}
        aria-pressed={isHeard}
        aria-disabled={isDisabled || ending}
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
          if (!event.repeat && !isDisabled) start();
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
function saidOf({ ending, silent, locked, look }: Voice, passed: number): [string, string] {
  const left = LONGEST_S - passed;
  if (ending || look.step === 'said') return ['Só um instante', 'Escrevendo o que você disse'];
  if (left <= ENDS_S) return ['Quase no fim', `Envia sozinho em ${Math.max(0, left)} s`];
  const next = locked ? 'Toque em Enviar quando terminar' : 'Solte para enviar · ← cancela';
  if (look.step === 'opening') return ['Espere o vermelho', next];
  if (silent) return ['Não estou ouvindo', 'Fale mais perto do microfone'];
  return [locked ? 'Gravação travada' : 'Pode falar', next];
}
/** While it listens: for how long already, and what can be done. */
export function ListeningRow({ voice }: Readonly<{ voice: Voice }>) {
  const { locked, look, ending, began, finish } = voice;
  const [passed, setPassed] = useState(0);
  useEffect(() => {
    if (!began || ending) return;
    const timer = setInterval(() => setPassed((before) => before + 1), 1000);
    return () => clearInterval(timer);
  }, [began, ending]);
  const [title, next] = saidOf(voice, passed);
  return (
    <>
      <p
        className="ta-hearing"
        data-open={look.step === 'hearing'}
        data-ending={LONGEST_S - passed <= ENDS_S}
      >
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
