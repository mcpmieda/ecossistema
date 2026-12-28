import { Button } from '@heroui/react';
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  ClipboardList,
  Gauge,
  PencilLine,
  Table2,
  UserRound,
  UserX,
  X,
} from 'lucide-react';
import {
  DeskBarV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskGroupV1,
  DeskPanelV1,
  DeskPersonV1,
  DeskStatsV1,
  DeskStatV1,
  DeskValueV1,
} from '../../shared/ui/desk-v1';
import { MarkField } from '../grades';
import {
  MARKS,
  type Mark,
  type MarkId,
  type SchoolClass,
  type Student,
  type Term,
} from '../sample-data';
import { SUBJECTS } from '../subjects';
import { Face } from '../ui';
import {
  averageShare,
  byShare,
  MARK_NAMES,
  markItems,
  short,
  standingOf,
  withoutMark,
  type Lens,
  type Level,
  type Standing,
} from './standing';

export type SetMark = (student: string, mark: MarkId, value: Mark) => void;
const TONES = { none: 'neutral', below: 'danger', passing: 'success' } as const satisfies Record<
  Level,
  string
>;

/** Beside the room: how the class is, and who to look at first. */
export function ClassPanel({
  group,
  students,
  term,
  mark,
  onMark,
  lens,
  onLens,
  onStudent,
  onSheet,
}: Readonly<{
  group: SchoolClass;
  students: Student[];
  term: Term;
  mark: MarkId;
  onMark: (mark: MarkId) => void;
  lens: Lens;
  onLens: (lens: Lens) => void;
  onStudent: (id: string) => void;
  onSheet: () => void;
}>) {
  const all = students.map((student) => ({ student, standing: standingOf(student, term) }));
  const needHelp = all.filter(({ standing }) => standing.needsHelp);
  const passing = all.filter(({ standing }) => standing.level === 'passing').length;
  const average = averageShare(all.map(({ standing }) => standing));
  const typing = lens === 'falta';
  const listed = typing
    ? all.filter(({ student }) => student.marks[mark] === null)
    : [...needHelp].sort((a, b) => byShare(a.standing, b.standing));
  const toggle = (next: Lens) => onLens(lens === next ? 'todos' : next);
  const noteOf = ({ level, reason }: Standing) => {
    if (typing) return 'Toque para lançar';
    return level === 'below' ? `${reason} pontos para ${term.min}` : reason;
  };
  return (
    <DeskPanelV1
      icon={ClipboardList}
      title={group.label}
      note={`${SUBJECTS[group.subject].name}, ${students.length} alunos`}
    >
      <DeskStatsV1 label="Como está a turma">
        <DeskStatV1
          icon={CircleAlert}
          tone="danger"
          label="Precisam de ajuda"
          value={needHelp.length}
          onOpen={() => toggle('ajuda')}
          pressed={lens === 'ajuda'}
        />
        <DeskStatV1
          icon={PencilLine}
          tone="warning"
          label="Falta lançar"
          value={withoutMark(students, mark)}
          onOpen={() => toggle('falta')}
          pressed={typing}
        />
        <DeskStatV1
          icon={Gauge}
          label="Aproveitamento"
          value={average === null ? '–' : `${Math.round(average)}%`}
          share={(average ?? 0) / 100}
          onOpen={() => toggle('regua')}
          pressed={lens === 'regua'}
        />
        <DeskStatV1
          icon={CircleCheck}
          tone="success"
          label="Com 60% ou mais"
          value={passing}
          note={`de ${students.length}`}
          share={passing / students.length}
        />
      </DeskStatsV1>
      <DeskGroupV1 label="Avaliação" columns={3}>
        <DeskChoiceV1
          label="Avaliação"
          items={markItems(students)}
          value={mark}
          onChange={onMark}
        />
      </DeskGroupV1>
      <DeskGroupV1
        label={typing ? `Sem nota: ${MARK_NAMES[mark].toLowerCase()}` : 'Precisam de ajuda'}
      >
        {listed.length ? (
          <ul className="tr-list">
            {listed.map(({ student, standing }) => (
              <li key={student.id}>
                <button type="button" onClick={() => onStudent(student.id)}>
                  <DeskPersonV1
                    photo={<Face name={student.name} tint={student.number} size="sm" />}
                    name={student.name}
                    note={noteOf(standing)}
                  />
                  <DeskValueV1 tone={TONES[standing.level]}>
                    {standing.sum === null ? '–' : short(standing.sum)}
                  </DeskValueV1>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <DeskEmptyV1 icon={CircleCheck}>
            {typing ? 'Tudo lançado.' : 'Ninguém por enquanto.'}
          </DeskEmptyV1>
        )}
      </DeskGroupV1>
      <Button fullWidth onPress={onSheet}>
        <Table2 size={16} aria-hidden="true" />
        Digitar na tabela
      </Button>
    </DeskPanelV1>
  );
}

/** What the student still needs, in one sentence. */
function outlook({ sum, missing, left }: Standing, term: Term): string {
  if (sum === null) return 'Ainda sem nota neste trimestre.';
  if (missing === 0) return `Já tem os ${term.min} pontos.`;
  if (left === 0) return `Fechou com ${short(sum)} de ${term.max}.`;
  return missing <= left
    ? `Precisa de ${short(missing)} dos ${short(left)} pontos que ainda vai fazer.`
    : `Faltam ${short(missing)} pontos e só restam ${short(left)}.`;
}

/** One student: the marks, typed right there, and what is missing to pass. */
export function StudentPanel({
  group,
  student,
  students,
  term,
  onSetMark,
  onStudent,
  onClose,
}: Readonly<{
  group: SchoolClass;
  student: Student;
  students: Student[];
  term: Term;
  onSetMark: SetMark;
  onStudent: (id: string) => void;
  onClose?: () => void;
}>) {
  const standing = standingOf(student, term);
  const points = standing.sum ?? 0;
  const at = students.indexOf(student);
  const step = (by: number) =>
    onStudent(students[(at + by + students.length) % students.length]!.id);
  return (
    <DeskPanelV1
      icon={UserRound}
      title={student.name}
      note={`${group.label}, número ${student.number}`}
      action={
        onClose ? (
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label="Voltar para a turma"
            onPress={onClose}
          >
            <X size={17} />
          </Button>
        ) : undefined
      }
    >
      <DeskStatsV1 label="Como está o aluno">
        <DeskStatV1
          icon={Gauge}
          tone={TONES[standing.level]}
          label="Total"
          value={standing.sum === null ? '–' : short(standing.sum)}
          note={`de ${term.max}`}
          share={points / term.max}
        />
        <DeskStatV1
          icon={UserX}
          tone={student.absences >= 5 ? 'danger' : 'neutral'}
          label="Faltas"
          value={student.absences}
          note="no mês"
        />
      </DeskStatsV1>
      <DeskGroupV1 label="Notas">
        <ul className="tr-marks">
          {MARKS.map(({ id, max }) => (
            <li key={id} data-mark-column="ficha">
              <span>
                {MARK_NAMES[id]}
                <small>vale {short(max)}</small>
              </span>
              <MarkField
                key={student.id}
                student={student}
                mark={student.marks[id]}
                max={max}
                onMark={(who, value) => onSetMark(who, id, value)}
              />
            </li>
          ))}
        </ul>
      </DeskGroupV1>
      <DeskGroupV1 label={`Para chegar a ${term.min}`}>
        <div className="tr-target" data-tone={standing.level === 'below' ? 'danger' : 'success'}>
          <p>{outlook(standing, term)}</p>
          <DeskBarV1 share={points / term.min} />
        </div>
      </DeskGroupV1>
      <div className="tr-steps">
        <Button variant="secondary" size="sm" onPress={() => step(-1)}>
          <ChevronLeft size={15} aria-hidden="true" />
          Anterior
        </Button>
        <Button variant="secondary" size="sm" onPress={() => step(1)}>
          Próximo
          <ChevronRight size={15} aria-hidden="true" />
        </Button>
      </div>
    </DeskPanelV1>
  );
}
