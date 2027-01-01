import { Avatar, Button, Popover } from '@heroui/react';
import { Bell, ChevronDown, LogOut } from 'lucide-react';
import { memo, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { teacherPhotoSrcV1 } from '../../../shared/teachers/portal-v1';
import { SCHOOL_LOGO_SRC_V1 } from '../../shared/brand/school-mark-v1';
import { SCHOOL, shortDay, type School } from '../school';
import { Choices } from '../ui';
import { WithAnswers } from './answered';
import { go, tabsHere, type Tab } from './pages';
import { Saving } from './saving';
import { steady } from './steady';

/** Tells the page how tall the wall's bars are (`--bars`): what is under them ends there. */
export function useBarsHeight() {
  const bars = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const element = bars.current;
    if (!element) return;
    const watch = new ResizeObserver(() =>
      document.documentElement.style.setProperty('--bars', `${element.offsetHeight}px`),
    );
    watch.observe(element);
    return () => watch.disconnect();
  }, []);
  return bars;
}

const Notices = memo(function Notices({ notices }: Readonly<{ notices: School['notices'] }>) {
  return (
    <Popover>
      <Button
        isIconOnly
        size="sm"
        variant="ghost"
        className="tp-bell"
        aria-label="Avisos da escola"
      >
        <Bell size={17} />
        {notices.length ? <i aria-hidden="true" /> : null}
      </Button>
      <Popover.Content placement="bottom end">
        <Popover.Dialog className="tp-notices">
          <Popover.Heading>Avisos da escola</Popover.Heading>
          {notices.map(({ id, text, until }) => (
            <article key={id}>
              <p>{text}</p>
              <time dateTime={until}>até {shortDay(until)}</time>
            </article>
          ))}
          {notices.length ? null : <p>Nenhum aviso agora.</p>}
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
});

/** The year of the page and, one press away, the others the teacher had classes in. */
const Years = steady(function Years({ onYear }: Readonly<{ onYear: (year: number) => void }>) {
  const { year, years, current } = SCHOOL;
  const [isOpen, setOpen] = useState(false);
  if (years.length === 1) return <span className="th-year">{year}</span>;
  return (
    <Popover isOpen={isOpen} onOpenChange={setOpen}>
      <Button
        size="sm"
        variant="ghost"
        className="th-year"
        data-past={year !== current}
        aria-label={`Ano letivo de ${year}: trocar`}
      >
        {year}
        <ChevronDown size={14} aria-hidden="true" />
      </Button>
      <Popover.Content placement="bottom end">
        <Popover.Dialog className="tp-years">
          <Popover.Heading>Ano letivo</Popover.Heading>
          <Choices
            label="Ano letivo"
            value={String(year)}
            options={years.map((one) => ({ id: String(one), name: String(one) }))}
            onChange={(next) => {
              setOpen(false);
              onYear(Number(next));
            }}
          />
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
});

export const Tabs = memo(function Tabs({
  tab,
  short = false,
}: Readonly<{ tab: Tab; short?: boolean }>) {
  // The calendar of the year opens from the week.
  const on = tab === 'calendario' ? 'semana' : tab;
  return tabsHere().map(([id, name, Icon]) => (
    <button
      key={id}
      type="button"
      aria-current={id === on ? 'page' : undefined}
      onClick={() => go(id)}
    >
      <Icon aria-hidden="true" />
      {short ? name.split(' ')[0] : name}
      {id === on ? <i aria-hidden="true" /> : null}
    </button>
  ));
});

/** Who is in, and the way out. */
const Me = steady(function Me({ onLeave }: Readonly<{ onLeave: () => void }>) {
  return (
    <>
      <Avatar size="sm" className="th-me">
        <Avatar.Image src={teacherPhotoSrcV1(SCHOOL.teacher.oid)} alt={SCHOOL.teacher.name} />
        <Avatar.Fallback>{SCHOOL.teacher.initials}</Avatar.Fallback>
      </Avatar>
      <Button isIconOnly size="sm" variant="ghost" aria-label="Sair" onPress={onLeave}>
        <LogOut size={17} />
      </Button>
    </>
  );
});

/** The first line of the wall: the pages and what goes with them (`children`), which a phone has
 * elsewhere, whether everything is saved, the year, the school's notices and the way out. */
export const MainBar = steady(function MainBar({
  tab,
  phone,
  notices,
  children,
  onComeIn,
  onYear,
  onLeave,
}: Readonly<{
  tab: Tab;
  phone: boolean;
  notices: School['notices'];
  /** Not on a phone. */
  children?: ReactNode;
  onComeIn: () => void;
  onYear: (year: number) => void;
  onLeave: () => void;
}>) {
  return (
    <div className="th-bar">
      <button
        type="button"
        className="th-brand"
        aria-label="Portal do Professor"
        onClick={() => go('hoje')}
      >
        <img src={SCHOOL_LOGO_SRC_V1} alt="" width={32} height={32} />
        <span>Portal do Professor</span>
      </button>
      {phone ? null : (
        <>
          <nav className="th-tabs" aria-label="Páginas">
            <Tabs tab={tab} />
          </nav>
          {children}
        </>
      )}
      {tab === 'notas' ? null : (
        <WithAnswers read={(now) => now}>
          {(now) => (now.kind === 'saved' ? null : <Saving state={now} onComeIn={onComeIn} />)}
        </WithAnswers>
      )}
      <Years onYear={onYear} />
      <Notices notices={notices} />
      <Me onLeave={onLeave} />
    </div>
  );
});
