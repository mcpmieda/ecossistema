import { many, refOf } from '../measures';
import type { Person } from './drawn';
import type { Choice } from './pieces';

/** Everybody that is drawn, as they are on the page: "{6D:30}". */
export const shownIn = (people: readonly Pick<Person, 'group' | 'student'>[]): string[] => [
  ...new Set(people.map(({ group, student }) => refOf(group, student))),
];
/** "Só o 6A, 4 alunos." */
export const onlyText = ({ say, who }: Pick<Choice, 'say' | 'who'>) =>
  `Só ${say}, ${many(who.length, 'aluno')}.`;
