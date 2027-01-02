import { isCommonV1, plainV1 } from '../../../shared/teachers/names-v1';
import { SCHOOL, type Student } from '../school';
import type { Known } from './answers';
import type { Heard } from './hearing';
import { apart, soundsOf, waysOf, wordsIn } from './sounds';
import { setOf } from './wordings';

/*
 * Who of the school, and which class, a piece of what was heard sounds like. The microphone writes other words in the place
 * of a name: Claude has the ones it may be beside them, and chooses by what makes sense. The distances come from hundreds of
 * requests said out loud and written by a microphone (docs/teachers/README.md).
 */
/** Each student by the first name, and by the first two. Read once: the class is the same until a grade changes. */
const PARTICLES = new Set(['DA', 'DE', 'DO', 'DAS', 'DOS', 'E']);
type Called = { number: number; ways: readonly string[] };
const CALLED = new WeakMap<readonly Student[], readonly Called[]>();
function calledIn(students: readonly Student[]): readonly Called[] {
  const read = CALLED.get(students);
  if (read) return read;
  const called = students.map(({ number, name: whole }) => {
    const [first, ...others] = whole.split(' ');
    const second = others.find((one) => !PARTICLES.has(one.toUpperCase()));
    return {
      number,
      ways: [first, second && `${first} ${second}`].flatMap((one) => (one ? waysOf(one) : [])),
    };
  });
  CALLED.set(students, called);
  return called;
}
/** "9º C", "9º ano C", "9 C": each way a class is said. */
const CLASSES = new Map<string, readonly string[]>();
function soundsOfClass(label: string): readonly string[] {
  const [year, letter] = [label.slice(0, -1), label.slice(-1)];
  const known =
    CLASSES.get(label) ??
    [`${year}º`, `${year}º ano`, `${year} ano`, year].map((said) => soundsOf(`${said} ${letter}`));
  CLASSES.set(label, known);
  return known;
}

/** No name takes more words, or sounds, than this. */
const PIECE = 5;
const LONGEST = 24;
/** A word that is said of anything in a request, and is no name. */
const OF_REQUESTS = setOf(
  `abre abra abriu abril mostra mostre mostrou ver volta voltar troca trocar muda mudar leva entra bota bote coloca coloque acessa quero queria
  preciso gostaria pode poderia cade agora aqui notas salas turmas mapa nuvem semana escola agenda arquivos lugares carteiras tabela planilha
  reserva reservar projetor vermelho vermelha azul abaixo acima faltou faltaram tirou tira fez fizeram teve sem passou passaram lancar
  trimestre unidade melhorou subiu cresceu piorou caiu zerou quase recuperacao aprovado aprovada porcentagem disciplina materia pendencias
  faltoso sumido dificuldade reforco destaque ranking perto entregou rendimento desempenho resumo situacao amanha`,
);
const isPlain = (word: string) =>
  OF_REQUESTS.has(plainV1(word)) || isCommonV1(word) || /\d/u.test(word);
type Word = ReturnType<typeof wordsIn>[number];
/** Some words that follow one another. */
type Piece = {
  text: string;
  /** As a name. */
  ways: readonly string[];
  inside: readonly Word[];
  /** What comes right before it, and whether nothing comes after. */
  before: string;
  isLast: boolean;
};
function piecesOf(text: string): Piece[] {
  const words = wordsIn(text);
  return words.flatMap((_, from) =>
    words.slice(from, from + PIECE).flatMap((last, more): Piece[] => {
      const piece = text.slice(words[from]!.index, last.end);
      if (soundsOf(piece).length > LONGEST) return [];
      return [
        {
          text: piece,
          ways: waysOf(piece),
          inside: words.slice(from, from + more + 1),
          before: words[from - 1]?.word ?? '',
          isLast: from + more === words.length - 1,
        },
      ];
    }),
  );
}
/** The piece that sounds the most like something, as far as `most`. */
function nearestOf(pieces: readonly Piece[], sounds: readonly string[], most: number) {
  let nearest: { piece: Piece; far: number } | null = null;
  for (const piece of pieces)
    for (const way of piece.ways)
      for (const one of sounds) {
        const far = apart(way, one, most);
        if (far <= most && far < (nearest?.far ?? 1)) nearest = { piece, far };
      }
  return nearest;
}

/** What sounds like something of the school, and is what it is: there is nobody in "os avisos". */
const IS_ITSELF = setOf(
  `outro outra outros outras chamada aviso avisos video videos slide slides sistema site camera foto fotos menu youtube
  atestado ata edital seminario seminarios aniversario aniversarios conteudo conteudos calendario portal projetores
  projeto projetos diretoria secretaria tela proximo ultimo ultima mesma patio ginasio mochila cadeado ventilador desenho receita
  exercicio assunto resposta monitor inspetor extintor folhas dias fila botas silencio animada desanimada atenta boa
  doida otima agitada quieta cheia vazia ansiosa nervosa intimidada estimulada estressada esquisita
  sextos setimos oitavos nonos setimas oitavas nonas salas certeza`,
);
/** Said to somebody in the room: "senta" is not "sem nota". */
const TO_THE_ROOM = /^(?:sent|levant)/iu;
/** A word that may be a name: no letter alone, and no year. */
const MAY_NAME = /^(?!(?:sext|setim|oitav|non)[oa]s?$)[a-z]{3,}$/u;
/** "A lua na raça", for a Luana Raíça: a name that the microphone spread over words of every day has one at least that is
 * none of them. */
const mayBeNamed = ({ inside, text }: Piece) =>
  !/\d/u.test(text) &&
  inside.some(({ word }) => !isPlain(word)) &&
  inside.every(({ word }) => {
    const plain = plainV1(word);
    return (
      isPlain(word) || (MAY_NAME.test(plain) && !IS_ITSELF.has(plain) && !TO_THE_ROOM.test(word))
    );
  });
/** A year with nothing of its letter: "o sétimo ano", "a oitava", "a sexta série". A "sexta" may be the day. */
const YEAR =
  '(?:(?:[6-9][ºo°]?|sexto|setimo|oitavo|nono)(?: ano)?|(?:sext|setim|oitav|non)a serie|setima|oitava|nona)';
/** "O sétimo na prova", "o sexto pra eu ver": what comes next is a word, and no letter. With "a" said, nothing more is of
 * the class. And "da nona": the "da" is no piece of it. */
const NO_CLASS = [
  new RegExp(
    String.raw`^${YEAR} (?:a .*|(?:n[ao]s?|em|pr[ao]s?|para|por|com|hoje|amanha|agora|ja|ainda|ai|e|que|quem|como|tem|teve|ta|esta|estao|foi|vai|anda|fic\w+|ganh\w+|precis\w+|quant\w+)(?: .*)?)$`,
    'u',
  ),
  new RegExp(`^(?:[dn]?[ao]|pr[ao]) ${YEAR}$`, 'u'),
];
/** "9", "nove e", "9 e meio", "9,6" and "8 não 9" are no class: its letter comes last. */
const NUMBERS = [
  /^(?:\d+|sete?|seis|oito|nove)(?: (?:[ae]|[ae] mei[oa]|é|é d[ao]))?$/iu,
  /\d[.,]\d/u,
  /\s\d{1,2}$/u,
];
const GOT = /^(?:tir(?:ou|o|a)|fez|teve|levou|com|foi)$/u;
const mayBeClass = ({ text, before, isLast }: Piece) => {
  // "Mostra o 7 a".
  const isWhole = isLast && / [ae]$/iu.test(text) && /^[nd]?[ao]$/iu.test(before);
  return (
    !GOT.test(plainV1(before)) &&
    !NO_CLASS.some((one) => one.test(plainV1(text))) &&
    (isWhole || !NUMBERS.some((one) => one.test(text)))
  );
};

/** A student, "{7A:12}", or a class, "7A", the words of a request that sound like it, and how much: 1 is the same. They are
 * the words that were heard, and go nowhere that the request itself would not go as it is. */
export type Alike = { of: string; piece: string; alike: number };
/** This far it may still be it: as a whole nobody else is as near. */
const [FAR_NAME, FAR_CLASS] = [0.45, 0.3];
const FEW = 6;
/** Nobody asks for something with more words than this: a phone would take too long over them. */
const WORDS = 120;
/** Of the class in sight, of who is drawn or, with neither, of every class of theirs, who sounds like a piece of what was
 * heard; and the classes that do, when none was said. No name goes with it. */
export function alikeIn({ clean, about, masked, named }: Heard, known: Known): Alike[] {
  if (wordsIn(clean).length > WORDS) return [];
  const { grades, shown = [] } = known;
  const alike = (of: string, near: ReturnType<typeof nearestOf>): Alike[] =>
    near ? [{ of, piece: near.piece.text, alike: Math.round((1 - near.far) * 100) / 100 }] : [];
  const all = [...new Map(SCHOOL.classes.map((group) => [group.label, group])).values()];
  // Who was heard right is in the request already, by the class and the number.
  const names = piecesOf(masked.replace(/\|?\{\w+:\d+\}/gu, ' 0 ')).filter(mayBeNamed);
  const people = (about ? [about] : all).flatMap(({ id, label }) =>
    calledIn(grades[id]!).map(({ number, ways }) => ({ who: `{${label}:${number}}`, ways })),
  );
  const isHere = ({ who }: { who: string }) => about || !shown.length || shown.includes(who);
  const years = named ? [] : piecesOf(clean).filter(mayBeClass);
  return [
    ...people
      .filter(isHere)
      .flatMap(({ who, ways }) => alike(who, nearestOf(names, ways, FAR_NAME))),
    ...all.flatMap(({ label }) => alike(label, nearestOf(years, soundsOfClass(label), FAR_CLASS))),
  ]
    .sort((one, other) => other.alike - one.alike)
    .slice(0, FEW);
}
