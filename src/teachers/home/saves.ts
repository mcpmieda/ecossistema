import { plainV1 } from '../../../shared/teachers/names-v1';
import { asWords } from './wordings';

/*
 * Something on the page waits for a yes, and Claude took what was said for it. With a "não" or an "espera" in the words, as in
 * "não precisa perguntar", the page asks once more before it saves.
 */
const HELD = asWords(
  'nao|nem|nunca|nada|ainda|(?:es)?pera|espere|calma|cancela|sem (?:grav|salv|lanc|confirm)[a-z]+|par(?:a|e|ar) de|deixa de|antes de|depois|quando (?:eu )?(?:mandar|disser|falar|pedir|quiser)|(?:terminei|acabei) de',
);
export const isHeld = (text: string): boolean =>
  HELD.test((plainV1(text).match(/[a-z\d]+/gu) ?? []).join(' '));
