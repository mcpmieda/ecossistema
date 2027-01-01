import {
  CLOUD_BIN_DAYS_V1,
  CLOUD_ZIP_FILES_V1,
  type CloudOrderV1,
} from '../../../../shared/teachers/cloud-v1';
import { ZIP_LIMIT } from '../saving';

/*
 * What is asked of the folder of everybody, of a whole folder and of the bin, as people say it: in plain words, without
 * accents. What only goes around a request is taken out first. What changes something is then taken whole, and with
 * anything else in it is not for here; what only shows may have more around it.
 */
const AROUND = new RegExp(
  String.raw`\b(?:${[
    'robo(?:zinho)?|por favor|por gentileza|faz favor|entao|olha|tipo|assim|ne|hein|viu|eh?|ah|oi|ei|ai|la|aqui',
    '(?:pra|para) mim|(?:sera que|tem como|sabe(?:ria)?|diz(?:er)?|meu deus)|me|pode(?:ria)?|consegue|voce|vc|eu|vamos',
    'quero|queria|gostaria de|preciso|agora|ligeiro|rapid(?:o|inho)|ajudar? a|por ultimo|de uma vez',
    'no (?:meu )?(?:computador|celular|pc|notebook)|que (?:eu )?vou .*$',
  ].join('|')})\b`,
  'gu',
);
/** "O 7º A" is written 7A in the name of a file. */
const GRADES: Readonly<Record<string, number>> = { sexto: 6, setimo: 7, oitavo: 8, nono: 9 };
/** "A gincana, manda ela para todos": what it is about comes first, and is put in its place. */
const TURNED = /^(.+?) ((?:quem (?:foi que )?)?[a-z]+) n?el[ea]s?\b(.*)$/u;
/** What is asked, with nothing around it. */
export const bareOf = (said: string): string =>
  said
    .replace(/\b(sexto|setimo|oitavo|nono)(?: ano)? ([a-h])\b/gu, (_, year: string, letter) =>
      [GRADES[year], letter].join(''),
    )
    .replace(AROUND, ' ')
    .replace(/ +/gu, ' ')
    .trim()
    .replace(TURNED, '$2 $1$3');

const TEACHERS = '(?:outros )?(?:professor(?:es)?|profs?|colegas?)';
const ALL = `(?:todos(?: (?:os )?${TEACHERS})?|todo mundo|geral|(?:a )?escola (?:toda|inteira)|(?:os )?${TEACHERS})`;
/** The folder the school shows to every teacher, in any of the ways it is called. */
const EVERYBODY = `(?:nuvem (?:d[aeo]s? |pr[ao]s? )?(?:${ALL}|escola)|pasta (?:que )?(?:compartilhada com |d[aeo]s? |pr[ao]s? |para )?(?:${ALL}|escola|coletiva|compartilhada)|(?:pasta )?(?:onde|que) ${ALL} (?:tudo )?(?:ve|enxerga|olha|acessa))`;
const whole = (words: string) => new RegExp(`^(?:${words})$`, 'u');
const within = (words: string) => new RegExp(words, 'u');

const TO_ALL = [
  whole(
    `(?:(?:abr|mostr|ver|vai|ir|entr|volt|lev|acess|cade|onde)[a-z]* (?:esta |ta |fica )?)?(?:(?:[ao]|na|no|para|pra|ate|aquela|naquela|essa) )*${EVERYBODY}`,
  ),
  within(
    `que (?:tem|ha|mandaram|colocaram|enviaram|botaram|(?:o )?pessoal|(?:os )?colegas?) .*(?:na|pra|para a|dentro da) ${EVERYBODY}$`,
  ),
  whole(`o que (?:tem|ha) (?:na|dentro da) ${EVERYBODY}`),
];
const GIVES =
  '(?:mand|envi|coloc|bot|po[er]|copi|compartilh|jog|pass|divid|disponibiliz|public)[a-z]*';
const TO = `(?:(?:para|pra|na|no|pros?|com|em) )*(?:[ao]s? )?(?:${EVERYBODY}|${ALL})`;
const GIVE = [
  whole(`${GIVES} (.+?) (?:para|pra|na|no|pros?|com|em|onde) ${TO}`),
  whole(`${GIVES} (.+?) ${EVERYBODY}`),
  whole(`(.+?) ${GIVES} (?:(?:na|pra|para a|em) )?${EVERYBODY}`),
  whole(`${GIVES} (?:para|pra|pros?|com) ${TO} (.+)`),
  whole(`que (.+?) (?:va|fique|apareca) (?:para a|pra|na) ${EVERYBODY}`),
  whole(`(.+?) que ${ALL} vejam?(?: ${GIVES})?`),
];

const KINDS =
  'arquivos?|documentos?|pastas?|planilhas?|apresentac(?:ao|oes)|slides?|fotos?|imagens?|pdf|textos?|videos?';
const THIS = 'ess[ea]s?|est[ea]s?|aquel[ea]s?|[oa]s?|uma?';
/** "Essa", "o arquivo", "ele": the one that is open or chosen. */
const ITSELF = new RegExp(
  `^(?:(?:${THIS}|${KINDS}|isso|isto|el[ea]s?|ultim[oa]|negocio|trem|coisa|abert[oa]|escolhid[oa]s?|mesm[oa])(?: |$))+$`,
  'u',
);
/** What goes around a name, and is not of it. */
const BEFORE = new RegExp(
  `^(?:(?:${THIS}|${KINDS}|meus?|minhas?|copia|chamad[oa]|d[aeo]s?) )+`,
  'u',
);
const WHOLE = 'inteir[oa]s?|inteirinh[oa]|complet[oa]s?|tod[oa]s?|todinh[oa]|tudo';
const AFTER = new RegExp(` (?:${WHOLE}|de volta|(?:que )?(?:esta |ta )?abert[oa])$`, 'u');
/** How a name is told in the middle of a request; '' when it is the one at hand. */
export const nameIn = (words: string): string => {
  const plain = words.replace(AFTER, '');
  return ITSELF.test(plain) ? '' : plain.replace(BEFORE, '');
};

const SAVES = '(?:baix|descarreg|pux)[a-z]*|faz(?:er)? (?:o )?download d[aeo]?';
const SAVE_ALL = whole(
  `(?:${SAVES}) ?(?:tudo(?: que (?:tem|esta|ta))?|todos os arquivos|(?:ess|est)a pasta|a pasta)(?: (?:inteir(?:a|inha)|toda|daqui|(?:que )?(?:esta |ta )?aberta|que esta|d?essa pasta|d?esta pasta|da pasta))*`,
);

const DELETED =
  '(?:apaguei|exclui|deletei|removi|joguei fora|apagamos|apagaram|excluiram|deletaram|(?:foi |tem )?(?:apagado|excluido|deletado|jogado fora))';
const DROPPED = within(
  String.raw`(?:^|\b)(?:o que|quais?|que arquivos?|cade|mostra|lista|tem alguma coisa|alguma coisa).*(?:${DELETED}|(?:na|pra|para a|dentro da) (?:minha )?lixeira)|${DELETED} alguma coisa`,
);
/** Each with the name after or before; `traz` is also of other things, and is only taken with "de volta". */
const BACK = [
  whole('(?:recuper|restaur|desapag|resgat|ressuscit|devolv)[a-z]* (.+)'),
  whole('tra[zg][a-z]* de volta (.+)'),
  whole('tra[zg][a-z]* (.+) de volta'),
  whole('tir(?:a|ar|e) (.+) da lixeira'),
  whole('tir(?:a|ar|e) da lixeira (.+)'),
  whole('de volta (.+)'),
  whole(`volta (?:com )?(.+ ${DELETED})`),
  whole(`${DELETED}(?: (.+))? sem querer`),
  whole(`${DELETED} sem querer (.+)`),
  whole(`desfa[zc][a-z]* (?:a exclusao|o que apaguei)(?: d[eoa] (.+))?`),
  within('acabei de .*(?:de novo|de volta)()'),
];
/** What was done to it, told before or after the name. */
const DONE_TO = new RegExp(
  `^${DELETED} sem querer |(?:^| )(?:que )?(?:${DELETED}(?: hoje| ontem| (?:n?est|n?ess)a semana)?|(?:estava |esta |ta )?(?:n|d)a lixeira)$`,
  'gu',
);

const KEPT = `Cada arquivo fica ${CLOUD_BIN_DAYS_V1} dias na sua lixeira, e Restaurar traz de volta. Depois vai sozinho para a da Microsoft, e só a secretaria recupera, por alguns meses.`;
const SEES =
  '(?:podem? |consegue[m]? )?(?:ve|veem|ver|ler|enxergam?|mexem?|mexer|mudam?|mudar|apagam?|apagar|exclui|excluir|tem acesso)';
const HOW = '^(?:mas )?como (?:(?:e que|que|a gente|se|faco|faz|fazer|posso|pra|para|consigo) )*';
/** What is asked about how it is, and not to be done. */
const LESSONS: readonly (readonly [of: RegExp, line: string])[] = [
  [
    within(
      `(?:quanto tempo|quantos dias|ate quando).*(?:lixeira|apag|exclu)|lixeira.*sozinh|^se .*(?:apag|exclu).*(?:recuper|volt|restaur|tem jeito)|${HOW}(?:recuper|restaur|tra[zg]|ver|ach).*(?:apag|exclui|lixeira|de volta)`,
    ),
    KEPT,
  ],
  [
    within(
      `(?:quem|alguem|alunos?|professores|colegas) (?:que )?${SEES}.*${EVERYBODY}|${EVERYBODY}.* quem (?:e )?(?:que )?${SEES}`,
    ),
    'Todos os professores veem, baixam e copiam. Cada um só muda e exclui o que ele mesmo enviou. Aluno não vê.',
  ],
  [
    within('(?:tamanho|limite|maximo|quantos gigas?).*(?:baix|pasta)'),
    `Uma pasta inteira vem num arquivo só, até ${ZIP_LIMIT} e ${CLOUD_ZIP_FILES_V1} arquivos de uma vez.`,
  ],
  [
    within(`${HOW}${GIVES}.*(?:${EVERYBODY}|${ALL})`),
    'Abra o arquivo e me peça: manda esse arquivo para todos. Ou entre na pasta de todos, em Compartilhados, e toque em Enviar.',
  ],
  [
    within(`${HOW}baix.*pasta`),
    `Nos três pontos da pasta, toque em Baixar a pasta: vem num arquivo só, até ${ZIP_LIMIT}. Ou me peça: baixa a pasta, com o nome dela.`,
  ],
];

/** What of this is asked, when the page knows it by itself. `give` and `restore` say the name as it was told. */
export type Asked =
  | Extract<CloudOrderV1, { do: 'say' | 'go' | 'dropped' | 'restore' }>
  | { readonly do: 'save-all' }
  | { readonly do: 'give'; readonly name: string; readonly of?: number };

/** The first of these ways it was said in, with what was told in it. */
const told = (ways: readonly RegExp[], wanted: string) => {
  const found = ways.map((way) => way.exec(wanted)).find(Boolean);
  return found ? (found[1] ?? '') : null;
};
const whenIn = (wanted: string) => {
  if (/\bhoje\b/u.test(wanted)) return 'today';
  if (/\bontem\b/u.test(wanted)) return 'yesterday';
  return /\bsemana\b/u.test(wanted) ? 'week' : '';
};
/** Of what was asked, as `bareOf` leaves it. `names` are the ones of the folders the school shows to all. */
export function askedIn(said: string, names: readonly string[]): Asked | null {
  // By its own name too: "abre a documentos da escola".
  const at = names.findIndex((name) => said.includes(name));
  const wanted = at < 0 ? said : said.replace(names[at]!, 'pasta de todos');
  const of = at < 0 ? {} : { of: at };
  const lesson = LESSONS.find(([of]) => of.test(wanted));
  if (lesson) return { do: 'say', line: lesson[1] };
  if (TO_ALL.some((way) => way.test(wanted))) return { do: 'go', to: 'everybody', ...of };
  const given = told(GIVE, wanted);
  if (given !== null) return { do: 'give', name: nameIn(given), ...of };
  if (SAVE_ALL.test(wanted)) return { do: 'save-all' };
  const back = told(BACK, wanted);
  if (back !== null) return { do: 'restore', name: nameIn(back.replace(DONE_TO, '')) };
  return DROPPED.test(wanted) ? { do: 'dropped', when: whenIn(wanted) } : null;
}
