/** Lowercase hexadecimal of the bytes. */
export const bytesToHexV1 = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

/** SHA-256 of the bytes, or of the UTF-8 of a text, as lowercase hexadecimal (Web Crypto:
 * browser, Pages and Workers). */
export async function sha256HexV1(data: string | Uint8Array | ArrayBuffer): Promise<string> {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
  // The cast only drops the typing's SharedArrayBuffer case: a view is hashed as its own bytes.
  return bytesToHexV1(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes as BufferSource)));
}
