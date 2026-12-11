// @vitest-environment node
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
function source(path: string): string {
  return readFileSync(join(root, path), 'utf8');
}

describe('Cloudflare Workers Paid runtime configuration', () => {
  it('lets a started production deploy finish instead of cancelling it between targets', () => {
    expect(source('.github/workflows/deploy-cloudflare-pages.yml')).toMatch(
      /group: deploy-cloudflare-pages\n {2}cancel-in-progress: false\n/u,
    );
  });
  it('uses only segmented tokens and the repository account variable in Cloudflare workflows', () => {
    const pagesWorkflow = source('.github/workflows/deploy-cloudflare-pages.yml');
    const portalWorkflow = source('.github/workflows/deploy-student-portal.yml');

    const accountIdExpression = '${{ vars.CLOUDFLARE_ACCOUNT_ID }}';
    expect(pagesWorkflow).toContain(`CLOUDFLARE_ACCOUNT_ID: ${accountIdExpression}`);
    expect(portalWorkflow).toContain(`CLOUDFLARE_ACCOUNT_ID: ${accountIdExpression}`);

    const deployTokenExpression = '${{ secrets.CLOUDFLARE_DEPLOY_TOKEN }}';
    expect(pagesWorkflow).toContain(`CLOUDFLARE_API_TOKEN: ${deployTokenExpression}`);
    expect(portalWorkflow).toContain(`CLOUDFLARE_API_TOKEN: ${deployTokenExpression}`);

    const hyperdriveTokenExpression = '${{ secrets.CLOUDFLARE_HYPERDRIVE_TOKEN }}';
    expect(pagesWorkflow).toContain(`CLOUDFLARE_API_TOKEN: ${hyperdriveTokenExpression}`);

    expect(pagesWorkflow).not.toContain('secrets.CLOUDFLARE_API_TOKEN');
    expect(pagesWorkflow).not.toContain('secrets.CLOUDFLARE_ACCOUNT_ID');
    expect(portalWorkflow).not.toContain('secrets.CLOUDFLARE_API_TOKEN');
    expect(portalWorkflow).not.toContain('secrets.CLOUDFLARE_ACCOUNT_ID');
  });
});
