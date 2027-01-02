import { Button, Dropdown, Label, ToggleButton, ToggleButtonGroup } from '@heroui/react';
import {
  ArrowDown,
  ArrowUp,
  CloudUpload,
  Copy,
  Download,
  EllipsisVertical,
  Eye,
  EyeOff,
  FileText,
  Gauge,
  History,
  ImagePlus,
  Leaf,
  ListChecks,
  ListMinus,
  ListPlus,
  PenLine,
  Plus,
  RefreshCw,
  Trash2,
  Undo2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import {
  blocksV1,
  LESSON_LINES_V1,
  type LessonKindV1,
  type LessonPieceV1,
  withItsV1,
} from '../../../../shared/teachers/lesson-sheet-v1';
import { SCHOOL } from '../../school';
import { subjectName } from '../../subjects';
import { goToFile } from '../../cloud/viewed';
import { pointsIn, Worth } from '../activity';
import { bringInSight } from '../moves';
import { AsPrinted } from './as-printed';
import { NEW } from './by-hand';
import { hasAnswers } from './document';
import { FigureOn } from './figure-on';
import { papersOf } from './filing';
import { StoryDrawer } from './story-drawer';
import { isOfSchool, titled } from './titles';
import './lesson.css';
import type { Lesson } from './use-lesson';
import { Words } from './words';
import { pointsOf, split, summed, weighed, weightsOf } from './worth';

/** Brought when a figure is to be chosen. */
const FigureWindow = lazy(async () => ({
  default: (await import('./figure-window')).FigureWindow,
}));

/** What the sheet, or a question of it, is worth; nothing typed takes it off. */
function Points({
  label,
  worth,
  onWorth,
}: Readonly<{
  label: string;
  worth: number | undefined;
  onWorth: (next: number | undefined) => void;
}>) {
  const [typed, setTyped] = useState<string | null>(null);
  return (
    <Worth
      label={label}
      value={typed ?? (worth ? pointsOf(worth) : '')}
      isWrong={false}
      onChange={setTyped}
      onEnd={() => {
        if (typed === null) return;
        setTyped(null);
        const next = pointsIn(typed) ?? undefined;
        if (next !== worth && (next || !typed)) onWorth(next);
      }}
    />
  );
}

type Question = Extract<LessonPieceV1, { is: 'question' }>;
type Title = Extract<LessonPieceV1, { is: 'title' }>;
const LETTERS = ['a', 'b', 'c', 'd'];
type Way = {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Only of the ones that are answered by a mark, or in writing. */
  of?: 'marked' | 'written';
};
const WAYS: readonly Way[] = [
  { id: 'other', label: 'Trocar por outra', icon: RefreshCw },
  { id: 'easier', label: 'Mais fácil', icon: Leaf },
  { id: 'harder', label: 'Mais difícil', icon: Gauge },
  { id: 'write', label: 'Passar para escrever', icon: PenLine, of: 'marked' },
  { id: 'mark', label: 'Passar para marcar', icon: ListChecks, of: 'written' },
  { id: 'more', label: 'Mais uma linha', icon: ListPlus, of: 'written' },
  { id: 'less', label: 'Menos uma linha', icon: ListMinus, of: 'written' },
  { id: 'up', label: 'Subir', icon: ArrowUp },
  { id: 'down', label: 'Descer', icon: ArrowDown },
  { id: 'copy', label: 'Duplicar', icon: Copy },
  { id: 'new', label: 'Pôr outra abaixo', icon: Plus },
  { id: 'drop', label: 'Tirar', icon: Trash2 },
];
const waysOf = ({ options, lines }: Question) =>
  WAYS.filter(({ id, of }) => {
    if (id === 'less' && lines < 2) return false;
    if (id === 'more' && lines >= LESSON_LINES_V1) return false;
    return !of || (of === 'marked') === options.length > 0;
  });
/** What is asked of the robot by a touch, as it would be said. */
const ASKED: Readonly<Record<string, (number: number) => string>> = {
  other: (number) => `troca a questão ${number} por outra do mesmo assunto`,
  easier: (number) => `deixa a questão ${number} mais fácil`,
  harder: (number) => `deixa a questão ${number} mais difícil`,
  write: (number) => `transforma a questão ${number} em questão de escrever, sem alternativas`,
  mark: (number) => `transforma a questão ${number} em questão de marcar, com quatro alternativas`,
};
const BLANK: Question = { ...NEW, text: 'Escreva aqui a questão.' };
function QuestionOn({
  id,
  question,
  number,
  hasKey,
  hasWorth,
  figures,
  onChange,
  onWay,
  onFigure,
}: Readonly<{
  id: number;
  question: Question;
  number: number;
  /** The answers show. */
  hasKey: boolean;
  /** Something in the sheet is worth points. */
  hasWorth: boolean;
  /** The ones between what is asked and the answers. */
  figures: ReactNode;
  onChange: (next: Question) => void;
  onWay: (way: string) => void;
  onFigure: () => void;
}>) {
  const { text, options, lines, answer, why } = question;
  const write = (change: Partial<Question>) => onChange({ ...question, ...change });
  return (
    <fieldset className="ls-question" data-piece={id} aria-label={`Questão ${number}`}>
      <b className="ls-number">{number}</b>
      <div className="ls-asked">
        <Words
          text={text}
          label={`Enunciado da questão ${number}`}
          onText={(next) => write({ text: next })}
        />
        {figures}
        {options.length ? (
          <ol className="ls-options">
            {options.map((option, at) => (
              <li key={LETTERS[at]} data-right={hasKey && answer === LETTERS[at]}>
                <b>{LETTERS[at]})</b>
                <Words
                  text={option}
                  label={`Alternativa ${LETTERS[at]} da questão ${number}`}
                  onText={(next) =>
                    write({ options: options.map((one, its) => (its === at ? next : one)) })
                  }
                />
              </li>
            ))}
          </ol>
        ) : (
          <div className="ls-lines" aria-hidden="true">
            {Array.from({ length: lines }, (_, at) => (
              <i key={at} />
            ))}
          </div>
        )}
        {hasKey ? (
          <div className="ls-key">
            {options.length ? <b>{answer.toUpperCase()}</b> : null}
            {options.length ? null : (
              <Words
                text={answer}
                label={`Resposta da questão ${number}`}
                mayBeEmpty
                onText={(next) => write({ answer: next })}
              />
            )}
            <Words
              text={why}
              label={`Por que, na questão ${number}`}
              mayBeEmpty
              onText={(next) => write({ why: next })}
            />
          </div>
        ) : null}
        {hasWorth ? (
          <div className="ls-worth">
            <Points
              label={`Valor da questão ${number}`}
              worth={question.worth}
              onWorth={(worth) => write({ worth })}
            />
          </div>
        ) : null}
      </div>
      <div className="ls-more">
        <Dropdown>
          <Button isIconOnly size="sm" variant="ghost" aria-label={`Mudar a questão ${number}`}>
            <EllipsisVertical size={18} />
          </Button>
          <Dropdown.Popover placement="bottom end">
            <Dropdown.Menu
              aria-label={`Mudar a questão ${number}`}
              onAction={(way) => onWay(String(way))}
            >
              {waysOf(question).map(({ id, label, icon: Icon }) => (
                <Dropdown.Item key={id} id={id} textValue={label}>
                  <Icon size={18} aria-hidden="true" />
                  <Label>{label}</Label>
                </Dropdown.Item>
              ))}
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          aria-label={`Pôr figura na questão ${number}`}
          onPress={onFigure}
        >
          <ImagePlus size={18} />
        </Button>
      </div>
    </fieldset>
  );
}

const KINDS: Readonly<Record<LessonKindV1, string>> = {
  activity: 'Atividade',
  test: 'Prova',
  plan: 'Plano de aula',
  text: 'Texto',
};
const PLAIN = { section: 'Parte', text: 'Texto', item: 'Item' } as const;
/** To build it, or how it is on paper: side by side where there is room for both. */
type View = 'build' | 'paper';
const WIDE = '(width >= 1180px)';
const hearWide = (onChange: () => void) => {
  const media = matchMedia(WIDE);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};
const useWide = () => useSyncExternalStore(hearWide, () => matchMedia(WIDE).matches);
/** "7º B · Matemática", of the class it is for. */
function classOfIt(about: string | null): string | null {
  const group = SCHOOL.classes.find(({ id }) => id === about);
  return group ? `${group.label} · ${subjectName(group.subject)}` : null;
}
/** One at a time: a browser does not take two at once. */
const NEXT_MS = 600;
async function download(lesson: Lesson) {
  for (const [at, { name, body }] of (await papersOf(lesson, lesson.filed)).entries()) {
    if (at) await new Promise((next) => setTimeout(next, NEXT_MS));
    const link = document.createElement('a');
    link.href = URL.createObjectURL(body);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  }
}
/** Where it is in the Nuvem, and why it is not there as it is here. */
function filingLine({ filing: { state, why }, filed }: Lesson): string | null {
  if (state === 'going') return 'Salvando na Nuvem';
  if (why) return `Não salvei na Nuvem. ${why}`;
  return filed && `Na Nuvem, em ${filed.place}`;
}
/** To open it there or, while it is not, to put it there. */
function Main({ lesson }: Readonly<{ lesson: Lesson }>) {
  const { filing, filed, isWriting, sheet } = lesson;
  const [test] = filed?.papers ?? [];
  if (filed && test && !filing.why)
    return (
      <Button
        variant="primary"
        isDisabled={isWriting || filing.state === 'going'}
        onPress={() => goToFile(filed.at, test.item)}
      >
        <FileText size={17} aria-hidden="true" />
        Abrir na Nuvem
      </Button>
    );
  return (
    <Button
      variant="primary"
      isDisabled={isWriting || filing.state === 'going' || !sheet.length}
      onPress={() => void lesson.save()}
    >
      <CloudUpload size={17} aria-hidden="true" />
      Salvar na Nuvem
    </Button>
  );
}

/** What the sheet is worth, what its questions add up to, and a touch to share it between them. */
function Weights({ lesson }: Readonly<{ lesson: Lesson }>) {
  const { sheet, isWriting } = lesson;
  const { all, many } = weightsOf(sheet);
  const sums = summed(sheet);
  return (
    <div className="ls-worth">
      <Points
        label="Quanto vale"
        worth={all}
        onWorth={(worth) => lesson.edit(weighed(sheet, worth))}
      />
      {sums ? <output data-right={sums.isRight}>{sums.line}</output> : null}
      {all && many && !sums?.isRight ? (
        <Button
          size="sm"
          variant="secondary"
          isDisabled={isWriting}
          onPress={() => lesson.edit(split(sheet, all))}
        >
          Dividir igual
        </Button>
      ) : null}
    </div>
  );
}
/** The title is a field: what the robot called it, the teacher writes over. */
function Heading({
  id,
  piece,
  lesson,
  onUsual,
}: Readonly<{
  id: number;
  piece: Title;
  lesson: Lesson;
  onUsual: () => Promise<string>;
}>) {
  const isGraded = piece.of === 'test' || piece.of === 'activity';
  const write = (text: string) => lesson.write(id, titled(piece, text));
  return (
    <div className="ls-heading">
      <span aria-hidden="true">Título</span>
      <Words id={id} text={piece.text} label="Título" className="ls-title" onText={write} />
      {isGraded && !isOfSchool(piece.text) ? (
        <Button
          size="sm"
          variant="secondary"
          className="ls-usual"
          isDisabled={lesson.isWriting}
          onPress={() => void onUsual().then(write)}
        >
          Usar o título da escola
        </Button>
      ) : null}
      {isGraded ? <Weights lesson={lesson} /> : null}
    </div>
  );
}
/** The sheet to write on, piece by piece. */
function Paper({
  lesson,
  onAsk,
  onUsual,
}: Readonly<{
  lesson: Lesson;
  onAsk: (text: string) => void;
  onUsual: () => Promise<string>;
}>) {
  const { sheet, isWriting, hasKey, changed } = lesson;
  const doWay = (id: number, number: number, question: Question, way: string) => {
    if (way === 'drop') lesson.drop(id);
    else if (way === 'up' || way === 'down') lesson.move(id, way === 'up' ? -1 : 1);
    else if (way === 'copy') lesson.add(id, ...withItsV1(sheet, id).map(({ piece }) => piece));
    else if (way === 'new') lesson.add(id, BLANK);
    else if (way === 'more' || way === 'less')
      lesson.write(id, { ...question, lines: question.lines + (way === 'more' ? 1 : -1) });
    else onAsk(ASKED[way]!(number));
  };
  // What changed comes into sight.
  useEffect(() => {
    if (changed !== null) bringInSight(`[data-piece="${changed}"]`);
  }, [changed]);
  const { all, sum } = weightsOf(sheet);
  let number = 0;
  return (
    <article className="ls-paper" aria-busy={isWriting}>
      {blocksV1(sheet).flatMap((block) => {
        const isAsked = block.some(({ piece }) => piece.is === 'question');
        const isInside = (piece: LessonPieceV1) =>
          isAsked && piece.is === 'figure' && piece.at === 'in';
        const inside = block.filter(({ piece }) => isInside(piece));
        return block.map(({ id, piece }) => {
          if (isInside(piece)) return null;
          if (piece.is === 'title')
            return <Heading key={id} id={id} piece={piece} lesson={lesson} onUsual={onUsual} />;
          if (piece.is === 'figure')
            return <FigureOn key={id} id={id} figure={piece} lesson={lesson} />;
          if (piece.is !== 'question')
            return (
              <Words
                key={id}
                id={id}
                text={piece.text}
                label={PLAIN[piece.is]}
                className={`ls-${piece.is}`}
                onText={(text) => lesson.write(id, { ...piece, text })}
              />
            );
          number += 1;
          const its = number;
          return (
            <QuestionOn
              key={id}
              id={id}
              question={piece}
              number={its}
              hasKey={hasKey}
              hasWorth={Boolean(all || sum)}
              figures={inside.map((one) =>
                one.piece.is === 'figure' ? (
                  <FigureOn key={one.id} id={one.id} figure={one.piece} lesson={lesson} />
                ) : null,
              )}
              onChange={(next) => lesson.write(id, next)}
              onWay={(way) => doWay(id, its, piece, way)}
              onFigure={() => lesson.pick([{ beside: id, at: 'in' }])}
            />
          );
        });
      })}
      {sheet.length && !isWriting ? (
        <Button
          variant="secondary"
          className="ls-add"
          onPress={() => lesson.pick([{ beside: null }])}
        >
          <ImagePlus size={18} aria-hidden="true" />
          Pôr figura
        </Button>
      ) : null}
      {!sheet.length && !isWriting ? (
        <p className="ls-empty">
          Peça ao robô uma atividade, uma prova, um plano de aula ou um texto: “uma atividade sobre
          frações, cinco questões, para casa”.
        </p>
      ) : null}
      {isWriting ? <output className="ls-writing">Escrevendo</output> : null}
    </article>
  );
}

/** What is done with the whole of it. */
function Tools({
  lesson,
  onStory,
  onClose,
}: Readonly<{ lesson: Lesson; onStory: () => void; onClose: () => void }>) {
  const { sheet, isWriting, hasKey } = lesson;
  return (
    <div className="ls-tools">
      {hasAnswers(sheet) ? (
        <Button
          variant="secondary"
          className="ls-eye"
          aria-label={hasKey ? 'Esconder gabarito' : 'Mostrar gabarito'}
          onPress={() => lesson.showKey(!hasKey)}
        >
          {hasKey ? <EyeOff size={17} /> : <Eye size={17} />}
          <span>{hasKey ? 'Esconder gabarito' : 'Mostrar gabarito'}</span>
        </Button>
      ) : null}
      <Button
        isIconOnly
        variant="secondary"
        aria-label="Histórico da folha"
        isDisabled={!sheet.length}
        onPress={onStory}
      >
        <History size={18} />
      </Button>
      <Button
        isIconOnly
        variant="secondary"
        aria-label="Desfazer a última mudança da folha"
        isDisabled={!lesson.canUndo}
        onPress={() => void lesson.undo()}
      >
        <Undo2 size={18} />
      </Button>
      <Button
        isIconOnly={SCHOOL.cloud}
        variant={SCHOOL.cloud ? 'secondary' : 'primary'}
        aria-label="Baixar em Word"
        isDisabled={isWriting || !sheet.length}
        onPress={() => void download(lesson)}
      >
        <Download size={17} aria-hidden="true" />
        {SCHOOL.cloud ? null : 'Baixar'}
      </Button>
      {SCHOOL.cloud ? <Main lesson={lesson} /> : null}
      <Button isIconOnly variant="secondary" aria-label="Fechar a folha" onPress={onClose}>
        <X size={18} />
      </Button>
    </div>
  );
}

/** What the robot writes for a lesson, as it comes, on a sheet of paper that the teacher writes on too. */
export function LessonPage({
  lesson,
  phone,
  onAsk,
  onTell,
  onUsual,
  onClose,
}: Readonly<{
  lesson: Lesson;
  phone: boolean;
  onAsk: (text: string) => void;
  /** What the robot says of what was done, and what may be done about it. */
  onTell: (line: string, action?: { label: string; act: () => void }) => void;
  /** The title the school would give it. */
  onUsual: () => Promise<string>;
  onClose: () => void;
}>) {
  const { sheet, about } = lesson;
  const [view, setView] = useState<View>('build');
  const [hasStory, setHasStory] = useState(false);
  const isWide = useWide();
  const title = sheet.find(({ piece }) => piece.is === 'title')?.piece;
  const kind = title?.is === 'title' ? KINDS[title.of] : 'Folha';
  return (
    <section className="th-page ls" aria-label={kind}>
      <header className="ls-top">
        <div>
          <h2>Laboratório</h2>
          <p>{[sheet.length ? kind : null, classOfIt(about)].filter(Boolean).join(' · ')}</p>
          <output className="ls-filed">{filingLine(lesson)}</output>
        </div>
        <Tools lesson={lesson} onStory={() => setHasStory(true)} onClose={onClose} />
      </header>
      {SCHOOL.cloud && sheet.length ? (
        <ToggleButtonGroup
          className="ls-views"
          fullWidth
          aria-label="Ver a folha"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[view]}
          onSelectionChange={(keys) => setView(([...keys] as View[])[0] ?? view)}
        >
          <ToggleButton id="build">Montar</ToggleButton>
          <ToggleButton id="paper">Como fica</ToggleButton>
        </ToggleButtonGroup>
      ) : null}
      <div className="ls-bench" data-view={view}>
        <Paper lesson={lesson} onAsk={onAsk} onUsual={onUsual} />
        {SCHOOL.cloud && sheet.length && (view === 'paper' || isWide) ? (
          <AsPrinted lesson={lesson} />
        ) : null}
      </div>
      {lesson.picking ? (
        <Suspense fallback={null}>
          <FigureWindow
            key={lesson.picking.id}
            lesson={lesson}
            picking={lesson.picking}
            onTell={onTell}
            onAsk={onAsk}
          />
        </Suspense>
      ) : null}
      {hasStory ? (
        <StoryDrawer lesson={lesson} phone={phone} onClose={() => setHasStory(false)} />
      ) : null}
    </section>
  );
}
