import type { CoreModuleContract, PlatformRoute } from '../../shared/platform-contract';
import { notesModule, notesSectionCapabilityV1, notesSections } from './notes-module';
import { platformHref } from './routes';
import { LIBRARY_SECTIONS, libraryHref } from '../features/library/sections';
import {
  studentPortalModule,
  studentPortalSections,
  studentPortalHref,
} from './student-portal-module';

export type SearchCategory = 'Área' | 'Seção';

export type PlatformSearchItem = {
  id: string;
  label: string;
  description: string;
  category: SearchCategory;
  href: string;
  searchText: string;
  route: PlatformRoute;
};

export function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR');
}

export function buildSearchItems(modules: readonly CoreModuleContract[]): PlatformSearchItem[] {
  const core = modules.map((module) => ({
    id: `core:${module.id}`,
    label: module.name,
    description: module.description,
    category: 'Área' as const,
    href:
      module.route === 'banco-de-notas'
        ? '#/banco-de-notas?area=performance'
        : platformHref(module.route),
    searchText: normalizeSearch(
      `${module.name} ${module.description} ${module.route} ${module.capabilities.join(' ')}`,
    ),
    route: module.route,
  }));

  const notesAccess =
    modules.find((module) => module.route === notesModule.route)?.capabilities ?? [];
  const notes = notesSections
    .filter((section) => notesAccess.includes(notesSectionCapabilityV1(section.id)))
    .map((section) => ({
      id: `notes:${section.id}`,
      label: section.label,
      description:
        section.id === 'importacao'
          ? section.description
          : `${notesModule.name} · ${section.description}`,
      category: section.id === 'importacao' ? ('Área' as const) : ('Seção' as const),
      href: section.href,
      searchText: normalizeSearch(
        `${notesModule.name} ${notesModule.description} ${section.label} ${section.description} ${section.searchTerms}`,
      ),
      route: notesModule.route,
    }));

  const portal = modules.some((module) => module.route === 'painel-do-aluno')
    ? studentPortalSections.map((section) => ({
        id: 'student-portal:' + section.id,
        label: section.label,
        description: studentPortalModule.name + ' · ' + section.description,
        category: 'Seção' as const,
        href: studentPortalHref(section.id),
        searchText: normalizeSearch(
          studentPortalModule.name +
            ' portal aluno 2026 ' +
            section.label +
            ' ' +
            section.description,
        ),
        route: studentPortalModule.route,
      }))
    : [];
  const library = modules.some((module) => module.route === 'biblioteca')
    ? LIBRARY_SECTIONS.map((section) => ({
        id: 'library:' + section.id,
        label: section.label,
        description: 'Biblioteca · ' + section.description,
        category: 'Seção' as const,
        href: libraryHref(section.id),
        searchText: normalizeSearch(`biblioteca livros ${section.label} ${section.description}`),
        route: 'biblioteca' as const,
      }))
    : [];
  return [...core, ...notes, ...portal, ...library];
}

export function filterSearchItems(
  items: PlatformSearchItem[],
  query: string,
  limit = 7,
): PlatformSearchItem[] {
  const normalizedQuery = normalizeSearch(query.trim());
  const queryTerms = normalizedQuery.split(/\s+/u).filter(Boolean);
  const matches = queryTerms.length
    ? items.filter((item) => queryTerms.every((term) => item.searchText.includes(term)))
    : items;
  return matches.slice(0, Math.max(0, limit));
}
