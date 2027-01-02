import { chartToldV1, chartWrongV1 } from '../../../../shared/teachers/charts-v1';
import type { FigureV1, MadeV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { MAP_SOURCES_V1 } from '../../../../shared/teachers/maps-v1';
import type { Drawn } from './drawing';

/*
 * What the page makes a figure of: the shapes that Claude said, a table of numbers, or a map. How each one is drawn comes
 * only when there is one.
 */
const charts = () => import('./chart');
const maps = () => import('./map');
/** Why it cannot be made, for who asked for it; null when it can. */
export async function wrongIn(made: MadeV1): Promise<string | null> {
  if (made.is === 'chart') return chartWrongV1(made);
  if (made.is !== 'map') return null;
  const { mapData, strangerIn } = await maps();
  const name = strangerIn(await mapData(made.of), made);
  return name && `Não achei “${name}” nesse mapa.`;
}
export async function shapesOf(made: MadeV1): Promise<Drawn> {
  if (made.is === 'chart') return (await charts()).chartDrawn(made);
  if (made.is !== 'map') return made;
  const { mapData, mapDrawn } = await maps();
  return mapDrawn(await mapData(made.of), made);
}
/** What is seen in it, and where it came from, with nothing that the student is to find in it: that is its `key`. */
export async function toldOf(made: MadeV1): Promise<Pick<FigureV1, 'alt' | 'source' | 'key'>> {
  if (made.is === 'chart') return { alt: chartToldV1(made, made.hasValues) };
  if (made.is !== 'map') return { alt: '' };
  const { mapData, mapKey, mapTold } = await maps();
  const data = await mapData(made.of);
  const page = MAP_SOURCES_V1[data.source];
  return {
    alt: mapTold(made),
    key: mapKey(data, made) || undefined,
    ...(page && { source: { page } }),
  };
}
