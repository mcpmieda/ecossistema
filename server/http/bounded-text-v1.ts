import { readBoundedBytes } from './security';

/** The request body as text, read with the limit of `readBoundedBytes`; no body reads as ''. */
export async function readBoundedTextV1(
  request: Request,
  maxBytes: number,
): Promise<{ text: string; bytes: number }> {
  const bytes = await readBoundedBytes(request, { maxBytes, allowEmpty: true });
  return { text: new TextDecoder().decode(bytes), bytes: bytes.byteLength };
}
