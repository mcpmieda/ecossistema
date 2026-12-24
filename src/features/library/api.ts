import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

/** A refusal or failure of the Biblioteca's API, with the message the server wrote for people. */
export class LibraryError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly extra: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

const FALLBACK: Record<number, string> = {
  401: 'Sua sessão terminou. Entre de novo.',
  403: 'Sem acesso à Biblioteca.',
  404: 'Não encontrado.',
  429: 'Muitas ações seguidas. Espere um minuto e tente de novo.',
};

/** How long the camera waits for a book: its next ones wait behind it. */
export const CAMERA_MS = 10_000;

export async function api<T = unknown>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    bytes?: Blob;
    /** Gives up after this long: only for what can be asked twice without harm. */
    within?: number;
  } = {},
): Promise<T> {
  const json = options.body === undefined ? undefined : JSON.stringify(options.body);
  let type: string | undefined;
  if (options.bytes) type = 'image/webp';
  else if (json) type = 'application/json';
  let response: Response;
  let value: Record<string, unknown>;
  try {
    response = await fetch('/api/library/' + path, {
      method: options.method ?? (type ? 'POST' : 'GET'),
      credentials: 'same-origin',
      cache: 'no-store',
      headers: type ? { 'Content-Type': type } : undefined,
      body: options.bytes ?? json,
      // A phone without it (iOS 15) waits as long as the browser does.
      signal: options.within ? AbortSignal.timeout?.(options.within) : undefined,
    });
    // An answer cut on its way is no answer; a refusal may come without a body.
    const body = response.json() as Promise<Record<string, unknown>>;
    value = await (response.ok ? body : body.catch(() => ({})));
  } catch {
    throw new LibraryError('Sem conexão. Confira a internet e tente de novo.', 0);
  }
  if (!response.ok) {
    const { message, ...extra } = value;
    throw new LibraryError(
      typeof message === 'string'
        ? message
        : (FALLBACK[response.status] ?? 'A Biblioteca não respondeu. Tente de novo.'),
      response.status,
      extra,
    );
  }
  return value as T;
}

/** Only the Biblioteca's own messages are shown; a browser's (in English) is not. */
export const errorText = (error: unknown) =>
  error instanceof LibraryError ? error.message : 'Algo deu errado. Tente de novo.';

/** Not a refusal: the request did not get there, or the server could not answer. */
export const unanswered = (error: unknown) =>
  error instanceof LibraryError && (error.status === 0 || error.status >= 500);

/** What a search box finds, asked a moment after the typing stops, and again when `version`
 * changes; an older answer never wins. */
export function useSearch<T>(path: string | null, version = 0) {
  const [state, setState] = useState<{ path: string; data?: T; error?: string } | null>(null);
  useEffect(() => {
    if (path === null) return;
    let live = true;
    const timer = window.setTimeout(() => {
      api<T>(path).then(
        (data) => live && setState({ path, data }),
        (error: unknown) =>
          live &&
          setState((before) => ({
            path,
            data: before?.path === path ? before.data : undefined,
            error: errorText(error),
          })),
      );
    }, 250);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [path, version]);
  return {
    /** The last answer, also while the next one is on its way. */
    data: path === null ? undefined : state?.data,
    error: path === null ? undefined : state?.error,
    /** The answer is for what is typed now. */
    current: path !== null && state?.path === path,
  };
}

/** What the lists read while the Biblioteca is open, by address: going back to one shows it at
 * once, and it is read again in silence. */
export const ReadingsContext = createContext<Map<string, unknown> | null>(null);

/**
 * Reads a path (null: nothing yet) and reads it again when `version` changes: what is on screen
 * stays until the new answer, and also when it fails. `keep`: a list, shown at once from what was
 * read before; while another class or period is read for the first time, the one before stays on
 * screen, `held`, until it arrives.
 */
export function useLoad<T>(path: string | null, version = 0, keep = false) {
  const readings = useContext(ReadingsContext);
  const kept = () => (keep && path !== null ? (readings?.get(path) as T | undefined) : undefined);
  const [answer, setAnswer] = useState<{
    /** The address asked, and what it answered. */
    path: string | null;
    data?: T;
    error?: string;
  }>({ path: null });
  /** How many times an action changed what is on screen. */
  const changes = useRef(0);
  useEffect(() => {
    // What is shown from memory takes the changes of the actions too; with nothing chosen, the next
    // one has no list before it.
    const before = kept();
    if (path === null || before !== undefined)
      setAnswer((now) => (now.path === path ? now : { path, data: before }));
    if (path === null) return;
    let live = true;
    const read = async () => {
      let asked;
      let data;
      do {
        // Asked before the last change, an answer would undo it on screen: it is asked again.
        asked = changes.current;
        data = await api<T>(path);
      } while (live && asked !== changes.current);
      if (keep) readings?.set(path, data);
      if (live) setAnswer({ path, data });
    };
    read().catch(
      (error: unknown) =>
        live &&
        setAnswer((before) => ({
          path,
          data: before.path === path ? before.data : kept(),
          error: errorText(error),
        })),
    );
    return () => {
      live = false;
    };
  }, [path, version, keep, readings]);
  /** What an action has just changed, put in place without reading everything again. */
  const change = useCallback((next: (data: T) => T) => {
    changes.current += 1;
    setAnswer((now) => (now.data === undefined ? now : { ...now, data: next(now.data) }));
  }, []);
  const mine = path !== null && answer.path === path;
  const read = (mine ? answer.data : undefined) ?? kept();
  // Not to be acted on: it is of another address.
  const held = keep && path !== null && !mine && read === undefined && answer.data !== undefined;
  const error = mine ? answer.error : undefined;
  const data = held ? answer.data : read;
  const loading = path !== null && data === undefined && !error;
  return { data, held, error, loading, change };
}
