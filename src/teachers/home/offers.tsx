import {
  Armchair,
  CirclePlus,
  Copy,
  History,
  LayoutGrid,
  Pencil,
  RotateCw,
  Table2,
  Undo2,
  Undo,
  UserRound,
} from 'lucide-react';
import { SCHOOL_LOGO_SRC_V1 } from '../../shared/brand/school-mark-v1';
import { SCHOOL, type ClassTerm, type Part, type SchoolClass, type Student } from '../school';
import { subjectName, subjectObjects } from '../subjects';
import { Face } from '../ui';
import { WHOLE_CLASS, type HistoryOf } from './history';
import { recoveryName, recoveryTerm } from './keeper';
import { copied, gradeAt, type Offer, type Option } from './page-menu';
import { firstName } from './standing';

/** The page as the right button of the mouse finds it, and what it can do there. */
type Page = {
  /** The class it is about; none in the pages of every class. */
  group: SchoolClass | null;
  term: ClassTerm;
  /** Whoever has a grade in the class, who left it too. */
  students: readonly Pick<Student, 'id' | 'name' | 'number'>[];
  onHistory: (of: HistoryOf) => void;
  /** Opens a student; not where there is no place for it. */
  onStudent?: (id: string) => void;
  /** Opens what is the teacher's to change in an assessment or, without one, a new activity; not while
   * the trimester does not take grades. */
  onPart?: (part?: Part) => void;
  isTeachers: (part: Part) => boolean;
  onUndo?: () => void;
  /** Another class, or this one, in one of its pages or in its history. */
  onClass: (id: string, where: 'sala' | 'notas' | 'mapa' | 'historico') => void;
};

/** Of the button of a class: its pages. */
const offerOfClass = ({ id, label, subject }: SchoolClass, onClass: Page['onClass']): Offer => ({
  picture: <img src={subjectObjects(subject)} alt="" />,
  title: label,
  about: subjectName(subject),
  options: [
    [
      { text: 'Abrir a sala', icon: Armchair, onChoose: () => onClass(id, 'sala') },
      { text: 'Abrir as notas', icon: Table2, onChoose: () => onClass(id, 'notas') },
      { text: 'Mapa de Sala', icon: LayoutGrid, onChoose: () => onClass(id, 'mapa') },
    ],
    [{ text: 'Histórico da turma', icon: History, onChoose: () => onClass(id, 'historico') }],
  ],
});
const historyOf = (text: string, of: HistoryOf, { onHistory }: Page): Option => ({
  text,
  icon: History,
  onChoose: () => onHistory(of),
});
/** Of a student or, with an assessment, of their grade in it. */
function offerOfStudent(
  who: Page['students'][number],
  part: HistoryOf['part'],
  group: SchoolClass,
  page: Page,
): Offer {
  const { onStudent } = page;
  const open: Option[] = onStudent
    ? [{ text: 'Abrir a ficha', icon: UserRound, onChoose: () => onStudent(who.id) }]
    : [];
  return {
    picture: <Face student={who} size="sm" />,
    title: who.name,
    about: part ? `${part.name}, ${group.label}` : `${group.label}, número ${who.number}`,
    options: part
      ? [[historyOf('Histórico desta nota', { student: who, part }, page), ...open]]
      : [
          [...open, historyOf(`Histórico de ${firstName(who)}`, { student: who }, page)],
          [{ text: 'Copiar o nome', icon: Copy, onChoose: () => void copied(who.name) }],
        ],
  };
}
/** Of an assessment of the class; `own` when it is one of the trimester, and not a final recovery. */
function offerOfPart(
  part: NonNullable<HistoryOf['part']>,
  own: Part | undefined,
  group: SchoolClass,
  page: Page,
): Offer {
  const { onPart, isTeachers } = page;
  const change: Option[] =
    own && onPart && isTeachers(own)
      ? [
          {
            text: own.kind === 'atividade' ? 'Mudar a atividade' : 'Mudar o valor',
            icon: Pencil,
            onChoose: () => onPart(own),
          },
        ]
      : [];
  return {
    picture: <img src={subjectObjects(group.subject)} alt="" />,
    title: part.name,
    about: `${subjectName(group.subject)}, ${group.label}`,
    options: [[historyOf('Histórico da avaliação', { part }, page)], [...change, ...fresh(page)]],
  };
}
const fresh = ({ onPart }: Page): Option[] =>
  onPart ? [{ text: 'Nova atividade', icon: CirclePlus, onChoose: () => onPart() }] : [];
const GENERAL: Option[] = [
  { text: 'Voltar', icon: Undo, onChoose: () => history.back() },
  { text: 'Atualizar a página', icon: RotateCw, onChoose: () => location.reload() },
];

/** What the menu of the mouse has for a place of the page. */
export function offerAt(target: Element, page: Page): Offer {
  const { group, term, students, onUndo, onClass } = page;
  const button = target.closest('button')?.querySelector<HTMLElement>('[data-class]');
  const chip = SCHOOL.classes.find(({ id }) => id === button?.dataset.class);
  if (chip) return offerOfClass(chip, onClass);
  if (!group)
    return {
      picture: <img src={SCHOOL_LOGO_SRC_V1} alt="" />,
      title: 'Portal do Professor',
      about: SCHOOL.teacher.name,
      options: [GENERAL],
    };

  const at = (name: string) =>
    target.closest(`[data-${name}]`)?.getAttribute(`data-${name}`) ?? undefined;
  const [, typedIn, typedFor] = gradeAt(target)?.dataset.grade?.split(' ') ?? [];
  const who = students.find(({ id }) => id === (typedFor ?? at('student')));
  const partId = typedIn ?? at('part');
  const own = [...term.parts, term.parallel].find((one) => one?.id === partId);
  const recovery = partId === undefined ? null : recoveryTerm(partId);
  const part: HistoryOf['part'] = recovery
    ? { id: null, name: recoveryName(recovery), term: recovery }
    : own;
  if (who) return offerOfStudent(who, part, group, page);
  if (part) return offerOfPart(part, own, group, page);
  return {
    picture: <img src={subjectObjects(group.subject)} alt="" />,
    title: group.label,
    about: `${subjectName(group.subject)}, ${term.name}`,
    options: [
      [
        historyOf('Histórico da turma', WHOLE_CLASS, page),
        ...fresh(page),
        ...(onUndo ? [{ text: 'Desfazer a última nota', icon: Undo2, onChoose: onUndo }] : []),
      ],
      GENERAL,
    ],
  };
}
