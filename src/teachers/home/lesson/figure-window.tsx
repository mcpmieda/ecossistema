import { Button, Input } from '@heroui/react';
import { Camera, Cloud, Image, PencilRuler, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FigureV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { whyOf } from '../../cloud/cloud-server';
import { Window } from '../../cloud/dialogs';
import { SCHOOL } from '../../school';
import { bringInSight } from '../moves';
import { BetterPhoto, drawFor } from './draws';
import { altOf, figureFrom, figureInCloud, figureOfWeb, NoFigure } from './figure-store';
import { InCloud } from './in-cloud';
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
const hasCamera = 'capture' in HTMLInputElement.prototype;
/** As much as is written of what is to be drawn. */
const WORDS = 600;
const REDRAW = { title: 'Mudar o desenho', label: 'O que mudar no desenho' };
const NEW = { title: 'Pôr figura', label: 'O que a figura mostra?' };
/** Where a figure comes from: the internet, a drawing of Claude's, the camera, this device or the teacher's own Nuvem. */
export function FigureWindow({
  lesson,
  picking,
  onTell,
}: Readonly<{
  lesson: Lesson;
  picking: Picking;
  /** What there is to say of the one that went in. */
  onTell: (line: string) => void;
}>) {
  const { find = '', draw: wish = '', isRedrawn = false } = picking;
  const [words, setWords] = useState(wish || find);
  const [asked, setAsked] = useState(find ? { text: find } : null);
  const [isCloud, setCloud] = useState(false);
  const [hasFound, setHasFound] = useState(false);
  const [doing, setDoing] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  /** It is better with a photo, and why. */
  const [advice, setAdvice] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const isBusy = doing !== null;
  const close = () => lesson.pick([]);
  /** What comes once it is closed is not wanted any more. */
  const own = useRef(new AbortController());
  const take = async (what: string, bring: () => Promise<FigureV1>) => {
    const { signal } = own.current;
    setDoing(what);
    setProblem(null);
    setAdvice(null);
    try {
      const figure = await bring();
      if (signal.aborted) return;
      const id = lesson.putPicked(figure, picking);
      bringInSight(`[data-piece="${id}"]`);
    } catch (cause) {
      if (signal.aborted) return;
      setDoing(null);
      if (!(cause instanceof BetterPhoto))
        return setProblem(cause instanceof NoFigure ? cause.message : whyOf(cause));
      setAdvice(cause.message);
      if (!cause.find || !SCHOOL.figures) return;
      setWords(cause.find);
      setAsked({ text: cause.find });
    }
  };
  const draw = (text: string) =>
    take('Desenhando', async () => {
      const { signal } = own.current;
      const { figure, line } = await drawFor(lesson, picking, { text, isSpoken: false }, signal);
      if (line && !signal.aborted) onTell(line);
      return figure;
    });
  useEffect(() => {
    own.current = new AbortController();
    if (wish) void draw(wish);
    return () => own.current.abort();
  }, []);
  const text = words.trim();
  const look = () => setAsked({ text });
  const isFound = SCHOOL.figures && !isRedrawn;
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
  const { title, label } = isRedrawn ? REDRAW : NEW;
  return (
    <Window
      title={picking.instead && !isRedrawn ? 'Trocar a figura' : title}
      about={picking.instead ? null : whereIs(lesson, picking)}
      wide
      onClose={close}
    >
      {isCloud ? (
        <InCloud
          onPicture={(item, from) =>
            void take('Preparando a figura', () => figureInCloud({ item, from }))
          }
        />
      ) : null}
      {!isCloud && (isFound || SCHOOL.assistant.on) ? (
        <div className="ls-wish">
          <Input
            aria-label={label}
            placeholder={label}
            value={words}
            maxLength={WORDS}
            disabled={isBusy}
            onChange={({ target }) => setWords(target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return;
              event.preventDefault();
              if (!text) return;
              if (isFound) look();
              else void draw(text);
            }}
          />
          {isFound ? (
            <Button isDisabled={isBusy || !text} onPress={look}>
              <Search size={17} aria-hidden="true" />
              Procurar na internet
            </Button>
          ) : null}
          {SCHOOL.assistant.on ? (
            <Button
              variant={isFound ? 'secondary' : 'primary'}
              isDisabled={isBusy || !text}
              onPress={() => void draw(text)}
            >
              <PencilRuler size={17} aria-hidden="true" />
              {isRedrawn ? 'Mudar' : 'Desenhar'}
            </Button>
          ) : null}
        </div>
      ) : null}
      {advice ? <output className="ls-told">{advice}</output> : null}
      {isFound && !isCloud ? (
        <InWeb
          asked={asked}
          isBusy={isBusy}
          onFigure={(figure) => void take('Preparando a figura', () => figureOfWeb(figure))}
          onLook={setHasFound}
        />
      ) : null}
      {hasFound && !isCloud ? (
        <Button variant="ghost" size="sm" onPress={() => setHasFound(false)}>
          Usar uma minha
        </Button>
      ) : null}
      {isCloud || hasFound || isRedrawn ? null : (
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
          if (file) void take('Preparando a figura', () => figureFrom(file, altOf(file.name)));
        }}
      />
      <output className="ls-coming">{doing}</output>
      {problem ? (
        <p className="ac-problem" role="alert">
          {problem}
        </p>
      ) : null}
    </Window>
  );
}
