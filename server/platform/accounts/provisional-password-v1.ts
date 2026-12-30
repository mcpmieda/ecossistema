/** Read aloud and typed on a phone without doubt: no 0 and O, no 1, l and I. */
const LETTERS_V1 = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
/** Bytes from here on would make the first letters likelier: they are thrown away. */
const FAIR_V1 = 256 - (256 % LETTERS_V1.length);

/**
 * A provisional password, "aB3d-Ef6h-jK9m": twelve letters by chance (70 bits), with the three kinds
 * of character Entra asks for. Entra makes the person change it on the first sign-in.
 */
export function provisionalPasswordV1(): string {
  for (;;) {
    const letters = [...crypto.getRandomValues(new Uint8Array(32))]
      .filter((byte) => byte < FAIR_V1)
      .slice(0, 12)
      .map((byte) => LETTERS_V1[byte % LETTERS_V1.length])
      .join('');
    if (
      letters.length === 12 &&
      /[a-z]/u.test(letters) &&
      /[A-Z]/u.test(letters) &&
      /\d/u.test(letters)
    )
      return letters.replace(/(.{4})(.{4})(.{4})/u, '$1-$2-$3');
  }
}
