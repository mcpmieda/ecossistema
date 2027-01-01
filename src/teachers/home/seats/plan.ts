import type { ActionV1, SeatMoveV1 } from '../../../../shared/teachers/assistant-v1';
import type { SchoolClass, Student } from '../../school';
import { askWho, groupCalled, peopleOf, type Known, type Told } from '../answers';
import { capital, nameOf, refOf, together } from '../measures';
import { desksOf } from '../plans';
import {
  arranges,
  onSeat,
  placed as placedAt,
  seated,
  seatName,
  seatOf,
  swapped,
  whoArranges,
  type Arrangement,
  type Desks,
} from '../seating';

/*
 * What a request about the seats makes of the map of a class: how it would be, for the teacher to say yes to it, or who
 * sits where. Nobody is moved here.
 */
type Seat = ActionV1<'seat'>;
/** Nothing can be done with it, and why. */
class Cannot extends Error {}

type Room = { target: SchoolClass; students: readonly Student[]; desks: Desks };
const rowOf = (seat: number, { across }: Desks) => Math.floor(seat / across);
const columnOf = (seat: number, { across }: Desks) => seat % across;
const isDesk = (seat: number, { seats, sheriff }: Desks) =>
  seat >= 0 && seat < seats && seat !== sheriff;
/** The desks of a line, the one by the door first, from the front to the back. */
function lineOf(line: number, { across, seats, sheriff }: Desks): number[] {
  const column = Math.abs(line - 1 - sheriff);
  const rows = Array.from({ length: seats / across }, (_, row) => row * across + column);
  return rows.filter((seat) => seat !== sheriff);
}
/** The desks by the side of one, and none when it is a place on the floor. */
function besideOf(seat: number, desks: Desks): number[] {
  const isNear = (one: number) => isDesk(one, desks) && rowOf(one, desks) === rowOf(seat, desks);
  return seat < desks.seats ? [seat + 1, seat - 1].filter(isNear) : [];
}
const rowFrom = (row: number, desks: Desks) =>
  Array.from({ length: desks.across }, (_, column) => row * desks.across + column).filter((seat) =>
    isDesk(seat, desks),
  );

/** The desks a move is to, the nearest to who goes there first. */
function desksFor(
  { to, line, desk }: SeatMoveV1,
  from: number,
  of: number,
  desks: Desks,
): number[] {
  const near = (seats: number[]) => {
    const away = (seat: number) => Math.abs(columnOf(seat, desks) - columnOf(from, desks));
    return seats.sort((one, other) => away(one) - away(other));
  };
  const last = desks.seats / desks.across - 1;
  switch (to) {
    case 'beside':
      return besideOf(of, desks);
    case 'ahead':
      return of < desks.seats ? [of - desks.across].filter((seat) => isDesk(seat, desks)) : [];
    case 'behind':
      return of < desks.seats ? [of + desks.across].filter((seat) => isDesk(seat, desks)) : [];
    case 'front':
      return near(rowFrom(0, desks));
    case 'back':
      return near(rowFrom(last, desks));
    default: {
      const own =
        line || (from < desks.seats ? Math.abs(columnOf(from, desks) - desks.sheriff) + 1 : 0);
      if (!own) throw new Cannot('Em qual fila?');
      const isThere = (one: number, most: number) =>
        Number.isInteger(one) && one >= 0 && one <= most;
      if (!isThere(own, desks.across) || !isThere(desk, last + 1))
        throw new Cannot(`A sala tem ${desks.across} filas de ${last + 1} carteiras.`);
      if (!desk) return lineOf(own, desks);
      const seat = (desk - 1) * desks.across + Math.abs(own - 1 - desks.sheriff);
      if (seat === desks.sheriff)
        throw new Cannot(`A ${seatName(seat, desks)} é a do xerife e fica sempre vazia.`);
      return [seat];
    }
  }
}
const NEXT_TO = { beside: 'ao lado', ahead: 'na frente', behind: 'atrás' } as const;
/** The desks with nobody, the nearest to a seat first. */
function freeFrom(from: number, { seats }: Arrangement, desks: Desks): number[] {
  const away = (seat: number) =>
    Math.hypot(
      rowOf(seat, desks) - rowOf(from, desks),
      columnOf(seat, desks) - columnOf(from, desks),
    );
  const free = seats.flatMap((id, seat) => (id === null && isDesk(seat, desks) ? [seat] : []));
  return from < desks.seats ? free.sort((one, other) => away(one) - away(other)) : free;
}
const isNextTo = (to: SeatMoveV1['to']): to is keyof typeof NEXT_TO => to in NEXT_TO;
const desksOfMove = (move: SeatMoveV1, now: Arrangement, from: number, of: number, desks: Desks) =>
  move.to === 'free' ? freeFrom(from, now, desks) : desksFor(move, from, of, desks);
/** What was not said of a move, as it is asked; null when nothing is missing. */
function lackOf({ who, to, of }: SeatMoveV1): string | null {
  if (!who && to !== 'alphabetical') return 'Quem muda de lugar?';
  if (to === 'swap' && !of) return 'Com quem é a troca?';
  return isNextTo(to) && !of ? 'Perto de quem?' : null;
}

/** The seat a move is to, of the ones it may be: the first with nobody or, when none is, the first. */
function seatFor(
  { to, desk }: SeatMoveV1,
  open: readonly number[],
  now: Arrangement,
  nextTo: string,
): number {
  const free = open.find((seat) => now.seats[seat] === null);
  const seat = free ?? open[0];
  if (seat === undefined && isNextTo(to))
    throw new Cannot(`Não há carteira ${NEXT_TO[to]} de ${nextTo}.`);
  const isFull = to === 'desk' && !desk && free === undefined;
  if (seat === undefined || isFull)
    throw new Cannot('Ali está cheio. Diga a carteira, ou com quem trocar.');
  return seat;
}
/** One more of the moves over the seats as they are by now. Nobody who was just placed gives the place to the next. */
function arranged(
  now: Arrangement,
  move: SeatMoveV1,
  { target, students, desks }: Room,
  first: Arrangement,
  placed: Set<number>,
  isOnly: boolean,
): Arrangement {
  if (move.to === 'alphabetical') return { seats: seated([], students, desks), sharing: [] };
  const named = (ref: string) => students.find((one) => ref === `${target.label}:${one.number}`)!;
  const [who, of] = [named(move.who), move.of ? named(move.of) : null];
  const from = seatOf(now, who.id);
  const there = of ? seatOf(now, of.id) : -1;
  if (of === who) throw new Cannot('São a mesma pessoa. Com quem é a troca?');
  // The place of somebody is the one they had: "a Ana no lugar do Davi e o Davi no da Ana" is one change.
  const isSwap = move.to === 'swap';
  const all = isSwap ? [seatOf(first, of!.id)] : desksOfMove(move, now, from, there, desks);
  if (all.includes(from)) {
    placed.add(from);
    if (!isOnly) return now;
    throw new Cannot(`${refOf(target, who)} já senta na ${seatName(from, desks)}.`);
  }
  const open = isSwap ? all : all.filter((seat) => !placed.has(seat));
  const seat = seatFor(move, open, now, of ? refOf(target, of) : '');
  placed.add(seat);
  // Nobody is left on the seat of another one: whoever is there takes the place of who comes.
  const other = isSwap && seatOf(now, of!.id) === seat ? of!.id : now.seats[seat];
  return other ? swapped(now, who.id, other) : placedAt(now, who.id, seat);
}
/** Who goes where, in words, those who were named first. */
function changeTold(
  before: Arrangement,
  next: Arrangement,
  { target, students, desks }: Room,
  moves: Seat['moves'],
): string {
  const isNamed = (one: Student) =>
    moves.some(({ who }) => who === `${target.label}:${one.number}`);
  const going = students
    .filter(({ id }) => seatOf(before, id) !== seatOf(next, id))
    .sort((one, other) => Number(isNamed(other)) - Number(isNamed(one)));
  const to = ({ id }: Student) => seatName(seatOf(next, id), desks);
  const [one, other] = going;
  const isSwap = going.length === 2 && seatOf(before, one!.id) === seatOf(next, other!.id);
  const goes = (who: Student) => `${refOf(target, who)} vai para a ${to(who)}`;
  if (!isSwap) return `${going.map(goes).join('; ')}.`;
  const names = `${refOf(target, one!)} e ${refOf(target, other!)}`;
  return `${names} trocam de lugar: ${refOf(target, one!)} na ${to(one!)}, ${refOf(target, other!)} na ${to(other!)}.`;
}

/** The seats a question is of. At the back are the last ones with somebody. */
function seatsAsked(move: SeatMoveV1, now: Arrangement, near: number, desks: Desks): number[] {
  const { to, line, desk } = move;
  if (to === 'swap') return [near];
  if (to === 'front') return rowFrom(0, desks);
  if (to === 'back') {
    const rows = now.seats.slice(0, desks.seats).map((id, seat) => (id ? rowOf(seat, desks) : 0));
    return rowFrom(Math.max(...rows), desks);
  }
  return to === 'desk' && !line ? rowFrom(desk - 1, desks) : desksFor(move, 0, near, desks);
}
/** How a place is said, before who sits there; with many seats in it, they come in their order. */
function placeTold(
  { to, line, desk }: SeatMoveV1,
  near: string,
  seat: number,
  desks: Desks,
): string {
  if (isNextTo(to)) return `${capital(NEXT_TO[to])} de ${near}`;
  if (to === 'front') return 'Na frente';
  if (to === 'back') return 'No fundo';
  if (desk && line) return `Na ${seatName(seat, desks)}`;
  if (desk) return `Na ${desk}ª carteira de cada fila`;
  const name = line === 1 ? 'fila da porta' : `${line}ª fila`;
  return `Na ${name}, da frente para o fundo`;
}
/** Who was asked about, in words, and where the page shows them. */
function tellerOf(now: Arrangement, { target, desks }: Room) {
  const nameOfSeat = (one: Student) => seatName(seatOf(now, one.id), desks);
  return {
    sits: (one: Student) => `${refOf(target, one)} senta na ${nameOfSeat(one)}`,
    tell: (line: string, people: readonly Student[]): Told => ({
      line,
      target,
      found: people.map((one) => ({ number: one.number, text: nameOfSeat(one) })),
    }),
  };
}
/** "Quem senta do lado do Davi?", "a Ana senta do lado dele?". */
function placeAsked(
  move: SeatMoveV1,
  { asked, near }: { asked: Student | null; near: Student | null },
  now: Arrangement,
  room: Room,
): Told {
  const { target, students, desks } = room;
  const { tell, sits } = tellerOf(now, room);
  const at = near ? seatOf(now, near.id) : -1;
  const seats = seatsAsked(move, now, at, desks).sort((one, other) => one - other);
  const there = seats.flatMap((seat) => onSeat(now, seat));
  const people = there.flatMap((one) => students.find(({ id }) => id === one) ?? []);
  if (asked) {
    const both = near ? [asked, near] : [asked];
    return tell(`${people.includes(asked) ? 'Sim' : 'Não'}: ${both.map(sits).join('; ')}.`, both);
  }
  const place = placeTold(move, near ? refOf(target, near) : '', seats[0]!, desks);
  if (!people.length) return tell(`${place} não senta ninguém.`, near ? [near] : []);
  const names = together.format(people.map((one) => refOf(target, one)));
  if (move.to === 'desk' && !(move.line && move.desk)) return tell(`${place}: ${names}.`, people);
  return tell(`${place} ${people.length > 1 ? 'sentam' : 'senta'} ${names}.`, people);
}
/** Which desks nobody sits at, line by line from the door. */
function freeTold(now: Arrangement, { target, desks }: Room): Told {
  const lines = Array.from({ length: desks.across }, (_, at) => at + 1).flatMap((line) => {
    const free = lineOf(line, desks).filter((seat) => now.seats[seat] === null);
    const rows = together.format(free.map((seat) => `${rowOf(seat, desks) + 1}ª`));
    const name = line === 1 ? 'fila da porta' : `${line}ª fila`;
    return free.length ? [`${name}, ${rows} carteira`] : [];
  });
  const line = lines.length ? `Vazias: ${lines.join('; ')}.` : 'Nenhuma carteira vazia.';
  return { line, target };
}
/** Who sits there, or where somebody does. */
function askedOf(move: SeatMoveV1, now: Arrangement, room: Room): Told {
  if (move.to === 'free') return freeTold(now, room);
  const named = (ref: string) =>
    room.students.find((one) => ref === `${room.target.label}:${one.number}`) ?? null;
  const [asked, near] = [named(move.who), named(move.of)];
  const isOfRow = move.to === 'front' || move.to === 'back';
  const isOfDesk = move.to === 'desk' && move.line + move.desk > 0;
  if (near || isOfDesk || isOfRow) return placeAsked(move, { asked, near }, now, room);
  if (!asked) throw new Cannot('De que lugar você fala?');
  const { tell, sits } = tellerOf(now, room);
  return tell(`${sits(asked)}.`, [asked]);
}

/** Each one as the page writes them: "O 30", without the class, is of the one that was said or in sight. */
function withClass(action: Seat, label: string): Seat {
  const ref = (who: string) => {
    const said = who.trim().replace(/^\{([^{}|]+)\}$/u, '$1');
    return /^\d{1,2}$/u.test(said) ? `${label}:${said}` : said;
  };
  const moves = action.moves.map((move) => ({ ...move, who: ref(move.who), of: ref(move.of) }));
  return { ...action, moves };
}
/** Of the same class whatever the subject: who each name is of or, when it is of more than one, the question to ask. */
function peopleIn(
  action: Seat,
  said: SchoolClass | null,
  known: Known,
): { target: SchoolClass; doubt?: Told } {
  const names = [...new Set(action.moves.flatMap(({ who, of }) => [who, of]).filter(Boolean))];
  const people = peopleOf(names, said ? { ...known, group: said } : known).map((one) => ({
    ...one,
    found: one.found.filter(({ group }) => !said || group.classId === said.classId),
  }));
  if (people.some(({ found }) => !found.length))
    throw new Cannot(`Esse aluno não é do ${nameOf(said!)}.`);
  const target = said ?? people[0]?.found[0]!.group ?? (known.inSight ? known.group : null);
  if (!target) throw new Cannot('De qual turma?');
  const unsure = people.find(({ found }) => found.length > 1);
  const isOfOne = people.every(({ found }) =>
    found.every(({ group }) => group.classId === target.classId),
  );
  // Whoever may not arrange the class is told so at once, and not only after saying which Davi it is.
  if (isOfOne && !action.asks && !arranges(target)) throw new Cannot(whoArranges(target));
  if (unsure) return { target, doubt: askWho(unsure, action) };
  if (!isOfOne) throw new Cannot('São alunos de turmas diferentes.');
  return { target };
}

/** What comes of it: a map to say yes to, an answer, what has to be asked, or why it cannot be. */
export function seatsTold(asked: Seat, known: Known): Told {
  try {
    const said = asked.class ? groupCalled(asked.class, known) : null;
    const action = withClass(asked, (said ?? known.group).label);
    const { moves, asks } = action;
    if (!moves.length) throw new Cannot('Não entendi o lugar. Diga a carteira ou com quem trocar.');
    const lack = asks ? null : moves.map(lackOf).find(Boolean);
    if (lack) throw new Cannot(lack);
    const { target, doubt } = peopleIn(action, said, known);
    if (doubt) return doubt;
    const students = known.grades[target.id]!;
    const desks = desksOf(target.room);
    const room = { target, students, desks };
    // Of the class in sight somebody may have just been moved by hand.
    const isShown = target.classId === known.group.classId;
    const inSchool = { seats: seated(target.seats, students, desks), sharing: [] };
    const now = (isShown && known.seating) || inSchool;
    if (asks) {
      const told = moves.map((move) => askedOf(move, now, room));
      const found = told.flatMap((one) => one.found ?? []);
      return { line: told.map(({ line }) => line).join(' '), target, found };
    }
    const placed = new Set<number>();
    const next = moves.reduce(
      (seats, move) => arranged(seats, move, room, now, placed, moves.length === 1),
      now,
    );
    const going = students.filter(({ id }) => seatOf(now, id) !== seatOf(next, id));
    const many = going.length;
    if (!many) return { line: `O ${target.label} já está assim.`, target };
    const isSorted = moves.some(({ to }) => to === 'alphabetical');
    const line = isSorted
      ? `O ${target.label} volta à ordem alfabética: ${many} alunos mudam de lugar.`
      : changeTold(now, next, room, moves);
    const found = going.map(({ id, number }) => ({
      number,
      text: seatName(seatOf(next, id), desks),
    }));
    return { line, target, found, plan: { from: now, to: next } };
  } catch (cause) {
    if (cause instanceof Cannot) return { line: cause.message };
    throw cause;
  }
}
