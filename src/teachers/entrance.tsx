import { Button } from '@heroui/react';
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { SCHOOL_LOGO_SRC_V1, SCHOOL_NAME_V1 } from '../shared/brand/school-mark-v1';
import type { Mood } from './home/robot/moods';
import { Robot } from './home/robot/robot';
import { clock, DAY_NAMES, TODAY } from './sample-data';
import { SchoolPicture, type Light } from './school-picture';

export function lightAt(minute: number): Light {
  if (minute < 5 * 60 || minute >= 18 * 60) return 'noite';
  return minute < 12 * 60 ? 'manha' : 'tarde';
}
export const greetingAt = (minute: number) =>
  ({ manha: 'Bom dia', tarde: 'Boa tarde', noite: 'Boa noite' })[lightAt(minute)];

const ENTER_MS = 1000;
/** The robot waves for a while and then minds its own life. */
const GREETS_MS = 5200;

/**
 * The way in: the school from above under the light of the hour. It follows the pointer a little and,
 * when the teacher signs in, comes closer until its gate opens the portal.
 */
export function Entrance({ now, onEnter }: Readonly<{ now: number; onEnter: () => void }>) {
  const light = lightAt(now);
  const scene = useRef<HTMLDivElement>(null);
  const [entering, setEntering] = useState(false);
  const [greeting, setGreeting] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setGreeting(false), GREETS_MS);
    return () => clearTimeout(timer);
  }, []);

  const follow = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    scene.current?.style.setProperty('--x', String(event.clientX / innerWidth - 0.5));
    scene.current?.style.setProperty('--y', String(event.clientY / innerHeight - 0.5));
  };
  const enter = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return onEnter();
    setEntering(true);
    setTimeout(onEnter, ENTER_MS);
  };

  let mood: Mood = greeting ? 'greet' : 'rest';
  if (entering) mood = 'cheer';
  return (
    <main className="tp-door" data-light={light} data-entering={entering} onPointerMove={follow}>
      <div className="tp-door__sky" aria-hidden="true">
        <i data-light="manha" />
        <i data-light="tarde" />
        <i data-light="noite" />
      </div>
      <div className="tp-door__scene" ref={scene}>
        <h1 style={{ '--letters': greetingAt(now).length } as CSSProperties}>{greetingAt(now)}</h1>
        <SchoolPicture light={light} className="tp-door__school" />
      </div>

      <section className="tp-door__window">
        <header>
          <img src={SCHOOL_LOGO_SRC_V1} alt="" width={44} height={44} />
          <p>
            <strong>Portal do Professor</strong>
            <span>{SCHOOL_NAME_V1}</span>
          </p>
        </header>
        <p className="tp-door__time">
          <time>{clock(now)}</time>
          {DAY_NAMES[TODAY.weekday]},{' '}
          {TODAY.date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}
        </p>
        <Button size="lg" className="tp-door__button" onPress={enter} isPending={entering}>
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path fill="#f25022" d="M0 0h9.5v9.5H0z" />
            <path fill="#7fba00" d="M10.5 0H20v9.5h-9.5z" />
            <path fill="#00a4ef" d="M0 10.5h9.5V20H0z" />
            <path fill="#ffb900" d="M10.5 10.5H20V20h-9.5z" />
          </svg>
          Entrar com a conta da escola
        </Button>
        <p className="tp-door__note">A mesma do e-mail e do Teams, sem senha nova.</p>
        <Robot mood={mood} label="Robô da turma" onTouch={() => undefined} />
      </section>
    </main>
  );
}
