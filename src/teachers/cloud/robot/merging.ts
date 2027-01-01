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
/** Gives a field to the one it is inside of: in what that one is filled with, or in what it says. */
function putInside(outer: Opening, { code, letters, parts }: Opening): void {
  outer.code += ` ${code}`;
  outer.parts.push(...parts, ...(outer.isCode ? letters : []));
  if (!outer.isCode) outer.letters.push(...letters);
}
/** What was taken out of a field, and is still written in the file, goes with it. */
const ASIDE = new Set(['instrText', 'delInstrText', 'delText']);
function read(field: Opening, node: Element): void {
  if (node.localName === 'instrText') field.code += node.textContent;
  if (ASIDE.has(node.localName) || (node.localName === 't' && field.isCode)) field.parts.push(node);
  else if (node.localName === 't') field.letters.push(node);
}
/** Goes one step on in the fields that are open; gives the one that ends there, when it is in no other. */
function step(open: Opening[], node: Element, kind: string | undefined): Field | null {
  if (kind === 'begin') open.push({ code: '', letters: [], parts: [], isCode: true });
  const field = open.at(-1);
  if (!field) return null;
  field.parts.push(node);
  if (kind === 'separate') field.isCode = false;
  if (kind !== 'end') return null;
  open.pop();
  const outer = open.at(-1);
  if (!outer) return field;
  putInside(outer, field);
  return null;
}
/** The ones that are written in pieces: where each begins, what it is filled with, what it says and where it ends. */
function inPieces(place: Element | Document): Field[] {
  const open: Opening[] = [];
  return all(place, '*').flatMap((node) => {
    if (node.localName === 'fldChar') return step(open, node, own(node, 'fldCharType')) ?? [];
    const field = open.at(-1);
    if (field) read(field, node);
    return [];
  });
}
/** All of them that are of the list, each with the ones that are inside it. */
export function mergedIn(place: Element | Document): Field[] {
  const simple = all(place, 'fldSimple').map((node) => ({
    code: own(node, 'instr') ?? '',
    letters: all(node, 't'),
    parts: [node],
  }));
  return [...simple, ...inPieces(place)].filter(({ code }) => OF_LIST.test(code));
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
