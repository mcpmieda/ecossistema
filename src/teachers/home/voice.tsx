import { Button } from '@heroui/react';
import { ArrowUp, ChevronUp, Lock, Mic, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { Dictation } from './dictation';

/** Less than this is a touch and not a held button. */
const HELD_MS = 350;
/** How far to the left the button is dragged to give up, in px. */
const GIVES_UP = 90;
/** And up, for it to go on listening with nobody holding it. */
const LOCKS = 64;
/** As much as one request takes: then what was said goes by itself. */
const LONGEST_S = 30;

/** Why nothing came of it: `let` is the yes to the microphone, which is not yet a request. */
export type Unheard =
  'touch' | 'silence' | 'dropped' | 'let' | 'refused' | 'blocked' | 'unavailable';
const REASONS: Record<string, Unheard> = {
  let: 'let',
  not_granted: 'refused',
  blocked: 'blocked',
  unavailable: 'unavailable',
};
type Told = {
  /** What has been understood until now. */
  write: (text: string) => void;
  send: (text: string) => void;
  unheard: (why: Unheard) => void;
};

/** Held to speak and let go to send; dragged to the left it gives up, and up it stays by itself. None
 * where nobody listens. */
export function useVoice(dictation: Dictation | null, told: Told) {
  const [voice, setVoice] = useState(dictation);
  /** The browser waits for a yes to the microphone. */
  const [asking, setAsking] = useState(false);
  const [listening, setListening] = useState(false);
  const [locked, setLocked] = useState(false);
  const now = useRef({ said: '', coming: '', began: 0, held: false, dropped: false });
  const last = useRef(told);
  last.current = told;
  useEffect(() => {
    if (!dictation) return;
    const ended = (reason?: string) => {
      const { said, coming, began, dropped } = now.current;
      const text = (said + coming).trim();
      const why = REASONS[reason ?? ''];
      now.current.held = false;
      setAsking(false);
      setListening(false);
      setLocked(false);
      if (why) {
        if (why === 'unavailable') setVoice(null);
        last.current.write('');
        last.current.unheard(why);
      } else if (dropped) {
        last.current.write('');
        last.current.unheard('dropped');
      } else if (text) last.current.send(text);
      else last.current.unheard(performance.now() - began < HELD_MS * 2 ? 'touch' : 'silence');
    };
    const off = [
      dictation.onPartial(({ text }) => {
        now.current.coming = text;
        last.current.write(now.current.said + text);
      }),
      dictation.onFinal(({ text }) => {
        now.current.said = (now.current.said + text).trimStart();
        now.current.coming = '';
        last.current.write(now.current.said);
      }),
      dictation.onState(({ state, reason }) => {
        if (state === 'idle') return ended(reason);
        setAsking(state === 'asking');
        setListening(state === 'listening');
        // Let go before it began.
        if (state === 'listening' && !now.current.held) void dictation.stop();
      }),
    ];
    return () => {
      void dictation.stop();
      for (const stop of off) stop();
    };
  }, [dictation]);

  const start = () => {
    if (!voice || listening || asking) return;
    now.current = { said: '', coming: '', began: performance.now(), held: true, dropped: false };
    voice.start({ language: 'pt-BR' }).catch(() => {
      setAsking(false);
      setListening(false);
      last.current.unheard('unavailable');
    });
  };
  const finish = (dropped: boolean) => {
    if (!now.current.held) return;
    now.current.held = false;
    now.current.dropped = dropped;
    // The browser's question stays until it is answered.
    if (!asking) void voice?.stop();
  };
  const latest = useRef(finish);
  latest.current = finish;
  useEffect(() => {
    if (!listening) return;
    const timer = setTimeout(() => latest.current(false), LONGEST_S * 1000);
    return () => clearTimeout(timer);
  }, [listening]);
  return {
    offered: voice !== null,
    asking,
    listening,
    locked,
    lock: () => setLocked(true),
    start,
    finish,
  };
}
export type Voice = ReturnType<typeof useVoice>;

export function MicButton({
  voice: { listening, locked, lock, start, finish },
}: Readonly<{ voice: Voice }>) {
  const from = useRef({ x: 0, y: 0 });
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!listening && button.current) button.current.style.translate = '';
  }, [listening]);
  if (locked)
    return (
      <button
        type="button"
        className="ta-send"
        aria-label="Enviar o áudio"
        onClick={() => finish(false)}
      >
        <ArrowUp size={18} strokeWidth={2.4} />
      </button>
    );
  const down = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    from.current = { x: event.clientX, y: event.clientY };
    start();
  };
  /** It goes with the finger, one way or the other, and does as soon as it is far enough. */
  const drag = (event: PointerEvent<HTMLButtonElement>) => {
    if (!listening) return;
    const left = Math.max(0, from.current.x - event.clientX);
    const up = Math.max(0, from.current.y - event.clientY);
    event.currentTarget.style.translate = left > up ? `${-left}px` : `0 ${-up}px`;
    if (left > up && left > GIVES_UP) finish(true);
    else if (up > left && up > LOCKS) lock();
  };
  return (
    <span className="ta-hold" data-on={listening}>
      <span className="ta-lock" aria-hidden="true">
        <Lock size={14} strokeWidth={2.4} />
        <ChevronUp size={14} />
      </span>
      <button
        ref={button}
        type="button"
        className="ta-mic"
        aria-label={listening ? 'Solte para enviar' : 'Segure para falar'}
        title="Segure para falar, solte para enviar"
        aria-pressed={listening}
        onPointerDown={down}
        onPointerMove={drag}
        onPointerUp={() => finish(false)}
        onPointerCancel={() => finish(false)}
        onContextMenu={(event) => event.preventDefault()}
        // From the keyboard, the space bar is what is held.
        onKeyDown={(event) => {
          if (event.key === 'Escape') finish(true);
          if (event.key !== ' ' && event.key !== 'Enter') return;
          event.preventDefault();
          if (!event.repeat) start();
        }}
        onKeyUp={(event) => (event.key === ' ' || event.key === 'Enter') && finish(false)}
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

/** While it listens: the seconds still left, and what can be done. */
export function ListeningRow({ voice: { locked, finish } }: Readonly<{ voice: Voice }>) {
  const [left, setLeft] = useState(LONGEST_S);
  useEffect(() => {
    const timer = setInterval(() => setLeft((before) => Math.max(0, before - 1)), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <>
      <p className="ta-hearing" data-ending={left <= 5}>
        <strong>
          <i aria-hidden="true" />
          <span aria-hidden="true">{left}</span>
        </strong>
        {locked
          ? 'Travado: pode soltar e falar. Toque na seta para enviar'
          : 'Solte para enviar. ‹ Arraste para cancelar'}
      </p>
      {locked ? (
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          aria-label="Cancelar o áudio"
          onPress={() => finish(true)}
        >
          <Trash2 size={17} />
        </Button>
      ) : null}
    </>
  );
}
