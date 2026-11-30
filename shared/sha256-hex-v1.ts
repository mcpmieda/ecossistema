/** Lowercase hexadecimal of the bytes. */
export const bytesToHexV1 = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

/** SHA-256 of the UTF-8 text, as lowercase hexadecimal (Web Crypto: browser, Pages and Workers). */
export async function sha256HexV1(text: string): Promise<string> {
  return bytesToHexV1(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))),
  );
}
