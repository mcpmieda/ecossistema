import { Button } from '@heroui/react';
import { School, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { SchoolClass } from '../school';
import { go, type Tab } from './pages';
import { planOf, ROOM_VIEW } from './plans';
import type { Flying } from './school-map';

/** The 3D comes by itself while nobody is waiting for anything, or when it is opened. */
let SchoolMapHere: SchoolMap | undefined;
const bringSchool = async () => {
  const school = await import('./school-map');
  SchoolMapHere = school.default;
  return school;
};
type SchoolMap = Awaited<ReturnType<typeof bringSchool>>['default'];
/** Drawn at once when it is there: React's own waiting would hold it back a moment more. */
function useSchoolMap(isAsked: boolean): SchoolMap | undefined {
  const [found, setFound] = useState<SchoolMap>();
  const known = found ?? SchoolMapHere;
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

export const SchoolButton = ({
  isShort,
  isWaiting,
  onPress,
}: Readonly<{ isShort: boolean; isWaiting: boolean; onPress: () => void }>) => (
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

/** The room's own picture, for the camera to fly to; none while the class has no room. */
const landingOf = ({ room }: SchoolClass, phone: boolean) =>
  // The preview's other ways of seeing a room have their own cameras.
  room === undefined || (!phone && ROOM_VIEW !== 'door')
    ? null
    : { plan: planOf(room, phone ? 'phone' : 'door'), phone };

/**
 * The school seen from above, where a class is chosen by its room, and the camera's way between it and
 * a room: the room's page is under it from one end of the flight to the other.
 */
export function useSchoolFlight({
  tab,
  phone,
  group,
  classes,
  current,
  subjects,
  isRoomFree,
  onClass,
  onPlainRoom,
}: {
  tab: Tab;
  phone: boolean;
  /** The class that is open, the ones to choose from and the one in a lesson now. */
  group: SchoolClass;
  classes: SchoolClass[];
  current: string | undefined;
  subjects: ReactNode;
  /** Nothing is asked or answered over the room: the camera may leave from it. */
  isRoomFree: boolean;
  onClass: (id: string) => void;
  /** The room with its students and nothing else, as the camera sees it. */
  onPlainRoom: () => void;
}) {
  /** The page the school was opened from: the class chosen there opens on it. */
  const cameFrom = useRef<Tab>('sala');
  /** The camera is on its way over the school to this room or from it, with the room's page over it. */
  const [flying, setFlying] = useState<Flying | null>(null);
  /** Where in the flight it is: the page and the school change places at each end. */
  const [flight, setFlight] = useState<'in' | 'down' | 'out' | null>(null);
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
    setFlying(null);
    setFlight(null);
  };
  const flyBy = (way: Flying['way'], to: SchoolClass, landing: Omit<Flying, 'way'>) => {
    isOnTheWay.current = true;
    onPlainRoom();
    setFlownTo(to.id);
    setFlying({ way, ...landing });
  };

  const isOpen = tab === 'escola' || (flying !== null && tab === 'sala');
  const SchoolMap = useSchoolMap(isOpen);
  /** Where it may fly from here: to every room of the classes or, from one of them, out of it. */
  const landings = (tab === 'escola' ? classes : [group]).map((one) => landingOf(one, phone));
  useEffect(() => {
    if (!['hoje', 'sala', 'escola'].includes(tab) || flying) return;
    // Whoever asked the browser to spend little gets it when it is asked for.
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const plans = landings.flatMap((landing) => (landing ? [landing.plan] : []));
    const prepare = () =>
      void bringSchool()
        .then(({ prepareSchool }) => prepareSchool(plans))
        .catch(() => undefined);
    // With the school open, the next thing is to go into one of its rooms.
    const pause = tab === 'escola' ? 0 : PAUSE_MS;
    const timer = setTimeout(() => (window.requestIdleCallback ?? setTimeout)(prepare), pause);
    return () => clearTimeout(timer);
  }, [tab, group.id, phone, flying]);

  const open = () => {
    if (flying) return;
    cameFrom.current = tab === 'hoje' ? 'sala' : tab;
    const from = tab === 'sala' && isRoomFree ? landingOf(group, phone) : null;
    if (from) return flyBy('out', group, from);
    setRisesFrom(tab === 'sala' ? group.room : undefined);
    go('escola');
  };
  /** Into the room of a class; not where it has no picture of its own to land on. */
  const flyTo = (to: SchoolClass): boolean => {
    const landing = cameFrom.current === 'sala' ? landingOf(to, phone) : null;
    if (!landing) return false;
    onClass(to.id);
    flyBy('in', to, landing);
    setFlight('in');
    // The signs start to leave before the room's page is drawn, which takes a phone a moment.
    requestAnimationFrame(() => setTimeout(() => go('sala')));
    return true;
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
    /** Asked for, and still on the ground. */
    isTakingOff: flying?.way === 'out' && !flight,
    open,
    /** Into a class of the school in sight, as with a touch on its sign. */
    enter: (to: SchoolClass) => {
      if (!flying && flyTo(to)) return;
      onClass(to.id);
      go('sala');
    },
    stop,
    /** Over the page of the room it lands on, until the room is in sight. */
    school:
      SchoolMap && isOpen ? (
        <SchoolMap
          key={`${group.subject} ${broken}`}
          classes={classes}
          open={group}
          current={current}
          subjects={subjects}
          onClass={(id) => {
            onClass(id);
            go(cameFrom.current);
          }}
          flying={flying}
          risesFrom={risesFrom}
          onFly={flyTo}
          onTakeOff={() => setFlight('out')}
          onLanded={land}
          onClose={() => (history.length > 1 ? history.back() : go('sala'))}
        />
      ) : null,
  };
}
