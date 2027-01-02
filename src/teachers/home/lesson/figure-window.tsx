import { Button, Input } from '@heroui/react';
import { PencilRuler, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FigureV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { whyOf } from '../../cloud/cloud-server';
import { Window } from '../../cloud/dialogs';
import { SCHOOL } from '../../school';
import { bringInSight } from '../moves';
import { BetterPhoto, drawFor } from './draws';
import { figureInCloud, figureOfWeb, NoFigure } from './figure-store';
import { InCloud } from './in-cloud';
import { Mine } from './mine';
import { InWeb } from './in-web';
import { calledIn } from './story';
import type { Lesson, Picking } from './use-lesson';
import '../../cloud/cloud.css';

const BEFORE = { over: 'Antes d', in: 'N', under: 'Depois d' } as const;
/** "Na questão 3", "Depois do texto “O sol”". */
function whereIs({ sheet }: Lesson, { beside, at = 'under' }: Picking): string {
  const name = beside === null ? undefined : calledIn(sheet).get(beside);
  return name ? BEFORE[at] + name : 'No fim da folha';
}
/** As much as is written of what is to be drawn. */
const WORDS = 600;
/** What is wanted in a figure, and the ways to have it; of a drawing that is there, what changes in it. */
function Wish({
  words,
  isBusy,
  isRedrawn,
  onWords,
  onLook,
  onDraw,
}: Readonly<{
  words: string;
  isBusy: boolean;
  isRedrawn: boolean;
  onWords: (next: string) => void;
  /** None where nobody looks on the internet, or draws. */
  onLook: ((text: string) => void) | null;
  onDraw: ((text: string) => void) | null;
}>) {
  const text = words.trim();
  const label = isRedrawn ? 'O que mudar no desenho' : 'O que a figura mostra?';
  const first = onLook ?? onDraw;
  if (!first) return null;
  return (
    <div className="ls-wish">
      <Input
        aria-label={label}
        placeholder={label}
        value={words}
        maxLength={WORDS}
        disabled={isBusy}
        onChange={({ target }) => onWords(target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return;
          event.preventDefault();
          if (text) first(text);
        }}
      />
      {onLook ? (
        <Button isDisabled={isBusy || !text} onPress={() => onLook(text)}>
          <Search size={17} aria-hidden="true" />
          Procurar na internet
        </Button>
      ) : null}
      {onDraw ? (
        <Button
          variant={onLook ? 'secondary' : 'primary'}
          isDisabled={isBusy || !text}
          onPress={() => onDraw(text)}
        >
          <PencilRuler size={17} aria-hidden="true" />
          {isRedrawn ? 'Mudar' : 'Desenhar'}
        </Button>
      ) : null}
    </div>
  );
}
/** What is being done for the figure to come, and how it went. */
type Going = { doing: string | null; problem: string | null; advice: string | null };
const STILL: Going = { doing: null, problem: null, advice: null };
/** Brings a figure to its place on the sheet: what comes once the window is closed is not wanted any more. */
function useComing({ lesson, picking, onTell }: Props) {
  const [going, setGoing] = useState(STILL);
  const own = useRef(new AbortController());
  const take = async (doing: string, bring: () => Promise<FigureV1>): Promise<string | null> => {
    const { signal } = own.current;
    setGoing({ ...STILL, doing });
    try {
      const figure = await bring();
      if (signal.aborted) return null;
      const id = lesson.putPicked(figure, picking);
      bringInSight(`[data-piece="${id}"]`);
    } catch (cause) {
      if (signal.aborted) return null;
      if (cause instanceof BetterPhoto) {
        setGoing({ ...STILL, advice: cause.message });
        return cause.find;
      }
      const problem = cause instanceof NoFigure ? cause.message : whyOf(cause);
      setGoing({ ...STILL, problem });
    }
    return null;
  };
  /** Gives what to look for, when it is better with a photo. */
  const draw = (text: string) =>
    take('Desenhando', async () => {
      const { signal } = own.current;
      const { figure, line } = await drawFor(lesson, picking, { text, isSpoken: false }, signal);
      if (line && !signal.aborted) onTell(line);
      return figure;
    });
  const start = (begin: () => void) => {
    own.current = new AbortController();
    begin();
    return () => own.current.abort();
  };
  return { going, take, draw, start };
}
type Props = Readonly<{
  lesson: Lesson;
  picking: Picking;
  /** What there is to say of the one that went in. */
  onTell: (line: string) => void;
}>;
function titleOf({ instead, isRedrawn }: Picking): string {
  if (isRedrawn) return 'Mudar o desenho';
  return instead ? 'Trocar a figura' : 'Pôr figura';
}
/** A figure that there is already: on the internet, or one of the teacher's own. */
function Ready({
  asked,
  isBusy,
  bring,
  onCloud,
}: Readonly<{
  asked: { text: string } | null;
  isBusy: boolean;
  bring: (figure: () => Promise<FigureV1>) => void;
  onCloud: () => void;
}>) {
  const [hasFound, setHasFound] = useState(false);
  return (
    <>
      {SCHOOL.figures ? (
        <InWeb
          asked={asked}
          isBusy={isBusy}
          onFigure={(figure) => bring(() => figureOfWeb(figure))}
          onLook={setHasFound}
        />
      ) : null}
      {hasFound ? (
        <Button variant="ghost" size="sm" onPress={() => setHasFound(false)}>
          Usar uma minha
        </Button>
      ) : (
        <Mine isBusy={isBusy} onPicture={bring} onCloud={onCloud} />
      )}
    </>
  );
}
/** Where a figure comes from: the internet, a drawing of Claude's, the camera, this device or the teacher's own Nuvem. */
export function FigureWindow(props: Props) {
  const { lesson, picking } = props;
  const { find = '', draw: wish = '', isRedrawn = false } = picking;
  const [words, setWords] = useState(wish || find);
  const [asked, setAsked] = useState(find ? { text: find } : null);
  const [isCloud, setCloud] = useState(false);
  const { going, take, draw, start } = useComing(props);
  const { doing, problem, advice } = going;
  const isBusy = doing !== null;
  const bring = (figure: () => Promise<FigureV1>) => void take('Preparando a figura', figure);
  const look = (text: string) => {
    setWords(text);
    setAsked({ text });
  };
  const isFound = SCHOOL.figures && !isRedrawn;
  const draws = async (text: string) => {
    const better = await draw(text);
    if (better && isFound) look(better);
  };
  useEffect(() => start(() => wish && void draws(wish)), []);
  return (
    <Window
      title={titleOf(picking)}
      about={picking.instead ? null : whereIs(lesson, picking)}
      wide
      onClose={() => lesson.pick([])}
    >
      {isCloud ? (
        <InCloud onPicture={(item, from) => bring(() => figureInCloud({ item, from }))} />
      ) : (
        <>
          <Wish
            words={words}
            isBusy={isBusy}
            isRedrawn={isRedrawn}
            onWords={setWords}
            onLook={isFound ? look : null}
            onDraw={SCHOOL.assistant.on ? (text) => void draws(text) : null}
          />
          {advice ? <output className="ls-told">{advice}</output> : null}
          {isRedrawn ? null : (
            <Ready asked={asked} isBusy={isBusy} bring={bring} onCloud={() => setCloud(true)} />
          )}
        </>
      )}
      <output className="ls-coming">{doing}</output>
      {problem ? (
        <p className="ac-problem" role="alert">
          {problem}
        </p>
      ) : null}
    </Window>
  );
}
