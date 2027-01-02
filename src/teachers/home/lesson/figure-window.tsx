import { Button, Input } from '@heroui/react';
import { Camera, ChevronRight, Cloud, Image, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  FIGURE_WORDS_V1,
  FIGURES_SHOWN_V1,
  type FigureFoundV1,
  type FiguresFoundV1,
} from '../../../../shared/teachers/figures-v1';
import type { CloudItemV1, CloudTrailV1 } from '../../../../shared/teachers/cloud-v1';
import type { FigureV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { TOP, under, WHY, whyOf } from '../../cloud/cloud-server';
import { Steps, Window } from '../../cloud/dialogs';
import { countText, KindPicture, kindOf } from '../../cloud/kinds';
import { pictureOf, sorted, useFolder, usePictures } from '../../cloud/use-cloud';
import { SCHOOL } from '../../school';
import { findFigures, smallFigure } from '../../server';
import { bringInSight } from '../moves';
import { altOf, figureFrom, figureInCloud, figureOfWeb, NoFigure } from './figure-store';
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
const OVER = {
  day: 'As buscas de figura de hoje acabaram. Amanhã tem mais. Do aparelho e da Nuvem continua.',
  month: 'As buscas de figura da escola acabaram neste mês. Do aparelho e da Nuvem continua.',
} as const;
type Found = FiguresFoundV1 | { state: 'offline' };
/** Why there is none to choose from, or not of all that was asked. */
function whyNone(found: Found): string | null {
  if (found.state === 'found')
    return (
      [
        found.isCut && 'Tirei da busca o nome de um aluno.',
        !found.figures.length && 'Não achei figura disso. Tente com outras palavras.',
      ]
        .filter(Boolean)
        .join(' ') || null
    );
  if (found.state === 'over') return OVER[found.until];
  if (found.state === 'off') return 'A busca na internet ainda não está ligada.';
  return found.state === 'offline'
    ? 'Sem conexão. Tente de novo.'
    : 'A busca não respondeu agora. Tente de novo.';
}
/** Looks for figures on the internet: some of them at a time, and none goes in by itself. */
function InWeb({
  find,
  isBusy,
  onFigure,
  onLook,
}: Readonly<{
  /** What to look for to begin with. */
  find: string;
  isBusy: boolean;
  onFigure: (figure: FigureFoundV1) => void;
  /** Whether there are some to choose from, or on their way. */
  onLook: (isAny: boolean) => void;
}>) {
  const [words, setWords] = useState(find);
  const [found, setFound] = useState<readonly FigureFoundV1[]>([]);
  const [from, setFrom] = useState(0);
  /** The ones whose picture did not come are none to choose. */
  const [broken, setBroken] = useState<ReadonlySet<string>>(new Set());
  const [isLooking, setLooking] = useState(false);
  const [told, setTold] = useState<string | null>(null);
  const call = useRef<AbortController | null>(null);
  const look = async (text: string) => {
    if (!text.trim()) return;
    call.current?.abort();
    const own = new AbortController();
    call.current = own;
    setLooking(true);
    setTold(null);
    onLook(true);
    const came = await findFigures(text.trim(), own.signal);
    if (own.signal.aborted) return;
    const figures = came.state === 'found' ? came.figures : [];
    setLooking(false);
    setFound(figures);
    setBroken(new Set());
    setFrom(0);
    setTold(whyNone(came));
    onLook(figures.length > 0);
  };
  useEffect(() => {
    void look(find);
    return () => call.current?.abort();
  }, []);
  const good = isLooking ? [] : found.filter(({ pass }) => !broken.has(pass));
  const at = from < good.length ? from : 0;
  const shown = good.slice(at, at + FIGURES_SHOWN_V1);
  const next = at + FIGURES_SHOWN_V1 < good.length ? at + FIGURES_SHOWN_V1 : 0;
  const isNone = !isLooking && found.length > 0 && !good.length;
  return (
    <>
      <div className="nv-name">
        <Input
          aria-label="Procurar na internet"
          placeholder="Procurar na internet"
          value={words}
          maxLength={FIGURE_WORDS_V1}
          enterKeyHint="search"
          onChange={({ target }) => setWords(target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            void look(words);
          }}
        />
        <Button isIconOnly aria-label="Procurar" onPress={() => void look(words)}>
          <Search size={18} aria-hidden="true" />
        </Button>
      </div>
      <output className="ls-told">
        {isNone ? 'As figuras não vieram. Tente com outras palavras.' : told}
      </output>
      {isLooking ? (
        // In the place of what is on its way.
        <ul className="ls-found" aria-label="Procurando">
          {Array.from({ length: FIGURES_SHOWN_V1 }, (_, at) => (
            <li key={at} />
          ))}
        </ul>
      ) : null}
      {shown.length ? (
        <ul className="ls-found" aria-label="Figuras encontradas">
          {shown.map((figure, place) => (
            <li key={figure.pass}>
              <button
                type="button"
                disabled={isBusy}
                aria-label={`Figura ${place + 1}: ${figure.title}`}
                onClick={() => onFigure(figure)}
              >
                <img
                  src={smallFigure(figure.pass)}
                  alt=""
                  onError={() => setBroken((all) => new Set(all).add(figure.pass))}
                />
                <small>{new URL(figure.page).hostname.replace(/^www\./u, '')}</small>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {good.length > FIGURES_SHOWN_V1 ? (
        <Button variant="secondary" size="sm" isDisabled={isBusy} onPress={() => setFrom(next)}>
          Ver outras
        </Button>
      ) : null}
    </>
  );
}
const hasCamera = 'capture' in HTMLInputElement.prototype;
/** Where a figure comes from: the internet, the camera, this device or the teacher's own Nuvem. */
export function FigureWindow({ lesson, picking }: Readonly<{ lesson: Lesson; picking: Picking }>) {
  const [isCloud, setCloud] = useState(false);
  const [hasFound, setHasFound] = useState(false);
  const [isBusy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const close = () => lesson.pick([]);
  /** What comes once it is closed is not wanted any more. */
  const isHere = useRef(false);
  useEffect(() => {
    isHere.current = true;
    return () => {
      isHere.current = false;
    };
  }, []);
  const take = async (bring: () => Promise<FigureV1>) => {
    setBusy(true);
    setProblem(null);
    try {
      const figure = await bring();
      if (!isHere.current) return;
      const id = lesson.putPicked(figure, picking);
      bringInSight(`[data-piece="${id}"]`);
    } catch (cause) {
      if (!isHere.current) return;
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
      ) : null}
      {SCHOOL.figures && !isCloud ? (
        <InWeb
          find={picking.find ?? ''}
          isBusy={isBusy}
          onFigure={(figure) => void take(() => figureOfWeb(figure))}
          onLook={setHasFound}
        />
      ) : null}
      {hasFound && !isCloud ? (
        <Button variant="ghost" size="sm" onPress={() => setHasFound(false)}>
          Usar uma minha
        </Button>
      ) : null}
      {isCloud || hasFound ? null : (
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
