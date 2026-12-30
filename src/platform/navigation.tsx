import {
  useCallback,
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  Bot,
  BookMarked,
  BookOpen,
  CalendarDays,
  ChartColumn,
  Circle,
  ClipboardCheck,
  ClipboardPen,
  CloudCog,
  Gavel,
  IdCard,
  HeartPulse,
  LayoutDashboard,
  type LucideIcon,
  MonitorSmartphone,
  School,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Upload,
  Users,
} from 'lucide-react';
import type { CoreModuleContract, PlatformRoute } from '../../shared/platform-contract';
import { defaultNotesSectionId, notesSectionCapabilityV1, notesSections } from './notes-module';
import { useSidebarHealthV1 } from './sidebar-health-v1';
import {
  reconciliationPendingLabelV1,
  useReconciliationPendingCountV1,
  useReconciliationPendingReaderV1,
} from './reconciliation-pending-v1';
import {
  auditPendingLabelV1,
  useAuditPendingCountV1,
  useAuditPendingReaderV1,
} from './audit-pending-v1';
import {
  registrationsPendingLabelV1,
  useRegistrationsPendingCountV1,
  useRegistrationsPendingReaderV1,
} from './registrations-pending-v1';
import { RECONCILIATION_PENDING_CAP_V1 } from '../../shared/student-identity/reconciliation-v1';
import {
  portalSectionFromHash,
  studentPortalHref,
  studentPortalSections,
} from './student-portal-module';
import { platformHref, routeIcons } from './routes';
import {
  LIBRARY_SECTIONS,
  libraryHref,
  librarySectionFromHash,
} from '../features/library/sections';
import {
  TEACHERS_SECTIONS,
  teachersHref,
  teachersSectionFromHash,
} from '../features/teachers/sections';
import { usePlatformCapabilitiesV1 } from './capabilities-context-v1';
import { useLockRequestsCountV1 } from './lock-requests-v1';
import { guardDraftLinkV1, SectionLinksV1 } from './section-links-v1';

/*
 * The sections of each service. The side column lists the areas of the Centro and the sections of
 * the open one are tabs in the top bar.
 */
type ServiceSectionV2 = { id: string; label: string; href: string; icon: LucideIcon };
const PORTAL_SECTION_ICONS_V2: Record<string, LucideIcon> = {
  overview: LayoutDashboard,
  accounts: Users,
  policies: SlidersHorizontal,
  sessions: MonitorSmartphone,
  audit: ShieldCheck,
};
const NOTES_SECTION_ICONS_V2: Record<string, LucideIcon> = {
  [defaultNotesSectionId]: Upload,
  audit: ShieldCheck,
  performance: ChartColumn,
  records: IdCard,
  council: Gavel,
  registrations: ClipboardCheck,
  settings: Settings2,
  onedrive: CloudCog,
  reconciliation: Users,
};
/** Sections of the Banco de notas shown under the area Importação, in the order of its tabs: the
 * OneDrive automatic read, the Auditoria, the manual import and the Conciliação. */
const IMPORT_AREA_ORDER_V1 = ['onedrive', 'audit', defaultNotesSectionId, 'reconciliation'];
const IMPORT_AREA_SECTIONS_V1: ReadonlySet<string> = new Set(IMPORT_AREA_ORDER_V1);
export function importAreaSectionsV1(): ServiceSectionV2[] {
  return IMPORT_AREA_ORDER_V1.flatMap((id) => {
    const section = notesSections.find((item) => item.id === id);
    if (!section) return [];
    return [
      {
        id: section.id,
        label: section.label,
        href: id === defaultNotesSectionId ? '#/banco-de-notas?area=importacao' : section.href,
        icon: NOTES_SECTION_ICONS_V2[section.id] ?? Circle,
      },
    ];
  });
}
/** The Importação's count in the side column: the Auditoria's and the Conciliação's together. */
function importPendingLabelV1(audit: number | null, reconciliation: number | null): string | null {
  const capped = (audit ?? 0) > 999 || (reconciliation ?? 0) > RECONCILIATION_PENDING_CAP_V1;
  const total =
    Math.min(audit ?? 0, 999) + Math.min(reconciliation ?? 0, RECONCILIATION_PENDING_CAP_V1);
  if (total === 0) return null;
  return capped ? `${total}+` : String(total);
}
export function serviceSectionsV2(route: PlatformRoute): ServiceSectionV2[] {
  if (route === 'painel-do-aluno')
    return studentPortalSections.map((section) => ({
      id: section.id,
      label: section.label,
      href: studentPortalHref(section.id),
      icon: PORTAL_SECTION_ICONS_V2[section.id] ?? Circle,
    }));
  if (route === 'banco-de-notas')
    return notesSections
      .filter((section) => !IMPORT_AREA_SECTIONS_V1.has(section.id))
      .map((section) => ({
        id: section.id,
        label: section.label,
        href: section.href,
        icon: NOTES_SECTION_ICONS_V2[section.id] ?? Circle,
      }));
  if (route === 'operacao')
    return [{ id: 'health', label: 'Saúde', href: '#/operacao', icon: HeartPulse }];
  if (route === 'biblioteca')
    return LIBRARY_SECTIONS.map((section) => ({
      id: section.id,
      label: section.label,
      href: libraryHref(section.id),
      icon: LIBRARY_SECTION_ICONS[section.id] ?? Circle,
    }));
  if (route === 'professores')
    return TEACHERS_SECTIONS.map((section) => ({
      id: section.id,
      label: section.label,
      href: teachersHref(section.id),
      icon: TEACHERS_SECTION_ICONS[section.id] ?? Circle,
    }));
  return [];
}
const LIBRARY_SECTION_ICONS: Record<string, LucideIcon> = {
  inicio: LayoutDashboard,
  literario: BookOpen,
  didaticos: BookMarked,
  inventario: ClipboardCheck,
  relatorios: ChartColumn,
  cadastros: Settings2,
};
const TEACHERS_SECTION_ICONS: Record<string, LucideIcon> = {
  professores: Users,
  turmas: School,
  lancamento: ClipboardPen,
  agenda: CalendarDays,
  assistente: Bot,
};
/** The section in the address; each service falls back to its own first section. */
export function serviceSectionFromHashV2(route: PlatformRoute, hash: string): string {
  // The platform's SharePoint Auditoria was retired: Saúde is the only section.
  if (route === 'operacao') return 'health';
  if (route === 'biblioteca') return librarySectionFromHash(hash);
  if (route === 'professores') return teachersSectionFromHash(hash);
  if (route === 'painel-do-aluno') return portalSectionFromHash(hash);
  const requested = new URLSearchParams(hash.split('?')[1] ?? '').get('area');
  return notesSections.some((section) => section.id === requested)
    ? (requested as string)
    : defaultNotesSectionId;
}
/** Services first, then the platform areas. */
const TOP_ORDER_V2: readonly PlatformRoute[] = [
  'banco-de-notas',
  'painel-do-aluno',
  'professores',
  'biblioteca',
  'operacao',
  'configuracoes',
];
const topOrderV2 = (modules: CoreModuleContract[]) =>
  [...modules].sort(
    (left, right) => TOP_ORDER_V2.indexOf(left.route) - TOP_ORDER_V2.indexOf(right.route),
  );
/** Areas about the Centro itself; the others are the work of the school. */
const SYSTEM_ROUTES_V1: ReadonlySet<PlatformRoute> = new Set(['operacao', 'configuracoes']);

/** Navigation areas reuse the authorized services and their existing addresses. */
export function mainNavigationAreasV1(
  modules: CoreModuleContract[],
  route: PlatformRoute,
  section: string,
) {
  return topOrderV2(modules).flatMap((module) => {
    const common = { route: module.route, icon: routeIcons[module.route] };
    if (module.route === 'banco-de-notas') {
      const allowed = (item: { id: string }) =>
        module.capabilities.includes(notesSectionCapabilityV1(item.id));
      const importSections = importAreaSectionsV1().filter(allowed);
      return [
        {
          ...common,
          id: module.id,
          name: module.name,
          href: '#/banco-de-notas?area=performance',
          open: route === module.route && !IMPORT_AREA_SECTIONS_V1.has(section),
          sections: serviceSectionsV2(module.route).filter(allowed),
        },
        {
          ...common,
          id: 'navigation.import',
          name: 'Importação',
          icon: Upload,
          // The first of its tabs this person may open.
          href: importSections[0]?.href ?? '#/banco-de-notas?area=importacao',
          open: route === module.route && IMPORT_AREA_SECTIONS_V1.has(section),
          sections: importSections,
        },
      ].filter((area) => area.sections.length > 0);
    }
    return [
      {
        ...common,
        id: module.id,
        name: module.name,
        href: platformHref(module.route),
        open: route === module.route,
        sections: serviceSectionsV2(module.route),
      },
    ];
  });
}

/*
 * Composition: the side column lists only the areas of the Centro, and the sections of the open
 * area are tabs in the top bar.
 */
const HEALTH_LABELS_V1 = { normal: 'Normal', attention: 'Atenção', critical: 'Crítico' } as const;

/**
 * The open area's tab is one piece that slides from area to area, like a fill running down or up
 * the column; by a transform, which the browser moves even while the page opened is being built.
 * It leaves on the click itself (`slideTo`), before that page is built; it is placed at once the
 * first time and when the column changes size. Returns `slideTo`.
 */
function useSlidingTabV1(
  groups: RefObject<HTMLDivElement | null>,
  tab: RefObject<HTMLSpanElement | null>,
  openId: string | null,
) {
  const placed = useRef(false);
  const place = useCallback(
    (animate: boolean, to?: HTMLElement) => {
      const box = groups.current;
      const piece = tab.current;
      if (!box || !piece) return;
      const link = to ?? box.querySelector<HTMLElement>('.shell-side__area[data-open="true"]');
      piece.hidden = !link;
      if (!link) {
        placed.current = false;
        return;
      }
      const area = link.getBoundingClientRect();
      const top = area.top - box.getBoundingClientRect().top + box.scrollTop;
      piece.toggleAttribute('data-instant', !animate || !placed.current);
      piece.style.height = `${area.height}px`;
      piece.style.transform = `translateY(${top}px)`;
      placed.current = true;
    },
    [groups, tab],
  );
  useLayoutEffect(() => {
    place(true);
  }, [openId, place]);
  useLayoutEffect(() => {
    const box = groups.current;
    if (!box || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => place(false));
    observer.observe(box);
    return () => observer.disconnect();
  }, [groups, place]);
  return useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      // Another tab or window, or a click the edit open kept here: the area stays.
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey) return;
      place(true, event.currentTarget);
    },
    [place],
  );
}

export function ShellSidebarV3({
  route,
  section,
  modules,
  brand,
}: Readonly<{
  route: PlatformRoute;
  section: string;
  modules: CoreModuleContract[];
  brand: ReactNode;
}>) {
  const areas = mainNavigationAreasV1(modules, route, section);
  const groups = [
    { label: 'Menu principal', areas: areas.filter((area) => !SYSTEM_ROUTES_V1.has(area.route)) },
    { label: 'Sistema', areas: areas.filter((area) => SYSTEM_ROUTES_V1.has(area.route)) },
  ].filter((group) => group.areas.length > 0);
  const health = useSidebarHealthV1(areas.some((area) => area.route === 'operacao'));
  const importTabs = areas.find((area) => area.id === 'navigation.import')?.sections ?? [];
  const readsAudit = importTabs.some((item) => item.id === 'audit');
  const readsReconciliation = importTabs.some((item) => item.id === 'reconciliation');
  const readsRegistrations = areas.some((area) =>
    area.sections.some((item) => item.id === 'registrations'),
  );
  const visit = `${route}:${section}`;
  useAuditPendingReaderV1(readsAudit, visit);
  useReconciliationPendingReaderV1(readsReconciliation, visit);
  useRegistrationsPendingReaderV1(readsRegistrations, visit);
  const auditCount = useAuditPendingCountV1();
  const reconciliationCount = useReconciliationPendingCountV1();
  const pending = importPendingLabelV1(
    readsAudit ? auditCount : null,
    readsReconciliation ? reconciliationCount : null,
  );
  const toApprove = useLockRequestsCountV1(
    usePlatformCapabilitiesV1()?.includes('platform.accounts.manage') ?? false,
    visit,
  );
  const groupsBox = useRef<HTMLDivElement>(null);
  const tab = useRef<HTMLSpanElement>(null);
  const slideTo = useSlidingTabV1(groupsBox, tab, areas.find((area) => area.open)?.id ?? null);
  return (
    <nav aria-label="Navegação principal" className="shell-side">
      <div className="shell-side__brand">{brand}</div>
      <div ref={groupsBox} className="shell-side__groups">
        <span ref={tab} className="shell-side__tab" aria-hidden="true" hidden />
        {groups.map((group) => (
          <div key={group.label}>
            <p className="shell-side__group-label">{group.label}</p>
            <ul className="shell-side__areas">
              {group.areas.map((module) => {
                const Icon = module.icon;
                return (
                  <li key={module.id}>
                    <a
                      href={module.href}
                      aria-current={module.open ? 'page' : undefined}
                      data-open={module.open ? 'true' : undefined}
                      title={module.name}
                      className="shell-side__area no-underline"
                      onClick={(event) => {
                        guardDraftLinkV1(event);
                        slideTo(event);
                      }}
                    >
                      <Icon className="size-4 shrink-0" aria-hidden />
                      <span className="min-w-0 leading-tight">{module.name}</span>
                      {module.id === 'navigation.import' && pending && (
                        <span className="shell-side__count">
                          {pending}
                          <span className="sr-only"> pendências</span>
                        </span>
                      )}
                      {module.route === 'configuracoes' && toApprove && (
                        <span className="shell-side__count">
                          {toApprove}
                          <span className="sr-only"> para aprovar</span>
                        </span>
                      )}
                      {module.route === 'operacao' && health && health !== 'unknown' && (
                        <span className="shell-side__status" data-state={health}>
                          <span className="sr-only">{HEALTH_LABELS_V1[health]}</span>
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}

/** Route navigation retains the tab appearance without dangling tab-panel relationships. */
export function ShellSectionTabsV1({
  route,
  section,
  modules,
}: Readonly<{
  route: PlatformRoute;
  section: string;
  modules: CoreModuleContract[];
}>) {
  const area = mainNavigationAreasV1(modules, route, section).find((module) => module.open);
  const auditCount = useAuditPendingCountV1();
  const reconciliationCount = useReconciliationPendingCountV1();
  const registrationsCount = useRegistrationsPendingCountV1();
  const counts: Readonly<Record<string, string | null>> = {
    audit: auditPendingLabelV1(auditCount),
    reconciliation: reconciliationPendingLabelV1(reconciliationCount),
    registrations: registrationsPendingLabelV1(registrationsCount),
  };
  const sections = (area?.sections ?? []).map((item) =>
    area?.route === 'banco-de-notas' && item.id in counts
      ? { ...item, count: counts[item.id] }
      : item,
  );
  if (!area || sections.length === 0) return null;
  return <SectionLinksV1 label={`Seções de ${area.name}`} section={section} sections={sections} />;
}
