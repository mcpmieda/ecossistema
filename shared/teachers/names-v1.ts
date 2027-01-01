/*
 * The students of a class in what a teacher says, by name or by the number in the call. Each name becomes
 * the number before anybody else reads the request.
 */
import { soundOfV1 } from './sounds-v1';

type NamedV1 = { readonly number: number; readonly name: string };
/** A student as each request has them, by the class and the number in the call: "8A:4". */
export const REFS_V1 = /\b(\w+):(\d+)/gu;

/** Letter by letter the same size as the text, so what is found in one is in the same place in the
 * other. */
export const plainV1 = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/gu, '')
    .toLowerCase();

const LINKS = new Set(['da', 'das', 'de', 'do', 'dos', 'e']);
/** As it may be heard: "Jhenny" and "Jeni" are the same, a W is either of its two sounds, "ch" is as in
 * "Michele" or as in "Michael", and "Kauan" is the Kauã. */
const soundsOf = (word: string): string[] =>
  [...new Set([word, word.replaceAll('ch', 'k')])].map((one) =>
    soundOfV1(one.replaceAll('w', 'v')).replace(/aN$/u, 'a'),
  );
/** What nobody hears the difference of in a name: an "e" and an "i", the "u" and the "v" of a W, and what closes it,
 * as in "Valdemi" and "Valdemir", "Davi" and "David", "Sibelly" and "Sibelyn". */
const looseOf = (sound: string) =>
  sound
    .replaceAll('e', 'i')
    .replace(/^u(?=[ai])/u, 'v')
    .replace(/(?<=..)[Nrd]$/u, '');
/** A shorter word is too often another one; the microphone writes "Ian" for whoever is a Yan. */
const SOUNDS_FROM = { typed: 4, heard: 3 };
/** Words that everybody says: they sound like names, "ele" like Eli and "caiu" like Caio, and are of nobody
 * but of who is called exactly so. */
const COMMON = new Set(
  `eu tu ele ela nos eles elas voce voces me mim te ti lhe se si meu minha meus minhas teu tua seu sua seus suas nosso
  nossa nossos nossas dele dela deles delas este esta estes estas esse essa esses essas aquele aquela aqueles aquelas isto
  isso aquilo neste nesta nesse nessa desse dessa disso disto o a os as um uma uns umas de do da dos das em no na nas por pelo
  pela para pra pro com sem ate sob sobre entre desde e ou mas nem que quem qual quais quando quanto quanta quantos quantas
  como onde porque pois entao tambem so ja ainda agora hoje ontem amanha sempre nunca depois antes logo cedo tarde sim nao
  talvez bem mal muito muita muitos muitas pouco pouca poucos poucas mais menos tudo nada todo toda todos todas cada algum
  alguma alguns algumas alguem ninguem nenhum nenhuma outro outra outros outras mesmo mesma ser sou somos sao era eram foi
  foram fui seja sera estar estou esta ta tao estao estava estavam esteve ter tenho tem temos tinha tinham teve tiveram haver
  ha houve ir vou vai vamos vao ia iam ido fazer faco faz fazem fez fizeram feito dizer digo diz dizem disse dar dou dao deu
  deram ver vejo ve veem viu viram vir venho vem veio vieram vinha poder posso pode podem podia querer quero quer querem
  queria saber sei sabe sabem sabia poe poem pos ponha ficar fico fica ficam ficou ficaram passar passo passa passam passou
  passaram cair cai caem caiu cairam sair sai saiu sairam subir sobe subiu subiram descer desce desceu faltar falta faltam
  faltou faltaram tirar tiro tira tiram tirou tiraram lancar lanca lance lancei abrir abre abra abri abriu abril mostrar
  mostra mostre voltar volta volte botar bota bote colocar coloca coloque dever deve devo levar leva levou entrar entra
  entrou chegar chega chegou falar falo fala falou achar acho acha achou olhar olha olhe ler leio le leu pegar pega pegou
  tomar toma deixar deixa deixe mandar manda parar pare fechar fecha ajudar ajuda melhorou piorou mudou mudar muda
  aluno aluna alunos alunas professor professora turma turmas sala aula aulas prova provas nota notas media medias teste
  trabalho atividade simulado caderno ponto pontos falta faltas ano anos mes meses dia dias semana hora horas trimestre final
  numero numeros maior menor melhor pior maiores menores melhores piores alto alta baixo baixa acima abaixo primeiro primeira
  segundo segunda terceiro terceira ultimo ultima proximo proxima gente pessoal menino menina meninos meninas filho filha pai
  mae cara coisa coisas vez vezes jeito lado lugar parte resto analise lista tabela mapa escola nome nomes boa bom boas bons
  certo certa errado errada diretor diretora coordenador coordenadora secretaria conselho reuniao boletim tela vale rua lua
  mundo serie aba pagina projetor video recuperacao calcular calcula cancelar cancela reprovar reprova aprovar aprova decidir
  decidiu comparar compara`.split(/\s+/u),
);
/** Whether a word is one that everybody says. */
export const isCommonV1 = (word: string) => COMMON.has(plainV1(word));
/** Last names that are also words of a request: of a student only with their capital letter. */
const ORDINARY = new Set(
  'branco claro dias feliz flor franco leal luz nova paz rosa vale'.split(' '),
);

/** A word, or a name, as it is written and as it is heard. */
type WordV1 = { word: string; sounds: readonly string[] };
const wordV1 = (word: string, heard: boolean): WordV1 => ({
  word,
  sounds: heard ? soundsOf(word).map(looseOf) : soundsOf(word),
});
type SaidV1 = WordV1 & { isSmall: boolean; index: number; end: number };
/** The names of some people in what is said: whoever the one that begins at a word may be of, and the
 * last word of it. */
function finderV1<Named extends NamedV1>(students: readonly Named[], heard: boolean) {
  const people = students
    .map((student) => ({
      student,
      names: plainV1(student.name)
        // As the words of the request: "D'Ávila" is said "Ávila".
        .split(/[^a-z]+/u)
        .filter((word) => word.length > 1 && !LINKS.has(word))
        .map((word) => wordV1(word, heard)),
    }))
    .filter(({ names }) => names.length > 0);
  type Person = (typeof people)[number];
  const byKey = (keysOf: (person: Person) => readonly string[]) => {
    const found = new Map<string, Person[]>();
    for (const person of people)
      for (const key of new Set(keysOf(person)))
        found.set(key, [...(found.get(key) ?? []), person]);
    return (key: string): readonly Person[] => found.get(key) ?? [];
  };
  const byFirst = byKey(({ names }) => [names[0]!.word]);
  const byFirstSound = byKey(({ names }) => names[0]!.sounds);
  const byAny = byKey(({ names }) => names.map(({ word }) => word));
  const from = SOUNDS_FROM[heard ? 'heard' : 'typed'];
  const isHeard = ({ word }: WordV1) => word.length >= from && !COMMON.has(word);
  const isSame = (said: WordV1, name: WordV1) =>
    name.word === said.word ||
    (isHeard(said) && name.sounds.some((one) => said.sounds.includes(one)));
  /** Everybody whose first name is written or sounds so, in the order of the class. */
  const firstLike = (said: WordV1): readonly Person[] => {
    if (!isHeard(said)) return byFirst(said.word);
    const found = new Set([...byFirst(said.word), ...said.sounds.flatMap(byFirstSound)]);
    return found.size > 1 ? people.filter((person) => found.has(person)) : [...found];
  };
  const isFirst = (said: WordV1) => firstLike(said).length > 0;
  /** By the first name, by any other or by the sound of the first. */
  const calledBy = (said: SaidV1): readonly Person[] => {
    const first = heard ? firstLike(said) : byFirst(said.word);
    if (first.length || (said.isSmall && ORDINARY.has(said.word))) return first;
    const any = byAny(said.word);
    return any.length ? any : firstLike(said);
  };
  const nameAt = (words: readonly SaidV1[], at: number) => {
    let who = calledBy(words[at]!);
    let last = at;
    for (;;) {
      const next = last + (LINKS.has(words[last + 1]?.word ?? '') ? 2 : 1);
      const said = words[next];
      const still = said
        ? who.filter(({ names }) => names.slice(1).some((name) => isSame(said, name)))
        : [];
      if (!still.length) return { who: who.map(({ student }) => student), last };
      who = still;
      last = next;
    }
  };
  return { isFirst, nameAt };
}

/** Some people are looked for again and again: their names are read once. */
const READ = new WeakMap<readonly NamedV1[], Map<boolean, unknown>>();
function finderOfV1<Named extends NamedV1>(students: readonly Named[], heard: boolean) {
  const own = READ.get(students) ?? new Map<boolean, unknown>();
  READ.set(students, own);
  if (!own.has(heard)) own.set(heard, finderV1(students, heard));
  return own.get(heard) as ReturnType<typeof finderV1<Named>>;
}

/** Takes the names out of what is said, one text after the other. Each is of somebody of the first circle
 * or, when it is of nobody there, of the next ones: also when only there somebody has the whole of it, as
 * the Davi Rocha of another class beside a Davi Lima of this one. Of what was `heard` who wrote the name
 * is the browser: "Sofia" may be the Sophia, and is both. */
export function maskerV1<Named extends NamedV1>(
  circles: readonly (readonly Named[])[],
  {
    refOf,
    heard,
    isWhole = false,
    markOf,
  }: {
    refOf: (student: Named) => string;
    heard: boolean;
    /** Only of whoever is called by more than one of their names: everybody, or whom it says. */
    isWhole?: boolean | ((who: readonly Named[]) => boolean);
    /** What goes in the place of a name, for who has to put it back as it was written, by what is around it too. */
    markOf?: (written: string, who: readonly Named[], before: string, after: string) => string;
  },
): (said: string) => string {
  const finders = circles.map((students) => finderOfV1(students, heard));
  const nameAt = (words: readonly SaidV1[], at: number) => {
    const found = finders
      .map((finder) => ({ ...finder.nameAt(words, at), finder }))
      .filter(({ who }) => who.length > 0);
    const [near, ...far] = found;
    if (!near) return null;
    // "João e Pedro" are two of the class, and not the João Pedro of another one.
    const isApart = (said: SaidV1) => said.word === 'e' || near.finder.isFirst(said);
    const isLonger = ({ last }: typeof near) =>
      last > near.last && !words.slice(near.last + 1, last + 1).some(isApart);
    return far.find(isLonger) ?? near;
  };
  /** The same words come again in each way a request may be read. */
  const known = new Map<string, WordV1>();
  const read = (word: string): WordV1 => {
    const own = known.get(word) ?? wordV1(plainV1(word), heard);
    known.set(word, own);
    return own;
  };
  return (said) => {
    const text = said.normalize('NFC');
    const words = [...text.matchAll(/\p{L}+/gu)].map(({ 0: word, index }) => ({
      ...read(word),
      isSmall: word === word.toLowerCase(),
      index,
      end: index + word.length,
    }));
    let result = '';
    let done = 0;
    for (const [at, { index }] of words.entries()) {
      // Still in the name before.
      const name = index < done ? null : nameAt(words, at);
      if (!name) continue;
      const isAlone = name.last === at;
      if (isAlone && (typeof isWhole === 'function' ? isWhole(name.who) : isWhole)) continue;
      const { end } = words[name.last]!;
      const mark =
        markOf?.(text.slice(index, end), name.who, text.slice(0, index), text.slice(end)) ??
        name.who.map(refOf).join('|');
      result += text.slice(done, index) + mark;
      done = end;
    }
    return result + text.slice(done);
  };
}

/** The request with each name of a class changed for the number in the call ("#4"); a name of more than
 * one student becomes all of them ("#1|#2"). A name written another way is found by its sound. */
export const withoutNamesV1 = (
  text: string,
  students: readonly NamedV1[],
  { heard = false }: { heard?: boolean } = {},
) => maskerV1([students], { refOf: ({ number }) => `#${number}`, heard })(text);

/** What is of a person and never goes to Claude, besides the name of a student. */
export const PRIVATE_V1 = new RegExp(
  [
    // A CPF, a telephone, with its area code or a cell phone without it, and an e-mail.
    String.raw`\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b`,
    String.raw`(?:\(\d{2}\)|\b\d{2}) ?9? ?\d{4}-?\d{4}\b`,
    String.raw`\b9\d{4}-\d{4}\b`,
    // From the beginning of a word and of a bounded length, or a long text without spaces would take seconds.
    String.raw`(?<![\w.+-])[\w.+-]{1,64}@[\w-]{1,63}(?:\.[\w-]{1,63}){1,4}`,
  ].join('|'),
  'gu',
);
