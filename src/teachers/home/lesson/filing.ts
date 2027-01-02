import type { CloudItemV1, CloudTrailV1 } from '../../../../shared/teachers/cloud-v1';
import { LESSON_KEY_V1, type LessonSheetV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { change, CloudError, sendFile, under, whyOf, writeOver } from '../../cloud/cloud-server';
import { NEW_FILES } from '../../cloud/new-files';
import { tellFiles } from '../../cloud/past';
import { must } from '../../cloud/copies';
import { SCHOOL } from '../../school';
import { readLetterhead } from '../../server';
import { subjectName } from '../../subjects';
import { documentsOf } from './document';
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

/** The school's letterhead does not change while the portal is open; one that did not come is asked for again. */
let letterhead: ReturnType<typeof readLetterhead> | null = null;
/** The Word documents of a sheet: what the student gets and, when it has them, the answers. */
export async function papersOf({ sheet, about, look, room }: Sheet): Promise<Paper[]> {
  letterhead ??= readLetterhead();
  const [blank, head] = await Promise.all([
    fetch(NEW_FILES[0]!.blank).then((response) => response.arrayBuffer()),
    letterhead,
  ]);
  if (!head) letterhead = null;
  const group = SCHOOL.classes.find(({ id }) => id === about);
  const subject = group ? subjectName(group.subject) : null;
  const whose = { teacher: SCHOOL.teacher.name, subject, room, letterhead: head };
  return documentsOf(blank, sheet, whose, look);
}
async function markOf(body: Blob): Promise<string> {
  const sum = await crypto.subtle.digest('SHA-256', await body.arrayBuffer());
  return Array.from(new Uint8Array(sum), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Puts one of them over what it was before or, when it was not there, in the folder, beside any other of its name. */
async function put(
  at: CloudTrailV1,
  { name, body }: Paper,
  before: FiledPaper | undefined,
): Promise<FiledPaper> {
  const mark = await markOf(body);
  if (!before) {
    const item = await sendFile(at, { name, body, clash: 'rename' }, { isRobot: true });
    return { asked: name, item, mark };
  }
  let { item } = before;
  if (mark !== before.mark) item = await writeOver(under(at, item.id), item.version, body, true);
  if (name !== before.asked)
    item = await changed({ operation: 'rename', at: under(at, item.id), name });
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
  const papers = await papersOf(sheet);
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
    const done = await put(filed.at, { ...paper, name }, filed.papers[index]);
    keep({ papers: [...filed.papers.slice(0, index), done, ...filed.papers.slice(index + 1)] });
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

const LOST: Readonly<Record<string, string>> = {
  changed: 'O arquivo mudou na Nuvem, e eu não escrevi por cima.',
  gone: 'O arquivo foi apagado na Nuvem.',
};
/** Why it was not put there; and whether it is another file the next time, because this one is not of the sheet any
 * more. */
export function whyNotFiled(cause: unknown): { line: string; isLost: boolean; isGone: boolean } {
  if (!(cause instanceof CloudError)) {
    const line = 'Não consegui montar o arquivo. Tente de novo.';
    return { line, isLost: false, isGone: false };
  }
  const lost = LOST[cause.reason];
  return {
    line: lost ?? whyOf(cause),
    isLost: lost !== undefined,
    isGone: cause.reason === 'gone',
  };
}
