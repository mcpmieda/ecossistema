import { Button } from '@heroui/react';
import {
  ChevronLeft,
  ChevronRight,
  CornerDownRight,
  FunctionSquare,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import type { Pdf } from '../pdf-pages';
import { PdfPage } from '../pdf-page';
import { placesIn, type Box } from './places';
import { cellAt, columnName, underCell } from './cell-names';
import type { Sheet } from './sheets';
import type { Edit } from './left';
import { canEditHere, type Paper, type Written } from './paper';

/** What is being changed: the place of a paragraph or of a cell. */
type Picked = { readonly at: string | null; readonly onPick: (at: string | null) => void };
const NOT_SAVED = 'Mudado, falta salvar';

/** How a line is seen: it goes, has other words or only has new ones under it. */
function stateOf(edit: Edit | undefined, isNew: boolean): string | undefined {
  if (!edit) return undefined;
  if (edit.text === null) return 'gone';
  return isNew ? 'new' : 'more';
}
/** How far a line may go: as far as the longest one that begins where it does, in the same column. */
const reachOf = ({ left }: Box, boxes: readonly Box[]) =>
  Math.max(
    ...boxes.map((one) => (Math.abs(one.left - left) < 0.03 ? one.left + one.width - left : 0)),
  );
/** The words that will be there, over the ones that are drawn. */
function PagePlaces({
  boxes,
  written,
  edits,
  at,
  onPick,
}: Readonly<{ boxes: readonly Box[]; written: Written; edits: Paper['edits'] }> & Picked) {
  const texts = useMemo(
    () => new Map(written.kind === 'cells' ? [] : written.lines.map(([at, text]) => [at, text])),
    [written],
  );
  return (
    <div className="ne-places">
      {boxes.map((box, index) => {
        const edit = edits.get(box.at);
        const text = edit ? edit.text : texts.get(box.at);
        // A paragraph in two boxes is written again in the first of them.
        const isFirst = boxes.findIndex((one) => one.at === box.at) === index;
        const isNew = edit !== undefined && edit.text !== texts.get(box.at);
        return (
          <button
            key={`${box.at} ${index}`}
            type="button"
            className="ne-place"
            data-at={box.at}
            data-picked={box.at === at}
            data-state={stateOf(edit, isNew)}
            aria-label={edit ? `${NOT_SAVED}: ${text ?? 'sai do documento'}` : (text ?? '')}
            style={
              {
                left: `${box.left * 100}%`,
                top: `${box.top * 100}%`,
                '--w': `${box.width * 100}%`,
                '--h': `${box.height * 100}%`,
                '--reach': `${reachOf(box, boxes) * 100}%`,
                '--letters': `${box.letters * 100}cqh`,
              } as CSSProperties
            }
            onClick={() => onPick(box.at)}
          >
            {isNew && isFirst && text ? <span>{text}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
/** What the robot changed comes into sight, as soon as it can be seen. */
function useSight({ turn, sight }: Paper, isReady: boolean): void {
  useEffect(() => {
    if (!turn || !isReady || !sight) return;
    const changed = window.document.querySelector(`.nv-viewer [data-at="${CSS.escape(sight)}"]`);
    changed?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
  }, [turn, isReady]);
}
/** The letters may be looked for while nobody waits for them. */
const SOON_MS = 900;
/** The pages as Microsoft draws them and, `isEditing`, each paragraph to be touched. */
export function PdfPages({
  pdf,
  document,
  isEditing,
  isSlides,
  at,
  onPick,
}: Readonly<{ pdf: Pdf; document: Paper; isEditing: boolean; isSlides: boolean }> & Picked) {
  const { written, edits } = document.drawn ?? document;
  const [drawn, setDrawn] = useState<Awaited<ReturnType<Pdf['drawn']>> | null>(null);
  const isToEdit = canEditHere(document.item);
  useEffect(() => {
    if (!isToEdit) return;
    let isOld = false;
    setDrawn(null);
    const look = () =>
      pdf.drawn().then(
        (all) => isOld || setDrawn(all),
        // Closed meanwhile.
        () => undefined,
      );
    const timer = setTimeout(look, isEditing ? 0 : SOON_MS);
    return () => {
      isOld = true;
      clearTimeout(timer);
    };
  }, [pdf, isToEdit, isEditing]);
  const places = useMemo(
    () =>
      isEditing && drawn && written && written.kind !== 'cells'
        ? placesIn(written.lines, drawn, isSlides)
        : null,
    [isEditing, drawn, written, isSlides],
  );
  useSight(document, places !== null);
  return (
    <div
      className={isEditing ? 'nv-pages ne-pages' : 'nv-pages'}
      data-wide={pdf.pages[0]!.ratio > 1}
      data-large={isEditing && document.isLarge}
      aria-busy={isEditing && (!places || document.isBusy)}
    >
      {pdf.pages.map((page, index) => (
        <PdfPage key={page.number} page={page} isLarge={isEditing && document.isLarge}>
          {places && written ? (
            <PagePlaces
              boxes={places[index] ?? []}
              written={written}
              edits={edits}
              at={at}
              onPick={onPick}
            />
          ) : null}
        </PdfPage>
      ))}
    </div>
  );
}

/** What is written in it, line after line, when its pages are not drawn here. */
export function EditLines({ document, at, onPick }: Readonly<{ document: Paper }> & Picked) {
  const { written, edits } = document.drawn ?? document;
  useSight(document, written !== null);
  if (!written || written.kind === 'cells') return null;
  return (
    <div className="nv-text ne-lines">
      {written.lines.map(([place, line]) => {
        const edit = edits.get(place);
        const text = edit ? edit.text : line;
        return (
          <div key={place}>
            <button
              type="button"
              data-at={place}
              data-picked={place === at}
              data-state={stateOf(edit, true)}
              onClick={() => onPick(place)}
            >
              {text ?? line}
              {text === '' ? <i>linha vazia</i> : null}
            </button>
            {edit?.below.map((one, index) => (
              <p key={`${place}+${index + 1}`} className="ne-below">
                {one}
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function Grid({
  sheet,
  edits,
  at,
  onPick,
}: Readonly<{ sheet: Sheet; edits: Paper['edits'] }> & Picked) {
  const numbers = (count: number) => Array.from({ length: count }, (_, index) => index);
  return (
    <div className="ne-grid">
      <table>
        <thead>
          <tr>
            <td />
            {numbers(sheet.columns).map((c) => (
              <th key={c} scope="col" style={{ minWidth: sheet.widths[c] }}>
                {columnName(c)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {numbers(sheet.rows).map((r) => (
            <tr key={r}>
              <th scope="row">{r + 1}</th>
              {numbers(sheet.columns).map((c) => {
                const cell = cellAt(r, c);
                if (sheet.covered.has(cell)) return null;
                const place = `${sheet.name}!${cell}`;
                const [rows, columns] = sheet.joined.get(cell) ?? [1, 1];
                const { text = '', isFormula = false } = sheet.cells.get(cell) ?? {};
                const edit = edits.get(place);
                return (
                  <td key={c} rowSpan={rows} colSpan={columns}>
                    <button
                      type="button"
                      data-at={place}
                      data-picked={place === at}
                      data-state={edit ? 'new' : undefined}
                      data-formula={isFormula}
                      aria-label={`${cell}: ${edit ? (edit.text ?? '') : text || 'vazia'}`}
                      onClick={() => onPick(place)}
                    >
                      {edit ? edit.text : text}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function EditCells({ document, at, onPick }: Readonly<{ document: Paper }> & Picked) {
  const { written, edits } = document.drawn ?? document;
  const [name, setName] = useState<string | null>(null);
  useSight(document, written !== null);
  if (written?.kind !== 'cells') return null;
  const sheet = written.sheets.find((one) => one.name === name) ?? written.sheets[0];
  if (!sheet) return null;
  return (
    <div className="ne-book">
      <Grid sheet={sheet} edits={edits} at={at} onPick={onPick} />
      {sheet.isCut ? <p>Há mais linhas ou colunas. Para mexer nelas, abra no Excel.</p> : null}
      {written.sheets.length > 1 ? (
        <nav aria-label="Planilhas">
          {written.sheets.map((one) => (
            <button
              key={one.name}
              type="button"
              aria-current={one === sheet ? 'page' : undefined}
              onClick={() => {
                onPick(null);
                setName(one.name);
              }}
            >
              {one.name}
            </button>
          ))}
        </nav>
      ) : null}
    </div>
  );
}

/** All that may be touched, in the order it is seen. */
const touchable = () => [
  ...new Set(
    [...window.document.querySelectorAll<HTMLElement>('.nv-viewer [data-at]')].map(
      (one) => one.dataset.at!,
    ),
  ),
];
/** What is changed of the one that was touched, over the page and clear of the keyboard. */
export function EditPanel({
  document: { written, edits, edit, textAt },
  at,
  onPick,
}: Readonly<{ document: Paper; at: string; onPick: (at: string | null) => void }>) {
  const field = useRef<HTMLTextAreaElement>(null);
  /** The last of the new lines, where the teacher goes on as it is made. */
  const last = useRef<HTMLTextAreaElement>(null);
  const now: Edit = edits.get(at) ?? { text: textAt(at), below: [] };
  const isCell = written?.kind === 'cells';
  const cell = isCell ? at.slice(at.lastIndexOf('!') + 1) : null;
  const isFormula =
    written?.kind === 'cells' &&
    written.sheets.some(
      (sheet) => at === `${sheet.name}!${cell}` && sheet.cells.get(cell!)?.isFormula,
    );
  useEffect(() => {
    field.current?.focus({ preventScroll: true });
    // What was touched stays in sight, over what is typed.
    const place = [...window.document.querySelectorAll<HTMLElement>('[data-at]')].find(
      (one) => one.dataset.at === at,
    );
    place?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
  }, [at]);
  useLayoutEffect(() => {
    const element = field.current;
    if (!element) return;
    element.style.height = 'auto';
    element.style.height = `${element.scrollHeight}px`;
  }, [at, now.text]);
  const name = cell ? `Célula ${cell}` : 'Texto escolhido';
  /** To the one beside it: on a phone they are close to each other. */
  const go = (step: number) => {
    const all = touchable();
    const next = all[all.indexOf(at) + step];
    if (next) onPick(next);
  };
  return (
    <section className="ne-panel" aria-label={name}>
      <header>
        <strong>{name}</strong>
        <Button isIconOnly size="sm" variant="ghost" aria-label="Anterior" onPress={() => go(-1)}>
          <ChevronLeft size={18} />
        </Button>
        <Button isIconOnly size="sm" variant="ghost" aria-label="Próximo" onPress={() => go(1)}>
          <ChevronRight size={18} />
        </Button>
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          aria-label="Pronto"
          onPress={() => onPick(null)}
        >
          <X size={17} />
        </Button>
      </header>
      {isFormula ? (
        <p>
          <FunctionSquare size={16} aria-hidden="true" />
          Esta célula é calculada por uma fórmula. Para mudar a fórmula, abra no Excel.
        </p>
      ) : (
        <textarea
          ref={field}
          rows={1}
          aria-label={name}
          value={now.text ?? textAt(at)}
          disabled={now.text === null}
          onChange={({ target }) => edit(at, { ...now, text: target.value })}
          onKeyDown={(event) => {
            const isDone = event.key === 'Enter' && !event.shiftKey;
            if (event.key !== 'Escape' && !isDone) return;
            event.preventDefault();
            event.stopPropagation();
            // As in Excel, to the one under it.
            const under = isDone && isCell ? underCell(at) : null;
            onPick(under && touchable().includes(under) ? under : null);
          }}
        />
      )}
      {now.below.map((line, index) => (
        <textarea
          key={`${at}+${index + 1}`}
          ref={index === now.below.length - 1 ? last : undefined}
          rows={1}
          className="ne-more"
          aria-label="Linha nova"
          value={line}
          onChange={({ target }) =>
            edit(at, {
              ...now,
              below: now.below.map((one, place) => (place === index ? target.value : one)),
            })
          }
        />
      ))}
      {isCell ? null : (
        <footer>
          <Button
            size="sm"
            variant="ghost"
            onPress={() => {
              flushSync(() => edit(at, { ...now, below: [...now.below, ''] }));
              last.current?.focus();
            }}
          >
            <CornerDownRight size={15} aria-hidden="true" />
            Linha abaixo
          </Button>
          {now.text === null ? (
            <Button
              size="sm"
              variant="ghost"
              onPress={() => edit(at, { ...now, text: textAt(at) })}
            >
              Não tirar
            </Button>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              className="nv-danger"
              onPress={() => edit(at, { ...now, text: null })}
            >
              <Trash2 size={15} aria-hidden="true" />
              Tirar
            </Button>
          )}
        </footer>
      )}
    </section>
  );
}
