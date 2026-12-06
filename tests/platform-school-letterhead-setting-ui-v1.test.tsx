// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { SchoolLetterheadSettingV1 } from '../src/platform/school-letterhead-setting-v1';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('changes the letterhead only for a picture of its size', async () => {
  const puts: RequestInit[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.method !== 'PUT') return new Response(null, { status: 404 });
      puts.push(init);
      return new Response(null, { status: 204 });
    }),
  );
  // The picture chosen: its size is all the browser is asked here.
  let size = { width: 1500, height: 1500 };
  vi.stubGlobal(
    'createImageBitmap',
    vi.fn(async () => ({ ...size, close: () => undefined })),
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    fillRect: () => undefined,
    drawImage: () => undefined,
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (
    this: HTMLCanvasElement,
    done,
    type,
  ) {
    done(new Blob([`${this.width}x${this.height}`], { type }));
  });
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:letterhead' }));

  render(<SchoolLetterheadSettingV1 />);
  expect(await screen.findByText('Nenhum cabeçalho.')).toBeTruthy();
  const choose = () =>
    fireEvent.change(screen.getByLabelText('Imagem do cabeçalho'), {
      target: { files: [new File(['picture'], 'cabecalho.jpg', { type: 'image/jpeg' })] },
    });

  choose();
  expect((await screen.findByRole('alert')).textContent).toContain('2769 × 353');
  expect(puts).toEqual([]);

  // Of the size as chosen, but not as it is sent (2000 × 300 is a little too tall).
  size = { width: 2001, height: 300 };
  choose();
  await waitFor(() => expect(screen.getByRole('button', { name: 'Trocar imagem' })).toBeTruthy());
  expect((await screen.findByRole('alert')).textContent).toContain('2769 × 353');
  expect(puts).toEqual([]);

  size = { width: 2769, height: 353 };
  choose();
  await waitFor(() => expect(screen.getByRole('img', { name: 'Cabeçalho atual' })).toBeTruthy());
  expect(screen.queryByRole('alert')).toBeNull();
  // Sent as a JPEG no wider than the sheet needs, in the picture's own shape.
  expect(puts).toHaveLength(1);
  expect(new Headers(puts[0]!.headers).get('Content-Type')).toBe('image/jpeg');
  expect(await (puts[0]!.body as Blob).text()).toBe('2000x255');
});
