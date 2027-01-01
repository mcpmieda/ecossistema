import { setHead } from './heading';
import { blankFor, mergedIn, unlink } from './merging';
import { all, around, own } from './nodes';
import { bothOf, type Page } from './pages';

/*
 * Nothing of a student in a document, for it to go to somebody else or to be the beginning of another: what the list of the
 * students wrote in it, where that list is, and what the file tells of itself.
 */
/** Takes out of what is written all that the list of the students put there, and a name that was written by hand; in how
 * many places. */
export function cleanWords(pages: readonly Document[], over: readonly Element[]): number {
  const fields = pages.flatMap((page) => mergedIn(page));
  for (const field of fields) unlink(field);
  // What was taken out with the changes being followed is not seen, and is still written there.
  for (const line of over.flatMap(bothOf))
    for (const gone of [...all(line, 'del'), ...all(line, 'moveFrom')]) gone.remove();
  return fields.length + setHead(over, 'student', blankFor('MERGEFIELD NOME'), true);
}

/** What a file tells of itself, and where it says which list fills it. */
export const ABOUT =
  /^(?:\[Content_Types\]\.xml|_rels\/\.rels|docProps\/(?:core|app|custom)\.xml|word\/settings\.xml|word\/_rels\/settings\.xml\.rels)$/u;
/** Word takes the title from the first line, and the titles of its parts from the title. */
const TOLD = new Set(['title', 'subject', 'description', 'keywords', 'category', 'Manager']);
/** Takes out the list, the picture of the first page and what was said of the file; gives the parts that go with them. */
export function cleanAbout(abouts: readonly Page[]): string[] {
  const these = (part: string, name: string) =>
    abouts.filter((one) => one.name === part).flatMap(({ xml }) => all(xml, name));
  const merges = these('word/settings.xml', 'mailMerge');
  const ids = new Set(merges.flatMap((one) => all(one, '*')).map((one) => own(one, 'id')));
  merges.forEach((one) => one.remove());
  const links = [
    ...these('word/_rels/settings.xml.rels', 'Relationship')
      .filter((one) => ids.has(own(one, 'Id')))
      .map((one) => ({ one, from: 'word/' })),
    ...these('_rels/.rels', 'Relationship')
      .filter((one) => own(one, 'Type')?.endsWith('/thumbnail'))
      .map((one) => ({ one, from: '' })),
  ];
  const gone = links
    .filter(({ one }) => own(one, 'TargetMode') !== 'External')
    .map(({ one, from }) => {
      const target = own(one, 'Target') ?? '';
      return target.startsWith('/') ? target.slice(1) : from + target;
    });
  links.forEach(({ one }) => one.remove());
  for (const one of these('[Content_Types].xml', 'Override'))
    if (gone.includes(own(one, 'PartName')?.slice(1) ?? '')) one.remove();
  for (const one of [...these('docProps/core.xml', '*'), ...these('docProps/app.xml', '*')]) {
    const isTitle = one.localName === 'lpstr' && around(one, 'TitlesOfParts') !== null;
    if (isTitle || TOLD.has(one.localName)) one.textContent = '';
  }
  // The ones of the school that tell who may open it stay.
  for (const one of these('docProps/custom.xml', 'property'))
    if (!own(one, 'name')?.startsWith('MSIP_'))
      for (const value of one.children) if (/str$/u.test(value.localName)) value.textContent = '';
  return gone;
}
