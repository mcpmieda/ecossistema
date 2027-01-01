import { useState } from 'react';
import type { FreeWeekV1 } from '../../../shared/teachers/assistant-v1';
import { count } from './case-told';
import { shortDay } from './panel-data';

const percent = ({ many, free }: FreeWeekV1) => `${Math.round((free / many) * 100)}%`;
/** "18 de 25 pedidos". */
const manyOf = ({ many, free }: FreeWeekV1) =>
  many ? `${free} de ${count(many, 'pedido', 'pedidos')}` : 'nenhum pedido';

const toldOf = (week: FreeWeekV1) =>
  week.many ? `${percent(week)}, ${manyOf(week)}` : manyOf(week);

/** How many requests cost nothing, week by week: whether what is put right works. Nothing while there was none. */
export function FreeWeeks({ weeks }: Readonly<{ weeks: readonly FreeWeekV1[] }>) {
  /** The week that is looked at; without it, this one. */
  const [chosen, setChosen] = useState<string | null>(null);
  const first = weeks.findIndex(({ many }) => many > 0);
  if (first < 0) return null;
  const all = weeks.slice(first);
  const last = all.at(-1)!;
  const nameOf = (week: FreeWeekV1) =>
    week === last ? 'Esta semana' : `Semana de ${shortDay(week.week)}`;
  const shown = all.find(({ week }) => week === chosen) ?? last;
  const before = all[all.indexOf(shown) - 1];
  return (
    <section className="tpanel-weeks" aria-label="Pedidos que saíram de graça, por semana">
      <p>
        <span>Saíram de graça</span>
        <strong>{shown.many ? percent(shown) : '–'}</strong>
        <span>{`${nameOf(shown)} · ${manyOf(shown)}`}</span>
        {before?.many ? <span>{`Na semana anterior, ${percent(before)}`}</span> : null}
      </p>
      {all.length > 1 ? (
        <ul onPointerLeave={({ pointerType }) => pointerType === 'mouse' && setChosen(null)}>
          {all.map((week) => (
            <li key={week.week}>
              <button
                type="button"
                aria-pressed={week === shown}
                aria-label={`${nameOf(week)}: ${toldOf(week)}`}
                onPointerEnter={() => setChosen(week.week)}
                onFocus={() => setChosen(week.week)}
                onClick={() => setChosen(week.week)}
              >
                <span>{week.many ? <span style={{ height: percent(week) }} /> : null}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
