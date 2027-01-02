import { plainV1 } from '../../../../shared/teachers/names-v1';
import { fluent } from '../speech';
import { either } from '../wordings';

/*
 * The yes and the no to the new activity that waits in its card, and nothing else: what changes in it is for Claude.
 */
const SAVE = new RegExp(
  `^(?:(?:${either(
    'sim ok isso certo esta ta tudo agora entao pode quero claro exato ah bom e pra para mim',
  )}) )*(?:${[
    'sim|ok|certo|correto|isso|isso ai|mesmo|pode|claro|exato|exatamente|perfeito|beleza|positivo|aham|uhum|fechado|com certeza',
    'pode ser|tudo bem|ta bom|ta otimo|sem problema|nao tem problema|confirm(?:a|ar|o|ado)|(?:grav|salv|cri)(?:a|ar|e|ou|ei)',
  ].join(
    '|',
  )})(?: (?:tudo|ela|isso|assim|mesmo|ai|agora|sim|pode|gravar|(?:a|essa) atividade|por favor|robo))*$`,
  'u',
);
const DROP = new RegExp(
  `^(?:(?:nao|pode|quero|entao|agora|melhor) )*(?:${[
    'cancel(?:a|ar|e)|descart(?:a|ar|e)|esquec(?:e|a|er)|desist(?:o|i|ir)|fech(?:a|ar|e)|apag(?:a|ar|ue)|exclu(?:i|ir|a)',
    'deixa(?: isso)? (?:pra|para) la|nao quero(?: mais)?',
  ].join('|')})(?: (?:tudo|isso|ela|mais|(?:a|essa) atividade|o cartao|por favor|robo))*$`,
  'u',
);
/** A whole answer to whether it may go: to save it or to give it up. Only as it was first heard: "não grava" may also have
 * been "grava". */
export function replyIn(text: string): 'save' | 'drop' | null {
  const wanted = plainV1(fluent(text))
    .replace(/[^a-z\d]+/gu, ' ')
    .trim();
  if (DROP.test(wanted)) return 'drop';
  return SAVE.test(wanted) ? 'save' : null;
}
