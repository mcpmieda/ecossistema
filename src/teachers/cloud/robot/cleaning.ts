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
/** All of these in one of the parts. */
const inPart = (abouts: readonly Page[], part: string, name: string) =>
  abouts.filter((one) => one.name === part).flatMap(({ xml }) => all(xml, name));
/** Takes out the list, and the picture of the first page; gives the parts that go with them. */
function unlinkParts(abouts: readonly Page[]): string[] {
  const merges = inPart(abouts, 'word/settings.xml', 'mailMerge');
  const ids = new Set(merges.flatMap((one) => all(one, '*')).map((one) => own(one, 'id')));
  const lists = inPart(abouts, 'word/_rels/settings.xml.rels', 'Relationship').filter((one) =>
    ids.has(own(one, 'Id')),
  );
  const pictures = inPart(abouts, '_rels/.rels', 'Relationship').filter((one) =>
    own(one, 'Type')?.endsWith('/thumbnail'),
  );
  const partOf = (from: string) => (link: Element) => {
    const target = own(link, 'Target') ?? '';
    if (own(link, 'TargetMode') === 'External') return [];
    return [target.startsWith('/') ? target.slice(1) : from + target];
  };
  const gone = [...lists.flatMap(partOf('word/')), ...pictures.flatMap(partOf(''))];
  const types = inPart(abouts, '[Content_Types].xml', 'Override').filter((one) =>
    gone.includes(own(one, 'PartName')?.slice(1) ?? ''),
  );
  for (const one of [...merges, ...lists, ...pictures, ...types]) one.remove();
  return gone;
}
/** Takes out of a file what it tells of itself and of whom it was made for; gives the parts that go out of it. */
export function cleanAbout(abouts: readonly Page[]): string[] {
  const told = ['docProps/core.xml', 'docProps/app.xml']
    .flatMap((part) => inPart(abouts, part, '*'))
    .filter(
      (one) =>
        TOLD.has(one.localName) ||
        (one.localName === 'lpstr' && around(one, 'TitlesOfParts') !== null),
    );
  // The ones of the school that tell who may open it stay.
  const others = inPart(abouts, 'docProps/custom.xml', 'property')
    .filter((one) => !own(one, 'name')?.startsWith('MSIP_'))
    .flatMap((one) => [...one.children])
    .filter(({ localName }) => localName.endsWith('str'));
  for (const one of [...told, ...others]) one.textContent = '';
  return unlinkParts(abouts);
}
