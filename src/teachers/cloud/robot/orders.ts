import {
  splitNameV1,
  type CloudItemV1,
  type CloudOrderV1,
} from '../../../../shared/teachers/cloud-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import { fluent } from '../../home/speech';

/*
 * What the page understands of a request about the files by itself, at once and for nothing. Only what is said whole,
 * of something that is there, and of one thing alone: anything else goes to Claude.
 */
const wordsOf = (text: string): string[] => plainV1(text).match(/[a-z\d]+/gu) ?? [];
const PLEASE =
  '^(?:(?:robo(?:zinho)?|por favor|ei|oi|ai|pode|voce|me|pra mim|quero|queria|preciso|vamos|entao|agora) )*';
const A =
  '(?: (?:o|a|os|as|esse|essa|este|esta|meu|minha|um|uma|no|na|do|da|ai|la|pra mim|para mim))*';
const THING =
  '(?: (?:arquivo|documento|pasta|planilha|apresentacao|slide|foto|imagem|pdf|texto|video))?';
const OF =
  '(?: (?:chamad[oa]|com (?:o )?nome(?: de)?|de nome|que (?:se )?chama|de|do|da|dos|das))*';
const way = (verbs: string) => new RegExp(`${PLEASE}(?:${verbs})${A}${THING}${OF}${A} (.+)$`, 'u');
const OPENS = way('abr(?:e|ir|a)|mostr(?:a|ar|e)|ver|entr(?:a|ar)');
const SAVES = way('baix(?:a|ar|e)|faz(?:er)? (?:o )?download');
const FINDS = way(
  'procur(?:a|ar|e)|busc(?:a|ar)|ach(?:a|ar|e)|cade|onde (?:esta|ta|fica|foi parar)|encontr(?:a|ar|e)|localiz(?:a|ar|e)',
);
const DROPS = way(
  'exclu(?:i|ir|a)|apag(?:a|ar|ue)|delet(?:a|ar|e)|jog(?:a|ar) fora|remov(?:e|er|a)',
);
/** A whole request, in any of these ways. */
const whole = (...ways: string[]) => new RegExp(`^(?:${ways.join('|')})$`, 'u');
const GOES = (words: string) => `(?:(?:abr|mostr|ver|vai|ir|volt)[a-z]*(?: (?:${words}))* )?`;
const FOLDER = new RegExp(
  `${PLEASE}(?:cri(?:a|ar|e)|faz(?:er)?|nova|abre)(?: (?:uma|a|outra|nova|ai|aqui))* ?pasta(?: nova)?(?: (?:chamada|com (?:o )?nome(?: de)?|de nome|que se chama|para|pra|de|do|da|dos|das))* (.+)$`,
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

/** The ones in the list that have all of these words; of several, the one that is called only so. */
function called(items: readonly CloudItemV1[], text: string): number[] {
  const wanted = wordsOf(text);
  if (!wanted.length) return [];
  const names = items.map(({ name, kind }) =>
    wordsOf(kind === 'folder' ? name : splitNameV1(name)[0]),
  );
  const whole = names.flatMap((words, at) => (words.join() === wanted.join() ? [at + 1] : []));
  if (whole.length === 1) return whole;
  return names.flatMap((words, at) =>
    wanted.every((word) => words.includes(word)) ? [at + 1] : [],
  );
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
];
/** With more than these in doubt the teacher looks at the list. */
const FEW = 4;
/** A name is short: with more words, something else is asked. */
const LONGEST = { search: 5, folder: 6 };
const isShort = (words: string | undefined, most: number): words is string =>
  words !== undefined && words.split(' ').length <= most;

/** What was asked, when it is clear; null when it takes more than the page knows. */
export function orderIn(text: string, items: readonly CloudItemV1[]): CloudOrderV1 | null {
  const said = wordsOf(fluent(text)).join(' ');
  const place = PLACES.find(([way]) => way.test(said));
  if (place) return { do: 'go', to: place[1] };
  if (WHAT.test(said)) return { do: 'say', line: countLine(items) };
  for (const [way, verb, orderOf] of OF_ONE) {
    const wanted = way.exec(said)?.[1];
    if (wanted === undefined) continue;
    const found = called(items, wanted);
    if (found.length === 1) return orderOf(found[0]!);
    if (!found.length || found.length > FEW) return null;
    const choices = found.map((n) => `${verb} ${items[n - 1]!.name}`);
    return { do: 'ask', line: 'Qual deles?', choices };
  }
  const searched = FINDS.exec(said)?.[1];
  if (isShort(searched, LONGEST.search)) return { do: 'find', text: searched };
  const folder = FOLDER.exec(said)?.[1];
  return isShort(folder, LONGEST.folder) ? { do: 'folder', name: spelled(text, folder) } : null;
}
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
export const isOfFiles = (text: string, items: readonly CloudItemV1[]) =>
  orderIn(text, items) !== null || OF_FILES.test(plainV1(text));
/** Whether it may be: "abre a prova do 7A", with the files on the page, is not of the grades. */
export const mayBeOfFiles = (text: string, items: readonly CloudItemV1[]) => {
  const said = wordsOf(fluent(text)).join(' ');
  return isOfFiles(text, items) || [OPENS, SAVES, FINDS, DROPS].some((one) => one.test(said));
};
