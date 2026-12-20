import { useCallback, useEffect, useRef, useState } from 'react';
import {
  COUNCIL_RESET_SCHOOL_PHRASE_V3,
  relationalCouncilRecordedV3,
  relationalCouncilTallyV3,
  type RelationalCouncilFailureV3,
  type RelationalCouncilRequestV3,
  type RelationalCouncilResponseV3,
  type RelationalCouncilTallyV3,
  type RelationalCouncilWorkspaceV3,
} from '../../../../shared/gradebook-contracts/council/relational-council-v3';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { useLiveRefreshScopeV1 } from '../../../shared/live-data/live-refresh-scope-v1';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import { requestRelationalCouncilV3 } from './relational-council-client-v3';
import { createStampedMemoryV1, readThroughV1 } from '../performance/performance-memory-v1';
import { RECORDS_ACCESS_V1 } from '../records/student-records-read-v1';
import {
  readSessionRecordV1,
  storedIdV1,
  writeSessionViewV1,
} from '../../../shared/ui/session-view-v1';
import { useHistoryStepV1 } from '../../../shared/ui/history-step-v1';

/** How long a write to the Conselho may take before it is given up and tried again. */
const WRITE_MS_V3 = 20_000;
/** Results of the live room that failed on their way one after the other before the screen says
 * the Conselho is unavailable (each is tried again by itself). */
const BACKGROUND_FAILS_V3 = 3;

/** The class in session, kept for the tab across a reload. */
const VIEW_KEY_V3 = 'gradebook-council-view';
/** Coming back to the tab reads the classes again, when the data changed, but not more often than
 * this. */
const READ_AGAIN_MS_V3 = 30_000;

type CouncilReadyV3 = Extract<RelationalCouncilResponseV3, { state: 'ready' }>;
type CouncilClass = Extract<CouncilReadyV3, { operation: 'classes' }>['classes'][number];
/** A class of the Conselho: one with somebody to deliberate on or to take notice of. `tally` is
 * null when the class could not be read, so it is shown rather than taken for a class with
 * nobody. */
type CouncilClassViewV3 = Pick<CouncilClass, 'id' | 'label'> & {
  readonly tally: RelationalCouncilTallyV3 | null;
  /** Something is recorded in it, for clearing to take away. */
  readonly recorded: boolean;
};

/** A write on the open class, without what every request carries. */
type CouncilCommandV3 = RelationalCouncilRequestV3 extends infer R
  ? R extends { operation: 'open' | 'reset' | 'vote' | 'reason' }
    ? Omit<R, 'contractVersion' | 'year' | 'classId'>
    : never
  : never;
/** What became of a write: recorded and on screen, recorded for a class not on screen, refused
 * (the class's meeting not open, a student no longer there) or failed on its way (the network, the
 * Centro's limit), which may be tried again. */
type CouncilOutcomeV3 = 'shown' | 'recorded' | 'refused' | 'failed' | 'superseded' | 'later';
/** A write waiting its turn, with the class it was made on. */
type CouncilWriteV3 = {
  readonly year: number;
  readonly classId: number;
  command: CouncilCommandV3;
  done: (outcome: CouncilOutcomeV3) => void;
};
/** Clearing the whole school waits its turn as any write. */
type CouncilSchoolWriteV3 = Pick<CouncilWriteV3, 'year' | 'done'> & { readonly classId: null };
type CouncilAtV3 = { readonly year: number; readonly classId: number };
export type CouncilReasonV3 = Extract<
  RelationalCouncilRequestV3,
  { operation: 'reason' }
>['reason'];

/** The students the class brings to the Conselho: the ones it deliberates on and the ones it
 * only takes notice of. */
const listedV3 = (tally: RelationalCouncilTallyV3) =>
  tally.approved + tally.rejected + tally.pending + tally.forInformation;
/** Only the classes the Conselho has somebody to see in, plus the ones it could not read. */
const councilClassesV3 = (list: readonly CouncilClass[]): readonly CouncilClassViewV3[] =>
  list
    .map(({ id, label, tally, recorded }) => ({
      id,
      label,
      tally: tally ?? null,
      // A class that could not be read may have something.
      recorded: recorded ?? true,
    }))
    .filter((item) => item.tally === null || listedV3(item.tally) > 0);

/** The last classes read in each year, kept while the Centro stays open: the Conselho shows them
 * at once when it is opened again, and the reading that follows replaces them. */
const KNOWN_CLASSES_V3 = new Map<number, readonly CouncilClassViewV3[]>();
/** Every class of each year read, the ones with nobody for the Conselho too: the whole school,
 * kept beside the classes so a list answered as still current has it as well. */
const SCHOOL_CLASS_IDS_V3 = new Map<number, readonly number[]>();
/** The reading of each year's classes with the stamp of the data known just before it (the Ficha's
 * stamp covers the grades and what the Conselho records): while the stamp is the same and this
 * browser changed nothing, the classes are not read again, which costs a whole reading per class. */
const CLASSES_READ_V3 = createStampedMemoryV1<typeof CLASSES_WERE_READ_V3>();
/** What is kept with the stamp: that the classes were read, not the classes themselves. */
const CLASSES_WERE_READ_V3 = { state: 'ready' } as const;
/** The last reading of each class (year:class) while the Centro stays open, its own or the one the
 * classes came with: the class is on screen at once when chosen, and read again quietly. */
const KNOWN_WORKSPACES_V3 = new Map<string, RelationalCouncilWorkspaceV3>();
const workspaceKeyV3 = (year: number, classId: number) => `${year}:${classId}`;
/** The order the readings were asked for in, and when each class was last asked for by itself (a
 * reading of its own, or a write): what came with classes asked for before that is older. */
let askedV3 = 0;
const OWN_ASKED_V3 = new Map<string, number>();
/** Nothing of the Conselho kept any more: the server refused a reading (the access was lost). */
function forgetCouncilV3() {
  KNOWN_CLASSES_V3.clear();
  SCHOOL_CLASS_IDS_V3.clear();
  CLASSES_READ_V3.forget();
  KNOWN_WORKSPACES_V3.clear();
  OWN_ASKED_V3.clear();
}
// The Ficha's route refusing a reading (the stamp included) is the same access lost.
RECORDS_ACCESS_V1.subscribe(() => {
  if (RECORDS_ACCESS_V1.refused()) forgetCouncilV3();
});

const abortedV3 = (error: unknown) => error instanceof DOMException && error.name === 'AbortError';

/** The classes of a year, each one whole, through the stamp's memory: 'current' when what is on
 * screen (`remembered`) is still what the database has, 'dropped' when the reading was given up. */
async function readCouncilClassesV3(year: number, remembered: boolean, signal: AbortSignal) {
  const read: { answer?: RelationalCouncilResponseV3 } = {};
  const checked = await readThroughV1<typeof CLASSES_WERE_READ_V3, RelationalCouncilResponseV3>(
    CLASSES_READ_V3,
    { year, key: String(year), remembered },
    () => !signal.aborted,
    async () => {
      read.answer = await requestRelationalCouncilV3(
        { contractVersion: 3, operation: 'classes', year, whole: true, recorded: true },
        signal,
      );
      return read.answer.state === 'ready' ? CLASSES_WERE_READ_V3 : read.answer;
    },
  );
  if (checked === 'dropped' || checked === 'current') return checked;
  return read.answer ?? ({ contractVersion: 3, state: 'unavailable' } as const);
}

export function useRelationalCouncilV3() {
  const sharedYear = useGradebookYear();
  const year = sharedYear?.year ?? null;
  const clearAuthorization = sharedYear?.clearAuthorization;
  const active = useLiveRefreshScopeV1();
  const [classes, setClasses] = useState<readonly CouncilClassViewV3[]>([]);
  const [classId, setClassId] = useState<number | null>(null);
  const [workspace, setWorkspace] = useState<RelationalCouncilWorkspaceV3 | null>(null);
  const [failure, setFailure] = useState<RelationalCouncilFailureV3 | null>(null);
  // Each reading has its own stale mark: a class read again does not hide an old list.
  const [classesStale, setClassesStale] = useState(false);
  const [workspaceStale, setWorkspaceStale] = useState(false);
  const [busy, setBusy] = useState({ classes: true, workspace: false, command: false });
  /** The year on screen now, for what comes back after it changed. */
  const yearNow = useRef(year);
  yearNow.current = year;
  // Counts the classes opened from what was kept once their own reading arrived, and the clearings.
  const [opened, setOpened] = useState(0);
  const writes = useRef<(CouncilWriteV3 | CouncilSchoolWriteV3)[]>([]);
  const writing = useRef(false);
  const classesController = useRef<AbortController | null>(null);
  const workspaceController = useRef<AbortController | null>(null);
  const sequence = useRef(0);
  const selectedClass = useRef<number | null>(null);
  /** The class whose workspace is on screen (the one before stays while another is read), and
   * whether one is being read. */
  const loadedClass = useRef<number | null>(null);
  const workspaceReading = useRef(false);
  const classesReadAt = useRef(0);
  /** Whether the classes are being read, and whether the failure on screen is of their reading. */
  const classesReading = useRef(false);
  const classesFailed = useRef(false);
  const wasActive = useRef(active);
  const [restoreClass] = useState(() => {
    const stored = readSessionRecordV1(VIEW_KEY_V3);
    return {
      current: stored
        ? { year: storedIdV1(stored.year), classId: storedIdV1(stored.classId) }
        : null,
    };
  });

  const loseAccess = useCallback(() => {
    clearAuthorization?.();
    forgetCouncilV3();
    selectedClass.current = null;
    loadedClass.current = null;
    setClasses([]);
    setClassId(null);
    setWorkspace(null);
    setFailure('not-authorized');
    setBusy({ classes: false, workspace: false, command: false });
  }, [clearAuthorization, year]);

  /** The classes on screen, remembered for the next visit to the tab. */
  function showClasses(currentYear: number, list: readonly CouncilClassViewV3[]) {
    KNOWN_CLASSES_V3.set(currentYear, list);
    setClasses(list);
  }
  /** The open class leaves the screen with its workspace, and so does a reading of it under way. */
  function closeClass() {
    workspaceController.current?.abort();
    sequence.current += 1;
    selectedClass.current = null;
    loadedClass.current = null;
    setClassId(null);
    setWorkspace(null);
    setWorkspaceStale(false);
  }
  /** A class read before goes on screen at once, to be read again quietly. */
  function showKnown(currentYear: number, id: number): boolean {
    const known = KNOWN_WORKSPACES_V3.get(workspaceKeyV3(currentYear, id));
    if (!known) return false;
    loadedClass.current = id;
    setWorkspace(known);
    return true;
  }
  /** The class saved for this year reopens once, if nothing was chosen meanwhile and it is listed. */
  function restoreStoredClass(list: readonly CouncilClassViewV3[], currentYear: number) {
    const stored = restoreClass.current;
    restoreClass.current = null;
    if (
      stored?.year === currentYear &&
      stored.classId !== null &&
      selectedClass.current === null &&
      list.some((item) => item.id === stored.classId)
    ) {
      correctsView();
      selectedClass.current = stored.classId;
      setClassId(stored.classId);
      const known = showKnown(currentYear, stored.classId);
      void loadWorkspace(stored.classId, known, known);
    }
  }
  /** A class chosen whose reading was cut short (the tab left and came back) is read again. */
  function resumeOpenClass(list: readonly CouncilClassViewV3[]) {
    const open = selectedClass.current;
    if (
      open !== null &&
      loadedClass.current !== open &&
      !workspaceReading.current &&
      list.some((item) => item.id === open)
    )
      void loadWorkspace(open);
  }

  /** The classes just read (the `asked`-th reading) go on screen; the open class keeps the count
   * of its own, newer, reading, and leaves the screen if it is no longer listed. Each class that
   * came whole is kept, to open at once, unless it is the class chosen or was asked for by itself
   * after these classes were: what it has is its own, and newer. */
  function acceptClasses(currentYear: number, read: readonly CouncilClass[], asked: number) {
    const open = (KNOWN_CLASSES_V3.get(currentYear) ?? []).find(
      (item) => item.id === loadedClass.current,
    );
    for (const item of read) {
      const key = workspaceKeyV3(currentYear, item.id);
      if (!item.workspace || item.id === selectedClass.current) continue;
      if ((OWN_ASKED_V3.get(key) ?? 0) < asked) KNOWN_WORKSPACES_V3.set(key, item.workspace);
    }
    const fresh = councilClassesV3(read);
    SCHOOL_CLASS_IDS_V3.set(
      currentYear,
      read.map((item) => item.id),
    );
    const list = fresh.map((item) => (item.id === open?.id ? open : item));
    // The open class's own count and the one just read disagree: one of them is old, so the list
    // is not kept as current and the next check reads it again.
    const readOpen = fresh.find((item) => item.id === open?.id);
    if (readOpen && JSON.stringify(readOpen.tally) !== JSON.stringify(open?.tally))
      CLASSES_READ_V3.drop(String(currentYear));
    showClasses(currentYear, list);
    if (selectedClass.current !== null && !list.some((item) => item.id === selectedClass.current))
      closeClass();
    restoreStoredClass(list, currentYear);
    classesReadAt.current = Date.now();
    keepClasses(list);
  }
  /** The classes on screen are what the database has, just read or checked against the stamp. A
   * check is not a reading: the next return to the tab checks again, however soon. */
  function keepClasses(list: readonly CouncilClassViewV3[]) {
    setClassesStale(false);
    // The classes are on screen: an earlier failure of their reading is no longer true.
    if (classesFailed.current) {
      classesFailed.current = false;
      setFailure(null);
    }
    resumeOpenClass(list);
  }

  /** What a class just read is the newest count of that class, and goes on screen when it is the
   * class chosen (`onScreen`). A class left with nobody for the Conselho (a corrected grade) is no
   * longer one of its classes. */
  function showWorkspace(currentYear: number, read: RelationalCouncilWorkspaceV3, onScreen = true) {
    const tally = relationalCouncilTallyV3(read.summary);
    const known = KNOWN_CLASSES_V3.get(currentYear) ?? [];
    const key = workspaceKeyV3(currentYear, read.classGroup.id);
    if (listedV3(tally) === 0) {
      KNOWN_WORKSPACES_V3.delete(key);
      showClasses(
        currentYear,
        known.filter((item) => item.id !== read.classGroup.id),
      );
      if (onScreen) closeClass();
      return;
    }
    KNOWN_WORKSPACES_V3.set(key, read);
    showClasses(
      currentYear,
      known.map((item) =>
        item.id === read.classGroup.id
          ? { ...item, tally, recorded: relationalCouncilRecordedV3(read) }
          : item,
      ),
    );
    if (!onScreen) return;
    loadedClass.current = read.classGroup.id;
    setWorkspace(read);
  }

  /** The classes of the Conselho. It costs a whole reading per class of the year, so it is read
   * on entering the tab and on coming back to it, and only when the data changed since the classes
   * on screen were read; those stay on screen meanwhile. A quiet reading (coming back, or trying
   * an old list again) shows no progress and only marks the list stale when it fails. */
  const loadClasses = useCallback(
    async (quiet = false) => {
      if (year === null) {
        // Without a year there is nothing to read, and nothing to wait for.
        setBusy((current) => ({ ...current, classes: false }));
        return;
      }
      classesController.current?.abort();
      const controller = new AbortController();
      classesController.current = controller;
      classesReading.current = true;
      const known = KNOWN_CLASSES_V3.get(year);
      if (!quiet) {
        setClasses(known ?? []);
        // A class of another year does not stay open under this year's classes.
        if (!known?.some((item) => item.id === selectedClass.current)) closeClass();
        if (known) restoreStoredClass(known, year);
        setBusy((current) => ({ ...current, classes: true }));
        classesFailed.current = false;
        setFailure(null);
      }
      /** With classes on screen a failed reading only marks them stale. */
      const failed = (state: RelationalCouncilFailureV3) => {
        if (quiet || known !== undefined) setClassesStale(true);
        else {
          classesFailed.current = true;
          setFailure(state);
        }
        return false;
      };
      const asked = ++askedV3;
      try {
        // A list with a class that could not be read is read again, whatever the stamp.
        const remembered = known?.every((item) => item.tally) === true;
        const response = await readCouncilClassesV3(year, remembered, controller.signal);
        if (response === 'dropped' || controller.signal.aborted) return;
        if (response === 'current') {
          keepClasses(KNOWN_CLASSES_V3.get(year) ?? []);
          return true;
        }
        if (response.state === 'not-authorized') {
          loseAccess();
          return false;
        }
        if (response.state !== 'ready') return failed(response.state);
        if (response.operation !== 'classes') return failed('unavailable');
        acceptClasses(year, response.classes, asked);
        return true;
      } catch (error) {
        if (!abortedV3(error)) return failed('unavailable');
      } finally {
        // A reading cut short by another leaves the progress to the one in its place.
        if (classesController.current === controller) {
          classesReading.current = false;
          setBusy((current) => (current.classes ? { ...current, classes: false } : current));
        }
      }
    },
    [year, loseAccess],
  );

  /** A class's own reading. `background` leaves the screen as it is while it is read; `opening`
   * says the class just went on screen from what was kept, and this is its reading of now; `kept`,
   * that the class on screen stays there if the reading fails (asked again by the person, the PC's
   * network down a while). */
  const loadWorkspace = useCallback(
    async (target: number, background = false, opening = false, kept = false) => {
      if (year === null) return;
      OWN_ASKED_V3.set(workspaceKeyV3(year, target), ++askedV3);
      workspaceController.current?.abort();
      const controller = new AbortController();
      workspaceController.current = controller;
      const ticket = ++sequence.current;
      workspaceReading.current = true;
      if (!background) {
        setBusy((current) => ({ ...current, workspace: true }));
        setFailure(null);
      }
      /** A background read only marks the class stale; one the user asked for shows the failure,
       * and a class refused does not stay on screen in place of the one asked for. */
      const failed = (state: RelationalCouncilFailureV3, refused = false) => {
        if (background) {
          setWorkspaceStale(true);
          return false;
        }
        if (refused && !kept) {
          loadedClass.current = null;
          setWorkspace(null);
        }
        setFailure(state);
        return false;
      };
      try {
        const response = await requestRelationalCouncilV3(
          { contractVersion: 3, operation: 'workspace', year, classId: target },
          controller.signal,
        );
        if (controller.signal.aborted || ticket !== sequence.current) return;
        if (response.state === 'not-authorized') {
          loseAccess();
          return false;
        }
        if (response.state !== 'ready' || !('workspace' in response))
          return failed(response.state === 'ready' ? 'unavailable' : response.state, true);
        showWorkspace(year, response.workspace);
        if (opening) setOpened((count) => count + 1);
        setWorkspaceStale(false);
        // The class is on screen again: an earlier failure of its reading is no longer true.
        setFailure(null);
        return true;
      } catch (error) {
        if (!abortedV3(error) && ticket === sequence.current) return failed('unavailable', true);
      } finally {
        // A read cut short with no other in its place leaves nothing in progress.
        if (workspaceController.current === controller) {
          workspaceReading.current = false;
          setBusy((current) => (current.workspace ? { ...current, workspace: false } : current));
        }
      }
    },
    [year, loseAccess],
  );

  useEffect(() => {
    void loadClasses();
    return () => {
      classesController.current?.abort();
      workspaceController.current?.abort();
      sequence.current += 1;
    };
  }, [loadClasses]);

  // The tabs of the Banco stay mounted while hidden: coming back to the Conselho reads the
  // classes again, since a grade imported meanwhile changes who is listed.
  useEffect(() => {
    const returned = active && !wasActive.current;
    wasActive.current = active;
    if (
      returned &&
      !classesReading.current &&
      Date.now() - classesReadAt.current >= READ_AGAIN_MS_V3
    )
      void loadClasses(true);
  }, [active, loadClasses]);

  // In the background only the open class is read again, and a list that failed to read: the
  // other classes cost a reading each.
  const refresh = useCallback(async () => {
    if (busy.command || failure === 'not-authorized') return;
    if (classesStale && (await loadClasses(true)) !== true) return false;
    if (classId !== null && selectedClass.current === classId) return loadWorkspace(classId, true);
  }, [busy.command, classId, classesStale, failure, loadClasses, loadWorkspace]);
  useLiveRefreshV1(refresh, {
    enabled: year !== null,
    canRefresh: () => !busy.classes && !busy.workspace && !busy.command,
  });

  // The phone's back button returns to the class open before.
  const correctsView = useHistoryStepV1(
    `gradebook-council-class:${year ?? 0}`,
    { classId },
    (restored) => {
      if (restored.classId !== classId) void selectClass(restored.classId);
    },
    (value) =>
      value !== null && typeof value === 'object' && 'classId' in value
        ? { classId: storedIdV1((value as { classId: unknown }).classId) }
        : null,
  );
  /** Another class on screen. The class before stays there, with its layout, while the new one is
   * read (`loading`); a class read before in this visit shows at once and is read again quietly. */
  async function selectClass(next: number | null) {
    workspaceController.current?.abort();
    sequence.current += 1;
    selectedClass.current = next;
    setClassId(next);
    setFailure(null);
    setWorkspaceStale(false);
    if (year !== null) writeSessionViewV1(VIEW_KEY_V3, { year, classId: next });
    if (next === null) {
      loadedClass.current = null;
      setWorkspace(null);
      return;
    }
    const known = year !== null && showKnown(year, next);
    await loadWorkspace(next, known, known);
  }

  /** Results of the live room that failed on their way in a row (`BACKGROUND_FAILS_V3`), and
   * whether they told the screen. */
  const backgroundFails = useRef(0);
  const backgroundTold = useRef(false);
  /** Sends one write and says what became of it. */
  async function send(write: CouncilWriteV3): Promise<CouncilOutcomeV3> {
    const { year: target, classId: targetClass } = write;
    // Another class chosen meanwhile: its screen is not this answer's.
    const chosen = () => selectedClass.current === targetClass && target === year;
    // The answer brings the class chosen: a reading of it under way is no longer needed. A reading
    // of another class goes on.
    const replacesReading = chosen();
    if (replacesReading) {
      workspaceController.current?.abort();
      sequence.current += 1;
    }
    /** The class chosen, still not on screen, is read again: its reading was given up for this. */
    const readAgain = () => {
      if (replacesReading && chosen() && loadedClass.current !== targetClass)
        void loadWorkspace(targetClass);
    };
    /** A result of the live room, recorded in the background: tried again by the room's bridge, so
     * its failure on the way says nothing and holds up no other write. */
    const background = write.command.operation === 'vote' && write.command.live !== undefined;
    /** What a write the Conselho did not take came to. A result of the live room that no longer
     * stands: nothing to record, nothing to say. */
    const notTaken = (state: RelationalCouncilResponseV3['state']): CouncilOutcomeV3 => {
      readAgain();
      if (state === 'superseded') {
        answered();
        return 'superseded';
      }
      if (background && state === 'unavailable') return waitLater();
      if (chosen()) setFailure(state === 'ready' ? 'unavailable' : state);
      return state === 'invalid-request' || state === 'not-found' ? 'refused' : 'failed';
    };
    /** A result of the room that could not be recorded now: tried again; failing again and again,
     * the screen says the Conselho is unavailable, until one gets through. */
    const waitLater = (): CouncilOutcomeV3 => {
      backgroundFails.current += 1;
      if (backgroundFails.current >= BACKGROUND_FAILS_V3) {
        backgroundTold.current = true;
        setFailure('unavailable');
      }
      return 'later';
    };
    /** A result of the room answered: the failures in a row are over, and so is what they told. */
    const answered = () => {
      if (!background) return;
      backgroundFails.current = 0;
      if (backgroundTold.current) setFailure(null);
      backgroundTold.current = false;
    };
    // Only a write of the person on the class on screen speaks for its failure: a result recorded
    // in the background leaves the screen's alert as it is.
    if (chosen() && !background) setFailure(null);
    OWN_ASKED_V3.set(workspaceKeyV3(target, targetClass), ++askedV3);
    try {
      // A write that hangs (a Wi-Fi without internet) gives up and is tried again, so the ones after
      // it do not wait behind it.
      const response = await requestRelationalCouncilV3(
        { contractVersion: 3, year: target, classId: targetClass, ...write.command },
        AbortSignal.timeout(WRITE_MS_V3),
      );
      if (response.state === 'not-authorized') {
        loseAccess();
        return 'refused';
      }
      if (response.state !== 'ready' || !('workspace' in response)) return notTaken(response.state);
      answered();
      const onScreen = chosen();
      showWorkspace(target, response.workspace, onScreen);
      return onScreen ? 'shown' : 'recorded';
    } catch {
      readAgain();
      if (background) return waitLater();
      if (chosen()) setFailure('unavailable');
      return 'failed';
    }
  }

  /** What is kept of a class, or (null) of every class of the year, is of before they were cleared
   * (or, with `whole` false, one of its students): the class on screen is read again (and leaves it
   * if it cannot be), and then the others. */
  async function readCleared(target: number, cleared: number | null, whole = true) {
    if (cleared === null) {
      CLASSES_READ_V3.drop(String(target));
      for (const key of KNOWN_WORKSPACES_V3.keys())
        if (key.startsWith(`${target}:`)) KNOWN_WORKSPACES_V3.delete(key);
    } else KNOWN_WORKSPACES_V3.delete(workspaceKeyV3(target, cleared));
    if (target !== yearNow.current) return;
    const open = selectedClass.current;
    if (open !== null && (cleared === null || cleared === open))
      await loadWorkspace(open, false, whole);
    if (cleared === null) void loadClasses(true);
  }

  /** Every class of the year cleared: the counts start again at once, and the classes are read. With
   * no answer it may have been done or not: what is kept goes all the same. */
  async function sendSchool(target: number): Promise<CouncilOutcomeV3> {
    setFailure(null);
    // Gives up like any other write, so the ones after it do not wait behind it.
    const response = await requestRelationalCouncilV3(
      {
        contractVersion: 3,
        operation: 'reset-school',
        year: target,
        confirmation: COUNCIL_RESET_SCHOOL_PHRASE_V3,
      },
      AbortSignal.timeout(WRITE_MS_V3),
    ).catch(() => ({ state: 'unavailable' }) as const);
    if (response.state === 'not-authorized') {
      loseAccess();
      return 'refused';
    }
    if (response.state === 'ready' && target === yearNow.current)
      showClasses(
        target,
        (KNOWN_CLASSES_V3.get(target) ?? []).map((item) => ({
          ...item,
          recorded: false,
          tally: item.tally && {
            ...item.tally,
            approved: 0,
            rejected: 0,
            pending: item.tally.pending + item.tally.approved + item.tally.rejected,
          },
        })),
      );
    await readCleared(target, null);
    if (response.state === 'ready') return 'shown';
    setFailure(response.state);
    return 'failed';
  }

  /** Writes go one at a time, in the order they were made, so the last click is the one recorded.
   * A failure drops what was still waiting on that class: the screen shows what is recorded. */
  async function drain() {
    if (writing.current) return;
    writing.current = true;
    setBusy((current) => ({ ...current, command: true }));
    try {
      for (let next = writes.current.shift(); next; next = writes.current.shift()) {
        const outcome = next.classId === null ? await sendSchool(next.year) : await send(next);
        next.done(outcome);
        if (['shown', 'recorded', 'superseded', 'later'].includes(outcome)) continue;
        const failedClass = next.classId;
        for (const dropped of writes.current.filter((item) => item.classId === failedClass))
          dropped.done('failed');
        writes.current = writes.current.filter((item) => item.classId !== failedClass);
      }
    } finally {
      writing.current = false;
      setBusy((current) => ({ ...current, command: false }));
    }
  }

  /** A write on the class on screen (never one still being read in its place), or on the one
   * given: opening its meeting, clearing it, or a student's votes or reason. */
  function write(command: CouncilCommandV3, at?: CouncilAtV3): Promise<CouncilOutcomeV3> {
    const targetYear = at ? at.year : year;
    const target = at ? at.classId : loadedClass.current;
    if (target === null || targetYear === null) return Promise.resolve('refused');
    return new Promise<CouncilOutcomeV3>((done) => {
      const last = writes.current.at(-1);
      // Clicks on the same count while it waits replace each other: only the last is sent.
      if (
        command.operation === 'vote' &&
        last &&
        last.classId !== null &&
        last.classId === target &&
        last.command.operation === 'vote' &&
        last.command.studentId === command.studentId
      ) {
        const before = last.done;
        last.command = command;
        last.done = (outcome) => {
          before(outcome);
          done(outcome);
        };
      } else writes.current.push({ year: targetYear, classId: target, command, done });
      void drain();
    });
  }

  /** Records a student's votes, of the class on screen or of the one given (the Conselho ao vivo
   * recording a result after another class was chosen): done, to try again (it failed on its way)
   * or refused (trying again would change nothing). Counts sent while one waits replace it. */
  async function vote(
    studentId: number,
    approve: number,
    reject: number,
    at?: CouncilAtV3,
    /** A result of the live room (its code): recorded only while the room holds it. */
    live?: string,
  ): Promise<'done' | 'retry' | 'refused'> {
    const outcome = await write(
      { operation: 'vote', studentId, approve, reject, ...(live ? { live: { code: live } } : {}) },
      at,
    );
    if (outcome === 'shown' || outcome === 'recorded' || outcome === 'superseded') return 'done';
    return outcome === 'refused' ? 'refused' : 'retry';
  }
  /** True once the class on screen shows the write. */
  const shown = (command: CouncilCommandV3, at?: CouncilAtV3) =>
    write(command, at).then((outcome) => outcome === 'shown');

  return {
    year,
    classes,
    /** Every class of the year, the ones with nobody for the Conselho too: the whole school. */
    schoolClassIds: (year === null ? undefined : SCHOOL_CLASS_IDS_V3.get(year)) ?? [],
    classId,
    workspace,
    /** Changes when the class on screen, shown from what was kept or cleared, has been read again. */
    opened,
    /** Another class chosen and being read, while the one before stays on screen. */
    loading: classId !== null && workspace !== null && workspace.classGroup.id !== classId,
    failure,
    stale: classesStale || workspaceStale,
    busy,
    /** Reads again what failed: the open class (one already on screen stays there if it fails
     * again), or the classes when none is open. */
    retry: () =>
      classId === null
        ? loadClasses()
        : loadWorkspace(classId, false, false, loadedClass.current === classId),
    selectClass,
    openSession: (at?: CouncilAtV3) => shown({ operation: 'open' }, at),
    /** The class's Conselho from nothing, its meeting not started. */
    resetSession: async (at?: CouncilAtV3) => {
      const done = await shown({ operation: 'reset' }, at);
      // Its students are all where they started.
      if (done) setOpened((count) => count + 1);
      return done;
    },
    /** Another screen cleared a class (`whole`) or a student of it or, with null, all of them. */
    readCleared: async (cleared: number | null, whole: boolean) => {
      if (year !== null) await readCleared(year, cleared, whole);
    },
    /** The same for every class of the year. */
    resetSchool: () =>
      new Promise<boolean>((resolve) => {
        if (year === null) return resolve(false);
        const done = (outcome: CouncilOutcomeV3) => resolve(outcome === 'shown');
        writes.current.push({ year, classId: null, done });
        void drain();
      }),
    vote,
    /** True once the Conselho has the reason, whatever class is on screen by then. */
    setReason: (studentId: number, reason: CouncilReasonV3, at?: CouncilAtV3) =>
      write({ operation: 'reason', studentId, reason }, at).then(
        (outcome) => outcome === 'shown' || outcome === 'recorded',
      ),
  };
}
