import {
  ClipboardPaste,
  CloudUpload,
  Copy,
  Download,
  ExternalLink,
  FolderInput,
  FolderPlus,
  FolderUp,
  Info,
  Link2,
  MonitorUp,
  Pencil,
  RefreshCw,
  Send,
  SquareArrowOutUpRight,
  Trash2,
} from 'lucide-react';
import type { CloudItemV1, CloudTrailV1 } from '../../../shared/teachers/cloud-v1';
import { copied, type Offer, type Option } from '../home/page-menu';
import type { Asking } from './asking';
import { isMine, save } from './cloud-server';
import { countText, KindPicture, kindOf, sizeText } from './kinds';
import { NEW_FILES } from './new-files';
import { trailOf } from './use-cloud';
import { many } from './use-doing';
import { openLabel, programOf } from './viewer';

/** What the page does, for what is offered in its menus. */
export type Hands = {
  readonly phone: boolean;
  /** Whether there is somebody to send to. */
  readonly sends: boolean;
  /** Cut or copied, to be put in the folder. */
  readonly held: readonly CloudItemV1[] | null;
  readonly onOpen: (item: CloudItemV1, from: CloudTrailV1) => void;
  readonly onAsk: (asking: Asking) => void;
  readonly onDrop: (some: readonly CloudItemV1[], from: CloudTrailV1) => void;
  readonly onDone: (line: string) => void;
  readonly onTell: (line: string) => void;
  readonly onPaste: () => void;
  readonly onRead: () => void;
  /** Opens the computer's own window to choose files, or a whole folder. */
  readonly onChoose: (what: 'files' | 'folder') => void;
};
type About = {
  readonly some: readonly CloudItemV1[];
  /** The only one, when it is only one. */
  readonly one: CloudItemV1 | null;
  readonly from: CloudTrailV1;
  readonly hands: Hands;
};
const option = (
  text: string,
  icon: Option['icon'],
  onChoose: () => void,
  keys?: string,
): Option => ({ text, icon, onChoose, ...(keys && { keys }) });
const inTab = (address: string) => window.open(address, '_blank', 'noopener');

/** One at a time: a browser does not take many at once. */
const SAVES_MS = 600;
export function saveAll(some: readonly CloudItemV1[], from: CloudTrailV1): void {
  for (const [index, item] of some.entries())
    setTimeout(() => save(trailOf(from, item), item.name), index * SAVES_MS);
}

function opening({ one, from, hands }: About): Option[] {
  if (!one) return [];
  const options = [option('Abrir', SquareArrowOutUpRight, () => hands.onOpen(one, from))];
  const { web } = one;
  if (web && one.kind !== 'folder')
    options.push(option(openLabel(one), ExternalLink, () => inTab(web)));
  const program = hands.phone ? null : programOf(one);
  if (program)
    options.push(
      option(`Abrir no ${kindOf(one).app!.name} do computador`, MonitorUp, () =>
        location.assign(program),
      ),
    );
  return options;
}
function taking({ some, one, from, hands }: About): Option[] {
  const options: Option[] = [];
  if (some.every(({ kind }) => kind === 'file'))
    options.push(option('Baixar', Download, () => saveAll(some, from)));
  if (one && hands.sends && isMine(from))
    options.push(
      option('Enviar a um professor', Send, () => hands.onAsk({ kind: 'send', item: one })),
    );
  const copyLink = async (web: string) => {
    if (await copied(web)) hands.onDone('Link copiado. Abre para quem já tem acesso.');
    else hands.onTell('O navegador não deixou copiar.');
  };
  if (one?.web) options.push(option('Copiar link', Link2, () => void copyLink(one.web!)));
  return options;
}
function changing({ some, one, from, hands }: About): Option[] {
  const place = (way: 'move' | 'copy') => () => hands.onAsk({ kind: 'place', items: some, way });
  const about = () => one && hands.onAsk({ kind: 'about', item: one });
  if (!isMine(from))
    return [
      option('Copiar para os meus', Copy, place('copy')),
      ...(one ? [option('Detalhes', Info, about)] : []),
    ];
  return [
    ...(one
      ? [option('Mudar o nome', Pencil, () => hands.onAsk({ kind: 'name', item: one }), 'F2')]
      : []),
    option('Mover', FolderInput, place('move')),
    option('Fazer uma cópia', Copy, place('copy')),
    ...(one ? [option(one.kind === 'file' ? 'Detalhes e versões' : 'Detalhes', Info, about)] : []),
  ];
}
/** What can be done with these: one, or all that are chosen. */
export function optionsOf(
  some: readonly CloudItemV1[],
  from: CloudTrailV1,
  hands: Hands,
): Option[][] {
  const about = { some, one: some.length === 1 ? some[0]! : null, from, hands };
  const drops = isMine(from)
    ? [option('Excluir', Trash2, () => hands.onDrop(some, from), 'Del')]
    : [];
  return [opening(about), taking(about), changing(about), drops].filter(({ length }) => length);
}
const aboutOf = (some: readonly CloudItemV1[]): string => {
  const [one] = some;
  if (some.length > 1) return sizeText(some.reduce((sum, { size }) => sum + size, 0));
  if (one!.kind === 'folder') return countText(one!.children);
  return `${kindOf(one!).name}, ${sizeText(one!.size)}`;
};
export const offerOfItems = (
  some: readonly CloudItemV1[],
  from: CloudTrailV1,
  hands: Hands,
): Offer => ({
  picture: <KindPicture item={some[0]!} />,
  title: many(some),
  about: aboutOf(some),
  options: optionsOf(some, from, hands),
});

/** What can be done in a folder itself. */
export function offerOfFolder(
  { name, count, isOwn }: { name: string; count: number; isOwn: boolean },
  hands: Hands,
): Offer {
  const again = option('Atualizar', RefreshCw, hands.onRead);
  const makes: Option[][] = [
    [
      option('Nova pasta', FolderPlus, () => hands.onAsk({ kind: 'folder' })),
      option('Enviar arquivos', CloudUpload, () => hands.onChoose('files')),
      ...(hands.phone
        ? []
        : [option('Enviar uma pasta', FolderUp, () => hands.onChoose('folder'))]),
    ],
    NEW_FILES.map((file) =>
      option(file.label, file.icon, () => hands.onAsk({ kind: 'new', file })),
    ),
    [
      ...(hands.held
        ? [option(`Colar ${many(hands.held)}`, ClipboardPaste, hands.onPaste, 'Ctrl V')]
        : []),
      again,
    ],
  ];
  return {
    picture: <KindPicture item={{ name: '', kind: 'folder', children: count }} />,
    title: name,
    about: countText(count),
    options: isOwn ? makes : [[again]],
  };
}
