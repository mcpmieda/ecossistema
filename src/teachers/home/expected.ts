import { SCHOOL } from '../school';
import type { Known } from './answers';

/** What may be said, as the page understands it best: whoever writes it down takes after it. The names are
 * of the class in sight, and the last lines weigh the most. */
export function expectedWords({ group, inSight, grades, termOf }: Known): string {
  const { parts, parallel } = termOf(group.id);
  const labels = [...new Set(SCHOOL.classes.map(({ label }) => label))];
  const people = inSight ? grades[group.id]! : [];
  const names = [...new Set(people.map(({ name }) => name.split(' ')[0]!))];
  const own = [...parts, ...(parallel ? [parallel] : [])].map(({ name }) => name);
  return [
    names.length && `Alunos: ${names.join(', ')}.`,
    `Avaliações: ${own.join(', ')}. Turmas: ${labels.join(', ')}.`,
    `Abre o ${labels[0]}. Quem está abaixo da média no ${labels.at(-1)}? O número 12 tirou 7,5 e o 4 não fez.`,
  ]
    .filter(Boolean)
    .join(' ');
}
