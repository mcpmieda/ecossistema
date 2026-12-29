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
import { goBackOr } from './way-back';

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

/** What the menu of the mouse has for a place of the page. */
export function offerAt(target: Element, page: Page): Offer {
  const { group, term, students, onHistory, onStudent, onPart, onUndo, onClass } = page;
  const at = (name: string) =>
    target.closest(`[data-${name}]`)?.getAttribute(`data-${name}`) ?? undefined;
  const chip = SCHOOL.classes.find(
    ({ id }) =>
      id === target.closest('button')?.querySelector<HTMLElement>('[data-class]')?.dataset.class,
  );
  if (chip)
    return {
      picture: <img src={subjectObjects(chip.subject)} alt="" />,
      title: chip.label,
      about: subjectName(chip.subject),
      options: [
        [
          { text: 'Abrir a sala', icon: Armchair, onChoose: () => onClass(chip.id, 'sala') },
          { text: 'Abrir as notas', icon: Table2, onChoose: () => onClass(chip.id, 'notas') },
          { text: 'Mapa de Sala', icon: LayoutGrid, onChoose: () => onClass(chip.id, 'mapa') },
        ],
        [
          {
            ...{ text: 'Histórico da turma', icon: History },
            onChoose: () => onClass(chip.id, 'historico'),
          },
        ],
      ],
    };
  const general: Option[] = [
    { text: 'Voltar', icon: Undo, onChoose: () => goBackOr('hoje') },
    { text: 'Atualizar a página', icon: RotateCw, onChoose: () => location.reload() },
  ];
  if (!group)
    return {
      picture: <img src={SCHOOL_LOGO_SRC_V1} alt="" />,
      title: 'Portal do Professor',
      about: SCHOOL.teacher.name,
      options: [general],
    };

  const [, typedIn, typedFor] = gradeAt(target)?.dataset.grade?.split(' ') ?? [];
  const who = students.find(({ id }) => id === (typedFor ?? at('student')));
  const partId = typedIn ?? at('part');
  const own = [...term.parts, term.parallel].find((one) => one?.id === partId);
  const recovery = partId === undefined ? null : recoveryTerm(partId);
  const part: HistoryOf['part'] = recovery
    ? { id: null, name: recoveryName(recovery), term: recovery }
    : own;
  const subject = <img src={subjectObjects(group.subject)} alt="" />;
  const historyOf = (text: string, of: HistoryOf): Option => ({
    ...{ text, icon: History },
    onChoose: () => onHistory(of),
  });
  if (who) {
    const open: Option[] = onStudent
      ? [{ text: 'Abrir a ficha', icon: UserRound, onChoose: () => onStudent(who.id) }]
      : [];
    const name = firstName(who);
    return {
      picture: <Face student={who} size="sm" />,
      title: who.name,
      about: part ? `${part.name}, ${group.label}` : `${group.label}, número ${who.number}`,
      options: part
        ? [[historyOf('Histórico desta nota', { student: who, part }), ...open]]
        : [
            [...open, historyOf(`Histórico de ${name}`, { student: who })],
            [{ text: 'Copiar o nome', icon: Copy, onChoose: () => void copied(who.name) }],
          ],
    };
  }
  const fresh: Option[] = onPart
    ? [{ text: 'Nova atividade', icon: CirclePlus, onChoose: () => onPart() }]
    : [];
  if (part)
    return {
      ...{
        picture: subject,
        title: part.name,
        about: `${subjectName(group.subject)}, ${group.label}`,
      },
      options: [
        [historyOf('Histórico da avaliação', { part })],
        [
          ...(own && onPart && page.isTeachers(own)
            ? [
                {
                  text: own.kind === 'atividade' ? 'Mudar a atividade' : 'Mudar o valor',
                  ...{ icon: Pencil, onChoose: () => onPart(own) },
                },
              ]
            : []),
          ...fresh,
        ],
      ],
    };
  return {
    ...{
      picture: subject,
      title: group.label,
      about: `${subjectName(group.subject)}, ${term.name}`,
    },
    options: [
      [
        historyOf('Histórico da turma', WHOLE_CLASS),
        ...fresh,
        ...(onUndo ? [{ text: 'Desfazer a última nota', icon: Undo2, onChoose: onUndo }] : []),
      ],
      general,
    ],
  };
}
