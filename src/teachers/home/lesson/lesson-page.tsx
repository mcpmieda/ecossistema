import { Button, Dropdown, Label } from '@heroui/react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  EllipsisVertical,
  Eye,
  EyeOff,
  Gauge,
  Leaf,
  RefreshCw,
  Trash2,
  Undo2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useLayoutEffect, useRef } from 'react';
import type { LessonKindV1, LessonPieceV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { SCHOOL } from '../../school';
import { subjectName } from '../../subjects';
import { NEW_FILES } from '../../cloud/new-files';
import { documentsOf, hasAnswers, type Answers } from './document';
import './lesson.css';
import type { Lesson } from './use-lesson';

/** Something written on the sheet, which is changed by writing over it. */
function Words({
  text,
  label,
  className,
  mayBeEmpty = false,
  onText,
}: Readonly<{
  text: string;
  label: string;
  className?: string;
  mayBeEmpty?: boolean;
  onText: (next: string) => void;
}>) {
  const own = useRef<HTMLDivElement>(null);
  // What is being typed is the browser's: it is written again only when it came from elsewhere.
  useLayoutEffect(() => {
    if (own.current && own.current.textContent !== text) own.current.textContent = text;
  }, [text]);
  return (
    <div
      ref={own}
      className={className}
      role="textbox"
      tabIndex={0}
      aria-multiline="true"
      aria-label={label}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      onBlur={({ currentTarget }) => {
        const next = (currentTarget.textContent ?? '').trim();
        if (next === text) return;
        if (next || mayBeEmpty) onText(next);
        else currentTarget.textContent = text;
      }}
    />
  );
}

type Question = Extract<LessonPieceV1, { is: 'question' }>;
const LETTERS = ['a', 'b', 'c', 'd'];
type Way = { id: string; label: string; icon: LucideIcon };
const WAYS: readonly Way[] = [
  { id: 'other', label: 'Trocar por outra', icon: RefreshCw },
  { id: 'easier', label: 'Mais fácil', icon: Leaf },
  { id: 'harder', label: 'Mais difícil', icon: Gauge },
  { id: 'up', label: 'Subir', icon: ArrowUp },
  { id: 'down', label: 'Descer', icon: ArrowDown },
  { id: 'drop', label: 'Tirar', icon: Trash2 },
];
/** What is asked of the robot by a touch, as it would be said. */
const ASKED: Readonly<Record<string, (number: number) => string>> = {
  other: (number) => `troca a questão ${number} por outra do mesmo assunto`,
  easier: (number) => `deixa a questão ${number} mais fácil`,
  harder: (number) => `deixa a questão ${number} mais difícil`,
};
function QuestionOn({
  question,
  number,
  hasKey,
  onChange,
  onWay,
}: Readonly<{
  question: Question;
  number: number;
  /** The answers show. */
  hasKey: boolean;
  onChange: (next: Question) => void;
  onWay: (way: string) => void;
}>) {
  const { text, options, lines, answer, why } = question;
  const write = (change: Partial<Question>) => onChange({ ...question, ...change });
  return (
    <div className="ls-question" role="group" aria-label={`Questão ${number}`}>
      <b className="ls-number">{number}</b>
      <div className="ls-asked">
        <Words
          text={text}
          label={`Enunciado da questão ${number}`}
          onText={(next) => write({ text: next })}
        />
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
      </div>
      <Dropdown>
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          className="ls-more"
          aria-label={`Mudar a questão ${number}`}
        >
          <EllipsisVertical size={18} />
        </Button>
        <Dropdown.Popover placement="bottom end">
          <Dropdown.Menu
            aria-label={`Mudar a questão ${number}`}
            onAction={(way) => onWay(String(way))}
          >
            {WAYS.map(({ id, label, icon: Icon }) => (
              <Dropdown.Item key={id} id={id} textValue={label}>
                <Icon size={18} aria-hidden="true" />
                <Label>{label}</Label>
              </Dropdown.Item>
            ))}
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
    </div>
  );
}

const KINDS: Readonly<Record<LessonKindV1, string>> = {
  activity: 'Atividade',
  test: 'Prova',
  plan: 'Plano de aula',
  text: 'Texto',
};
const PLAIN = { title: 'Título', section: 'Parte', text: 'Texto', item: 'Item' } as const;
const SAVES: readonly { id: Answers; label: string }[] = [
  { id: 'end', label: 'Com o gabarito no fim' },
  { id: 'apart', label: 'Gabarito em outro arquivo' },
  { id: 'none', label: 'Sem o gabarito' },
];
/** "7º B · Matemática", of the class it is for. */
function classOfIt(about: string | null): string | null {
  const group = SCHOOL.classes.find(({ id }) => id === about);
  return group ? `${group.label} · ${subjectName(group.subject)}` : null;
}
async function download(lesson: Lesson, answers: Answers) {
  const blank = await (await fetch(NEW_FILES[0]!.blank)).arrayBuffer();
  const about = { teacher: SCHOOL.teacher.name, of: classOfIt(lesson.about) };
  for (const { name, body } of await documentsOf(blank, lesson.sheet, about, answers)) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(body);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  }
}

/** What the robot writes for a lesson, as it comes, on a sheet of paper that the teacher writes on too. */
export function LessonPage({
  lesson,
  onAsk,
  onClose,
}: Readonly<{ lesson: Lesson; onAsk: (text: string) => void; onClose: () => void }>) {
  const { sheet, about, isWriting, hasKey } = lesson;
  const title = sheet.find(({ piece }) => piece.is === 'title')?.piece;
  const kind = title?.is === 'title' ? KINDS[title.of] : 'Folha';
  const withKey = hasAnswers(sheet);
  const doWay = (id: number, number: number, way: string) => {
    if (way === 'drop') lesson.drop(id);
    else if (way === 'up' || way === 'down') lesson.move(id, way === 'up' ? -1 : 1);
    else onAsk(ASKED[way]!(number));
  };
  let number = 0;
  return (
    <section className="th-page ls" aria-label={kind}>
      <header className="ls-top">
        <div>
          <h2>{kind}</h2>
          <p>{classOfIt(about)}</p>
        </div>
        <div className="ls-tools">
          {withKey ? (
            <Button variant="secondary" onPress={() => lesson.showKey(!hasKey)}>
              {hasKey ? <EyeOff size={17} /> : <Eye size={17} />}
              {hasKey ? 'Esconder gabarito' : 'Mostrar gabarito'}
            </Button>
          ) : null}
          <Button
            isIconOnly
            variant="secondary"
            aria-label="Desfazer a última mudança da folha"
            isDisabled={!lesson.canUndo}
            onPress={lesson.undo}
          >
            <Undo2 size={18} />
          </Button>
          {withKey ? (
            <Dropdown>
              <Button variant="primary" isDisabled={isWriting}>
                <Download size={17} aria-hidden="true" />
                Baixar
              </Button>
              <Dropdown.Popover placement="bottom end">
                <Dropdown.Menu
                  aria-label="Baixar em Word"
                  onAction={(answers) => void download(lesson, answers as Answers)}
                >
                  {SAVES.map(({ id, label }) => (
                    <Dropdown.Item key={id} id={id} textValue={label}>
                      <Label>{label}</Label>
                    </Dropdown.Item>
                  ))}
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          ) : (
            <Button
              variant="primary"
              isDisabled={isWriting || !sheet.length}
              onPress={() => void download(lesson, 'none')}
            >
              <Download size={17} aria-hidden="true" />
              Baixar
            </Button>
          )}
          <Button isIconOnly variant="secondary" aria-label="Fechar a folha" onPress={onClose}>
            <X size={18} />
          </Button>
        </div>
      </header>
      <article className="ls-paper" aria-busy={isWriting} data-kind={title?.is}>
        {sheet.map(({ id, piece }) => {
          if (piece.is !== 'question')
            return (
              <Words
                key={id}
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
              question={piece}
              number={its}
              hasKey={hasKey}
              onChange={(next) => lesson.write(id, next)}
              onWay={(way) => doWay(id, its, way)}
            />
          );
        })}
        {!sheet.length && !isWriting ? (
          <p className="ls-empty">
            Peça ao robô uma atividade, uma prova, um plano de aula ou um texto: “uma atividade
            sobre frações, cinco questões, para casa”.
          </p>
        ) : null}
        {isWriting ? (
          <p className="ls-writing" role="status">
            Escrevendo
          </p>
        ) : null}
      </article>
    </section>
  );
}
