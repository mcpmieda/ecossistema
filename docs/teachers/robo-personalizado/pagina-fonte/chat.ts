import { openRobot, type LiveRobot } from '../para-o-portal/src/teachers/home/robot/awake';
import type { Mood } from '../para-o-portal/src/teachers/home/robot/moods';
import '../para-o-portal/src/teachers/home/robot/robot.css';
import { DATES, type DateId } from '../para-o-portal/src/teachers/home/robot/wardrobe/dates';
import { readLook, type KeptLook } from '../para-o-portal/src/teachers/home/robot/wardrobe/look';

/* O chat do portal, de exemplo: o robô é o do pacote, no tamanho e nos gestos de lá. */
type Moment = readonly [name: string, mood: Mood, word: string, strong: string, small: string];
const MOMENTS: readonly Moment[] = [
  ['Esperando', 'rest', '', '', ''],
  ['Cumprimentando', 'greet', '', 'Oi, prof!', 'Quer ver quem está sem nota?'],
  ['Ouvindo', 'hear', '', 'Pode falar', 'Ouvindo'],
  ['Pensando', 'think', '', 'Procurando na 8B', 'Um instante'],
  ['Lendo a folha', 'read', '', 'Lendo a lista', 'Um instante'],
  ['Respondendo', 'show', '4', '4 alunos sem nota', '8B, 1º trimestre'],
  ['Iluminando', 'light', '', 'É aqui, na 8B', 'Olhe onde a luz aponta'],
  ['Comemorando', 'cheer', 'OK', 'Notas salvas', '8B, 1º trimestre'],
];
const SMALL: ReadonlySet<Mood> = new Set(['rest', 'nap', 'listen']);
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const spanOf = ([from, to]: readonly [number, number]) => {
  const [a, b] = [new Date(from), new Date(to)];
  const month = (day: Date) => MONTHS[day.getUTCMonth()];
  return a.getUTCMonth() === b.getUTCMonth()
    ? `${a.getUTCDate()} a ${b.getUTCDate()} ${month(b)}`
    : `${a.getUTCDate()} ${month(a)} a ${b.getUTCDate()} ${month(b)}`;
};

export function mountChat(host: HTMLElement) {
  const find = <T extends HTMLElement>(name: string) => host.querySelector<T>(name)!;
  const [box, place, answer, dates, moments] = ['.ta', '.tb-robot', '.ta-answer', '#cv-datas', '#cv-momentos'].map((name) => find(name)) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];
  let robot: LiveRobot | undefined;
  let look: KeptLook | null = null;
  let date: DateId | null = null;
  let moment = MOMENTS[0]!;
  let isSeen = false;

  const chip = (to: HTMLElement, name: string, small: string, act: () => void) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.append(name);
    if (small) button.append(Object.assign(document.createElement('small'), { textContent: small }));
    button.addEventListener('click', () => {
      for (const other of to.children) other.setAttribute('aria-pressed', String(other === button));
      act();
    });
    button.setAttribute('aria-pressed', String(!to.children.length));
    to.append(button);
  };
  const live = () => robot?.live(isSeen && !document.hidden);
  const feel = () => {
    const [, mood, word, strong, small] = moment;
    robot?.feel(mood, word);
    robot?.look(mood === 'light' ? { x: 190, y: -230 } : null);
    place.dataset.small = String(SMALL.has(mood));
    box.dataset.row = String(!!strong);
    answer.dataset.on = String(!!strong);
    const own = mood === 'greet' && look?.phrase;
    if (strong) {
      find('.ta-answer strong').textContent = own || strong;
      find('.ta-answer span').textContent = small;
    }
    host.dataset.lit = String(mood === 'light');
  };
  chip(dates, 'Dia comum', 'como você montou', () => {
    date = null;
    robot?.wear(look, null);
  });
  for (const { id, name, when } of DATES)
    chip(dates, name, spanOf(when(2027)!), () => {
      date = id;
      robot?.wear(look, id);
      robot?.hello('comemorar');
    });
  for (const one of MOMENTS)
    chip(moments, one[0], '', () => {
      moment = one;
      feel();
    });
  place.addEventListener('click', () => robot?.touch());
  // Quem toca está vendo, mesmo que o aparelho diga que não.
  host.addEventListener('pointerdown', () => isSeen && robot?.live(true));
  document.addEventListener('visibilitychange', live);
  void openRobot().then(
    (made) => {
      robot = made;
      // Se ele parar aqui, um código diz por quê.
      const notice = find('.cv-aviso');
      made.hear(({ is, code }) => {
        notice.hidden = is !== 'gone' && is !== 'back';
        notice.textContent = is === 'gone' ? `O robô parou aqui. Código ${code}` : `O robô tinha parado e voltou. Código ${code}`;
        if (is === 'back') setTimeout(() => (notice.hidden = true), 12_000);
      });
      place.append(made.canvas);
      new ResizeObserver(() => made.fit(made.canvas.clientWidth, made.canvas.clientHeight, Math.min(2, devicePixelRatio))).observe(place);
      made.wear(look, date);
      place.dataset.alive = 'true';
      feel();
      live();
    },
    () => undefined,
  );
  return {
    /** Whether this part of the page is open, and how the teacher has the robot now. */
    see(next: boolean, now: KeptLook | null) {
      isSeen = next;
      if (next && JSON.stringify(now) !== JSON.stringify(look)) {
        look = now;
        robot?.wear(look, date);
        find('#cv-nome').textContent = readLook(look).name || 'Robô da turma';
      }
      live();
    },
  };
}
