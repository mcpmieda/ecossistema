import type { ReactNode } from 'react';
import type { CloudItemV1 } from '../../../shared/teachers/cloud-v1';

/** What a file is, for the page: how it is called and drawn, what shows it here and what opens it. */
type KindV1 = {
  readonly id: string;
  readonly name: string;
  /** What is written on its picture. */
  readonly mark: string;
  /** How the page shows it without leaving it; null when only its own program does. */
  readonly shown: 'picture' | 'video' | 'audio' | 'pdf' | 'office' | 'text' | null;
  /** The program of Microsoft that opens it, and how its address begins. */
  readonly app?: { readonly name: string; readonly scheme: string };
};
const WORD = { name: 'Word', scheme: 'ms-word' };
const EXCEL = { name: 'Excel', scheme: 'ms-excel' };
const POWERPOINT = { name: 'PowerPoint', scheme: 'ms-powerpoint' };
const KINDS: readonly (readonly [ends: string, kind: KindV1])[] = [
  [
    'docx doc docm dotx rtf odt',
    { id: 'word', name: 'Documento do Word', mark: 'W', shown: 'office', app: WORD },
  ],
  [
    'xlsx xls xlsm xlsb ods',
    { id: 'excel', name: 'Planilha do Excel', mark: 'X', shown: 'office', app: EXCEL },
  ],
  [
    'pptx ppt pptm ppsx odp',
    { id: 'powerpoint', name: 'Apresentação', mark: 'P', shown: 'office', app: POWERPOINT },
  ],
  ['pdf', { id: 'pdf', name: 'PDF', mark: 'PDF', shown: 'pdf' }],
  [
    'jpg jpeg png gif webp heic heif bmp tif tiff',
    { id: 'picture', name: 'Imagem', mark: 'IMG', shown: 'picture' },
  ],
  ['mp4 m4v mov webm', { id: 'video', name: 'Vídeo', mark: '▶', shown: 'video' }],
  ['mp3 m4a ogg opus wav', { id: 'audio', name: 'Áudio', mark: '♪', shown: 'audio' }],
  ['txt md csv', { id: 'text', name: 'Texto', mark: 'TXT', shown: 'text' }],
  ['zip rar 7z', { id: 'zip', name: 'Arquivo compactado', mark: 'ZIP', shown: null }],
];
const BY_END = new Map(
  KINDS.flatMap(([ends, kind]) => ends.split(' ').map((end) => [end, kind] as const)),
);
const FOLDER: KindV1 = { id: 'folder', name: 'Pasta', mark: '', shown: null };
const NOTEBOOK: KindV1 = { id: 'notebook', name: 'Bloco do OneNote', mark: 'N', shown: null };
export const endOf = (name: string) =>
  name.includes('.') ? name.toLowerCase().split('.').at(-1)! : '';
export function kindOf({ name, kind }: Pick<CloudItemV1, 'name' | 'kind'>): KindV1 {
  if (kind === 'folder') return FOLDER;
  if (kind === 'notebook') return NOTEBOOK;
  const end = endOf(name);
  return (
    BY_END.get(end) ?? {
      id: 'other',
      name: 'Arquivo',
      mark: end.slice(0, 4).toUpperCase(),
      shown: null,
    }
  );
}
/** Microsoft makes a small picture of these. */
export const hasPicture = (item: CloudItemV1) =>
  ['picture', 'video', 'pdf', 'office'].includes(kindOf(item).shown ?? '') &&
  endOf(item.name) !== 'ods';

/** A folder, or a sheet with the colour of what it is. */
export function KindPicture({
  item,
  className = '',
}: Readonly<{
  item: Pick<CloudItemV1, 'name' | 'kind'> & { children?: number | null };
  className?: string;
}>): ReactNode {
  const { id, mark } = kindOf(item);
  if (id === 'folder')
    return (
      <svg
        className={`nv-kind ${className}`}
        data-kind="folder"
        viewBox="0 0 48 40"
        aria-hidden="true"
      >
        <path
          className="nv-back"
          d="M3 7a4 4 0 0 1 4-4h10.6a4 4 0 0 1 2.9 1.2L24 8h17a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"
        />
        {item.children ? (
          <rect className="nv-sheet" x="8" y="11" width="32" height="18" rx="2" />
        ) : null}
        <path
          className="nv-front"
          d="M3 17a4 4 0 0 1 4-4h34a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"
        />
      </svg>
    );
  return (
    <svg className={`nv-kind ${className}`} data-kind={id} viewBox="0 0 40 48" aria-hidden="true">
      <path
        className="nv-sheet"
        d="M5 5a4 4 0 0 1 4-4h17l11 11v31a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4Z"
      />
      <path className="nv-fold" d="M26 1l11 11h-8a3 3 0 0 1-3-3Z" />
      <rect className="nv-tag" x="0" y="22" width={mark.length > 1 ? 30 : 20} height="17" rx="4" />
      <text
        className="nv-mark"
        x={mark.length > 1 ? 15 : 10}
        y="34.5"
        textAnchor="middle"
        data-long={mark.length > 1}
      >
        {mark}
      </text>
    </svg>
  );
}

const SIZES = ['B', 'KB', 'MB', 'GB'];
export function sizeText(bytes: number): string {
  let [size, at] = [bytes, 0];
  while (size >= 1000 && at < SIZES.length - 1) {
    size /= 1024;
    at += 1;
  }
  const digits = at > 1 && size < 10 ? 1 : 0;
  return `${size.toLocaleString('pt-BR', { maximumFractionDigits: digits })} ${SIZES[at]}`;
}
const DAY_MS = 86_400_000;
const dayOf = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
/** "hoje, 14:20", "ontem", "seg., 12 de jan." or, of another year, the whole day. */
export function whenText(iso: string, now = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const days = Math.round((dayOf(now) - dayOf(date)) / DAY_MS);
  const hour = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (days <= 0) return `hoje, ${hour}`;
  if (days === 1) return `ontem, ${hour}`;
  if (date.getFullYear() === now.getFullYear())
    return date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '');
  return date.toLocaleDateString('pt-BR');
}
export const countText = (count: number | null) => {
  if (!count) return 'vazia';
  return count === 1 ? '1 item' : `${count} itens`;
};
/** The first two names of whoever did something, without the capitals of the register. */
export const personText = (name: string) =>
  name
    .split(' ')
    .slice(0, 2)
    .map(
      (word) =>
        word.charAt(0).toLocaleUpperCase('pt-BR') + word.slice(1).toLocaleLowerCase('pt-BR'),
    )
    .join(' ');
