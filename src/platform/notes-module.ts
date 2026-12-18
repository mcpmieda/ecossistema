import type { CoreModuleContract, PlatformCapability } from '../../shared/platform-contract';
import { platformHref } from './routes';

export const notesModule: CoreModuleContract = {
  id: 'content.notes',
  name: 'Banco de notas',
  description: 'Importação, reconhecimento e evolução do fluxo de notas escolares.',
  route: 'banco-de-notas',
  state: 'ready',
  requiredRole: 'ADMINISTRADOR',
  capabilities: [
    'area.desempenho',
    'area.importacao',
    'area.painel-do-aluno',
    'gradebook.persistence.admin',
  ],
};

type NotesSection = {
  id: string;
  label: string;
  description: string;
  href: string;
};

export const defaultNotesSectionId = 'importacao';

const notesHref = platformHref('banco-de-notas');
const notesAreaHref = (area: string): string => `${notesHref}?area=${encodeURIComponent(area)}`;
/** The Conciliação, a tab of the Importação. */
export const reconciliationHrefV1 = notesAreaHref('reconciliation');
/** The Auditoria, linked from each imported file's problems. */
export const auditHrefV1 = notesAreaHref('audit');

/** In the order of the tabs: Desempenho first, Cadastros (who the previous Conselho approved)
 * before the Conselho, and Auditoria beside Configurações. */
export const notesSections: NotesSection[] = [
  {
    id: defaultNotesSectionId,
    label: 'Importação manual',
    description: 'Importar e reconhecer planilhas de notas XLSB, XLSX e XLS.',
    href: notesHref,
  },
  {
    id: 'performance',
    label: 'Desempenho',
    description: 'Analisar resultado, quantitativo, qualitativo e avaliações por turma.',
    href: notesAreaHref('performance'),
  },
  {
    id: 'records',
    label: 'Boletim e ficha',
    description: 'Conferir e imprimir a ficha individual dos alunos.',
    href: notesAreaHref('records'),
  },
  {
    id: 'registrations',
    label: 'Cadastros',
    description: 'Cadastrar quem foi aprovado no Conselho do ano anterior.',
    href: notesAreaHref('registrations'),
  },
  {
    id: 'council',
    label: 'Conselho',
    description: 'Abrir fila, decisões e fechamento institucional do Conselho de Classe.',
    href: notesAreaHref('council'),
  },
  {
    id: 'audit',
    label: 'Auditoria',
    description: 'Revisar ocorrências, reconciliações, histórico e resoluções.',
    href: auditHrefV1,
  },
  {
    id: 'onedrive',
    label: 'OneDrive',
    description: 'Leitura automática das planilhas salvas na pasta do OneDrive da secretaria.',
    href: notesAreaHref('onedrive'),
  },
  {
    id: 'reconciliation',
    label: 'Conciliação',
    description: 'Conferir pendências e conciliar alunos.',
    href: reconciliationHrefV1,
  },
  {
    id: 'settings',
    label: 'Configurações',
    description: 'Administrar o ciclo de vida dos anos letivos do Banco de Notas.',
    href: notesAreaHref('settings'),
  },
];

/** The capability each section of the Banco de notas needs (#1513). The Conciliação, a tab of the
 * Importação, keeps the Painel do Aluno's grant its server operations require. */
export function notesSectionCapabilityV1(sectionId: string): PlatformCapability {
  if (sectionId === defaultNotesSectionId || sectionId === 'audit' || sectionId === 'onedrive')
    return 'area.importacao';
  if (sectionId === 'reconciliation') return 'area.painel-do-aluno';
  return sectionId === 'settings' || sectionId === 'registrations'
    ? 'gradebook.persistence.admin'
    : 'area.desempenho';
}
