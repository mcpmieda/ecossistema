import { Button } from '@heroui/react';
import { useEffect, useState } from 'react';
import {
  FIGURE_WORDS_V1,
  FIGURES_SHOWN_V1,
  type FigureFoundV1,
  type FiguresFoundV1,
} from '../../../../shared/teachers/figures-v1';
import { findFigures, smallFigure } from '../../server';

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
export function InWeb({
  asked,
  isBusy,
  onFigure,
  onLook,
}: Readonly<{
  /** What to look for: each time it is asked is another, also with the same words. */
  asked: Readonly<{ text: string }> | null;
  isBusy: boolean;
  onFigure: (figure: FigureFoundV1) => void;
  /** Whether there are some to choose from, or on their way. */
  onLook: (isAny: boolean) => void;
}>) {
  const [found, setFound] = useState<readonly FigureFoundV1[]>([]);
  const [from, setFrom] = useState(0);
  /** The ones whose picture did not come are none to choose. */
  const [broken, setBroken] = useState<ReadonlySet<string>>(new Set());
  const [isLooking, setLooking] = useState(false);
  const [told, setTold] = useState<string | null>(null);
  useEffect(() => {
    if (!asked) return;
    const own = new AbortController();
    setLooking(true);
    setTold(null);
    onLook(true);
    void findFigures(asked.text.slice(0, FIGURE_WORDS_V1), own.signal).then((came) => {
      if (own.signal.aborted) return;
      const figures = came.state === 'found' ? came.figures : [];
      setLooking(false);
      setFound(figures);
      setBroken(new Set());
      setFrom(0);
      setTold(whyNone(came));
      onLook(figures.length > 0);
    });
    return () => own.abort();
  }, [asked]);
  const good = isLooking ? [] : found.filter(({ pass }) => !broken.has(pass));
  const at = from < good.length ? from : 0;
  const shown = good.slice(at, at + FIGURES_SHOWN_V1);
  const next = at + FIGURES_SHOWN_V1 < good.length ? at + FIGURES_SHOWN_V1 : 0;
  const isNone = !isLooking && found.length > 0 && !good.length;
  return (
    <>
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
