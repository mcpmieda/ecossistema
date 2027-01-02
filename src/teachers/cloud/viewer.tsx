import { Button } from '@heroui/react';
import { ChevronLeft, ChevronRight, Copy, Download, ExternalLink, Pencil, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { CloudItemV1, CloudTrailV1 } from '../../../shared/teachers/cloud-v1';
import { CloudError, contentOf, readContent, save, whyOf } from './cloud-server';
import { isTooLarge, pagesOf } from './drawn-pages';
import { EditCells, EditLines, EditPanel, PdfPages } from './editor/editor';
import { canEditHere, canReadHere, type Paper } from './editor/paper';
import { KindPicture, kindOf, sizeText } from './kinds';
import { plainTextOf } from './robot/plain-text';
import { isOld } from './robot/words';
import { pictureOf } from './use-cloud';
import type { Pdf } from './pdf-pages';

/** A text longer than this is for its own program. */
const TEXT_BYTES = 2_000_000;
const WHY_NOT = {
  large: 'É grande demais para abrir aqui. Abra no programa dele.',
  drawn: 'Não deu para mostrar aqui. Abra no programa dele.',
};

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

/** The pages of a file as a PDF. The ones of before stay until the new ones come. */
function usePages(trail: CloudTrailV1, item: CloudItemV1, document: Paper) {
  const isLarge = isTooLarge(item);
  const [pages, setPages] = useState<{ pdf: Pdf; version: string } | null>(null);
  const [why, setWhy] = useState<string | null>(null);
  const shown = useRef<Pdf | null>(null);
  useEffect(() => {
    if (isLarge) return setWhy(WHY_NOT.large);
    const control = new AbortController();
    setWhy(null);
    void (async () => {
      try {
        const [bytes, { openPages }] = await Promise.all([
          pagesOf(trail, item, document, control.signal),
          import('./pdf-pages'),
        ]);
        if (control.signal.aborted) return;
        const pdf = await openPages(bytes);
        if (control.signal.aborted) return pdf.close();
        shown.current?.close();
        shown.current = pdf;
        setPages({ pdf, version: item.version });
      } catch (cause) {
        if (control.signal.aborted) return;
        const isHeavy = cause instanceof CloudError && cause.reason === 'too-large';
        if (kindOf(item).shown === 'pdf') setWhy(whyOf(cause));
        else setWhy(isHeavy ? WHY_NOT.large : WHY_NOT.drawn);
      }
    })();
    return () => control.abort();
  }, [trail, isLarge, item.version]);
  useEffect(
    () => () => {
      shown.current?.close();
    },
    [],
  );
  return { pages, why };
}
/** When its pages do not come, what is written in it. */
function OnlyWords({
  item,
  document,
  why,
}: Readonly<{ item: CloudItemV1; document: Paper; why: string }>) {
  useEffect(() => {
    if (canReadHere(item)) document.looks();
  }, [document]);
  const isText = document.written !== null && document.written.kind !== 'cells';
  if (!isText || !document.seen.length) return <NotHere item={item} why={why} />;
  return (
    <div className="nv-text">
      <p>As páginas não abriram aqui: este é só o texto.</p>
      {document.seen.map(([, line]) => line).join('\n')}
    </div>
  );
}
function Pages({
  trail,
  item,
  document,
  at,
  onPick,
}: Readonly<{ trail: CloudTrailV1; item: CloudItemV1 } & Editing>) {
  const { pages, why } = usePages(trail, item, document);
  const { isOpen, isSaving, drawn, written, settle } = document;
  // What was saved is read again with the pages it has now, or without them.
  const isNow = why !== null || pages?.version === item.version;
  useEffect(() => {
    // A workbook is not seen as its pages.
    if (drawn && !isSaving && (isNow || written?.kind === 'cells')) settle();
  }, [drawn, isNow, isSaving]);
  if (isOpen && written?.kind === 'cells')
    return <EditCells document={document} at={at} onPick={onPick} />;
  if (isOpen && written && why) return <EditLines document={document} at={at} onPick={onPick} />;
  if (why) return <OnlyWords item={item} document={document} why={why} />;
  if (!pages) return <Waiting item={item} />;
  return (
    <PdfPages
      pdf={pages.pdf}
      document={document}
      // With newer pages still to come, and nothing of the ones of before, there is nothing to touch.
      isEditing={isOpen && written !== null && (isNow || drawn !== null)}
      isSlides={/\.pptm?$|\.pptx$/iu.test(item.name)}
      at={at}
      onPick={onPick}
    />
  );
}
/** The document when it is being changed here, and what of it was touched. */
type Editing = {
  readonly document: Paper;
  readonly at: string | null;
  readonly onPick: (at: string | null) => void;
};

function TextPage({
  trail,
  item,
  document,
  at,
  onPick,
}: Readonly<{ trail: CloudTrailV1; item: CloudItemV1 } & Editing>) {
  const [text, setText] = useState<string | null>(null);
  const [why, setWhy] = useState<string | null>(
    item.size > TEXT_BYTES ? 'É grande demais para abrir aqui.' : null,
  );
  useEffect(() => {
    if (why) return;
    const control = new AbortController();
    readContent(trail, 'file', control.signal).then(
      (bytes) => setText(plainTextOf(bytes)?.text ?? new TextDecoder('utf-16').decode(bytes)),
      (cause: unknown) => control.signal.aborted || setWhy(whyOf(cause)),
    );
    return () => control.abort();
  }, [trail, item.version]);
  const { isOpen, drawn, settle } = document;
  useEffect(settle, [drawn]);
  if (why) return <NotHere item={item} why={why} />;
  if (isOpen && document.written) return <EditLines document={document} at={at} onPick={onPick} />;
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

function Content({
  trail,
  item,
  ...editing
}: Readonly<{ trail: CloudTrailV1; item: CloudItemV1 } & Editing>): ReactNode {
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
          // Without it an iPhone takes the whole screen by itself.
          playsInline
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
      return <Pages trail={trail} item={item} {...editing} />;
    case 'text':
      return <TextPage trail={trail} item={item} {...editing} />;
    default:
      return (
        <NotHere
          item={item}
          why="Este tipo de arquivo não abre aqui. Baixe ou abra no programa dele."
        />
      );
  }
}

/** Of somebody else, and only to be seen: what is changed is a copy. */
const isOfOther = (item: CloudItemV1) =>
  !canEditHere(item) && canEditHere({ ...item, canChange: true });
/** What is said under its name: also why it is not changed here, when it might be expected to. */
function aboutOf(item: CloudItemV1): string {
  if (isOfOther(item)) return 'Só para ver: é de outra pessoa';
  const size = sizeText(item.size);
  return isOld(item) ? `${size}. Formato antigo: para mudar, abra no programa` : size;
}
/** What is done with the document that is being changed. */
function EditBar({
  document,
  onSave,
  onLeave,
}: Readonly<{ document: Paper; onSave: () => void; onLeave: () => void }>) {
  const { edits, isSaving, drawn, written, times } = document;
  const count = edits.size;
  let told = times && !count ? 'Salvo' : null;
  if (drawn) told = 'Atualizando a página';
  if (isSaving) told = 'Salvando';
  return (
    <>
      {told ? <output className="ne-told">{told}</output> : null}
      <Button className="nv-open ne-save" isDisabled={!count} isPending={isSaving} onPress={onSave}>
        {count ? `Salvar (${count})` : 'Salvar'}
      </Button>
      <Button variant="ghost" isDisabled={isSaving} onPress={onLeave}>
        {written ? 'Concluir' : 'Cancelar'}
      </Button>
    </>
  );
}
/** What is done with what is on the page, each by its name where there is room for it. */
function Tools({
  item,
  document,
  onCopy,
}: Readonly<{ item: CloudItemV1; document: Paper; onCopy: () => Promise<void> }>) {
  const [isCopying, setCopying] = useState(false);
  const copy = async () => {
    setCopying(true);
    await onCopy();
    setCopying(false);
  };
  return (
    <>
      {isOfOther(item) ? (
        <Button
          className="nv-open"
          aria-label="Copiar e editar"
          isPending={isCopying}
          onPress={() => void copy()}
        >
          <Copy size={18} aria-hidden="true" />
          <span>Copiar e editar</span>
        </Button>
      ) : null}
      {canEditHere(item) ? (
        <Button
          className="nv-open"
          aria-label="Editar aqui"
          onPress={() => void document.open(true)}
        >
          <Pencil size={18} aria-hidden="true" />
          <span>Editar aqui</span>
        </Button>
      ) : null}
      {item.web ? (
        <a
          className="nv-open"
          data-second={isOfOther(item) || canEditHere(item)}
          aria-label={openLabel(item)}
          title={openLabel(item)}
          href={item.web}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ExternalLink size={18} aria-hidden="true" />
          <span>{openLabel(item)}</span>
        </a>
      ) : null}
    </>
  );
}
/** The ones beside it: at the sides of the page or, on a phone, after the end of it. */
function Beside({
  before,
  after,
  onOpen,
}: Readonly<{
  before: CloudItemV1 | undefined;
  after: CloudItemV1 | undefined;
  onOpen: (item: CloudItemV1) => void;
}>) {
  return (
    <nav className="nv-beside" aria-label="Outros arquivos da pasta">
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
    </nav>
  );
}
/** A file over the page, with the others of the folder a key away. The robot stays at hand, in the corner. */
export function Viewer({
  trail,
  item,
  files,
  actions,
  document,
  onOpen,
  onSave,
  onCopy,
  onAside,
  onClose,
}: Readonly<{
  trail: CloudTrailV1;
  item: CloudItemV1;
  /** The ones of the folder, in the order of the page. */
  files: readonly CloudItemV1[];
  /** What else can be done with it. */
  actions?: ReactNode;
  document: Paper;
  onOpen: (item: CloudItemV1) => void;
  onSave: () => void;
  /** Makes one of the teacher's own of what is somebody else's, to be changed. */
  onCopy: () => Promise<void>;
  /** Keeps what was changed in another file, when somebody else saved this one. */
  onAside: () => void;
  onClose: () => void;
}>) {
  const at = files.findIndex(({ id }) => id === item.id);
  const [before, after] = [files[at - 1], files[at + 1]];
  const [picked, setPicked] = useState<string | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const isEditing = document.isOpen;
  /** What was touched is let go of as it is saved, and when the robot changes something. */
  const isBusy = document.isBusy;
  useEffect(() => setPicked(null), [item.id, isEditing, isBusy, document.turn]);
  const pick = (place: string | null) => !isBusy && setPicked(place);
  useEffect(() => {
    const from = window.document.activeElement;
    box.current?.focus({ preventScroll: true });
    return () => {
      if (from instanceof HTMLElement) from.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const { key, target } = event;
      // The robot and a window over this one have their own, and a film goes on by itself with them.
      const isOutside = target !== window.document.body && !box.current?.contains(target as Node);
      if (isOutside || target instanceof HTMLMediaElement) return;
      if (window.document.querySelector('.nv-window')) return;
      if (key === 'Escape' && !event.defaultPrevented) return picked ? setPicked(null) : onClose();
      if (isEditing || (target instanceof Element && target.matches('input, textarea'))) return;
      if (key === 'ArrowLeft' && before) onOpen(before);
      if (key === 'ArrowRight' && after) onOpen(after);
    };
    addEventListener('keydown', press);
    return () => removeEventListener('keydown', press);
  }, [before, after, onOpen, onClose, isEditing, picked]);
  return (
    <dialog
      ref={box}
      open
      className="nv-viewer"
      aria-label={item.name}
      data-back-layer=""
      data-editing={isEditing}
      tabIndex={-1}
    >
      <header>
        <KindPicture item={item} />
        <p>
          <strong>{item.name}</strong>
          <span>{isEditing ? 'Toque no que quer mudar' : aboutOf(item)}</span>
        </p>
        {isEditing ? (
          <EditBar document={document} onSave={onSave} onLeave={onClose} />
        ) : (
          <>
            <Tools item={item} document={document} onCopy={onCopy} />
            <Button
              isIconOnly
              variant="ghost"
              className="nv-take"
              aria-label="Baixar"
              onPress={() => save(trail, item.name)}
            >
              <Download size={18} />
            </Button>
            {actions}
            <Button isIconOnly variant="ghost" aria-label="Fechar" onPress={onClose}>
              <X size={20} />
            </Button>
          </>
        )}
      </header>
      {document.why && isEditing ? (
        <p className="ne-why" role="alert">
          {document.why}
          {document.isLost ? (
            <Button size="sm" isPending={document.isSaving} onPress={onAside}>
              Salvar uma cópia
            </Button>
          ) : null}
        </p>
      ) : null}
      <div className="nv-content" key={canEditHere(item) ? item.id : `${item.id} ${item.version}`}>
        <Content trail={trail} item={item} document={document} at={picked} onPick={pick} />
        {isEditing ? null : <Beside before={before} after={after} onOpen={onOpen} />}
      </div>
      {isEditing && picked && document.written && !isBusy ? (
        <EditPanel document={document} at={picked} onPick={setPicked} />
      ) : null}
    </dialog>
  );
}
