import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  copyQrImageV1,
  createQrDownloadsV1,
} from '../../../../src/features/student-portal-admin/credentials/qr-browser-v1';
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const png = new Blob(['SYNTHETIC PNG'], { type: 'image/png' });
const artifact = () => ({ file: vi.fn(() => png) });
describe('clipboard and local download of the card', () => {
  it('writes exactly one image/png item, made on the click, and never text or HTML', async () => {
    const write = vi.fn().mockResolvedValue(undefined),
      captured: Record<string, unknown>[] = [];
    vi.stubGlobal('isSecureContext', true);
    vi.stubGlobal(
      'ClipboardItem',
      class {
        static supports() {
          return true;
        }
        constructor(input: Record<string, unknown>) {
          captured.push(input);
        }
      },
    );
    vi.stubGlobal('navigator', { clipboard: { write } });
    const value = artifact();
    expect(await copyQrImageV1(value)).toBe('copied');
    expect(value.file).toHaveBeenCalledTimes(1);
    expect(write).toHaveBeenCalledTimes(1);
    expect(captured).toEqual([{ 'image/png': png }]);
  });
  it('offers download when the browser lacks image clipboard or permission is denied', async () => {
    vi.stubGlobal('isSecureContext', false);
    const value = artifact();
    expect(await copyQrImageV1(value)).toBe('download-required');
    expect(value.file).not.toHaveBeenCalled();
    vi.stubGlobal('isSecureContext', true);
    vi.stubGlobal('ClipboardItem', class {});
    vi.stubGlobal('navigator', {
      clipboard: { write: vi.fn().mockRejectedValue(new Error('denied')) },
    });
    expect(await copyQrImageV1(artifact())).toBe('download-required');
  });
  it('uses the given name and revokes all object URLs on timer, clear, or failed download', () => {
    vi.useFakeTimers();
    const revoked: string[] = [],
      captured: string[] = [];
    vi.stubGlobal(
      'URL',
      class {
        static createObjectURL() {
          return 'blob:synthetic-' + captured.length;
        }
        static revokeObjectURL(url: string) {
          revoked.push(url);
        }
      },
    );
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      captured.push(this.download);
    });
    const downloads = createQrDownloadsV1();
    downloads.download(artifact(), 'CARTÃO DE ACESSO.png');
    expect(captured).toEqual(['CARTÃO DE ACESSO.png']);
    expect(document.querySelectorAll('a')).toHaveLength(0);
    vi.advanceTimersByTime(30_000);
    expect(revoked).toHaveLength(1);
    downloads.download(artifact(), 'QR DE ACESSO.pdf');
    downloads.clear();
    expect(revoked).toHaveLength(2);
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => downloads.download(artifact(), 'QR DE ACESSO.pdf')).toThrow();
    expect(revoked).toHaveLength(3);
    expect(document.querySelectorAll('a')).toHaveLength(0);
    downloads.clear();
  });
});
