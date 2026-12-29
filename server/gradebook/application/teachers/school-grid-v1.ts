import { officialSubjectV1 } from '../../../../shared/student-portal-contracts/official-subjects-v1';

/** The weekly grid of a class, as the Coletor brought it from the Smecel. */
export type ClassGridV1 = {
  readonly classId: number;
  readonly lessons: readonly {
    readonly weekday: number;
    readonly slot: number;
    readonly subject: string;
  }[];
  /** Null: never read. */
  readonly teachers: readonly { subject: string; sourceId: string; name: string }[] | null;
};
export type GridOfferV1 = { readonly subject: string; readonly codes: readonly string[] };

/** The subjects of the class by their official names, each with who teaches it: nobody or two people
 * are something for the school to correct in the Smecel. */
export function offersOfGridV1({ lessons, teachers }: ClassGridV1): GridOfferV1[] {
  const offers = new Map<string, Set<string>>();
  const of = (subject: string) => {
    const name = officialSubjectV1(subject);
    if (!offers.has(name)) offers.set(name, new Set());
    return offers.get(name)!;
  };
  for (const { subject } of lessons) of(subject);
  for (const { subject, sourceId } of teachers ?? []) of(subject).add(sourceId);
  return [...offers]
    .map(([subject, codes]) => ({
      subject,
      codes: [...codes].sort((a, b) => Number(a) - Number(b)),
    }))
    .sort((a, b) => a.subject.localeCompare(b.subject, 'pt-BR'));
}
/** Whose the subject is in the gradebook: with two, whoever already had it, or the first. */
export const holderOfV1 = (codes: readonly string[], now: string | null): string | null =>
  now !== null && codes.includes(now) ? now : (codes[0] ?? null);
