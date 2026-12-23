import { SCHOOL_TIME_ZONE_V1 } from '../../../../shared/school-time-zone-v1';
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type Context,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { FileWarning, NotebookPen } from 'lucide-react';
import { StudentPortalShellV1, type StudentShellPropsV1 } from '../shell/student-shell-v1';
import { portalNowV1 } from '../shell/portal-notices-v1';
// The portal's own shell styles (helpers such as the screen-reader-only text), loaded unchanged.
import '../shell/student-shell-v1.css';
import './redesign-v3.css';

/*
 * The Portal's pages: the portal's own cover and white sheet, shared by Notas, Frequência and
 * Horário, and a menu of icons at the bottom on a phone and at the side on a computer. Switching
 * only changes what is inside the sheet: the cover, the sheet and the menu stay still; the menu's
 * highlight glides to the chosen item. A page the school turned off in the ADM (Frequência,
 * Horário, Ocorrências) has no menu item, and with Notas alone the menu shows Notas only. Who has
 * more than one school year chooses it above the pages; all of them change with it.
 */
type PortalPageIdV3 = 'grades' | 'frequency' | 'schedule' | 'incidents';
/**
 * Whether the page is the one on screen. A page behind the menu stays mounted (so coming back is
 * instant) but reads nothing until it is opened, and stops reading when another one is chosen.
 */
const PortalPageActiveV3 = createContext(true);
export const usePortalPageActiveV3 = () => useContext(PortalPageActiveV3);
/**
 * How many times the menu item of the page on screen was tapped again: Notas goes back from a
 * discipline to the Boletim, on the tab that was chosen there.
 */
const PortalPageAgainV3 = createContext(0);
export const usePortalPageAgainV3 = () => useContext(PortalPageAgainV3);

/**
 * What a page tells the menu, before the screen is painted. A page that leaves takes it back, so the
 * menu of another school year never shows what the last one said.
 */
function useReportV3<T>(channel: Context<(value: T) => void>, value: T, nothing: T) {
  const report = useContext(channel);
  useLayoutEffect(() => {
    report(value);
    return () => report(nothing);
  }, [report, value, nothing]);
}

/**
 * The Frequência item of the menu says how it is going: a red X on the
 * calendar while the page has a red warning at the top (its approved sentences), a green check
 * otherwise. Unknown until the year is read (the plain check). The page reports it.
 */
type FrequencyToneV3 = 'good' | 'alert' | null;
const FrequencyToneReportV3 = createContext<(tone: FrequencyToneV3) => void>(() => {});
export function useReportFrequencyToneV3(tone: FrequencyToneV3) {
  useReportV3(FrequencyToneReportV3, tone, null);
}

/**
 * The Ocorrências item shows, small at its top right, how many incidents the family has not yet
 * confirmed; nothing once all are confirmed. The page reports it.
 */
const OpenIncidentsReportV3 = createContext<(open: number | null) => void>(() => {});
export function useReportOpenIncidentsV3(open: number | null) {
  useReportV3(OpenIncidentsReportV3, open, null);
}

/**
 * Ocorrências turned off by the school while the portal is open (the page's read answers 403): its
 * item leaves the menu once the reader is on another page, so it is not offered again; while they
 * are on it, it stays with the page's message. A later read that works brings it back.
 */
const IncidentsTurnedOffReportV3 = createContext<(off: boolean) => void>(() => {});
export function useReportIncidentsTurnedOffV3(off: boolean) {
  useReportV3(IncidentsTurnedOffReportV3, off, false);
}

/** A menu item's icon: Frequência's calendar says how it is going, Horário's clock tells the time. */
function NavIconV3({
  id,
  frequencyTone,
}: Readonly<{ id: PortalPageIdV3; frequencyTone: FrequencyToneV3 }>) {
  if (id === 'frequency') return <FrequencyIconV3 tone={frequencyTone} size={22} />;
  if (id === 'schedule') return <LiveClockIconV3 size={22} />;
  if (id === 'incidents') return <FileWarning size={22} aria-hidden="true" />;
  return <NotebookPen size={22} aria-hidden="true" />;
}

const PAGES: readonly { id: PortalPageIdV3; label: string }[] = [
  { id: 'grades', label: 'Notas' },
  { id: 'frequency', label: 'Frequência' },
  { id: 'schedule', label: 'Horário' },
  { id: 'incidents', label: 'Ocorrências' },
];

/**
 * The Frequência item's calendar: the calendar in the menu's own color,
 * like Notas and Horário; only its mark is colored, a green check or a red X. Drawn like lucide's
 * "calendar-check-2" and "calendar-x-2".
 */
function FrequencyIconV3({ tone, size }: Readonly<{ tone: FrequencyToneV3; size: number }>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 2v3" />
      <path d="M16 2v3" />
      <path d="M21 12V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8" />
      <path d="M3 9h18" />
      <g className={tone ? `pa3-frequency-mark--${tone}` : undefined}>
        {tone === 'alert' ? (
          <>
            <path d="m17 16 5 5" />
            <path d="m17 21 5-5" />
          </>
        ) : (
          <path d="m16 19 2 2 4-4" />
        )}
      </g>
    </svg>
  );
}

/**
 * The Horário item's clock tells the time: its hands follow the school's
 * clock (the server's time, Brasília), moved once a minute. Drawn like lucide's "clock".
 */
const SCHOOL_HOUR_V3 = new Intl.DateTimeFormat('en-GB', {
  timeZone: SCHOOL_TIME_ZONE_V1,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
function schoolTimeV3() {
  const [hour, minute] = SCHOOL_HOUR_V3.format(new Date(portalNowV1())).split(':').map(Number) as [
    number,
    number,
  ];
  return { hour, minute };
}
function LiveClockIconV3({ size }: Readonly<{ size: number }>) {
  const [time, setTime] = useState(schoolTimeV3);
  useEffect(() => {
    const timer = window.setInterval(() => setTime(schoolTimeV3()), 15_000);
    return () => window.clearInterval(timer);
  }, []);
  const hourAngle = ((time.hour % 12) + time.minute / 60) * 30;
  const minuteAngle = time.minute * 6;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <line
        className="pa3-clock-hand"
        x1="12"
        y1="12"
        x2="12"
        y2="7.5"
        style={{ transform: `rotate(${hourAngle}deg)` }}
      />
      <line
        className="pa3-clock-hand"
        x1="12"
        y1="12"
        x2="12"
        y2="5"
        strokeWidth="1.6"
        style={{ transform: `rotate(${minuteAngle}deg)` }}
      />
    </svg>
  );
}

/*
 * Notas ⇄ Frequência: the same move as between trimesters, inside the
 * sheet only. The content being left slides out to one side while the chosen one comes in from the
 * other; each page sits to the right of the one before it, as in the menu (Notas, Frequência, Horário, Ocorrências).
 */
const SLIDE_MS_V3 = 340;
const SLIDE_EASING_V3 = 'cubic-bezier(0.4, 0, 0.2, 1)';
type SlideV3 = 'forward' | 'back';
export const reducedMotionV3 = () =>
  globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** The menu's highlight: one pill that glides under the chosen icon. */
function useNavHighlightV3(page: PortalPageIdV3, items: number) {
  const nav = useRef<HTMLElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const place = (animate: boolean) => {
      const icon = nav.current?.querySelector<HTMLElement>('[aria-current="page"] .pa3-nav-icon');
      const element = pill.current;
      if (!icon || !element || !nav.current) return;
      const box = nav.current.getBoundingClientRect();
      const rect = icon.getBoundingClientRect();
      element.style.transition = animate && !reducedMotionV3() ? '' : 'none';
      element.style.width = `${rect.width}px`;
      element.style.height = `${rect.height}px`;
      element.style.transform = `translate(${rect.left - box.left}px, ${rect.top - box.top}px)`;
      element.style.opacity = '1';
    };
    place(pill.current?.style.opacity === '1');
    const resize = () => place(false);
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
    // An item leaving the menu moves the others: placed again, without the glide.
  }, [page, items]);
  return { nav, pill };
}

/*
 * Notas ⇄ Frequência is a step of the browser's Back, kept beside the Notas workspace's own entry in
 * history.state: Back from Frequência returns to Notas as it was, and a
 * Back inside Notas never changes the page hidden behind Frequência.
 */
const PAGE_HISTORY_KEY_V3 = 'pa3Page';
const pageOfState = (state: unknown): PortalPageIdV3 => {
  const saved =
    state && typeof state === 'object'
      ? (state as Record<string, unknown>)[PAGE_HISTORY_KEY_V3]
      : null;
  return PAGES.find((item) => item.id === saved)?.id ?? 'grades';
};

/** `busy`: another school year is on its way; the pages on screen fade in their place until it comes. */
type PortalPagesPropsV3 = Omit<StudentShellPropsV1, 'children' | 'hero'> & {
  /** The student's cover (StudentProfileV1). */
  hero: ReactNode;
  /** The choice of the school year (YearTabsV3), only for who has more than one. */
  years?: ReactNode;
  /** Notas: the portal's workspace (and its notices), always there. */
  grades: ReactNode;
  /** Frequência, only when the school's "Frequência" key is on for the student. */
  frequency?: ReactNode;
  /** Horário, only when the school's "Horário" key is on for the student. */
  schedule?: ReactNode;
  /** Ocorrências, only when the school's "Ocorrências" key is on for the student. */
  incidents?: ReactNode;
};

export function PortalPagesV3({
  hero,
  years,
  grades,
  frequency,
  schedule,
  incidents,
  ...shell
}: PortalPagesPropsV3) {
  const contentOf: Record<PortalPageIdV3, ReactNode> = { grades, frequency, schedule, incidents };
  const pages = PAGES.filter((item) => item.id === 'grades' || contentOf[item.id] != null);
  // Notas alone (both keys off): the bottom bar stays, with Notas only.
  return (
    <PortalMenuPagesV3
      hero={hero}
      years={years}
      pages={pages}
      contentOf={contentOf}
      shell={shell}
    />
  );
}

function PortalMenuPagesV3({
  hero,
  years,
  pages,
  contentOf,
  shell,
}: Readonly<{
  hero: ReactNode;
  years: ReactNode;
  pages: typeof PAGES;
  contentOf: Record<PortalPageIdV3, ReactNode>;
  shell: Omit<StudentShellPropsV1, 'children' | 'hero'>;
}>) {
  const [chosen, setChosen] = useState<PortalPageIdV3>(() =>
    typeof window === 'undefined' ? 'grades' : pageOfState(window.history.state),
  );
  // This school year may not have the page chosen (no Frequência yet): Notas, which all have.
  const pageFor = (id: PortalPageIdV3) => (pages.some((item) => item.id === id) ? id : 'grades');
  const page = pageFor(chosen);
  // The content sliding out, until its move ends.
  const [leaving, setLeaving] = useState<PortalPageIdV3 | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const panels = useRef<Partial<Record<PortalPageIdV3, HTMLElement | null>>>({});
  const entering = useRef<SlideV3 | null>(null);
  const [frequencyTone, setFrequencyTone] = useState<FrequencyToneV3>(null);
  const [openIncidents, setOpenIncidents] = useState<number | null>(null);
  const [incidentsOff, setIncidentsOff] = useState(false);
  const [again, setAgain] = useState<Partial<Record<PortalPageIdV3, number>>>({});
  const menu = pages.filter(
    (item) => item.id !== 'incidents' || !incidentsOff || page === 'incidents',
  );
  const highlight = useNavHighlightV3(page, menu.length);
  const elementOf = (id: PortalPageIdV3) => panels.current[id] ?? null;
  // Set by a switch the reader asked for (menu or Back), never by the first render.
  const switched = useRef(false);
  // A Back or Forward that came during the slide: the browser has already moved in its history, so
  // it cannot be dropped like a second tap on the menu; it is applied when the slide ends.
  const pending = useRef<PortalPageIdV3 | null>(null);
  const show = (nextChosen: PortalPageIdV3) => {
    const next = pageFor(nextChosen);
    if (leaving && next !== page) return;
    pending.current = null;
    setChosen(nextChosen);
    if (next === page) return;
    const direction: SlideV3 =
      pages.findIndex((item) => item.id === next) > pages.findIndex((item) => item.id === page)
        ? 'forward'
        : 'back';
    const animated = typeof elementOf(page)?.animate === 'function' && !reducedMotionV3();
    entering.current = animated ? direction : null;
    switched.current = true;
    if (animated) setLeaving(page);
  };
  const choose = (next: PortalPageIdV3) => {
    if (leaving) return;
    if (next === page) {
      show(next);
      setAgain((counts) => ({ ...counts, [next]: (counts[next] ?? 0) + 1 }));
      return;
    }
    const state =
      window.history.state && typeof window.history.state === 'object' ? window.history.state : {};
    window.history.pushState({ ...state, [PAGE_HISTORY_KEY_V3]: next }, '');
    show(next);
  };
  const showRef = useRef(show);
  showRef.current = show;
  useEffect(() => {
    const restore = (event: PopStateEvent) => {
      pending.current = pageOfState(event.state);
      showRef.current(pending.current);
    };
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);
  // After a switch, with or without the slide: the top of the sheet in view (instantly) and the
  // focus on the page that came in, so a keyboard or screen reader starts there.
  useLayoutEffect(() => {
    if (!switched.current) return;
    switched.current = false;
    const top = (stage.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 16;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'instant' });
    elementOf(page)?.focus({ preventScroll: true });
  }, [page]);
  // Both moves start together, after the new content is in the sheet and before the browser paints.
  useLayoutEffect(() => {
    const direction = entering.current;
    entering.current = null;
    if (!direction || !leaving) return;
    const side = direction === 'forward' ? 1 : -1;
    elementOf(page)?.animate(
      [{ transform: `translateX(${side * 100}%)` }, { transform: 'translateX(0)' }],
      { duration: SLIDE_MS_V3, easing: SLIDE_EASING_V3 },
    );
    const outgoing = elementOf(leaving);
    if (!outgoing) {
      setLeaving(null);
      return;
    }
    const move = outgoing.animate(
      [{ transform: 'translateX(0)' }, { transform: `translateX(${-side * 100}%)` }],
      { duration: SLIDE_MS_V3, easing: SLIDE_EASING_V3, fill: 'forwards' },
    );
    // The content that left becomes invisible first, then its move is removed: a held move would
    // pull it out of the sheet again the next time it comes back.
    const done = () => {
      flushSync(() => setLeaving(null));
      move.cancel();
      if (pending.current) showRef.current(pending.current);
    };
    move.finished.then(done, done);
  }, [page]);
  // The contents never depend on which one is on screen: built once by the caller, so switching
  // re-renders only the wrappers and the move starts at the next frame. Notas (the portal's
  // workspace, its floating Boletim/Disciplina switch hidden: the menu replaces it) stays mounted,
  // so coming back keeps the trimester and the discipline.
  const stateOf = (id: PortalPageIdV3) => {
    if (id === page) {
      return '';
    }
    if (leaving === id) {
      return ' pa3-panel--leaving';
    }
    return ' pa3-panel--inactive';
  };
  return (
    <div className={'pa3-app' + (shell.busy ? ' is-busy' : '')}>
      <div className="pa3-page">
        <FrequencyToneReportV3 value={setFrequencyTone}>
          <OpenIncidentsReportV3 value={setOpenIncidents}>
            <IncidentsTurnedOffReportV3 value={setIncidentsOff}>
              <StudentPortalShellV1 {...shell} hero={hero}>
                {years}
                <div ref={stage} className="pa3-stage" inert={shell.busy}>
                  {pages.map(({ id, label }) => (
                    <section
                      key={id}
                      ref={(element) => {
                        panels.current[id] = element;
                      }}
                      id={`pa3-panel-${id}`}
                      aria-label={label}
                      tabIndex={-1}
                      inert={page !== id}
                      className={`pa3-panel pa3-panel--${id}` + stateOf(id)}
                    >
                      <PortalPageActiveV3.Provider value={page === id}>
                        <PortalPageAgainV3.Provider value={again[id] ?? 0}>
                          {contentOf[id]}
                        </PortalPageAgainV3.Provider>
                      </PortalPageActiveV3.Provider>
                    </section>
                  ))}
                </div>
              </StudentPortalShellV1>
            </IncidentsTurnedOffReportV3>
          </OpenIncidentsReportV3>
        </FrequencyToneReportV3>
      </div>

      {/* After the page in the reading order: the skip link stays the first
          stop of the keyboard; the bar is fixed, so it shows in the same place. */}
      <nav ref={highlight.nav} className="pa3-nav" aria-label="Menu do Portal">
        <span ref={highlight.pill} className="pa3-nav-highlight" aria-hidden="true" />
        {menu.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className="pa3-nav-item"
            aria-current={page === id ? 'page' : undefined}
            aria-controls={`pa3-panel-${id}`}
            aria-describedby={
              id === 'frequency' && frequencyTone ? 'pa3-frequency-tone' : undefined
            }
            onClick={() => choose(id)}
          >
            <span className="pa3-nav-icon">
              <NavIconV3 id={id} frequencyTone={frequencyTone} />
              {id === 'incidents' && openIncidents ? (
                <span className="pa3-nav-badge">
                  {openIncidents}
                  <span className="pa-visually-hidden"> sem confirmação</span>
                </span>
              ) : null}
            </span>
            <span className="pa3-nav-label">{label}</span>
          </button>
        ))}
        {frequencyTone ? (
          <span id="pa3-frequency-tone" className="pa-visually-hidden">
            {frequencyTone === 'alert' ? 'Com aviso' : 'Sem aviso'}
          </span>
        ) : null}
      </nav>
    </div>
  );
}
