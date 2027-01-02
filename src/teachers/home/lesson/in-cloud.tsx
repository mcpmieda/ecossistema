import { ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CloudItemV1, CloudTrailV1 } from '../../../../shared/teachers/cloud-v1';
import { TOP, under, WHY } from '../../cloud/cloud-server';
import { Steps } from '../../cloud/dialogs';
import { countText, KindPicture, kindOf } from '../../cloud/kinds';
import { pictureOf, sorted, useFolder, usePictures } from '../../cloud/use-cloud';

/** A folder, or a picture of it, which is only drawn once it comes into sight. */
function InFolder({
  item,
  onSeen,
  onOpen,
}: Readonly<{
  item: CloudItemV1;
  onSeen: (item: CloudItemV1) => void;
  onOpen: () => void;
}>) {
  const box = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) onSeen(item);
    });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, [item, onSeen]);
  const isFolder = item.kind === 'folder';
  const picture = pictureOf(item);
  return (
    <li ref={box}>
      <button type="button" onClick={onOpen}>
        {picture ? <img src={picture} alt="" decoding="async" /> : <KindPicture item={item} />}
        <span>{item.name}</span>
        {isFolder ? <small>{countText(item.children)}</small> : null}
        {isFolder ? <ChevronRight size={16} aria-hidden="true" /> : null}
      </button>
    </li>
  );
}
/** The pictures of the teacher's own folders, found by going into them. */
export function InCloud({
  onPicture,
}: Readonly<{ onPicture: (item: CloudItemV1, from: CloudTrailV1) => void }>) {
  const [trail, setTrail] = useState(TOP);
  const { opened } = useFolder(trail);
  const onSeen = usePictures(trail);
  const folder = opened?.state === 'folder' ? opened.folder : null;
  const some = sorted(folder?.items ?? [], 'name').filter(
    (item) => item.kind === 'folder' || kindOf(item).id === 'picture',
  );
  let none = folder && !some.length ? 'Nenhuma imagem aqui dentro.' : null;
  if (opened?.state === 'closed') none = WHY.closed;
  if (opened?.state === 'failed') none = WHY[opened.reason];
  return (
    <>
      <nav className="nv-way" aria-label="Onde">
        <Steps way={folder?.way ?? []} onStep={(ids) => setTrail({ ...TOP, ids })} />
      </nav>
      <ul className="nv-folders ls-pictures" aria-busy={!opened}>
        {some.map((item) => (
          <InFolder
            key={item.id}
            item={item}
            onSeen={onSeen}
            onOpen={() =>
              item.kind === 'folder' ? setTrail(under(trail, item.id)) : onPicture(item, trail)
            }
          />
        ))}
        {none ? <li className="nv-none">{none}</li> : null}
      </ul>
    </>
  );
}
