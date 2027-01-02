import { Button } from '@heroui/react';
import { Camera, ChevronRight, Cloud, Image } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CloudItemV1, CloudTrailV1 } from '../../../../shared/teachers/cloud-v1';
import type { FigureV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { TOP, under, WHY, whyOf } from '../../cloud/cloud-server';
import { Steps, Window } from '../../cloud/dialogs';
import { countText, KindPicture, kindOf } from '../../cloud/kinds';
import { pictureOf, sorted, useFolder, usePictures } from '../../cloud/use-cloud';
import { SCHOOL } from '../../school';
import { bringInSight } from '../moves';
import { altOf, figureFrom, figureInCloud, NoFigure } from './figure-store';
import { calledIn } from './story';
import type { Lesson, Picking } from './use-lesson';
import '../../cloud/cloud.css';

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
function InCloud({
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

const BEFORE = { over: 'Antes d', in: 'N', under: 'Depois d' } as const;
/** "Na questão 3", "Depois do texto “O sol”". */
function whereIs({ sheet }: Lesson, { beside, at = 'under' }: Picking): string {
  const name = beside === null ? undefined : calledIn(sheet).get(beside);
  return name ? BEFORE[at] + name : 'No fim da folha';
}
const hasCamera = 'capture' in HTMLInputElement.prototype;
/** Where a figure comes from: the camera, this device or the teacher's own Nuvem. */
export function FigureWindow({ lesson, picking }: Readonly<{ lesson: Lesson; picking: Picking }>) {
  const [isCloud, setCloud] = useState(false);
  const [isBusy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const close = () => lesson.pick([]);
  const take = async (bring: () => Promise<FigureV1>) => {
    setBusy(true);
    setProblem(null);
    try {
      const id = lesson.putPicked(await bring(), picking);
      bringInSight(`[data-piece="${id}"]`);
    } catch (cause) {
      setProblem(cause instanceof NoFigure ? cause.message : whyOf(cause));
      setBusy(false);
    }
  };
  const choose = (isCamera: boolean) => {
    const field = input.current!;
    if (isCamera) field.setAttribute('capture', 'environment');
    else field.removeAttribute('capture');
    field.click();
  };
  const way = (label: string, Icon: typeof Image, onPress: () => void) => (
    <Button variant="secondary" size="lg" fullWidth isDisabled={isBusy} onPress={onPress}>
      <Icon size={20} aria-hidden="true" />
      {label}
    </Button>
  );
  return (
    <Window
      title={picking.instead ? 'Trocar a figura' : 'Pôr figura'}
      about={picking.instead ? null : whereIs(lesson, picking)}
      wide
      onClose={close}
    >
      {isCloud ? (
        <InCloud onPicture={(item, from) => void take(() => figureInCloud({ item, from }))} />
      ) : (
        <div className="ls-ways">
          {hasCamera ? way('Tirar foto', Camera, () => choose(true)) : null}
          {way('Deste aparelho', Image, () => choose(false))}
          {SCHOOL.cloud ? way('Da minha Nuvem', Cloud, () => setCloud(true)) : null}
        </div>
      )}
      <input
        ref={input}
        hidden
        type="file"
        accept="image/*"
        aria-label="Figura para a folha"
        onChange={({ target }) => {
          const [file] = target.files ?? [];
          target.value = '';
          if (file) void take(() => figureFrom(file, altOf(file.name)));
        }}
      />
      <output className="ls-coming">{isBusy ? 'Preparando a figura' : null}</output>
      {problem ? (
        <p className="ac-problem" role="alert">
          {problem}
        </p>
      ) : null}
    </Window>
  );
}
