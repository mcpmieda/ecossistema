// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();

function source(path: string): string {
  return readFileSync(join(root, path), 'utf8');
}

describe('Centro de Administração production release', () => {
  it('does not expose release-candidate or developer-only language in the production interface', () => {
    const presentation = [
      source('src/App.tsx'),
      source('src/platform/navigation.tsx'),
      source('src/platform/pages.tsx'),
      source('src/platform/presentation.tsx'),
    ].join('\n');

    expect(presentation).not.toMatch(
      /Ambiente de validação|Centro em validação controlada|Validação restrita|capabilities administrativas|nesta candidata|ativo em validação|Microsoft Entra ID|HealthEndpoint|read model|\bBFF\b|sidebar-validation-alert/u,
    );
  });
});
