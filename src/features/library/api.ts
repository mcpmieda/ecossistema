import { createContext, useCallback, useContext, useEffect, useState } from 'react';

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

export async function api<T = unknown>(
  path: string,
  options: { method?: string; body?: unknown; bytes?: Blob } = {},
): Promise<T> {
  const json = options.body === undefined ? undefined : JSON.stringify(options.body);
  let type: string | undefined;
  if (options.bytes) type = 'image/webp';
  else if (json) type = 'application/json';
  let response: Response;
  try {
    response = await fetch('/api/library/' + path, {
      method: options.method ?? (type ? 'POST' : 'GET'),
      credentials: 'same-origin',
      cache: 'no-store',
      headers: type ? { 'Content-Type': type } : undefined,
      body: options.bytes ?? json,
    });
  } catch {
    throw new LibraryError('Sem conexão. Confira a internet e tente de novo.', 0);
  }
  const value = (await response.json().catch(() => ({}))) as Record<string, unknown>;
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

/** What a search box finds, asked a moment after the typing stops; an older answer never wins. */
export function useSearch<T>(path: string | null) {
  const [state, setState] = useState<{ path: string; data?: T; error?: string } | null>(null);
  useEffect(() => {
    if (path === null) return;
    let live = true;
    const timer = window.setTimeout(() => {
      api<T>(path).then(
        (data) => live && setState({ path, data }),
        (error: unknown) => live && setState({ path, error: errorText(error) }),
      );
    }, 250);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [path]);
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
  const [answer, setAnswer] = useState<{
    /** The address asked, and what it answered. */
    path: string | null;
    data?: T;
    error?: string;
  }>({ path: null });
  useEffect(() => {
    if (path === null) return;
    let live = true;
    api<T>(path).then(
      (data) => {
        if (keep) readings?.set(path, data);
        if (live) setAnswer({ path, data });
      },
      (error: unknown) =>
        live &&
        setAnswer((before) => ({
          path,
          data: before.path === path ? before.data : undefined,
          error: errorText(error),
        })),
    );
    return () => {
      live = false;
    };
  }, [path, version, keep, readings]);
  /** What an action has just changed, put in place without reading everything again. */
  const change = useCallback(
    (next: (data: T) => T) =>
      setAnswer((now) => (now.data === undefined ? now : { ...now, data: next(now.data) })),
    [],
  );
  const mine = path !== null && answer.path === path;
  const before = keep && path !== null ? (readings?.get(path) as T | undefined) : undefined;
  const read = (mine ? answer.data : undefined) ?? before;
  // Not to be acted on: it is of another address.
  const held = keep && path !== null && !mine && read === undefined && answer.data !== undefined;
  const error = mine ? answer.error : undefined;
  const data = held ? answer.data : read;
  const loading = path !== null && data === undefined && !error;
  return { data, held, error, loading, change };
}
