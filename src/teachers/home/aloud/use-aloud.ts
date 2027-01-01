import { useEffect, useRef, useState } from 'react';
import type { Mouth } from './mouth';
import { aloudOrderIn, askedAloud, type Voice } from './orders';
import { phraseOf, type OnPage } from './say';

/** The robot answers out loud from when it is told to until it is told to be quiet, the live voice ends or the page
 * closes. It never begins by itself. */
export function useAloud(
  mouth: Mouth,
  page: OnPage,
  {
    isLive,
    isHeard,
    note,
  }: {
    isLive: boolean;
    /** Somebody speaks to it now. */
    isHeard: boolean;
    note: (line: string, mood: 'greet' | 'hear') => void;
  },
) {
  const [isOn, setIsOn] = useState(false);
  const [isSpeaking, setSpeaking] = useState(false);
  const setOn = (now: boolean) => {
    mouth.isOn = now;
    setIsOn(now);
  };
  const quiet = () => {
    mouth.hush();
    setOn(false);
    note('Fico quieto. Respondo só na tela.', 'hear');
  };
  const speak = () => {
    setOn(true);
    note('Agora respondo em voz alta. Para eu parar, diga “silêncio”.', 'greet');
    mouth.say({ say: 'on' });
  };
  const latest = useRef(quiet);
  latest.current = quiet;
  useEffect(() => {
    mouth.on({ change: setSpeaking, silenced: () => latest.current() });
    return () => {
      mouth.hush();
      mouth.isOn = false;
    };
  }, [mouth]);
  const isNeeded = isOn || isLive;
  useEffect(() => {
    if (!isNeeded) return;
    // No page speaks before it is touched, and an iPhone asks for it at the touch itself.
    mouth.wake();
    addEventListener('pointerup', mouth.wake);
    return () => removeEventListener('pointerup', mouth.wake);
  }, [mouth, isNeeded]);

  const { answer, marks, draft } = page;
  useEffect(() => {
    if (answer.aloud !== undefined) return answer.aloud ? speak() : quiet();
    const phrase = isOn && !isHeard ? phraseOf(page) : null;
    if (phrase) mouth.say(phrase);
  }, [answer, marks, draft?.told]);
  // Whoever speaks to it is not spoken over.
  useEffect(() => {
    if (isHeard) mouth.hush();
  }, [isHeard]);
  useEffect(() => {
    if (!isLive) return;
    return () => {
      mouth.hush();
      setOn(false);
    };
  }, [isLive]);

  const voice: Voice = isOn ? (isSpeaking && 'speaking') || 'on' : 'off';
  return {
    voice,
    quiet,
    /** Nothing else is waited for after it. */
    isOrder: (text: string): boolean => aloudOrderIn(text, voice, true) !== null,
    /** What is still to be asked of what was said, once it speaks or is quiet as it was told: null when it was only
     * that. */
    left: (text: string, isNear: boolean): string | null => {
      const order = aloudOrderIn(text, voice, isNear);
      if (order === 'hush') quiet();
      if (order === 'speak') speak();
      if (order) return null;
      const asked = askedAloud(text);
      // Its answer is the first thing that it says.
      if (asked) setOn(true);
      return asked ?? text;
    },
  };
}
export type Aloud = ReturnType<typeof useAloud>;
