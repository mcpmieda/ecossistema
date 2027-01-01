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
const A = '(?: (?:o|a|os|as|esse|essa|este|esta|meu|minha|um|uma|no|na|do|da|ai|la|pra mim|para mim))*';
const THING = '(?: (?:arquivo|documento|pasta|planilha|apresentacao|slide|foto|imagem|pdf|texto|video))?';
const OF = '(?: (?:chamad[oa]|com (?:o )?nome(?: de)?|de nome|que (?:se )?chama|de|do|da|dos|das))*';
const way = (verbs: string) => new RegExp(`${PLEASE}(?:${verbs})${A}${THING}${OF}${A} (.+)$`, 'u');
const OPENS = way('abr(?:e|ir|a)|mostr(?:a|ar|e)|ver|entr(?:a|ar)');
const SAVES = way('baix(?:a|ar|e)|faz(?:er)? (?:o )?download');
const FINDS = way(
  'procur(?:a|ar|e)|busc(?:a|ar)|ach(?:a|ar|e)|cade|onde (?:esta|ta|fica|foi parar)|encontr(?:a|ar|e)|localiz(?:a|ar|e)',
);
const DROPS = way('exclu(?:i|ir|a)|apag(?:a|ar|ue)|delet(?:a|ar|e)|jog(?:a|ar) fora|remov(?:e|er|a)');
const FOLDER =
  /^(?:(?:robo(?:zinho)?|por favor|pode|me|quero|ai) )*(?:cri(?:a|ar|e)|faz(?:er)?|nova|abre)(?: (?:uma|a|outra|nova|ai|aqui))* ?pasta(?: nova)?(?: (?:chamada|com (?:o )?nome(?: de)?|de nome|que se chama|para|pra|de|do|da|dos|das))* (.+)$/u;
const BIN = /^(?:(?:abr|mostr|ver|vai|ir)\w*(?: (?:a|para|pra|na|minha))* )?(?:minha )?lixeira$/u;
const SHARED =
  /^(?:(?:abr|mostr|ver|vai|ir)\w*(?: (?:os|o|para|pra|nos))* )?(?:arquivos )?compartilhados(?: comigo)?$|^(?:o que )?(?:me )?enviaram (?:pra|para) mim$/u;
const TOP =
  /^(?:(?:abr|mostr|ver|vai|ir|volt)\w*(?: (?:a|os|para|pra|nos|ate|o))* )?(?:meus arquivos|minha pasta|inicio da nuvem)$/u;
const UP =
  /^(?:(?:volt|sob|sai)\w*(?: (?:uma?|a|da|dessa|desta|para|pra|na))* )(?:pasta(?: (?:de cima|anterior|de antes))?)$/u;
const WHAT = /^(?:o que (?:tem|ha)|quais? (?:sao )?(?:os )?arquivos(?: tem)?|quant[oa]s (?:arquivos|itens|pastas|coisas)(?: tem)?)(?: (?:eu|tenho|tem|ha|ai|aqui|dentro|nessa|nesta|na|pasta|dela))*$/u;

/** The ones in the list that have all of these words; of several, the one that is called only so. */
function called(items: readonly CloudItemV1[], text: string): number[] {
  const wanted = wordsOf(text);
  if (!wanted.length) return [];
  const names = items.map(({ name, kind }) =>
    wordsOf(kind === 'folder' ? name : splitNameV1(name)[0]),
  );
  const whole = names.flatMap((words, at) => (words.join() === wanted.join() ? [at + 1] : []));
  if (whole.length === 1) return whole;
  return names.flatMap((words, at) => (wanted.every((word) => words.includes(word)) ? [at + 1] : []));
}
/** With more than these in doubt the teacher looks at the list. */
const FEW = 4;

/** What was asked, when it is clear; null when it takes more than the page knows. */
export function orderIn(text: string, items: readonly CloudItemV1[]): CloudOrderV1 | null {
  const said = wordsOf(fluent(text)).join(' ');
  if (BIN.test(said)) return { do: 'go', to: 'bin' };
  if (SHARED.test(said)) return { do: 'go', to: 'shared' };
  if (TOP.test(said)) return { do: 'go', to: 'top' };
  if (UP.test(said)) return { do: 'go', to: 'up' };
  if (WHAT.test(said)) {
    const folders = items.filter(({ kind }) => kind === 'folder').length;
    const files = items.length - folders;
    const many = (count: number, one: string) => `${count} ${one}${count === 1 ? '' : 's'}`;
    return {
      do: 'say',
      line: items.length ? `${many(folders, 'pasta')} e ${many(files, 'arquivo')} aqui.` : 'Nada aqui ainda.',
    };
  }
  const asked = (one: RegExp) => one.exec(said)?.[1];
  const [opens, saves, drops] = [asked(OPENS), asked(SAVES), asked(DROPS)];
  const wanted = opens ?? saves ?? drops;
  if (wanted) {
    const found = called(items, wanted);
    if (found.length === 1) {
      if (opens) return { do: 'open', n: found[0]! };
      return saves ? { do: 'save', n: found } : { do: 'drop', n: found };
    }
    if (found.length && found.length <= FEW) {
      const verb = opens ? 'Abrir' : saves ? 'Baixar' : 'Excluir';
      const names = found.map((n) => items[n - 1]!.name);
      return { do: 'ask', line: `Qual deles?`, choices: names.map((name) => `${verb} ${name}`) };
    }
    return null;
  }
  const searched = asked(FINDS);
  // "Cadê o 7A que não entregou" asks of something else: a name is short.
  if (searched && searched.split(' ').length <= 5) return { do: 'find', text: searched };
  const folder = FOLDER.exec(said)?.[1];
  if (folder && folder.split(' ').length <= 6) return { do: 'folder', name: spelled(text, folder) };
  return null;
}
/** Words as the teacher wrote or said them, with their accents, from how they were compared. */
function spelled(text: string, words: string): string {
  const original = fluent(text).match(/[\p{L}\d]+/gu) ?? [];
  const many = words.split(' ').length;
  const same = original.slice(-many);
  const name = wordsOf(same.join(' ')).join(' ') === words ? same.join(' ') : words;
  return name.charAt(0).toLocaleUpperCase('pt-BR') + name.slice(1);
}

const OF_FILES =
  /\b(?:arquivos?|pastas?|documentos?|planilhas?|slides?|apresentac(?:ao|oes)|pdfs?|word|excel|power ?point|lixeira|onedrive|nuvem|renome\w*|baix(?:a|ar)|download)\b/u;
/** Whether it is of the files for sure: with the class around, the robot hears everybody. */
export const isOfFiles = (text: string, items: readonly CloudItemV1[]) =>
  orderIn(text, items) !== null || OF_FILES.test(plainV1(text));
/** Whether it may be: "abre a prova do 7A", with the files on the page, is not of the grades. */
export const mayBeOfFiles = (text: string, items: readonly CloudItemV1[]) => {
  const said = wordsOf(fluent(text)).join(' ');
  return isOfFiles(text, items) || [OPENS, SAVES, FINDS, DROPS].some((one) => one.test(said));
};
