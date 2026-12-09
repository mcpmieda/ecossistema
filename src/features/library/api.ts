import { useCallback, useEffect, useState } from 'react';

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
  const [state, setState] = useState<{ path: string; data: T | null } | null>(null);
  useEffect(() => {
    if (path === null) return;
    let live = true;
    const timer = window.setTimeout(() => {
      api<T>(path).then(
        (data) => live && setState({ path, data }),
        () => live && setState({ path, data: null }),
      );
    }, 250);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [path]);
  return {
    data: path === null ? null : (state?.data ?? null),
    /** The answer is for what is typed now. */
    current: path !== null && state?.path === path,
  };
}

/** Reads a path (null: nothing yet) and reads it again when `version` changes. `keep`: a list
 * whose other filter or class is read keeps the one before on screen, `held`, until it arrives. */
export function useLoad<T>(path: string | null, version = 0, keep = false) {
  const [state, setState] = useState<{
    path: string | null;
    data?: T;
    /** The address the data shown came from. */
    from?: string | null;
    error?: string;
    loading: boolean;
  }>({ path, loading: path !== null });
  const [again, setAgain] = useState(0);
  useEffect(() => {
    if (path === null) return setState({ path, loading: false });
    let live = true;
    // A refresh of the same address keeps what is shown; another address starts empty, unless the
    // list keeps the one before until its own arrives.
    setState((current) => {
      const kept = current.from === path || keep;
      return {
        path,
        data: kept ? current.data : undefined,
        from: kept ? current.from : undefined,
        loading: true,
      };
    });
    api<T>(path).then(
      (data) => live && setState({ path, data, from: path, loading: false }),
      (error: unknown) => live && setState({ path, error: errorText(error), loading: false }),
    );
    return () => {
      live = false;
    };
  }, [path, version, again]);
  const reload = useCallback(() => setAgain((value) => value + 1), []);
  // Never the data of another address while the new one loads, but for a list that keeps it:
  // then it is held, shown as placeholders and not to be acted on.
  const held = keep && path !== null && state.data !== undefined && state.from !== path;
  const data = state.from === path || held ? state.data : undefined;
  return {
    data,
    held,
    error: state.path === path ? state.error : undefined,
    loading: state.loading || state.path !== path,
    reload,
  };
}
