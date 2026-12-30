import type { QrArtifactV1 } from './qr-values-v1';

/** Called by an explicit click: the image is made on the spot, with no await before
 * clipboard.write. */
export async function copyQrImageV1(
  artifact: Pick<QrArtifactV1, 'file'>,
): Promise<'copied' | 'download-required'> {
  try {
    if (
      !globalThis.isSecureContext ||
      typeof ClipboardItem === 'undefined' ||
      !navigator.clipboard?.write ||
      (ClipboardItem.supports && !ClipboardItem.supports('image/png'))
    )
      return 'download-required';
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': artifact.file() })]);
    return 'copied';
  } catch {
    return 'download-required';
  }
}
export function createQrDownloadsV1() {
  const urls = new Map<string, ReturnType<typeof setTimeout>>();
  function revoke(url: string) {
    clearTimeout(urls.get(url));
    urls.delete(url);
    URL.revokeObjectURL(url);
  }
  return {
    download(artifact: QrArtifactV1, filename: string) {
      const url = URL.createObjectURL(artifact.file()),
        anchor = document.createElement('a');
      urls.set(
        url,
        setTimeout(() => revoke(url), 30_000),
      );
      try {
        anchor.href = url;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
      } catch (error) {
        revoke(url);
        throw error;
      } finally {
        anchor.remove();
      }
    },
    clear() {
      for (const url of urls.keys()) revoke(url);
    },
  };
}
