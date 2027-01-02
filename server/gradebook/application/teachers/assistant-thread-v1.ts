import type Anthropic from '@anthropic-ai/sdk';

/*
 * One request to the robot, from the first word to the last step (BN-DEC-213). Claude takes each step on top of all of the
 * ones before it, which may not be changed, and the school keeps nothing of what is asked: so the page carries it,
 * signed, and it is taken back only as it went, in the next two minutes and `of` whoever began it: the same teacher, in
 * the same year. In what is said to Claude each student is the class and the number already; how the names were written is
 * beside it, for the page that wrote them.
 */
export type ThreadV1 = {
  /** When it began, in milliseconds. */
  at: number;
  /** The class it is about, as the page said it. */
  about: string | null;
  /** What was asked, and what was just before it, without the names. */
  said: string;
  earlier: readonly string[];
  /** Who only studied here in other years, as their names were written: the page has them so. */
  former: string[];
  /** How a name is written in what the page sent, by the mark that took its place: what goes back to a sheet or to a file is
   * as it was. */
  spelt: Record<string, string>;
  /** What is written in some file is in it by now: nothing is moved, sent nor deleted because of it. */
  hasRead?: boolean;
  /** Why each call of the last answer that the page was not asked for was not done. */
  refused: Record<string, string>;
  messages: Anthropic.Beta.BetaMessageParam[];
};
const MINUTES_MS = 2 * 60_000;
const bytes = (text: string) => new TextEncoder().encode(text);
const HMAC = { name: 'HMAC', hash: 'SHA-256' } as const;
/** The school's key of Claude is what no page has; for anything else but this it makes another signature. */
const keyOf = (secret: string, use: 'sign' | 'verify') =>
  crypto.subtle.importKey('raw', bytes(`teachers-robot-thread-v1:${secret}`), HMAC, false, [use]);
const hex = (signed: ArrayBuffer) =>
  [...new Uint8Array(signed)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
const SIGNATURE = /^[\da-f]{64}$/u;

export async function sealThreadV1(secret: string, of: string, thread: ThreadV1): Promise<string> {
  const body = JSON.stringify(thread);
  const key = await keyOf(secret, 'sign');
  return hex(await crypto.subtle.sign('HMAC', key, bytes(`${of}\n${body}`))) + body;
}
/** The same one again; null when it is of somebody else, old, or was touched. */
export async function openThreadV1(
  secret: string,
  of: string,
  sealed: string,
): Promise<ThreadV1 | null> {
  const signature = sealed.slice(0, 64);
  const body = sealed.slice(64);
  if (!SIGNATURE.test(signature)) return null;
  const signed = Uint8Array.from(signature.match(/../gu)!, (pair) => Number.parseInt(pair, 16));
  const key = await keyOf(secret, 'verify');
  if (!(await crypto.subtle.verify('HMAC', key, signed, bytes(`${of}\n${body}`)))) return null;
  const thread = JSON.parse(body) as ThreadV1;
  return Date.now() - thread.at < MINUTES_MS ? thread : null;
}
