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
  type SchoolClass,
  type Student,
} from './sample-data';
import { StudentWindow } from './student';
import { Today } from './today';
import { SUBJECTS } from './subjects';
import { Choices, ClassPhoto } from './ui';
import './teachers.css';

export type Go = (to: string) => void;
export type Grades = Record<string, Student[]>;
/** The same students in a trimester that has not opened: no grade yet. */
const NOT_OPEN: Grades = Object.fromEntries(
  CLASSES.map((group) => [
    group.id,
    group.students.map((student) => ({
      ...student,
      marks: { atividades: null, avaliacao: null, simulado: null },
    })),
  ]),
);
const SUBJECT_IDS = [...new Set(CLASSES.map((group) => group.subject))];
/** With a class in two subjects, or many classes of several, the subject is chosen on its own and
 * the classes are the ones of that subject. */
const BY_SUBJECT =
  SUBJECT_IDS.length > 1 &&
  (CLASSES.length > 8 || new Set(CLASSES.map((group) => group.label)).size < CLASSES.length);
const SUBJECT_OPTIONS = SUBJECT_IDS.map((id) => ({
  id,
  name: SUBJECTS[id].name,
  node: (
    <>
      <ClassPhoto group={{ subject: id, crop: 0 }} />
      {SUBJECTS[id].name}
    </>
  ),
}));
const classOptions = (classes: SchoolClass[]) =>
  classes.map((group) => ({
    id: group.id,
    name: group.label,
    node:
      BY_SUBJECT || classes.length > 8 ? (
        group.label
      ) : (
        <>
          <ClassPhoto group={{ ...group, crop: 0 }} />
          <p>
            {group.label}
            <small>{SUBJECTS[group.subject].name}</small>
          </p>
        </>
      ),
  }));
const TERM_OPTIONS = TERMS.map(({ name }, index) => ({
  id: String(index),
  name,
  node: (
    <span>
      {name.slice(0, 6)}
      <span>{name.slice(6)}</span>
    </span>
  ),
}));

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
      // Another class on the same page is not a step to come back through.
      if (to.split('/')[0] === shown.current.split('/')[0]) location.replace(`#${to}`);
      else location.hash = to;
    },
  ];
}

/** What stays in place below the bars (a table's head, a side window) stops right under them. */
const measureBars = (bars: HTMLElement | null) => {
  if (!bars) return;
  const watch = new ResizeObserver(() =>
    document.documentElement.style.setProperty('--bars', `${bars.offsetHeight}px`),
  );
  watch.observe(bars);
  return () => watch.disconnect();
};

export function TeacherPortal({ now }: Readonly<{ now: number }>) {
  const phone = usePhone();
  const [route, open] = useRoute();
  const [grades, setGrades] = useState<Grades>(() =>
    Object.fromEntries(CLASSES.map((group) => [group.id, group.students])),
  );
  const [group, setGroup] = useState(
    (CLASSES.find((item) => item.label === '8º B') ?? CLASSES[0]!).id,
  );
  const [termAt, setTermAt] = useState('0');
  const [mark, setMark] = useState<MarkId>('avaliacao');
  const [student, setStudent] = useState<{ group: string; id: string } | null>(null);
  const [page, id = group] = route.split('/') as [string, string?];

  if (!page) return <Entrance now={now} onEnter={() => open('hoje')} />;

  const go: Go = (to) => {
    const [where, which, who] = to.split('/');
    if (where === 'aluno') return setStudent({ group: which!, id: who! });
    if (which) setGroup(which);
    open(to);
  };
  const { subject, label } = classOf(id);
  const classes = BY_SUBJECT ? CLASSES.filter((item) => item.subject === subject) : CLASSES;
  const term = TERMS[Number(termAt)]!;
  const shown = term.week ? grades : NOT_OPEN;
  const onMark = (who: string, value: Mark) =>
    setGrades((before) => ({
      ...before,
      [id]: before[id]!.map((item) =>
        item.id === who ? { ...item, marks: { ...item.marks, [mark]: value } } : item,
      ),
    }));
  const onClass = page === 'turma' || page === 'notas';
  const typing = phone && page === 'notas';
  const GradesPage = phone ? GradesPhone : GradesDesk;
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
      <header className="tp-top" ref={measureBars}>
        {typing ? null : (
          <div className="tp-top__row">
            <button type="button" className="tp-brand" onClick={() => go('hoje')}>
              <img src={SCHOOL_LOGO_SRC_V1} alt="" width={40} height={40} />
              Portal do Professor
            </button>
            {phone ? null : <nav aria-label="Páginas">{tabs}</nav>}
            <div className="tp-top__me">
              <Popover>
                <Button
                  isIconOnly
                  variant="ghost"
                  className="tp-bell"
                  aria-label="Avisos da escola"
                >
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
          </div>
        )}
        <div className="tp-where" data-subjects={BY_SUBJECT}>
          {BY_SUBJECT ? (
            <Choices
              label="Matéria"
              className="tp-choices--subjects"
              options={SUBJECT_OPTIONS}
              value={subject}
              onChange={(next) => {
                const ofSubject = CLASSES.filter((item) => item.subject === next);
                const same = ofSubject.find((item) => item.label === label) ?? ofSubject[0]!;
                if (onClass) go(`${page}/${same.id}`);
                else setGroup(same.id);
              }}
            />
          ) : null}
          <Choices
            label="Turma"
            className="tp-choices--classes"
            options={classOptions(classes)}
            value={onClass ? id : null}
            onChange={(next) => go(`${page === 'notas' ? 'notas' : 'turma'}/${next}`)}
          />
          <Choices
            label="Trimestre"
            className="tp-choices--terms"
            options={TERM_OPTIONS}
            value={termAt}
            onChange={setTermAt}
          />
        </div>
      </header>

      <main>
        {page === 'turmas' ? (
          <Classes classes={classes} term={term} grades={shown} go={go} />
        ) : page === 'turma' ? (
          <ClassPage
            key={id}
            id={id}
            now={now}
            term={term}
            grades={shown}
            go={go}
            mark={mark}
            onMarkId={setMark}
          />
        ) : page === 'notas' ? (
          <GradesPage
            key={phone ? `${id}-${mark}` : undefined}
            id={id}
            term={term}
            mark={mark}
            grades={shown}
            go={go}
            onMarkId={setMark}
            onMark={onMark}
          />
        ) : page === 'agenda' ? (
          <Agenda now={now} go={go} />
        ) : (
          <Today now={now} classes={classes} term={term} grades={shown} go={go} />
        )}
      </main>

      {phone && !typing ? (
        <nav className="tp-bar" aria-label="Páginas">
          {tabs}
        </nav>
      ) : null}

      <StudentWindow
        phone={phone}
        term={term}
        go={go}
        onClose={() => setStudent(null)}
        shown={
          student && {
            group: classOf(student.group),
            student: shown[student.group]!.find((item) => item.id === student.id)!,
          }
        }
      />
    </div>
  );
}
