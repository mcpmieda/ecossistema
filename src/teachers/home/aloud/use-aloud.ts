import { useEffect, useRef, useState } from 'react';
import type { Mouth } from './mouth';
import { aloudOrderIn, askedAloud, type AloudOrder, type Voice } from './orders';
import { phraseOf, type OnPage } from './say';

const PACED = {
  slower: [-1, 'Falo mais devagar.', 'Mais devagar do que isto eu não falo.'],
  faster: [1, 'Falo mais rápido.', 'Mais rápido do que isto eu não falo.'],
  usual: [0, 'Voltei à velocidade de sempre.', ''],
} as const;
/** The robot answers out loud from when it is told to until it is told to be quiet, the live voice ends or the page
 * closes. It never begins by itself. */
export function useAloud(
  mouth: Mouth,
  page: OnPage,
  {
    isLive,
    isHeard,
    isAnswer,
    note,
  }: {
    isLive: boolean;
    /** Somebody speaks to it now. */
    isHeard: boolean;
    isAnswer: Mouth['isAnswer'];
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
  const obey = (order: AloudOrder) => {
    if (order === 'hush') return quiet();
    if (order === 'speak') return speak();
    if (order === 'again') {
      mouth.again();
      return;
    }
    if (order === 'who')
      return note('Quem escolhe a minha voz é a direção, no Painel dos Professores.', 'hear');
    const [step, done, most] = PACED[order];
    note(mouth.hurry(step) ? done : most, 'hear');
    // What was said too fast is heard again.
    if (isOn && !mouth.again()) mouth.say({ say: 'on' });
  };
  const latest = useRef(obey);
  latest.current = obey;
  useEffect(() => {
    mouth.on({ change: setSpeaking, obey: (order) => latest.current(order) });
    return () => {
      mouth.hush();
      mouth.isOn = false;
    };
  }, [mouth]);
  useEffect(() => {
    mouth.isAnswer = isAnswer;
  });
  useEffect(() => {
    // From the first touch of the page: whoever asks for it by voice let go of the microphone before it was heard.
    const touch = () => {
      if (mouth.free()) removeEventListener('touchend', touch, true);
    };
    addEventListener('touchend', touch, true);
    return () => removeEventListener('touchend', touch, true);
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
    speak,
    quiet,
    /** Nothing else is waited for after it. */
    isOrder: (text: string): boolean => aloudOrderIn(text, voice, true) !== null,
    /** What is still to be asked of what was said, once it speaks or is quiet as it was told: null when it was only
     * that. */
    left: (text: string, isNear: boolean): string | null => {
      const order = aloudOrderIn(text, voice, isNear);
      if (order) {
        obey(order);
        return null;
      }
      const asked = askedAloud(text);
      // Its answer is the first thing that it says.
      if (asked) setOn(true);
      return asked ?? text;
    },
  };
}
export type Aloud = ReturnType<typeof useAloud>;
