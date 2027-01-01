import { all, around, made, own, putBefore } from './nodes';

/*
 * The fields of a Word document that are filled with a list of the students, one sheet for each. What one of them was last
 * filled with stays written in it, also when nobody sees it: the exam of a class may have the name of a student in it.
 */
type Field = {
  /** What tells what it is filled with. */
  readonly code: string;
  /** What is written in it. */
  readonly letters: readonly Element[];
  /** What makes it a field, and goes for it to be only words. */
  readonly parts: readonly Element[];
};
const OF_LIST = /(?:^|[\s{])(?:MERGE\w+|NEXT(?:IF)?|SKIPIF|ADDRESSBLOCK|GREETINGLINE)(?!\w)/iu;

type Opening = { code: string; letters: Element[]; parts: Element[]; isCode: boolean };
/** All of them that are of the list, each with the ones that are inside it. */
export function mergedIn(place: Element | Document): Field[] {
  const fields: Field[] = all(place, 'fldSimple').map((node) => ({
    code: own(node, 'instr') ?? '',
    letters: all(node, 't'),
    parts: [node],
  }));
  const open: Opening[] = [];
  const close = () => {
    const field = open.pop();
    const outer = open.at(-1);
    if (!field) return;
    if (!outer) fields.push(field);
    else {
      outer.code += ` ${field.code}`;
      outer.parts.push(...field.parts, ...(outer.isCode ? field.letters : []));
      if (!outer.isCode) outer.letters.push(...field.letters);
    }
  };
  for (const node of all(place, '*')) {
    const field = open.at(-1);
    const step = node.localName === 'fldChar' ? own(node, 'fldCharType') : null;
    if (step === 'begin') open.push({ code: '', letters: [], parts: [node], isCode: true });
    else if (!field) continue;
    else if (step) {
      field.parts.push(node);
      field.isCode = false;
      if (step === 'end') close();
    } else if (/^(?:instrText|delInstrText|delText)$/u.test(node.localName)) {
      // What was taken out of it, and is still written in the file, goes with it.
      if (node.localName === 'instrText') field.code += node.textContent;
      field.parts.push(node);
    } else if (node.localName === 't') (field.isCode ? field.parts : field.letters).push(node);
  }
  return fields.filter(({ code }) => OF_LIST.test(code));
}
/** Of somebody, and not of the class. */
const OF_PERSON = /nome|alun|discente|estudante|m[ãa]e|pai(?!\p{L})|respons/iu;
/** For it to be written by hand again. */
export const blankFor = (code: string) => {
  if (!/MERGEFIELD/iu.test(code)) return '';
  return '_'.repeat(OF_PERSON.test(code) ? 30 : 6);
};
/** Turns a field into words: these or, without any, a blank as long as what goes in it. */
export function unlink({ code, letters, parts }: Field, words = blankFor(code)): void {
  const [first, ...others] = letters;
  const last = parts.at(-1)!;
  if (first) first.textContent = words;
  else if (words) putBefore(last, [lettersOf(last, words)]);
  others.forEach((one) => one.remove());
  for (const part of parts) {
    const run = around(part, 'r');
    if (part.localName === 'fldSimple') putBefore(part, [...part.children]);
    part.remove();
    if (run && [...run.children].every(({ localName }) => localName === 'rPr')) run.remove();
  }
}
function lettersOf(like: Element, words: string): Element {
  const letters = made(like, 't');
  letters.textContent = words;
  return like.localName === 'fldSimple' ? made(like, 'r', {}, [letters]) : letters;
}
