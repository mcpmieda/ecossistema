import {
  splitNameV1,
  type CloudItemV1,
  type CloudOrderV1,
} from '../../../../shared/teachers/cloud-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import { fluent } from '../../home/speech';
import { askedIn, bareOf, nameIn } from './asks';

/*
 * What the page understands of a request about the files by itself, at once and for nothing. Only what is said whole,
 * of something that is there, and of one thing alone: anything else goes to Claude.
 */
const wordsOf = (text: string): string[] => plainV1(text).match(/[a-z\d]+/gu) ?? [];
const way = (verbs: string) => new RegExp(`^(?:${verbs}) (.+)$`, 'u');
const OPENS = way('abr(?:e|ir|a)|mostr(?:a|ar|e)|ver|entr(?:a|ar)(?: n[ao])?');
const SAVES = way(
  '(?:baix|descarreg|pux)[a-z]*|faz(?:er)? (?:o )?download(?: d[aeo]s?)?|salv(?:a|ar|e)',
);
const FINDS = way(
  'procur(?:a|ar|e)|busc(?:a|ar)|ach(?:a|ar|e)|cade|onde (?:esta|ta|fica|foi parar)|encontr(?:a|ar|e)|localiz(?:a|ar|e)',
);
const DROPS = way(
  'exclu(?:i|ir|a)|apag(?:a|ar|ue)|delet(?:a|ar|e)|jog(?:a|ar) fora|remov(?:e|er|a)',
);
const WHO = way(
  'quem (?:foi que |que )?(?:mandou|enviou|colocou|botou|pos|mudou|mexeu(?: n[ao])?|alterou|fez|compartilhou|subiu)|de quem(?: e| foi)?',
);
const WHO_DID = / (?:foi (?:mudad|alterad|enviad|mandad|colocad|feit)[oa] por|e de) quem$/u;
/** A whole request, in any of these ways. */
const whole = (...ways: string[]) => new RegExp(`^(?:${ways.join('|')})$`, 'u');
const GOES = (words: string) => `(?:(?:abr|mostr|ver|vai|ir|volt)[a-z]*(?: (?:${words}))* )?`;
const MAKES = 'cri(?:a|ar|e)|faz(?:er)?|nova|abre';
const NAMED = 'chamada|com (?:o )?nome(?: de)?|de nome|que se chama|para|pra|d[aeo]s?';
const FOLDER = new RegExp(
  `^(?:${MAKES})(?: (?:uma|a|outra|nova))* ?pasta(?: nova)?(?: (?:${NAMED}))* (.+)$`,
  'u',
);
const BIN = whole(`${GOES('a|para|pra|na|minha')}(?:minha )?lixeira`);
const SHARED = whole(
  `${GOES('os|o|para|pra|nos')}(?:arquivos )?compartilhados(?: comigo)?`,
  '(?:o que )?(?:me )?enviaram (?:pra|para) mim',
);
const TOP = whole(
  `${GOES('a|os|para|pra|nos|ate|o')}(?:meus arquivos|minha pasta|inicio da nuvem)`,
);
const UP = whole(
  '(?:volt|sob|sai)[a-z]*(?: (?:uma?|a|da|dessa|desta|para|pra|na))* pasta(?: (?:de cima|anterior|de antes))?',
);
const WHAT = whole(
  [
    '(?:o que (?:tem|ha)',
    'quais? (?:sao )?(?:os )?arquivos(?: tem)?',
    'quant[oa]s (?:arquivos|itens|pastas|coisas)(?: tem)?)',
  ].join('|') + '(?: (?:eu|tenho|tem|ha|ai|aqui|dentro|nessa|nesta|na|pasta|dela))*',
);
const PLACES: readonly (readonly [way: RegExp, to: Extract<CloudOrderV1, { do: 'go' }>['to']])[] = [
  [BIN, 'bin'],
  [SHARED, 'shared'],
  [TOP, 'top'],
  [UP, 'up'],
];

/** What is said in letters and written in numbers: "terceiro trimestre" is the 3º TRI of a name. */
const WRITTEN: Readonly<Record<string, string>> = {
  primeiro: '1',
  primeira: '1',
  segundo: '2',
  segunda: '2',
  terceiro: '3',
  terceira: '3',
  quarto: '4',
  quarta: '4',
  sexto: '6',
  setimo: '7',
  oitavo: '8',
  nono: '9',
  trimestre: 'tri',
  bimestre: 'bim',
};
/** "As prova" is of the Provas. */
const oneOf = (word: string) => WRITTEN[word] ?? (word.length > 3 ? word.replace(/s$/u, '') : word);
/** The ones in the list that have all of these words; of several, the one that is called only so. */
function called(items: readonly CloudItemV1[], text: string): number[] {
  const wanted = wordsOf(text).map(oneOf);
  if (!wanted.length) return [];
  const names = items.map(({ name, kind }) =>
    wordsOf(kind === 'folder' ? name : splitNameV1(name)[0]).map(oneOf),
  );
  const whole = names.flatMap((words, at) => (words.join() === wanted.join() ? [at + 1] : []));
  if (whole.length === 1) return whole;
  return names.flatMap((words, at) =>
    wanted.every((word) => words.includes(word)) ? [at + 1] : [],
  );
}
/** What goes between the words of a name, and may be left out as it is said. */
const SMALL = new Set([
  'a',
  'o',
  'as',
  'os',
  'e',
  'de',
  'da',
  'do',
  'das',
  'dos',
  'em',
  'na',
  'no',
  'para',
]);
const nameOf = ({ name, kind }: CloudItemV1) =>
  wordsOf(bareOf(wordsOf(kind === 'folder' ? name : splitNameV1(name)[0]).join(' ')))
    .map(oneOf)
    .filter((word) => !SMALL.has(word));
/** Whether one of the list was called by its name, all of it, and none of the others was: then it is sure. */
export function isNamedIn(
  text: string,
  item: CloudItemV1,
  others: readonly CloudItemV1[],
): boolean {
  const said = new Set(wordsOf(bareOf(wordsOf(fluent(text)).join(' '))).map(oneOf));
  const isSaid = (words: readonly string[]) =>
    words.length > 0 && words.every((one) => said.has(one));
  const own = nameOf(item);
  if (!isSaid(own)) return false;
  return others.every((other) => {
    const words = nameOf(other);
    // "Prova" is said in "a prova do 7B", which is the one that is meant.
    return !isSaid(words) || (words.length < own.length && words.every((one) => own.includes(one)));
  });
}
const many = (count: number, one: string) => `${count} ${one}${count === 1 ? '' : 's'}`;
function countLine(items: readonly CloudItemV1[]): string {
  if (!items.length) return 'Nada aqui ainda.';
  const folders = items.filter(({ kind }) => kind === 'folder').length;
  return `${many(folders, 'pasta')} e ${many(items.length - folders, 'arquivo')} aqui.`;
}
/** What is done with one thing of the list: how it is asked, its name on a card and the order. */
const OF_ONE: readonly (readonly [
  way: RegExp,
  verb: string,
  orderOf: (n: number) => CloudOrderV1,
])[] = [
  [OPENS, 'Abrir', (n) => ({ do: 'open', n })],
  [SAVES, 'Baixar', (n) => ({ do: 'save', n: [n] })],
  [DROPS, 'Excluir', (n) => ({ do: 'drop', n: [n] })],
  [WHO, 'Quem enviou', (n) => ({ do: 'who', n })],
];
const PLACES_IN_LIST = ['primeir', 'segund', 'terceir', 'quart', 'quint', 'sext', 'setim', 'oitav'];
const KIND = '(?: (?:arquivo|documento|item|pasta|da lista|daqui|dessa pasta))*';
const IN_LIST = new RegExp(
  `^(?:[oa] )?(?:(${PLACES_IN_LIST.join('|')})[oa]|(ultim)[oa])${KIND}$`,
  'u',
);
const NEWEST =
  /^(?:[oa] )?(?:(?:arquivo |documento )?mais (?:nov[oa]|recente)|ultim[oa](?: (?:arquivo|documento|coisa|que))* (?:mexi|mudei|salvei|fiz|editei|abri|enviei|mandei|botei|coloquei|subi|baixei|trabalhei)(?: n(?:ele|ela|isso))?)$/u;
/** "O segundo", "o último que eu mexi": by the place in the list, or by when it was changed. */
function inPlace(words: string, items: readonly CloudItemV1[]): number | null {
  const [found, nth] = IN_LIST.exec(words) ?? [];
  if (found) return (nth ? PLACES_IN_LIST.indexOf(nth) : items.length - 1) + 1;
  if (!NEWEST.test(words)) return null;
  const files = items.filter(({ kind }) => kind === 'file');
  const newest = files.reduce<CloudItemV1 | undefined>(
    (last, one) => (!last || one.changedAt > last.changedAt ? one : last),
    undefined,
  );
  return newest ? items.indexOf(newest) + 1 : null;
}
const MOVES =
  /^(?:(?:mand|mov|lev|coloc|bot|po[er]|guard|pass|jog|transfer)[a-z]*) (?:(.+?) )?(?:para|pra|na|no|dentro da) (?:a )?pasta (?:(?:chamada|d[aeo]s?) )*(.+)$/u;
const NAMES =
  /^(?:renome(?:ia|ie|ar)|(?:mud|troc|alter)(?:a|ar|e) o nome) (?:d[aeo]s? )?(.+?) (?:para|pra|por|como) (.+)$/u;
/** With more than these in doubt the teacher looks at the list. */
const FEW = 4;
/** A name is short: with more words, something else is asked. */
const LONGEST = { search: 5, folder: 6, name: 8 };
const isShort = (words: string | undefined, most: number): words is string =>
  words !== undefined && words.split(' ').length <= most;

/** What is at hand besides the list. */
export type AtHand = {
  /** The one that is open over the page or the ones that are chosen, by their places in the list. */
  readonly picked: readonly number[];
  /** The names of the folders the school shows to every teacher. */
  readonly everybody: readonly string[];
};
const NOTHING: AtHand = { picked: [], everybody: [] };

/** Which ones are told. */
type Which = (words: string) => readonly number[];
/** Of the folder of everybody, a whole folder and the bin. */
function ofAsked(
  said: string,
  items: readonly CloudItemV1[],
  { picked, everybody }: AtHand,
  which: Which,
): CloudOrderV1 | null {
  const asked = askedIn(
    said,
    everybody.map((name) => wordsOf(name).join(' ')),
  );
  if (asked?.do === 'give') {
    const { do: what, name, ...of } = asked;
    const given = which(name);
    return given.length ? { do: what, n: [...given], ...of } : null;
  }
  if (asked?.do !== 'save-all') return asked;
  // "Essa pasta" is the one that is chosen or, without one, the one that is open.
  const isOfChosen = picked.every((n) => items[n - 1]!.kind === 'folder');
  return { do: 'save', n: isOfChosen ? [...picked] : [] };
}
/** Of one of the list; undefined when it is of none of these. */
function ofOne(
  said: string,
  items: readonly CloudItemV1[],
  which: Which,
): CloudOrderV1 | null | undefined {
  const whose = said.replace(WHO_DID, '');
  const wanted = whose === said ? said : `de quem ${whose}`;
  const [way, verb, orderOf] = OF_ONE.find(([one]) => one.test(wanted)) ?? [];
  if (!way) return undefined;
  const words = way.exec(wanted)![1]!;
  const place = inPlace(words, items);
  const found = place ? [place] : which(words);
  if (found.length === 1) return orderOf!(found[0]!);
  if (!found.length || found.length > FEW) return null;
  const choices = found.map((n) => `${verb} ${items[n - 1]!.name}`);
  return { do: 'ask', line: 'Qual deles?', choices };
}
/** What was asked, when it is clear; null when it takes more than the page knows. */
export function orderIn(
  text: string,
  items: readonly CloudItemV1[],
  hand: AtHand = NOTHING,
): CloudOrderV1 | null {
  const said = bareOf(wordsOf(fluent(text)).join(' '));
  /** The ones at hand or the ones with that name, only folders when it says so. */
  const which: Which = (words) => {
    const name = nameIn(words);
    if (!name) return hand.picked;
    const found = called(items, name);
    const folders = found.filter((n) => items[n - 1]!.kind === 'folder');
    return folders.length && /^(?:\S+ )?pastas? /u.test(words) ? folders : found;
  };
  const place = PLACES.find(([way]) => way.test(said));
  if (place) return { do: 'go', to: place[1] };
  const asked = ofAsked(said, items, hand, which);
  if (asked) return asked;
  if (WHAT.test(said)) return { do: 'say', line: countLine(items) };
  const moved = MOVES.exec(said);
  if (moved) {
    const some = which(moved[1] ?? '');
    const into = called(items, moved[2]!).filter((n) => items[n - 1]!.kind === 'folder');
    return some.length === 1 && into.length === 1 && some[0] !== into[0]
      ? { do: 'move', n: [...some], into: into[0]!, up: false, folder: '' }
      : null;
  }
  const renamed = NAMES.exec(said);
  if (renamed) {
    // "O nome dele".
    const some = which(renamed[1]!.replace(/^d(?=el[ea]|iss|ess|est)/u, ''));
    return some.length === 1 && isShort(renamed[2], LONGEST.name)
      ? { do: 'name', n: some[0]!, name: spelled(text, renamed[2]) }
      : null;
  }
  const one = ofOne(said, items, which);
  if (one !== undefined) return one;
  const searched = FINDS.exec(said)?.[1];
  const name = searched && (nameIn(searched) || searched);
  if (isShort(name || undefined, LONGEST.search)) return { do: 'find', text: name! };
  const folder = FOLDER.exec(said)?.[1];
  return isShort(folder, LONGEST.folder) ? { do: 'folder', name: spelled(text, folder) } : null;
}
/** What is to be opened and is not in the list, by its name: it may be in another folder. */
export function soughtIn(text: string): string | null {
  const said = bareOf(wordsOf(fluent(text)).join(' '));
  const name = nameIn(OPENS.exec(said)?.[1] ?? '');
  if (!isShort(name || undefined, LONGEST.search)) return null;
  const inNumbers = (word: string) => (/^\d$/u.test(WRITTEN[word] ?? '') ? WRITTEN[word]! : word);
  return name.split(' ').map(inNumbers).join(' ');
}
/** The ones with that name, by their places in the list. */
export const calledIn = (items: readonly CloudItemV1[], name: string) => called(items, name);
/** Words as the teacher wrote or said them, with their accents, from how they were compared. */
function spelled(text: string, words: string): string {
  const original = fluent(text).match(/[\p{L}\d]+/gu) ?? [];
  const many = words.split(' ').length;
  const same = original.slice(-many);
  const name = wordsOf(same.join(' ')).join(' ') === words ? same.join(' ') : words;
  return name.charAt(0).toLocaleUpperCase('pt-BR') + name.slice(1);
}

const OF_FILES = new RegExp(
  String.raw`\b(?:${[
    'arquivos?|pastas?|documentos?|planilhas?|slides?|apresentac(?:ao|oes)|pdfs?|word|excel|power ?point',
    String.raw`lixeira|onedrive|nuvem|renome\w*|baix(?:a|ar)|download`,
  ].join('|')})\b`,
  'u',
);
/** Whether it is of the files for sure: with the class around, the robot hears everybody. */
export const isOfFiles = (text: string, items: readonly CloudItemV1[], hand?: AtHand) =>
  orderIn(text, items, hand) !== null || OF_FILES.test(plainV1(text));
/** What is of the other pages, also while the files are on this one: "mostra as notas do 7B", "abre o 7A". */
const OF_CLASSES =
  /\b(?:notas?|faltas?|frequencia|alun[oa]s?|turmas?|mapa|salas?|aulas?|horarios?|reserv[a-z]*|projetor|medias?|ocorrencias?)\b|^\S+ (?:[oa] )?\d[a-h]$/u;
/** Whether it may be: "abre a prova do 7A", with the files on the page, is not of the grades. */
export const mayBeOfFiles = (text: string, items: readonly CloudItemV1[], hand?: AtHand) => {
  if (isOfFiles(text, items, hand)) return true;
  const said = bareOf(wordsOf(fluent(text)).join(' '));
  return !OF_CLASSES.test(said) && [OPENS, SAVES, FINDS, DROPS].some((one) => one.test(said));
};
