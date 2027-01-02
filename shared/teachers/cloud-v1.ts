/** The Nuvem of the teachers' portal: the folder each teacher has in the school's OneDrive (BN-DEC-195). */
export const TEACHERS_CLOUD_PATH_V1 = '/api/gradebook/teachers-cloud';
/** What is in the files, both ways. */
export const TEACHERS_CLOUD_FILE_PATH_V1 = '/api/gradebook/teachers-cloud-file';
/** Painel dos Professores › OneDrive, in the Centro. */
export const TEACHERS_CLOUD_PANEL_PATH_V1 = '/api/gradebook/teachers-cloud-panel';

/** Sent at once up to this much, and above it in parts of this size: a multiple of 320 KiB, as Microsoft asks. */
export const CLOUD_PART_BYTES_V1 = 5 * 1024 * 1024;
/** As large as what is changed in the page is: it goes back whole. */
export const CLOUD_EDIT_BYTES_V1 = 12 * 1024 * 1024;
/** The largest file a teacher sends. */
export const CLOUD_FILE_BYTES_V1 = 2 * 1024 ** 3;
/** As many things as one request changes. */
export const CLOUD_AT_ONCE_V1 = 20;
/** Microsoft turns into PDF only what is smaller than this. */
export const CLOUD_PDF_BYTES_V1 = 2 * 1024 * 1024;
/** A whole folder comes in one .zip up to this much. */
export const CLOUD_ZIP_BYTES_V1 = 1024 ** 3;
export const CLOUD_ZIP_FILES_V1 = 500;
/** What waits in the bin of the portal for this long goes to the one of Microsoft by itself. */
export const CLOUD_BIN_DAYS_V1 = 30;

/** Where a way down begins: this is the teacher's own folder, and anything else is the id of something sent to them. */
export const CLOUD_MINE_V1 = 'minha';
/** Before the id of something the OneDrive itself shares with the teacher. */
export const CLOUD_ONEDRIVE_V1 = 'onedrive.';
/** The way down to something: where it begins and the id of each folder on the way, the thing itself last. The
 * school reads the whole way again in each request and follows it only if each one is in the one before. */
export type CloudTrailV1 = { readonly from: string; readonly ids: readonly string[] };

export type CloudItemV1 = {
  readonly id: string;
  readonly name: string;
  readonly kind: 'folder' | 'file' | 'notebook';
  /** How many things there are in a folder. */
  readonly children: number | null;
  readonly size: number;
  /** When it was last changed (ISO), and by whom. */
  readonly changedAt: string;
  readonly changedBy: string | null;
  /** Its content as it is now: who writes over it says which one they had read. */
  readonly version: string;
  /** Where it opens at Microsoft, and the address its own program takes, both with the person's account. */
  readonly web: string | null;
  readonly program: string | null;
  /** Whether the teacher may give it another name, move it, write over it or delete it. */
  readonly canChange: boolean;
};
/** One of the folders on the way, with its name. */
export type CloudStepV1 = { readonly id: string; readonly name: string };
export type CloudFolderV1 = {
  readonly state: 'folder';
  readonly name: string;
  /** From the first folder under where it begins down to this one. */
  readonly way: readonly CloudStepV1[];
  readonly items: readonly CloudItemV1[];
  /** There are more things in it than the page shows. */
  readonly isCut: boolean;
  /** Nothing goes in it: it is somebody else's. */
  readonly isReadOnly: boolean;
  /** The folder itself at Microsoft, when the person's own account opens it there. */
  readonly web: string | null;
};
/** Why there is no folder to show. */
export type CloudClosedV1 = {
  readonly state: 'closed';
  /** `off`: the school did not turn it on; `no-folder`: the teacher has none yet. */
  readonly reason: 'off' | 'no-folder';
};
/** What was found with a name, and where to go on from: null when there is nowhere else to look. */
export type CloudFoundV1 = {
  readonly found: readonly {
    readonly item: CloudItemV1;
    readonly way: readonly CloudStepV1[];
  }[];
  readonly next: string | null;
};
/** What there is in a folder and in the ones in it, before all of it is downloaded. */
export type CloudWholeV1 = {
  readonly bytes: number;
  /** Null: more than what comes in one .zip. */
  readonly files: number | null;
  /** Notebooks of OneNote, which only Microsoft opens, and stay out. */
  readonly notebooks: number;
};
/** Small pictures, by the id of the file, as the page shows them. */
export type CloudPicturesV1 = Readonly<Record<string, string>>;

export type CloudDroppedV1 = {
  readonly item: CloudItemV1;
  /** What it was called, which is not what it is called in there. */
  readonly name: string;
  /** Where it was; null when nobody wrote it down. */
  readonly from: string | null;
  readonly at: string | null;
  readonly by: string | null;
};
export type CloudPersonV1 = { readonly oid: string; readonly name: string };
/** Something one teacher sent to another, or the school to all of them. */
export type CloudSentV1 = {
  readonly id: string;
  /** What was sent: every way down that begins with this id goes through it. */
  readonly item: string;
  readonly name: string;
  readonly isFolder: boolean;
  /** Null: the school. */
  readonly by: CloudPersonV1 | null;
  /** Null: every teacher. */
  readonly to: CloudPersonV1 | null;
  readonly at: string;
};
export type CloudSharedV1 = {
  readonly received: readonly CloudSentV1[];
  readonly sent: readonly CloudSentV1[];
  /** What the OneDrive of the school itself shares with the account; `isCut` when there is more. */
  readonly onDrive: { readonly items: readonly CloudItemV1[]; readonly isCut: boolean };
  /** Who may be sent something; null when the school has that off. */
  readonly people: readonly CloudPersonV1[] | null;
};
export type CloudVersionV1 = {
  readonly id: string;
  readonly at: string;
  readonly by: string | null;
  readonly size: number;
  readonly isNow: boolean;
};

/** What to do when the name is already taken there. */
export type CloudClashV1 = 'fail' | 'rename' | 'replace';
export type CloudChangeV1 =
  | { operation: 'folder'; into: CloudTrailV1; name: string }
  | { operation: 'rename'; at: CloudTrailV1; name: string }
  | { operation: 'move'; items: readonly CloudTrailV1[]; into: CloudTrailV1 }
  | { operation: 'copy'; items: readonly CloudTrailV1[]; into: CloudTrailV1 }
  /** To the portal's own bin, from where it comes back. */
  | { operation: 'drop'; items: readonly CloudTrailV1[] }
  | { operation: 'restore'; ids: readonly string[] }
  /** Out of the bin, to the one of Microsoft, which only the school opens. */
  | { operation: 'erase'; ids: readonly string[] }
  | { operation: 'send'; at: CloudTrailV1; to: readonly string[] }
  | { operation: 'unsend'; id: string }
  /** Back to one of before; with `over`, only while that is the last one. */
  | { operation: 'version'; at: CloudTrailV1; version: string; over?: string }
  /** A file larger than one part: where its parts go. */
  | { operation: 'upload'; into: CloudTrailV1; name: string; size: number; clash: CloudClashV1 };
/** The robot did it, asked by the teacher. */
export type CloudRequestV1 = CloudChangeV1 & { readonly robot?: boolean };

export type CloudRefusalV1 =
  /** The name is taken there. */
  | 'taken'
  /** Somebody has it open. */
  | 'locked'
  /** It changed after it was read. */
  | 'changed'
  /** It is not there any more, or never was of this teacher. */
  | 'gone'
  | 'name'
  | 'inside-itself'
  | 'too-large'
  | 'empty'
  | 'full'
  | 'read-only'
  /** A folder of the teacher, with something of others in it: it does not leave its place. */
  | 'has-others'
  | 'off'
  | 'away';
/** What came of each thing asked for, in the order it was asked. */
export type CloudOutcomeV1 =
  | { readonly done: true; readonly item: CloudItemV1 | null }
  | { readonly done: false; readonly reason: CloudRefusalV1 };
export type CloudAnswerV1 =
  | { readonly state: 'done'; readonly outcomes: readonly CloudOutcomeV1[] }
  /** Where the parts of a large file go, to be sent back with each of them. */
  | { readonly state: 'upload'; readonly pass: string }
  /** A part arrived, and there are others to come. */
  | { readonly state: 'part' }
  | { readonly state: 'refused'; readonly reason: CloudRefusalV1 };

/* ---- Painel dos Professores › OneDrive ---- */

export type CloudFolderOfV1 = {
  readonly id: string;
  readonly name: string;
  readonly web: string | null;
  readonly children: number | null;
  readonly changedAt: string;
};
export type CloudTeacherV1 = {
  readonly oid: string;
  readonly folder: CloudFolderOfV1 | null;
  /** Who linked it; null when the school's rule did, and nothing while there is no folder. */
  readonly by: string | null;
  /** Whether the folder is shared with the person's account, so that the files open in Office; null when
   * Microsoft does not say. */
  readonly isShared: boolean | null;
  /** A folder that may be theirs, for somebody to say yes, and whether it is the only one for them and they for it. */
  readonly suggested: { readonly id: string; readonly isOnly: boolean } | null;
  readonly dropped: number;
};
export type CloudChangeLineV1 = {
  readonly id: string;
  readonly at: string;
  readonly by: string;
  /** Whose folder it was in, by the account. */
  readonly oid: string | null;
  readonly kind: CloudKindOfChangeV1;
  readonly name: string;
  readonly before: string | null;
  readonly isRobot: boolean;
};
export type CloudKindOfChangeV1 =
  | 'folder'
  | 'upload'
  | 'rename'
  | 'move'
  | 'copy'
  | 'drop'
  | 'restore'
  | 'erase'
  | 'send'
  | 'unsend'
  | 'version'
  | 'write'
  | 'link'
  | 'unlink'
  /** The folder of a teacher linked by itself. */
  | 'found';
export type CloudIndexV1 = {
  /** How many things were looked at, and how many are shared with somebody. */
  readonly read: number;
  readonly shared: number;
  /** In how many seconds it may go on; null once there is nothing left to look at. */
  readonly next: number | null;
};
export type CloudPanelV1 = {
  readonly settings: {
    readonly on: boolean;
    /** Whether a teacher may send files to another. */
    readonly sends: boolean;
    /** Whether the robot may read and change files, always with the teacher's yes. */
    readonly robot: boolean;
  };
  /** The folder that has those of the teachers; null while nobody chose it, or when it is gone. */
  readonly root: CloudFolderOfV1 | null;
  readonly teachers: readonly CloudTeacherV1[];
  /** The ones of nobody. */
  readonly loose: readonly CloudFolderOfV1[];
  /** What Microsoft answered when it did not say with whom a folder is shared; null when it said it of all. */
  readonly unread: number | null;
  /** What the school gives to every teacher. */
  readonly school: readonly CloudSentV1[];
  /** How far the search of what the OneDrive shares went. */
  readonly index: CloudIndexV1;
  readonly changes: readonly CloudChangeLineV1[];
};
export type CloudPanelChangeV1 =
  | { operation: 'settings'; on?: boolean; sends?: boolean; robot?: boolean }
  | { operation: 'root'; id: string }
  | { operation: 'link'; oid: string; folder: string | null }
  /** The suggestions of the page, all at once. */
  | {
      operation: 'link-suggested';
      pairs: readonly { readonly oid: string; readonly folder: string }[];
    }
  /** A new folder with this name, for the teacher. */
  | { operation: 'create'; oid: string; name: string }
  | { operation: 'give'; id: string }
  | { operation: 'take-back'; id: string }
  /** Goes on looking for what the OneDrive shares, for some seconds, or begins again. */
  | { operation: 'index'; again?: boolean };
/** The folders in one of the OneDrive, or at its beginning, to choose from. */
export type CloudPickV1 = { readonly folders: readonly CloudFolderOfV1[] };

/** Characters the OneDrive does not take in a name. */
const NOT_IN_A_NAME = /["*:<>?/\\|\p{Cc}]/u;
/** Whether the OneDrive takes it as the name of a file or of a folder. */
export const isCloudNameV1 = (name: string): boolean =>
  name.length > 0 &&
  name.length <= 200 &&
  name === name.trim() &&
  !NOT_IN_A_NAME.test(name) &&
  !name.endsWith('.') &&
  !name.startsWith('~$') &&
  !/^(?:\.lock|con|prn|aux|nul|desktop\.ini|com\d|lpt\d)$/iu.test(name) &&
  !/_vti_/iu.test(name);
/** 'Prova do 7A.docx' → ['Prova do 7A', '.docx']. */
export const splitNameV1 = (name: string): readonly [string, string] => {
  const dot = name.lastIndexOf('.');
  return dot > 0 && name.length - dot <= 10 ? [name.slice(0, dot), name.slice(dot)] : [name, ''];
};

/* ---- The robot in the Nuvem ---- */

/** As much of a file as goes to Claude, and as many of the things in a folder. */
export const CLOUD_TEXT_V1 = 60_000;
export const CLOUD_LISTED_V1 = 250;
/** What the robot is told of something on the page; it is called by its place in the list, from 1. */
export type CloudSeenV1 = {
  readonly name: string;
  readonly isFolder: boolean;
  /** How large and how old it is, in words. */
  readonly about: string;
};
/** What is written in a file: each line with its place, a number or, of a workbook, 'Sheet!B3'. */
export type CloudReadV1 = {
  readonly name: string;
  readonly isCells: boolean;
  /** `mark`: what there is in the line and is not written in it: a number that Word draws before it, or a figure. */
  readonly lines: readonly (readonly [at: string, text: string, mark?: string])[];
  /** There is more in it than what goes. */
  readonly isCut: boolean;
  /** Only what the page knows that is spoken of went. */
  readonly isPart?: boolean;
};
export type CloudAskV1 = {
  readonly text: string;
  readonly isSpoken: boolean;
  /** What was asked just before and what was answered, the oldest first. */
  readonly before: readonly { readonly asked: string; readonly said: string }[];
  /** The folder on the page, in names, and what is in it. */
  readonly where: string;
  readonly items: readonly CloudSeenV1[];
  /** The one that is open over the page, by its place in the list. */
  readonly open: number | null;
  /** What was already done of this same request, and what the school said of it. */
  readonly done: readonly string[];
  /** What is written in the one that is open, or in what Claude asked to read, to answer now. */
  readonly read: readonly CloudReadV1[];
};
/** One line of a file as it will be: null takes it out, and `after` puts a new one under it. */
export type CloudEditV1 = {
  readonly at: string;
  readonly text: string | null;
  readonly after: boolean;
};
/* ---- What is done to a Word document beyond its words ---- */
/** What an exam says over its questions: whose it is, of which class, how much it is worth. */
export type WordHeadV1 = 'student' | 'class' | 'worth' | 'date' | 'teacher' | 'subject' | 'year';
export type WordLooksV1 = {
  readonly bold?: boolean;
  readonly italic?: boolean;
  readonly underline?: boolean;
  /** In points, or so many more than each word has. */
  readonly size?: number;
  readonly larger?: number;
  /** As in "FF0000"; null is the one of the document. */
  readonly color?: string | null;
  readonly align?: 'left' | 'center' | 'right' | 'both';
  /** In points, over and under the line; and how many times as tall as its letters it is. */
  readonly over?: number;
  readonly under?: number;
  readonly tall?: number;
  /** It begins on another page. */
  readonly isOnNewPage?: boolean;
};
/** In millimetres, only the ones that change. */
export type WordEdgesV1 = Partial<Readonly<Record<'top' | 'right' | 'bottom' | 'left', number>>>;
/** Questions and lines are called by their places, as the lines of the document have them: a question by its first line,
 * and a figure by its place among all of them, from 1. */
export type WordOrderV1 =
  | { readonly do: 'take'; readonly questions: readonly string[] }
  | {
      readonly do: 'move';
      readonly question: string;
      readonly to: 'before' | 'after';
      readonly of: string;
    }
  /** One after the other, each where it is. */
  | { readonly do: 'number' }
  /** Some lines out of it, and the figures in them: what was `left`, when it is not wanted either. */
  | { readonly do: 'clear'; readonly lines: readonly string[] }
  /** In every place over the exam that has that name. */
  | { readonly do: 'head'; readonly name: WordHeadV1; readonly value: string }
  /** Nothing in it of a student, for it to go to somebody else or to be the beginning of another. */
  | { readonly do: 'clean' }
  /** To another line: over it, under it, or beside its words. */
  | {
      readonly do: 'put-figure';
      readonly figure: number;
      readonly of: string;
      readonly to: 'before' | 'after' | 'beside';
      readonly side?: 'left' | 'center' | 'right';
    }
  /** So many times as large as it is, with the same shape: 1.5 is half as much again. */
  | { readonly do: 'size-figure'; readonly figure: number; readonly by: number }
  | { readonly do: 'take-figure'; readonly figure: number }
  /** How some lines look or, with `words`, only these in them. */
  | {
      readonly do: 'dress';
      readonly lines: readonly string[];
      readonly words?: string;
      readonly looks: WordLooksV1;
    }
  /** Lines that Word marks one by one, or that it does not mark any more. */
  | {
      readonly do: 'list';
      readonly lines: readonly string[];
      readonly kind: 'bullet' | 'number' | 'letter' | null;
    }
  /** So many more lines to write on under a question, or fewer: -2. */
  | { readonly do: 'rule'; readonly question: string; readonly more: number }
  | { readonly do: 'columns'; readonly many: 1 | 2 }
  | { readonly do: 'edges'; readonly edges: WordEdgesV1 }
  /** One more beside the cell of this line, or that one out. */
  | {
      readonly do: 'table';
      readonly at: string;
      readonly what: 'row' | 'column';
      readonly to: 'before' | 'after' | 'out';
    };

/** As many steps as one request has, how many times Claude is asked along it, and how many files it reads at once. */
export const CLOUD_STEPS_V1 = 12;
export const CLOUD_ROUNDS_V1 = 5;
export const CLOUD_READS_V1 = 8;
/** A step of what the teacher wants of their files. Things are called by their places in the list (`n`). The page
 * says which of them wait for a yes. */
export type CloudOrderV1 =
  | { do: 'say'; line: string }
  | { do: 'ask'; line: string; choices: string[] }
  | { do: 'open'; n: number }
  | { do: 'go'; to: 'up' | 'top' | 'shared' | 'bin' }
  /** To the folder the school shows to every teacher; `of`, which of them, when it was said by its name. */
  | { do: 'go'; to: 'everybody'; of?: number }
  | { do: 'find'; text: string }
  /** Without any, all there is in the folder that is open. */
  | { do: 'save'; n: number[] }
  /** Who put it there or changed it last. */
  | { do: 'who'; n: number }
  /** How much there is in them; without any, in the folder that is open. */
  | { do: 'size'; n: number[] }
  | { do: 'read'; n: number[] }
  | { do: 'folder'; name: string }
  | { do: 'name'; n: number; name: string }
  /** Into another one of the list or, with a name, into a new folder; `up` is the one above. */
  | { do: 'move' | 'copy'; n: number[]; into: number; up: boolean; folder: string }
  | { do: 'drop'; n: number[] }
  /** What is in the bin, of a day, of the last seven or all of it. */
  | { do: 'dropped'; when: '' | 'today' | 'yesterday' | 'week' }
  /** Back from the bin, by its name; without one, the last that went there. */
  | { do: 'restore'; name: string }
  /** A copy in the folder of everybody. */
  | { do: 'give'; n: number[]; of?: number }
  | { do: 'send'; n: number; to: string[] }
  /** The same file, with what was changed in it, beside it and with another name. */
  /** `as`, of a Word document: what is done to the new one, and not to the first. */
  | { do: 'save-as'; n: number; name: string; as?: Extract<CloudOrderV1, { do: 'arrange' }> }
  | { do: 'write'; n: number; edits: CloudEditV1[]; line: string }
  /** In a Word document, what takes more than its words; `ends` is where a question ends, for the ones the page is not
   * sure of. The places of all of them are the ones of the file as it was read. */
  | {
      do: 'arrange';
      n: number;
      /** What is written in it before all the rest: the page puts them together. */
      edits?: CloudEditV1[];
      orders: WordOrderV1[];
      ends: { first: string; last: string }[];
      line: string;
    }
  | { do: 'make'; kind: 'word' | 'excel' | 'text'; name: string; lines: string[] }
  /** It is not about the files: the rest of the robot takes it. */
  | { do: 'other' };
export type CloudOrderedV1 =
  | {
      readonly state: 'read';
      readonly orders: readonly CloudOrderV1[];
      /** After them there is more to do, with what will be on the page by then. */
      readonly more: boolean;
      /** Nothing of what was asked was left out: what is in a file never moves, deletes or sends anything. */
      readonly isWhole: boolean;
      readonly cost: number;
    }
  /** No more today or this month, or without an answer, or switched off. */
  | { readonly state: 'over' | 'away' | 'off' };
/** What is wrong in a test, as Claude sees it: each told to the teacher as it is. */
export type CloudReviewedV1 =
  | { readonly state: 'read'; readonly mistakes: readonly string[]; readonly cost: number }
  | { readonly state: 'over' | 'away' | 'off' };
