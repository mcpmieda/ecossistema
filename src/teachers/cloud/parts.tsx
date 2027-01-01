import { Button } from '@heroui/react';
import { Download, Files } from 'lucide-react';
import { useState } from 'react';
import { CLOUD_ZIP_BYTES_V1, type CloudTrailV1 } from '../../../shared/teachers/cloud-v1';
import { Window } from './dialogs';
import { countText, KindPicture, sizeText } from './kinds';
import { saveAll, saveFolder, ZIP_LIMIT, type TooLarge } from './saving';
import { sorted, trailOf, useFolder } from './use-cloud';

/** A folder with more than what comes at once: how much there is, and each folder in it to be downloaded by itself. */
export function PartsWindow({
  big,
  tells,
  onClose,
}: Readonly<{
  big: TooLarge;
  tells: Parameters<typeof saveFolder>[2];
  onClose: () => void;
}>) {
  /** A folder in it may be too large too: it takes the place of this one. */
  const [now, setNow] = useState(big);
  const { opened } = useFolder(now.trail);
  const items = opened?.state === 'folder' ? sorted(opened.folder.items, 'name') : null;
  const folders = items?.filter(({ kind }) => kind === 'folder') ?? [];
  const files = items?.filter(({ kind }) => kind === 'file') ?? [];
  const around = { ...tells, onTooLarge: setNow };
  const save = (trail: CloudTrailV1, name: string) => void saveFolder(trail, name, around);
  return (
    <Window
      title={`${now.name} tem ${now.much}`}
      about={`De uma vez, vêm até ${ZIP_LIMIT}. Baixe por partes:`}
      wide
      onClose={onClose}
    >
      <ul className="nv-folders nv-parts" aria-busy={!items}>
        {folders.map((item) => {
          const isLarge = item.size > CLOUD_ZIP_BYTES_V1;
          return (
            <li key={item.id}>
              <KindPicture item={item} />
              <span>{item.name}</span>
              <small>{item.size ? sizeText(item.size) : countText(item.children)}</small>
              <Button
                size="sm"
                variant="secondary"
                aria-label={`${isLarge ? 'Ver as partes de' : 'Baixar'} ${item.name}`}
                onPress={() => save(trailOf(now.trail, item), item.name)}
              >
                {isLarge ? 'Por partes' : 'Baixar'}
              </Button>
            </li>
          );
        })}
        {files.length ? (
          <li>
            <Files size={22} aria-hidden="true" />
            <span>Os arquivos soltos</span>
            <small>{sizeText(files.reduce((sum, { size }) => sum + size, 0))}</small>
            <Button
              size="sm"
              variant="secondary"
              aria-label="Baixar os arquivos soltos"
              onPress={() => void saveAll(files, now.trail, around)}
            >
              <Download size={15} aria-hidden="true" />
              {files.length === 1 ? '1 arquivo' : `${files.length} arquivos`}
            </Button>
          </li>
        ) : null}
      </ul>
    </Window>
  );
}
