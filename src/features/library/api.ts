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

export const errorText = (error: unknown) =>
  error instanceof Error ? error.message : 'Algo deu errado. Tente de novo.';

/** Reads a path (null: nothing yet) and reads it again when `version` changes. */
export function useLoad<T>(path: string | null, version = 0) {
  const [state, setState] = useState<{
    path: string | null;
    data?: T;
    error?: string;
    loading: boolean;
  }>({ path, loading: path !== null });
  const [again, setAgain] = useState(0);
  useEffect(() => {
    if (path === null) return setState({ path, loading: false });
    let live = true;
    // A refresh of the same address keeps what is shown; another address starts empty.
    setState((current) => ({
      path,
      data: current.path === path ? current.data : undefined,
      loading: true,
    }));
    api<T>(path).then(
      (data) => live && setState({ path, data, loading: false }),
      (error: unknown) => live && setState({ path, error: errorText(error), loading: false }),
    );
    return () => {
      live = false;
    };
  }, [path, version, again]);
  const reload = useCallback(() => setAgain((value) => value + 1), []);
  // Never the data of another address while the new one loads.
  const data = state.path === path ? state.data : undefined;
  return {
    data,
    error: state.path === path ? state.error : undefined,
    loading: state.loading || state.path !== path,
    reload,
  };
}
