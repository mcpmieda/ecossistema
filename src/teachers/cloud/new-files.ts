import { FileSpreadsheet, FileText, Presentation, type LucideIcon } from 'lucide-react';
import type { CloudItemV1, CloudTrailV1 } from '../../../shared/teachers/cloud-v1';
import word from './assets/novo.docx?url';
import powerpoint from './assets/novo.pptx?url';
import excel from './assets/novo.xlsx?url';
import { sendFile } from './cloud-server';

/** What the teacher makes here, blank, to open at once in its own program. */
export type NewFile = {
  readonly label: string;
  readonly icon: LucideIcon;
  readonly end: string;
  /** A blank one, made by the program itself. */
  readonly blank: string;
};
export const NEW_FILES: readonly NewFile[] = [
  { label: 'Novo documento do Word', icon: FileText, end: '.docx', blank: word },
  { label: 'Nova planilha do Excel', icon: FileSpreadsheet, end: '.xlsx', blank: excel },
  { label: 'Nova apresentação', icon: Presentation, end: '.pptx', blank: powerpoint },
];
export async function newFile(
  into: CloudTrailV1,
  { blank }: NewFile,
  name: string,
): Promise<CloudItemV1> {
  const body = await (await fetch(blank)).blob();
  return sendFile(into, { name, body, clash: 'fail' });
}
