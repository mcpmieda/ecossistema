import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Skeleton, ToggleButton, ToggleButtonGroup } from '@heroui/react';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { notifyLiveChangeV1 } from '../../../shared/live-data/live-refresh-v1';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import type {
  PreviousCouncilClassV1,
  PreviousCouncilStudentV1,
} from '../../../../shared/gradebook-contracts/registrations/previous-council-v1';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import '../../student-portal-admin/shared/student-avatar-v1.css';
import { ClassButtonsV1 } from '../shared/class-buttons-v1';
import { requestRegistrationsV1 } from './registrations-client-v1';
import './registrations-v1.css';

type ValueV1 = PreviousCouncilStudentV1['value'];

/** Green when every active student is registered, red when none, yellow in between; a class
 * without active students has no colour. */
export function coverageV1(item: Pick<PreviousCouncilClassV1, 'total' | 'registered'>) {
  if (item.total === 0) return undefined;
  if (item.registered === item.total) return 'complete';
  return item.registered === 0 ? 'none' : 'partial';
}

/** Cadastros: who the previous year's Conselho approved (BN-DEC-070). */
export function RegistrationsPageV1({ isActive = true }: Readonly<{ isActive?: boolean }>) {
  const scope = useGradebookYear();
  if (!scope?.year) return null;
  return (
    <RegistrationsV1
      key={`${scope.epoch}:${scope.year}`}
      year={scope.year}
      isActive={isActive}
      onAuthorizationLost={scope.clearAuthorization}
    />
  );
}

function RegistrationsV1({
  year,
  isActive,
  onAuthorizationLost,
}: Readonly<{ year: number; isActive: boolean; onAuthorizationLost: () => void }>) {
  const [classes, setClasses] = useState<readonly PreviousCouncilClassV1[] | null>(null);
  const [classId, setClassId] = useState<number | null>(null);
  const [students, setStudents] = useState<readonly PreviousCouncilStudentV1[] | null>(null);
  const [failure, setFailure] = useState<'load' | null>(null);
  const [unsaved, setUnsaved] = useState<{ studentId: number; value: ValueV1 } | null>(null);
  // The newest reading wins (a class chosen while the list still loads); a refresh waits for the
  // writes still on their way.
  const sequence = useRef(0);
  const saving = useRef(0);
  // The class on screen now, for a save that ends after another class was chosen.
  const shownClass = useRef(classId);
  shownClass.current = classId;

  const load = useCallback(async () => {
    const ticket = ++sequence.current;
    const list = await requestRegistrationsV1({ contractVersion: 1, operation: 'classes', year });
    const roster =
      classId === null
        ? null
        : await requestRegistrationsV1({
            contractVersion: 1,
            operation: 'students',
            year,
            classId,
          });
    if (ticket !== sequence.current) return;
    if (list.state === 'not-authorized' || roster?.state === 'not-authorized') {
      onAuthorizationLost();
      return;
    }
    if (list.state !== 'ready' || list.operation !== 'classes') {
      setFailure('load');
      return;
    }
    setFailure(null);
    setClasses(list.classes);
    if (roster?.state === 'ready' && roster.operation === 'students') setStudents(roster.students);
    else if (roster) setFailure('load');
  }, [year, classId, onAuthorizationLost]);
  useEffect(() => {
    if (isActive) void load();
  }, [isActive, load]);
  useLiveRefreshV1(load, {
    enabled: isActive,
    domains: ['gradebook'],
    canRefresh: () => saving.current === 0,
  });

  const select = (id: number | null) => {
    setClassId(id);
    setStudents(null);
    setUnsaved(null);
  };

  /** Shown at once; written next; put back as it was if the write fails. */
  const save = async (studentId: number, value: ValueV1) => {
    const before = students?.find((item) => item.id === studentId)?.value;
    if (before === undefined || before === value) return;
    const apply = (next: ValueV1, previous: ValueV1) => {
      setStudents((list) =>
        list ? list.map((item) => (item.id === studentId ? { ...item, value: next } : item)) : list,
      );
      // The class's colour follows: one more or one less registered.
      const step = Number(next !== null) - Number(previous !== null);
      if (step !== 0)
        setClasses((list) =>
          list
            ? list.map((item) =>
                item.id === classId ? { ...item, registered: item.registered + step } : item,
              )
            : list,
        );
    };
    apply(value, before);
    setUnsaved(null);
    saving.current += 1;
    const response = await requestRegistrationsV1({
      contractVersion: 1,
      operation: 'save',
      year,
      studentId,
      value,
    });
    saving.current -= 1;
    if (response.state === 'not-authorized') onAuthorizationLost();
    if (response.state !== 'ready') {
      apply(before, value);
      if (shownClass.current === classId) setUnsaved({ studentId, value });
      return;
    }
    notifyLiveChangeV1('gradebook');
    notifyLiveChangeV1('portal');
  };

  return (
    <div className="registrations">
      <aside className="registrations__classes">
        {classes ? (
          <ClassButtonsV1
            label="Turmas dos cadastros"
            classes={classes.map((item) => ({
              id: item.id,
              label: item.label,
              state: coverageV1(item),
              description: `${item.label}, ${item.name}: ${item.registered} de ${item.total} cadastrados`,
            }))}
            selectedId={classId}
            disabled={false}
            onSelect={select}
          />
        ) : (
          <Skeleton className="h-24 rounded-xl" />
        )}
      </aside>
      <section className="registrations__students" aria-label="Alunos da turma">
        {failure ? (
          <div role="alert" className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-danger">Não foi possível carregar.</span>
            <Button size="sm" variant="secondary" onPress={() => void load()}>
              Tentar novamente
            </Button>
          </div>
        ) : null}
        {unsaved ? (
          <div role="alert" className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-danger">Não foi possível salvar.</span>
            <Button
              size="sm"
              variant="secondary"
              onPress={() => void save(unsaved.studentId, unsaved.value)}
            >
              Tentar novamente
            </Button>
          </div>
        ) : null}
        {classId !== null && students === null && !failure ? (
          <Skeleton className="h-40 rounded-xl" />
        ) : null}
        {students?.map((student) => (
          <div key={student.id} className="registrations__student">
            <LinkedStudentPhotoAvatarV1
              decorative
              size="sm"
              className="pa-student-avatar"
              fallbackTone={student.id % 6}
              subject={{ source: 'gradebook', academicYear: year, studentIds: [student.id] }}
            />
            <span className="registrations__name">{student.name}</span>
            <ToggleButtonGroup
              aria-label={`Conselho anterior: ${student.name}`}
              size="sm"
              selectionMode="single"
              selectedKeys={student.value === null ? [] : [student.value ? 'yes' : 'no']}
              onSelectionChange={(keys) => {
                const [key] = [...keys];
                void save(student.id, key === undefined ? null : key === 'yes');
              }}
            >
              <ToggleButton id="yes">Aprovado no conselho anterior</ToggleButton>
              <ToggleButton id="no">Não aprovado no conselho anterior</ToggleButton>
            </ToggleButtonGroup>
          </div>
        ))}
      </section>
    </div>
  );
}
