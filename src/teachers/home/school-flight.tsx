import { Button } from '@heroui/react';
import { School, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { bringPhotos } from '../photo';
import { SCHOOL, type SchoolClass } from '../school';
import { savesData } from './device';
import { go, type Tab } from './pages';
import { desksOf, roomOn, type ClassPlan } from './plans';
import type { Flying } from './school-map';
import { freeDesks, seated } from './seating';
import { steady } from './steady';

/** The 3D comes by itself while nobody is waiting for anything, or when it is opened. */
export const bringSchool = async () => (schoolHere = await import('./school-map'));
type SchoolFiles = typeof import('./school-map');
type SchoolMap = SchoolFiles['default'];
let schoolHere: SchoolFiles | undefined;
/** Drawn at once when it is there: React's own waiting would hold it back a moment more. */
function useSchoolMap(isAsked: boolean): SchoolMap | undefined {
  const [found, setFound] = useState<SchoolMap>();
  const known = found ?? schoolHere?.default;
  useEffect(() => {
    if (isAsked && !known)
      bringSchool().then(
        (school) => setFound(() => school.default),
        () => setFound(() => NoSchool),
      );
  }, [isAsked]);
  return known;
}
/** Its files did not come. A flight is over before it begins, and the classes are on the bar. */
const NoSchool: SchoolMap = ({ flying, onLanded, onClose }) => {
  useEffect(() => {
    if (flying) onLanded();
  }, [flying]);
  return (
    <p className="tp-alert" role="alert">
      A escola não abriu. Confira a internet e atualize a página.
      <Button isIconOnly size="sm" variant="ghost" aria-label="Fechar a escola" onPress={onClose}>
        <X size={16} />
      </Button>
    </p>
  );
};
/** A pause this long and nothing else to do: time to have the school ready. */
const PAUSE_MS = 1500;

export const SchoolButton = steady(function SchoolButton({
  isShort,
  isWaiting,
  onPress,
}: Readonly<{ isShort: boolean; isWaiting: boolean; onPress: () => void }>) {
  return (
    <Button
      size="sm"
      className="sm-open"
      isIconOnly={isShort}
      aria-label="Ver as turmas na escola"
      data-waiting={isWaiting}
      onPress={onPress}
    >
      <School size={16} aria-hidden="true" />
      {isShort ? null : 'Na escola'}
    </Button>
  );
});

/** The class's own room as on its page, for the camera to fly to; none while it has no room. */
const planFor = ({ room, seats, students }: SchoolClass, phone: boolean): ClassPlan | null =>
  room === undefined
    ? null
    : { ...roomOn(phone, room), free: freeDesks(seated(seats, students, desksOf(room))) };

/**
 * The school seen from above, where a class is chosen by its room, and the camera's way between it and
 * a room, or from one room to another: the room's page is under it from one end to the other.
 */
export function useSchoolFlight({
  tab,
  phone,
  group,
  classes,
  current,
  subjects,
  lit = [],
  asked,
  isReading,
  onPick,
  onClass,
  onAway,
}: {
  tab: Tab;
  phone: boolean;
  /** The class that is open, the ones to choose from and the one in a lesson now. */
  group: SchoolClass;
  classes: SchoolClass[];
  current: string | undefined;
  subjects: ReactNode;
  /** The classes the robot was asked about, by their labels: their rooms are lit. */
  lit?: readonly string[];
  /** With something asked over the room, or about to be answered, the camera does not leave from it. */
  asked: object | null;
  isReading: boolean;
  /** A class was chosen in the school. */
  onPick: (id: string) => void;
  /** The page is of this class from now on. */
  onClass: (id: string) => void;
  /** A touch out of the school. */
  onAway: () => void;
}) {
  /** The page the school was opened from: the class chosen there opens on it. */
  const cameFrom = useRef<Tab>('sala');
  /** The camera is on its way over the school to this room or from it, with the room's page over it. */
  const [flying, setFlying] = useState<Flying | null>(null);
  /** Where in the flight it is: the page and the school change places at each end. */
  const [flight, setFlight] = useState<'in' | 'across' | 'down' | 'out' | null>(null);
  /** The class it goes to from the room of another, until the page is of it. */
  const [next, setNext] = useState<SchoolClass | null>(null);
  /** The room the school rises from, when that room has no flight of its own. */
  const [risesFrom, setRisesFrom] = useState<number>();
  /** The class whose room it flew to: its picture does not come closer again. */
  const [flownTo, setFlownTo] = useState('');
  /** From the moment it leaves the school until this one is gone: whoever goes back then finds it halfway to
   * a room, or inside it, and it is opened anew. */
  const isOnTheWay = useRef(false);
  const [broken, setBroken] = useState(0);
  const landing = useRef(0);
  const stop = () => {
    clearTimeout(landing.current);
    if (isOnTheWay.current) setBroken((times) => times + 1);
    isOnTheWay.current = false;
    // Whoever chose a class and went on to another page has it there.
    if (next) onClass(next.id);
    setFlying(null);
    setFlight(null);
    setNext(null);
  };
  const fly = (its: Flying) => {
    isOnTheWay.current = true;
    setFlying(its);
  };

  /** The ones of another subject of the teacher have their rooms there too. */
  const elsewhere = SCHOOL.classes.filter(
    ({ label }, at, all) =>
      lit.includes(label) &&
      !classes.some((one) => one.label === label) &&
      all.findIndex((one) => one.label === label) === at,
  );
  const isOpen = tab === 'escola' || (flying !== null && tab === 'sala');
  const SchoolMap = useSchoolMap(isOpen);
  /** Another subject has other classes, and the school is opened anew for them; never on the way. */
  const its = useRef('');
  if (!flying) its.current = `${group.subject} ${broken}`;
  useEffect(() => {
    const isOfAll = tab === 'hoje' || tab === 'resposta';
    if (!(isOfAll || tab === 'sala' || tab === 'escola') || flying) return;
    // Whoever asked the browser to spend little gets it when it is asked for.
    if (savesData()) return;
    const others = new Map<number, ClassPlan>();
    if (!isOfAll)
      for (const one of classes) {
        const plan = planFor(one, phone);
        if (plan) others.set(plan.room, plan);
      }
    const prepare = () => {
      bringPhotos();
      void bringSchool()
        .then(({ prepareSchool }) => prepareSchool(planFor(group, phone), [...others.values()]))
        .catch(() => undefined);
    };
    // With the school open, the next thing is to go into one of its rooms.
    const pause = tab === 'escola' ? 0 : PAUSE_MS;
    const timer = setTimeout(() => (window.requestIdleCallback ?? setTimeout)(prepare), pause);
    return () => clearTimeout(timer);
  }, [tab, group.id, phone, flying]);

  const open = () => {
    if (flying || tab === 'escola') return;
    cameFrom.current = tab === 'hoje' ? 'sala' : tab;
    const from = tab === 'sala' && !asked && !isReading ? planFor(group, phone) : null;
    if (from) {
      setFlownTo(group.id);
      return fly({ way: 'out', from, phone });
    }
    setRisesFrom(tab === 'sala' ? group.room : undefined);
    go('escola');
  };
  /** Into the room of a class; not where it has no picture of its own to land on. */
  const flyTo = (to: SchoolClass): boolean => {
    const plan = cameFrom.current === 'sala' ? planFor(to, phone) : null;
    if (!plan) return false;
    onPick(to.id);
    setFlownTo(to.id);
    fly({ way: 'in', to: plan, phone });
    setFlight('in');
    // The signs start to leave before the room's page is drawn, which takes a phone a moment.
    requestAnimationFrame(() => setTimeout(() => go('sala')));
    return true;
  };
  /** From the open class's room to another's, over the school and at the same height (owner request of
   * 31/12/2026). False where it does not fly, and the page is to change at once. */
  const slide = (to: SchoolClass): boolean => {
    // Whoever is going through the classes does not wait for each one.
    if (flying) stop();
    const [from, plan] = [planFor(group, phone), planFor(to, phone)];
    const isFar = from && plan && from.room !== plan.room;
    if (tab !== 'sala' || flying || !isFar || !schoolHere?.isSchoolReady()) return false;
    setNext(to);
    fly({ way: 'across', from, to: plan, phone, since: performance.now() });
    return true;
  };
  const takeOff = () => {
    if (!next) return setFlight('out');
    onClass(next.id);
    setFlownTo(next.id);
    setFlight('across');
    setNext(null);
  };
  const land = () => {
    const arrive = () => (isOnTheWay.current = false);
    if (flying?.way === 'out') {
      arrive();
      return go('escola');
    }
    setFlight('down');
    landing.current = window.setTimeout(() => {
      arrive();
      stop();
    }, 250);
  };
  return {
    flight,
    hasFlown: flownTo === group.id,
    /** What is opened, asked or lit over a room: nothing while the camera flies, when the room has its
     * students and is as in its picture. */
    still: <What,>(what: What): What | null => (flying ? null : what),
    /** Chosen last: on the page, or on the way to it. */
    chosen: next ?? group,
    isLeaving: next !== null,
    slide,
    /** Asked for, and still on the ground. */
    isTakingOff: flying?.way === 'out' && !flight,
    open,
    /** Into the room of a class of the school in sight, as with a touch on its sign, wherever the school was opened from. */
    enter: (to: SchoolClass) => {
      cameFrom.current = 'sala';
      if (!flying && flyTo(to)) return;
      onPick(to.id);
      go('sala');
    },
    stop,
    /** Over the page of the room it lands on, until the room is in sight. */
    school:
      SchoolMap && isOpen ? (
        <SchoolMap
          key={its.current}
          classes={[...classes, ...elsewhere]}
          open={group}
          asked={lit}
          current={current}
          subjects={subjects}
          onClass={(id) => {
            onPick(id);
            go(cameFrom.current);
          }}
          onAway={onAway}
          flying={flying}
          risesFrom={risesFrom}
          onFly={flyTo}
          onTakeOff={takeOff}
          onLanded={land}
          onClose={() => (history.length > 1 ? history.back() : go('sala'))}
        />
      ) : null,
  };
}
