import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();

function source(path: string): string {
  return readFileSync(join(root, path), 'utf8');
}

describe('HeroUI final hardening contract', () => {
  it('keeps the header search free of drawers, popovers and key hints', () => {
    const search = source('src/platform/search.tsx');

    // Ctrl+K still opens the search (tests/platform-search.test.ts); no key hint is drawn.
    expect(search).not.toContain('Kbd');
    expect(search).toContain('platform-search-mobile-panel');
    expect(search).not.toContain('platform-search-field');
    expect(search).not.toMatch(/\bDrawer\b/u);
    expect(search).not.toMatch(/\bPopover\b/u);
    expect(search).not.toContain('hashchange');
  });

  it('keeps the side column shell and the sign-in recovery texts', () => {
    const app = source('src/App.tsx');

    expect(app).toContain('Não foi possível concluir sua entrada.');
    expect(app).toContain('Entrar novamente');
    expect(app).toContain('<ShellSidebarV3');
    // The old top menu and section row are gone, not hidden: nothing of them is mounted.
    expect(app).not.toContain('TopNavigationV2');
    expect(app).not.toContain('ServiceSidebarV2');
  });

  it('removes Ambient Constellation and all active ambient presentation hooks', () => {
    const presentation = [
      source('src/App.tsx'),
      source('src/platform/navigation.tsx'),
      source('src/platform/pages.tsx'),
      source('src/platform/presentation.tsx'),
      source('src/styles.css'),
    ].join('\n');

    expect(existsSync(join(root, 'src/components/ambient-constellation.tsx'))).toBe(false);
    expect(existsSync(join(root, 'src/components/ambient-constellation.css'))).toBe(false);
    expect(presentation).not.toMatch(
      /AmbientConstellation|ambient-constellation|pro-spectrum|living-aura|living-surface|living-page-header/u,
    );
    expect(presentation).not.toMatch(/#cce5f1|#e8f3ff|#5dd0e7|#4a8dff/iu);
  });

  it('keeps the requested neutral page background and removes the visible v1 badge', () => {
    const styles = source('src/styles.css');
    const navigation = source('src/platform/navigation.tsx');

    expect(styles).toContain('--platform-page-background: #f4f4f5;');
    expect(styles).toContain('background: #f4f4f5;');
    expect(navigation).not.toMatch(/>\s*v1\s*</u);
    // One compact top row since the shell of 07/10/2026.
    expect(styles).toContain('--shell-top: 3.25rem;');
    expect(source('src/App.tsx')).toContain('shell-topbar');
  });

  it('does not reintroduce legacy visual compatibility patterns', () => {
    const presentation = [
      source('src/App.tsx'),
      source('src/platform/search.tsx'),
      source('src/platform/navigation.tsx'),
      source('src/platform/pages.tsx'),
      source('src/platform/presentation.tsx'),
    ].join('\n');

    expect(presentation).not.toMatch(/components\/ui|@radix-ui|shadcn|reui/iu);
    expect(presentation).not.toMatch(/<kbd\b/u);
    expect(presentation).not.toContain('window.location.assign(item.href)');
  });
});
