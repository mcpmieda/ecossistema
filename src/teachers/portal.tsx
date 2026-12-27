import { Avatar, Button, Dropdown, Label, Popover } from '@heroui/react';
import { Bell, CalendarDays, House, LayoutGrid, LogOut, PencilLine } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { SCHOOL_LOGO_SRC_V1 } from '../shared/brand/school-mark-v1';
import { Agenda } from './agenda';
import { ClassPage, Classes } from './classes';
import { Entrance } from './entrance';
import { GradesDesk, GradesPhone } from './grades';
import {
  classOf,
  CLASSES,
  NOTICES,
  TEACHER,
  TERMS,
  type Mark,
  type MarkId,
  type Student,
} from './sample-data';
import { StudentWindow } from './student';
import { Today } from './today';
import './teachers.css';

export type Go = (to: string) => void;
export type Grades = Record<string, Student[]>;

const TABS = [
  ['hoje', 'Hoje', House],
  ['turmas', 'Turmas', LayoutGrid],
  ['notas', 'Notas', PencilLine],
  ['agenda', 'Agenda', CalendarDays],
] as const;

const PHONE = matchMedia('(max-width: 759px)');
const usePhone = () =>
  useSyncExternalStore(
    (changed) => {
      PHONE.addEventListener('change', changed);
      return () => PHONE.removeEventListener('change', changed);
    },
    () => PHONE.matches,
  );

const routeNow = () => location.hash.slice(1);
/** The page in the address, changing as one movement; coming back lands where the person was. */
function useRoute(): [string, Go] {
  const [route, setRoute] = useState(routeNow);
  const places = useRef(new Map<string, number>());
  const shown = useRef(route);
  const forward = useRef(false);
  useEffect(() => {
    const change = () => {
      const next = routeNow();
      places.current.set(shown.current, scrollY);
      shown.current = next;
      const apply = () => {
        flushSync(() => setRoute(next));
        scrollTo(0, forward.current ? 0 : (places.current.get(next) ?? 0));
        forward.current = false;
      };
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!document.startViewTransition || still || document.hidden) return apply();
      document.startViewTransition(apply).ready.catch(() => undefined);
    };
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);
  return [
    route,
    (to) => {
      forward.current = true;
      location.hash = to;
    },
  ];
}

export function TeacherPortal({ now }: Readonly<{ now: number }>) {
  const phone = usePhone();
  const [route, open] = useRoute();
  const [grades, setGrades] = useState<Grades>(() =>
    Object.fromEntries(CLASSES.map((group) => [group.id, group.students])),
  );
  const [pick, setPick] = useState({
    group: CLASSES[0]!.id,
    term: TERMS[0] as string,
    mark: 'avaliacao' as MarkId,
  });
  const [student, setStudent] = useState<{ group: string; id: string } | null>(null);
  const [page, id = pick.group] = route.split('/') as [string, string?];

  if (!page) return <Entrance now={now} onEnter={() => open('hoje')} />;

  const go: Go = (to) => {
    const [where, group, who] = to.split('/');
    if (where === 'aluno') setStudent({ group: group!, id: who! });
    else open(to);
  };
  const onPick = (change: Partial<typeof pick>) => setPick({ ...pick, ...change });
  const onMark = (who: string, value: Mark) =>
    setGrades((before) => ({
      ...before,
      [id]: before[id]!.map((item) =>
        item.id === who ? { ...item, marks: { ...item.marks, [pick.mark]: value } } : item,
      ),
    }));
  const typing = phone && page === 'notas';
  const tab = page === 'turma' ? 'turmas' : page;
  const tabs = TABS.map(([key, name, Icon]) => (
    <button
      key={key}
      type="button"
      aria-current={key === tab ? 'page' : undefined}
      onClick={() => go(key)}
    >
      <Icon aria-hidden="true" />
      {name}
      {key === tab ? <i aria-hidden="true" /> : null}
    </button>
  ));

  return (
    <div className="tp-app" data-typing={typing}>
      {typing ? null : (
        <header className="tp-top">
          <button type="button" className="tp-brand" onClick={() => go('hoje')}>
            <img src={SCHOOL_LOGO_SRC_V1} alt="" width={40} height={40} />
            Portal do Professor
          </button>
          {phone ? null : <nav aria-label="Páginas">{tabs}</nav>}
          <div className="tp-top__me">
            <Popover>
              <Button isIconOnly variant="ghost" className="tp-bell" aria-label="Avisos da escola">
                <Bell size={20} />
                <i aria-hidden="true" />
              </Button>
              <Popover.Content placement="bottom end">
                <Popover.Dialog className="tp-notices">
                  <Popover.Heading>Avisos da escola</Popover.Heading>
                  {NOTICES.map((notice) => (
                    <article key={notice.id}>
                      <strong>{notice.title}</strong>
                      <time>{notice.when}</time>
                      <p>{notice.detail}</p>
                    </article>
                  ))}
                </Popover.Dialog>
              </Popover.Content>
            </Popover>
            <Dropdown>
              <Button variant="ghost" isIconOnly className="tp-me" aria-label="Sua conta">
                <Avatar>
                  <Avatar.Fallback>{TEACHER.initials}</Avatar.Fallback>
                </Avatar>
              </Button>
              <Dropdown.Popover placement="bottom end" className="min-w-56">
                <Dropdown.Menu aria-label="Sua conta" onAction={() => open('')}>
                  <Dropdown.Item id="sair" textValue="Sair">
                    <LogOut size={16} aria-hidden="true" />
                    <Label>Sair</Label>
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          </div>
        </header>
      )}

      <main>
        {page === 'turmas' ? (
          <Classes grades={grades} go={go} />
        ) : page === 'turma' ? (
          <ClassPage
            key={id}
            id={id}
            now={now}
            grades={grades}
            go={go}
            pick={pick}
            onPick={onPick}
          />
        ) : page === 'notas' ? (
          phone ? (
            <GradesPhone
              key={`${id}-${pick.mark}`}
              pick={{ ...pick, group: id }}
              grades={grades}
              go={go}
              onPick={onPick}
              onMark={onMark}
            />
          ) : (
            <GradesDesk
              pick={{ ...pick, group: id }}
              grades={grades}
              go={go}
              onPick={onPick}
              onMark={onMark}
            />
          )
        ) : page === 'agenda' ? (
          <Agenda now={now} go={go} />
        ) : (
          <Today now={now} grades={grades} go={go} pick={pick} onPick={onPick} />
        )}
      </main>

      {phone && !typing ? (
        <nav className="tp-bar" aria-label="Páginas">
          {tabs}
        </nav>
      ) : null}

      <StudentWindow
        phone={phone}
        go={go}
        onClose={() => setStudent(null)}
        shown={
          student && {
            group: classOf(student.group),
            student: grades[student.group]!.find((item) => item.id === student.id)!,
          }
        }
      />
    </div>
  );
}
