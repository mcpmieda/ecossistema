import type { Known } from './answers';

/** The names of the class in sight: what whoever writes down what is said could not guess. Nothing else goes.
 * Over a noise it writes the examples it was given as if they had been said, and one of them was a grade. */
export function expectedWords({ group, inSight, grades }: Known): string {
  const people = inSight ? grades[group.id]! : [];
  const names = [...new Set(people.map(({ name }) => name.split(' ')[0]!))];
  return names.length ? `Alunos: ${names.join(', ')}.` : '';
}
