import type { AsksLeftV1, AssistantAnswerV1 } from './assistant-v1';

/** Where a paper with grades goes: a photo to be read, and any of them to be kept. Larger than anything else of the
 * portal. */
export const PAPER_PATH_V1 = '/api/gradebook/teachers-paper';
/** What a paper may be, by the end of its name, and as what it is opened. */
export const PAPER_TYPES_V1 = {
  pdf: 'application/pdf',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  xlsm: 'application/vnd.ms-excel.sheet.macroEnabled.12',
  xlsb: 'application/vnd.ms-excel.sheet.binary.macroEnabled.12',
  xls: 'application/vnd.ms-excel',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  jpg: 'image/jpeg',
} as const;
export type PaperEndV1 = keyof typeof PAPER_TYPES_V1;
/** The heaviest of them: the list of a class has less than 1 MB, and what is over ten has a lot more than lists. */
export const PAPER_BYTES_V1 = 10 * 1024 * 1024;
/** A photo of one, a JPEG in base64, to be read; and the same one, `small`, to see where its lines are. */
export type PaperPhotoV1 = { photo: string; small: string };
/** What is written in it, a line for each line of the paper and a bar between the columns; and `places`, where each
 * line of somebody is in the small one, "x1,y1,x2,y2 | first name", or nothing. What it `cost` is in millionths of a
 * dollar. */
export type PaperReadV1 =
  | { state: 'read'; text: string; places: string; left: AsksLeftV1; cost: number }
  | Exclude<AssistantAnswerV1, { state: 'read' }>;
