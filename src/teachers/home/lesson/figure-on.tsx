import { Button } from '@heroui/react';
import {
  ArrowDown,
  ArrowUp,
  Link2,
  Link2Off,
  Minus,
  PencilRuler,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useSyncExternalStore, type CSSProperties } from 'react';
import { typedAddressV1 } from '../../../../shared/teachers/figures-v1';
import type { FigureV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { figureAddress, hearFigures } from './figure-store';
import { acrossOf, sizeIn, widthOf } from './paper';
import type { Lesson } from './use-lesson';
import { Words } from './words';

/** Each touch makes it a quarter larger, or as much smaller. */
const STEP = 1.25;
const MADE = { drawing: 'o desenho', chart: 'o gráfico', map: 'o mapa' } as const;
const inWords = (wide: number) =>
  `${wide.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} cm`;

/** A figure on the sheet, as wide as it is on paper, with what can be done to it in sight. */
export function FigureOn({
  id,
  figure,
  lesson,
}: Readonly<{ id: number; figure: FigureV1; lesson: Lesson }>) {
  const address = useSyncExternalStore(hearFigures, () => figureAddress(figure.mark));
  const across = acrossOf(lesson);
  const { wide } = sizeIn(across, figure);
  const { source, made, key } = figure;
  const write = (change: Partial<FigureV1>) => lesson.write(id, { ...figure, ...change });
  /** What one more touch makes of it, in the room there is. */
  const widthBy = (by: number) => sizeIn(across, { ...figure, wide: widthOf(wide * by) }).wide;
  const [less, more] = [widthBy(1 / STEP), widthBy(STEP)];
  /** Where it came from is on paper or not, by a touch. */
  const shows = (from: NonNullable<FigureV1['source']>): Parameters<typeof act> => {
    const turn = (isHidden: boolean) => () => write({ source: { ...from, isHidden } });
    return from.isHidden
      ? ['Mostrar de onde veio', Link2, turn(false)]
      : ['Esconder de onde veio', Link2Off, turn(true)];
  };
  const act = (label: string, Icon: typeof Plus, onPress: () => void, isDisabled = false) => (
    <Button
      isIconOnly
      size="sm"
      variant="ghost"
      aria-label={label}
      isDisabled={isDisabled || lesson.isWriting}
      onPress={onPress}
    >
      <Icon size={18} aria-hidden="true" />
    </Button>
  );
  return (
    <figure className="ls-figure" data-piece={id}>
      {address === null ? (
        <p className="ls-lost">Esta figura não está mais neste aparelho. Troque ou tire.</p>
      ) : (
        <img
          src={address}
          alt={figure.alt || figure.text || 'Figura'}
          width={1000}
          height={Math.round(1000 * figure.tall)}
          style={{ '--share': `${(wide / across) * 100}%` } as CSSProperties}
        />
      )}
      {source && !source.isHidden ? (
        <a className="ls-source" href={source.page} target="_blank" rel="noopener noreferrer">
          {typedAddressV1(source.page)}
        </a>
      ) : null}
      {key && lesson.hasKey ? <p className="ls-key">{key}</p> : null}
      <Words
        text={figure.text}
        label="Legenda da figura"
        hint="Legenda"
        className="ls-caption"
        mayBeEmpty
        onText={(text) => write({ text })}
      />
      <Words
        text={figure.alt}
        label="O que a figura mostra, para quem não enxerga"
        hint="O que ela mostra, para quem não enxerga"
        className="ls-alt"
        mayBeEmpty
        onText={(alt) => write({ alt })}
      />
      <div className="ls-hands">
        <span>
          {act('Deixar a figura menor', Minus, () => write({ wide: less }), less >= wide)}
          <output>{inWords(wide)}</output>
          {act('Deixar a figura maior', Plus, () => write({ wide: more }), more <= wide)}
        </span>
        <span>
          {act('Subir a figura', ArrowUp, () => lesson.move(id, -1))}
          {act('Descer a figura', ArrowDown, () => lesson.move(id, 1))}
          {source ? act(...shows(source)) : null}
          {made
            ? act(`Mudar ${MADE[made.is]}`, PencilRuler, () =>
                lesson.pick([{ beside: id, instead: id, isRedrawn: true }]),
              )
            : null}
          {act('Trocar a figura', RefreshCw, () => lesson.pick([{ beside: id, instead: id }]))}
          {act('Tirar a figura', Trash2, () => lesson.drop(id))}
        </span>
      </div>
    </figure>
  );
}
