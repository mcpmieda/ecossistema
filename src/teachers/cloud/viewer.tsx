import { Button, Modal } from '@heroui/react';
import { ChevronLeft, ChevronRight, Download, ExternalLink, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  CLOUD_PDF_BYTES_V1,
  type CloudItemV1,
  type CloudTrailV1,
} from '../../../shared/teachers/cloud-v1';
import { contentOf, readContent, save, whyOf } from './cloud-server';
import { KindPicture, kindOf, sizeText } from './kinds';
import { pictureOf } from './use-cloud';
import type { Pdf } from './pdf-pages';

/** A text longer than this is for its own program. */
const TEXT_BYTES = 2_000_000;
/** A PDF larger than this is not brought whole to the page. */
const PDF_BYTES = 60 * 1024 * 1024;

/** Opens in a tab of its own, in Word, Excel, PowerPoint or whatever the OneDrive has for it. */
export const openLabel = (item: CloudItemV1) => {
  const { app } = kindOf(item);
  return app ? `Abrir no ${app.name}` : 'Abrir no OneDrive';
};
/** The program of the computer itself. */
export const programOf = (item: CloudItemV1) => {
  const { app } = kindOf(item);
  return app && item.program ? `${app.scheme}:ofe|u|${item.program}` : null;
};

function NotHere({ item, why }: Readonly<{ item: CloudItemV1; why: string }>) {
  return (
    <div className="nv-nothere">
      <KindPicture item={item} />
      <p>{why}</p>
    </div>
  );
}

/** The pages of a PDF, each drawn as it comes near. */
function PdfPages({ trail, item }: Readonly<{ trail: CloudTrailV1; item: CloudItemV1 }>) {
  const how = kindOf(item).shown === 'office' ? 'pdf' : 'file';
  const isLarge = item.size > (how === 'pdf' ? CLOUD_PDF_BYTES_V1 : PDF_BYTES);
  const [pdf, setPdf] = useState<Pdf | null>(null);
  const [why, setWhy] = useState<string | null>(
    isLarge ? 'É grande demais para abrir aqui. Abra no programa dele.' : null,
  );
  useEffect(() => {
    if (isLarge) return;
    const control = new AbortController();
    let opened: Pdf | undefined;
    void (async () => {
      try {
        const [bytes, { openPages }] = await Promise.all([
          readContent(trail, how, control.signal),
          import('./pdf-pages'),
        ]);
        if (control.signal.aborted) return;
        opened = await openPages(bytes);
        if (control.signal.aborted) opened.close();
        else setPdf(opened);
      } catch (cause) {
        if (!control.signal.aborted)
          setWhy(
            how === 'pdf' ? 'Não deu para mostrar aqui. Abra no programa dele.' : whyOf(cause),
          );
      }
    })();
    return () => {
      control.abort();
      opened?.close();
    };
  }, [trail, how, isLarge]);
  if (why) return <NotHere item={item} why={why} />;
  if (!pdf) return <Waiting item={item} />;
  return (
    <div className="nv-pages" data-wide={pdf.pages[0]!.ratio > 1}>
      {pdf.pages.map((page) => (
        <PdfPage key={page.number} page={page} />
      ))}
    </div>
  );
}
function PdfPage({ page }: Readonly<{ page: Pdf['pages'][number] }>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current!;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        watch.disconnect();
        void page.draw(element);
      },
      { rootMargin: '800px' },
    );
    watch.observe(element);
    return () => watch.disconnect();
  }, [page]);
  return (
    <canvas ref={canvas} style={{ aspectRatio: page.ratio }} aria-label={`Página ${page.number}`} />
  );
}

function TextPage({ trail, item }: Readonly<{ trail: CloudTrailV1; item: CloudItemV1 }>) {
  const [text, setText] = useState<string | null>(null);
  const [why, setWhy] = useState<string | null>(
    item.size > TEXT_BYTES ? 'É grande demais para abrir aqui.' : null,
  );
  useEffect(() => {
    if (why) return;
    const control = new AbortController();
    readContent(trail, 'file', control.signal).then(
      (bytes) => setText(new TextDecoder().decode(bytes)),
      (cause: unknown) => control.signal.aborted || setWhy(whyOf(cause)),
    );
    return () => control.abort();
  }, [trail]);
  if (why) return <NotHere item={item} why={why} />;
  return text === null ? <Waiting item={item} /> : <pre className="nv-text">{text}</pre>;
}

/** While it comes: the small picture of it, when there is one. */
function Waiting({ item }: Readonly<{ item: CloudItemV1 }>) {
  const picture = pictureOf(item);
  return (
    <output className="nv-waiting" aria-label="Abrindo">
      {picture ? <img src={picture} alt="" /> : <KindPicture item={item} />}
    </output>
  );
}
function Picture({ trail, item }: Readonly<{ trail: CloudTrailV1; item: CloudItemV1 }>) {
  const [how, setHow] = useState<'picture' | 'show' | null>('picture');
  const [isReady, setReady] = useState(false);
  if (!how) return <NotHere item={item} why="Não deu para mostrar aqui." />;
  return (
    <>
      {isReady ? null : <Waiting item={item} />}
      <img
        className="nv-picture"
        data-ready={isReady}
        src={contentOf(trail, how)}
        alt={item.name}
        onLoad={() => setReady(true)}
        // Without one from Microsoft, the file itself.
        onError={() => setHow(how === 'picture' ? 'show' : null)}
      />
    </>
  );
}

function Content({ trail, item }: Readonly<{ trail: CloudTrailV1; item: CloudItemV1 }>): ReactNode {
  switch (kindOf(item).shown) {
    case 'picture':
      return <Picture trail={trail} item={item} />;
    case 'video':
      return (
        <video // NOSONAR: a recording of the teacher's own, which has no captions to show.
          className="nv-picture"
          data-ready="true"
          src={contentOf(trail, 'show')}
          controls
          autoPlay
        />
      );
    case 'audio':
      return (
        <div className="nv-nothere">
          <KindPicture item={item} />
          <audio // NOSONAR: as the video.
            src={contentOf(trail, 'show')}
            controls
            autoPlay
          />
        </div>
      );
    case 'pdf':
    case 'office':
      return <PdfPages trail={trail} item={item} />;
    case 'text':
      return <TextPage trail={trail} item={item} />;
    default:
      return (
        <NotHere
          item={item}
          why="Este tipo de arquivo não abre aqui. Baixe ou abra no programa dele."
        />
      );
  }
}

/** A file over the page, with the others of the folder a key away. */
export function Viewer({
  trail,
  item,
  files,
  actions,
  onOpen,
  onClose,
}: Readonly<{
  trail: CloudTrailV1;
  item: CloudItemV1;
  /** The ones of the folder, in the order of the page. */
  files: readonly CloudItemV1[];
  /** What else can be done with it. */
  actions?: ReactNode;
  onOpen: (item: CloudItemV1) => void;
  onClose: () => void;
}>) {
  const at = files.findIndex(({ id }) => id === item.id);
  const [before, after] = [files[at - 1], files[at + 1]];
  useEffect(() => {
    const press = ({ key, target }: KeyboardEvent) => {
      // A film goes on by itself with them, and a window over this one has its own.
      if (target instanceof HTMLMediaElement || document.querySelector('.nv-window')) return;
      if (key === 'ArrowLeft' && before) onOpen(before);
      if (key === 'ArrowRight' && after) onOpen(after);
    };
    addEventListener('keydown', press);
    return () => removeEventListener('keydown', press);
  }, [before, after, onOpen]);
  return (
    <Modal.Backdrop isOpen className="nv-over" onOpenChange={(open) => open || onClose()}>
      <Modal.Container size="full">
        <Modal.Dialog className="nv-viewer" aria-label={item.name}>
          <header>
            <KindPicture item={item} />
            <p>
              <strong>{item.name}</strong>
              <span>{sizeText(item.size)}</span>
            </p>
            {item.web ? (
              <a className="nv-open" href={item.web} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={16} aria-hidden="true" />
                <span>{openLabel(item)}</span>
              </a>
            ) : null}
            <Button
              isIconOnly
              variant="ghost"
              aria-label="Baixar"
              onPress={() => save(trail, item.name)}
            >
              <Download size={18} />
            </Button>
            {actions}
            <Button isIconOnly variant="ghost" aria-label="Fechar" onPress={onClose}>
              <X size={20} />
            </Button>
          </header>
          <div className="nv-content" key={`${item.id} ${item.version}`}>
            <Content trail={trail} item={item} />
          </div>
          {before ? (
            <button
              type="button"
              className="nv-side"
              data-side="before"
              aria-label={`Anterior: ${before.name}`}
              onClick={() => onOpen(before)}
            >
              <ChevronLeft size={26} />
            </button>
          ) : null}
          {after ? (
            <button
              type="button"
              className="nv-side"
              data-side="after"
              aria-label={`Próximo: ${after.name}`}
              onClick={() => onOpen(after)}
            >
              <ChevronRight size={26} />
            </button>
          ) : null}
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
