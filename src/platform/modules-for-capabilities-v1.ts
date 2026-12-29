import {
  STUDENT_PORTAL_MODULE,
  type CoreModuleContract,
  type PlatformCapability,
} from '../../shared/platform-contract';
import { notesModule } from './notes-module';

/** The areas of the Centro besides the Banco de notas. */
export const CORE_MODULES_V1: readonly CoreModuleContract[] = [
  {
    id: 'platform.operations',
    name: 'Saúde',
    description: 'Disponibilidade e sinais operacionais do Portal do Aluno.',
    route: 'operacao',
    state: 'ready',
    requiredRole: 'ADMINISTRADOR',
    capabilities: ['area.saude'],
  },
  {
    id: 'platform.settings',
    name: 'Configurações',
    description: 'Leitura segura das chaves e metadados de configuração da plataforma.',
    route: 'configuracoes',
    state: 'ready',
    requiredRole: 'ADMINISTRADOR',
    capabilities: ['platform.settings.read'],
  },
  STUDENT_PORTAL_MODULE,
  {
    id: 'library',
    name: 'Biblioteca',
    description: 'Acervo literário, empréstimos e livros didáticos.',
    route: 'biblioteca',
    state: 'ready',
    requiredRole: 'ADMINISTRADOR',
    capabilities: ['area.biblioteca'],
  },
  {
    id: 'teachers',
    name: 'Painel dos Professores',
    description: 'Professores, turmas e salas, lançamento de notas, agenda e assistente.',
    route: 'professores',
    state: 'ready',
    requiredRole: 'ADMINISTRADOR',
    capabilities: ['gradebook.persistence.admin'],
  },
];

/**
 * The areas this person may open, from the capabilities /api/me already gave (#1513): an area
 * needs all of its capabilities; the Banco de notas shows with any of its areas and keeps only the
 * capabilities granted. Only the menu follows this: every API checks its capability again.
 */
export function modulesForCapabilitiesV1(
  capabilities: readonly PlatformCapability[],
): CoreModuleContract[] {
  const modules = CORE_MODULES_V1.filter((module) =>
    module.capabilities.every((capability) => capabilities.includes(capability)),
  );
  const notes = notesModule.capabilities.filter((capability) => capabilities.includes(capability));
  return notes.some((capability) => capability.startsWith('area.'))
    ? [...modules, { ...notesModule, capabilities: notes }]
    : modules;
}
