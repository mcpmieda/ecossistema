import {
  splitNameV1,
  type CloudItemV1,
  type CloudTrailV1,
} from '../../../../shared/teachers/cloud-v1';
import { LESSON_KEY_V1, type LessonSheetV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import {
  change,
  CloudError,
  readContent,
  sendFile,
  under,
  whyOf,
  writeOver,
} from '../../cloud/cloud-server';
import { NEW_FILES } from '../../cloud/new-files';
import { tellFiles } from '../../cloud/past';
import { itemNow, must } from '../../cloud/copies';
import { SCHOOL } from '../../school';
import { readLetterhead } from '../../server';
import { subjectName } from '../../subjects';
import { documentsOf } from './document';
import { figuresOf, NoFigure } from './figure-store';
import { changed, placeOf, wayTo } from './folder';
import type { Look } from './paper';
import { termIn } from './titles';

/*
 * The sheet of a lesson in the Nuvem (BN-DEC-200): it goes there by itself, to the folder of its trimester, and what
 * changes in it goes over what it wrote. Never over another file, nor over what somebody else wrote in this one.
 */
export type Sheet = {
  sheet: LessonSheetV1;
  /** The class it is for, and the year and the trimester in sight when it was asked. */
  about: string | null;
  year: number;
  term: number;
  look: Look;
  /** The class it was asked for, when it was only one. */
  room: string | null;
  /** The teacher's folder that was open in the Nuvem when it was asked: it is kept there, and not in the trimester's. */
  into: { at: CloudTrailV1; place: string } | null;
};
type Paper = { name: string; body: Blob };
/** A file of the sheet, what it was to be called and what was last written in it. */
type FiledPaper = { asked: string; item: CloudItemV1; mark: string };
export type Filed = {
  at: CloudTrailV1;
  /** "ATIVIDADES 2027 › I TRIMESTRE". */
  place: string;
  papers: readonly FiledPaper[];
};

/** The pictures of a sheet: what this device let go of is still in the Word that is there. */
export const picturesOf = (sheet: LessonSheetV1, filed: Filed | null) =>
  figuresOf(sheet, async () => {
    const [paper] = filed?.papers ?? [];
    return filed && paper ? readContent(under(filed.at, paper.item.id), 'file') : null;
  });
/** The school's letterhead does not change while the portal is open; one that did not come is asked for again. */
let letterhead: ReturnType<typeof readLetterhead> | null = null;
/** The Word documents of a sheet: what the student gets and, when it has them, the answers. */
export async function papersOf(
  { sheet, about, look, room }: Sheet,
  filed: Filed | null,
): Promise<Paper[]> {
  letterhead ??= readLetterhead();
  const [figures, blank, head] = await Promise.all([
    picturesOf(sheet, filed),
    fetch(NEW_FILES[0]!.blank).then((response) => response.arrayBuffer()),
    letterhead,
  ]);
  if (!head) letterhead = null;
  const group = SCHOOL.classes.find(({ id }) => id === about);
  const subject = group ? subjectName(group.subject) : null;
  const whose = { teacher: SCHOOL.teacher.name, subject, room, letterhead: head, figures };
  return documentsOf(blank, sheet, whose, look);
}
async function markOf(body: Blob): Promise<string> {
  const sum = await crypto.subtle.digest('SHA-256', await body.arrayBuffer());
  return Array.from(new Uint8Array(sum), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** What was sent to a file and never told that it got there, by its mark. */
const untold = new Map<string, Set<string>>();
/** Times it is tried over a file that only has another version. */
const TIMES = 3;
/** Writes over a file while what is in it is what was last written here, letter by letter. Its version alone tells nothing:
 * it is another one when the portal gives the file a name, as it does with the answers of a test, and nobody wrote in it. */
async function writeOurs(
  trail: CloudTrailV1,
  { item, mark: last }: FiledPaper,
  body: Blob,
  mark: string,
): Promise<CloudItemV1> {
  const ours = (untold.get(item.id) ?? new Set([last])).add(mark);
  untold.set(item.id, ours);
  let { version } = item;
  for (let time = 1; ; time += 1)
    try {
      const written = await writeOver(trail, version, body, true);
      untold.delete(item.id);
      return written;
    } catch (cause) {
      const isAnother = cause instanceof CloudError && cause.reason === 'changed';
      if (!isAnother || time === TIMES) throw cause;
      // Its version comes first: written by somebody in between, this is refused again.
      const now = await itemNow(trail, item.id);
      if (!now) throw new CloudError('gone');
      if (!ours.has(await markOf(new Blob([await readContent(trail, 'file')])))) throw cause;
      ({ version } = now);
    }
}
/** As many of the same name as there may be in a folder. */
const ALIKE = 30;
/** With that name or, when another one there has it, with a number after it. */
async function named(trail: CloudTrailV1, name: string): Promise<CloudItemV1> {
  const [stem, end] = splitNameV1(name);
  for (let more = 0; ; more += 1)
    try {
      const own = more ? `${stem} ${more}${end}` : name;
      return await changed({ operation: 'rename', at: trail, name: own });
    } catch (cause) {
      const isTaken = cause instanceof CloudError && cause.reason === 'taken';
      if (!isTaken || more === ALIKE) throw cause;
    }
}
/** Puts one of them over what it was before or, when it was not there, in the folder, beside any other of its name. What
 * was written is told (`onWritten`) before it has another name: one that fails does not make it somebody else's. */
async function put(
  at: CloudTrailV1,
  { name, body }: Paper,
  before: FiledPaper | undefined,
  onWritten: (paper: FiledPaper) => void,
): Promise<FiledPaper> {
  const mark = await markOf(body);
  if (!before) {
    const item = await sendFile(at, { name, body, clash: 'rename' }, { isRobot: true });
    return { asked: name, item, mark };
  }
  let { item } = before;
  const trail = under(at, item.id);
  if (mark !== before.mark) {
    item = await writeOurs(trail, before, body, mark);
    onWritten({ ...before, item, mark });
  }
  if (name !== before.asked) item = await named(trail, name);
  return { asked: name, item, mark };
}
const trailsOf = ({ at, papers }: Filed) => papers.map(({ item }) => under(at, item.id));
/** Puts the sheet in the Nuvem as it is now. What is done is told as it is done (`onFiled`): what fails on the way does
 * not do it twice. */
export async function file(
  sheet: Sheet,
  before: Filed | null,
  onFiled: (filed: Filed) => void,
): Promise<void> {
  const title = sheet.sheet.find(({ piece }) => piece.is === 'title')?.piece.text ?? '';
  const ofTerm = placeOf(sheet.year, termIn(title) ?? sheet.term);
  const { at: folder, place } = sheet.into ?? { at: null, place: ofTerm.join(' › ') };
  const papers = await papersOf(sheet, before);
  let filed = before ?? { at: folder ?? (await wayTo(ofTerm)), place, papers: [] };
  const keep = (next: Partial<Filed>) => {
    filed = { ...filed, ...next };
    onFiled(filed);
  };
  // The title is of another trimester now.
  if (filed.place !== place) {
    const into = await wayTo(ofTerm);
    must(await change({ operation: 'move', items: trailsOf(filed), into, robot: true }));
    keep({ at: into, place });
  }
  for (const [index, paper] of papers.entries()) {
    const [test] = filed.papers;
    // The answers are called as the test is in there.
    const name = index && test ? LESSON_KEY_V1 + test.item.name : paper.name;
    const keepIt = (one: FiledPaper) =>
      keep({ papers: [...filed.papers.slice(0, index), one, ...filed.papers.slice(index + 1)] });
    keepIt(await put(filed.at, { ...paper, name }, filed.papers[index], keepIt));
  }
  const over = filed.papers.slice(papers.length);
  if (!over.length) return tellFiles();
  await takeOut({ ...filed, papers: over });
  keep({ papers: filed.papers.slice(0, papers.length) });
}
/** To the bin of the Nuvem, from where they come back. */
export async function takeOut(filed: Filed): Promise<void> {
  must(await change({ operation: 'drop', items: trailsOf(filed), robot: true }));
  tellFiles();
}

/** The file is not of the sheet any more: it is put in another one only when the teacher says so. */
export type Lost = { readonly line: string; readonly asks: string; readonly yes: string };
const LOST: Readonly<Record<string, Lost>> = {
  changed: {
    line: 'Outra pessoa mudou o arquivo na Nuvem, e eu não escrevi por cima.',
    asks: 'Salvo esta folha em outro arquivo?',
    yes: 'Salvar em outro',
  },
  gone: { line: 'O arquivo foi apagado na Nuvem.', asks: 'Salvo de novo?', yes: 'Salvar de novo' },
};
/** Why it was not put there. */
export function whyNotFiled(cause: unknown): { line: string; lost: Lost | null } {
  if (cause instanceof NoFigure) return { line: cause.message, lost: null };
  if (!(cause instanceof CloudError))
    return { line: 'Não consegui montar o arquivo. Tente de novo.', lost: null };
  const lost = LOST[cause.reason] ?? null;
  return { line: lost?.line ?? whyOf(cause), lost };
}
